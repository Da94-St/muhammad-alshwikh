import crypto from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { profileSettings, configRevisions } from '../../src/db/schema.js';
import { SEED_PORTFOLIO } from '../../src/data/seedData.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (req.method === 'GET') {
    const [rows, revisions] = await Promise.all([
      db.select().from(profileSettings).limit(1),
      db.select().from(configRevisions).orderBy(desc(configRevisions.createdAt)).limit(15),
    ]);
    res.status(200).json({ profile: rows[0] ?? SEED_PORTFOLIO.profile, revisions });
    return;
  }

  if (req.method === 'POST') {
    const rawBody = parseBody(req) as Record<string, unknown>;
    const revId = Number(rawBody?.revisionId);
    if (!revId) { res.status(400).json({ error: 'Invalid revisionId' }); return; }
    const [rev] = await db.select().from(configRevisions).where(eq(configRevisions.id, revId)).limit(1);
    if (!rev) { res.status(404).json({ error: 'Revision not found' }); return; }
    const [current] = await db.select().from(profileSettings).limit(1);
    if (!current) { res.status(404).json({ error: 'Profile settings missing' }); return; }
    const snap = rev.snapshotJson as Record<string, unknown>;
    const { id: _id, updatedAt: _u, ...rest } = snap;
    void _id;
    void _u;
    await db.update(profileSettings).set({ ...rest, updatedAt: new Date() }).where(eq(profileSettings.id, current.id));
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method === 'PUT') {
    const rawBody = parseBody(req) as Record<string, unknown>;
    if (typeof rawBody?.adminEmail === 'string' && !('fullName' in rawBody)) {
      const adminEmail = rawBody.adminEmail.trim().toLowerCase();
      const newPassword = typeof rawBody.newPassword === 'string' ? rawBody.newPassword : '';
      const telegramUser = typeof rawBody.telegramUser === 'string' ? rawBody.telegramUser.trim() : '';
      if (!adminEmail.includes('@')) { res.status(400).json({ error: 'Valid email required.' }); return; }
      if (newPassword && newPassword.length < 8) { res.status(400).json({ error: 'Password must be at least 8 characters.' }); return; }
      const [row] = await db.select().from(profileSettings).limit(1);
      if (!row) { res.status(404).json({ error: 'Profile settings not found.' }); return; }
      const nextVis: Record<string, unknown> = { ...(row.sectionVisibilityJson ?? {}), __adminLoginEmail: adminEmail };
      if (newPassword.length >= 8) {
        const salt = process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production-32chars';
        nextVis.__adminPasswordHash = crypto.createHmac('sha256', salt).update(newPassword).digest('hex');
      }
      if (telegramUser) {
        nextVis.__telegramUser = telegramUser.startsWith('@') ? telegramUser : '@' + telegramUser;
      }
      await db.update(profileSettings).set({ sectionVisibilityJson: nextVis as Record<string, boolean>, updatedAt: new Date() }).where(eq(profileSettings.id, row.id));
      res.status(200).json({ ok: true });
      return;
    }
    const body = parseBody<Record<string, unknown>>(req);
    const note = typeof body.revisionNote === 'string' ? body.revisionNote : 'Updated profile & site settings';
    const existing = await db.select().from(profileSettings).limit(1);

    if (existing[0]) {
      await db.insert(configRevisions).values({ snapshotJson: existing[0], note });
    }

    const payload = {
      fullName: String(body.fullName ?? SEED_PORTFOLIO.profile.fullName),
      headline: String(body.headline ?? SEED_PORTFOLIO.profile.headline),
      subheadline: String(body.subheadline ?? SEED_PORTFOLIO.profile.subheadline),
      bio: String(body.bio ?? SEED_PORTFOLIO.profile.bio),
      location: String(body.location ?? SEED_PORTFOLIO.profile.location),
      email: String(body.email ?? SEED_PORTFOLIO.profile.email),
      phone: String(body.phone ?? SEED_PORTFOLIO.profile.phone),
      availabilityText: String(body.availabilityText ?? SEED_PORTFOLIO.profile.availabilityText),
      resumeUrl: String(body.resumeUrl ?? SEED_PORTFOLIO.profile.resumeUrl),
      statsJson: Array.isArray(body.statsJson) ? body.statsJson : SEED_PORTFOLIO.profile.statsJson,
      footerLinksJson: Array.isArray(body.footerLinksJson) ? body.footerLinksJson : SEED_PORTFOLIO.profile.footerLinksJson,
      sectionVisibilityJson: (body.sectionVisibilityJson as Record<string, boolean>) ?? SEED_PORTFOLIO.profile.sectionVisibilityJson,
      themeConfigJson: (body.themeConfigJson as Record<string, unknown>) ?? existing[0]?.themeConfigJson ?? SEED_PORTFOLIO.profile.themeConfigJson,
      aboutConfigJson: (body.aboutConfigJson as typeof SEED_PORTFOLIO.profile.aboutConfigJson) ?? existing[0]?.aboutConfigJson ?? SEED_PORTFOLIO.profile.aboutConfigJson,
      contactConfigJson: (body.contactConfigJson as typeof SEED_PORTFOLIO.profile.contactConfigJson) ?? existing[0]?.contactConfigJson ?? SEED_PORTFOLIO.profile.contactConfigJson,
      updatedAt: new Date(),
    };

    if (existing[0]) {
      const [updated] = await db.update(profileSettings).set(payload).where(eq(profileSettings.id, existing[0].id)).returning();
      res.status(200).json({ profile: updated });
    } else {
      const [inserted] = await db.insert(profileSettings).values(payload).returning();
      res.status(200).json({ profile: inserted });
    }
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
