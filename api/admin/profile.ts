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

  if (req.method === 'PUT') {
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
      themeConfigJson: (body.themeConfigJson as Record<string, unknown>) ?? SEED_PORTFOLIO.profile.themeConfigJson,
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
