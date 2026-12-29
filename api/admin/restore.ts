import { eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { configRevisions, profileSettings } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  const body = parseBody<{ id?: number }>(req);
  const revId = Number(req.query.id ?? body.id);
  if (!revId) { res.status(400).json({ error: 'Missing revision id' }); return; }

  const [rev] = await db.select().from(configRevisions).where(eq(configRevisions.id, revId)).limit(1);
  if (!rev) { res.status(404).json({ error: 'Revision not found' }); return; }

  const snap = rev.snapshotJson as Record<string, unknown>;
  const existing = await db.select().from(profileSettings).limit(1);

  if (existing[0]) {
    await db.insert(configRevisions).values({ snapshotJson: existing[0], note: `Before restoring revision #${revId}` });
    const [restored] = await db.update(profileSettings).set({
      fullName: String(snap.fullName ?? existing[0].fullName),
      headline: String(snap.headline ?? existing[0].headline),
      subheadline: String(snap.subheadline ?? existing[0].subheadline),
      bio: String(snap.bio ?? existing[0].bio),
      location: String(snap.location ?? existing[0].location),
      email: String(snap.email ?? existing[0].email),
      phone: String(snap.phone ?? existing[0].phone),
      availabilityText: String(snap.availabilityText ?? existing[0].availabilityText),
      resumeUrl: String(snap.resumeUrl ?? existing[0].resumeUrl),
      statsJson: (snap.statsJson as typeof existing[0]['statsJson']) ?? existing[0].statsJson,
      footerLinksJson: (snap.footerLinksJson as typeof existing[0]['footerLinksJson']) ?? existing[0].footerLinksJson,
      sectionVisibilityJson: (snap.sectionVisibilityJson as typeof existing[0]['sectionVisibilityJson']) ?? existing[0].sectionVisibilityJson,
      themeConfigJson: (snap.themeConfigJson as typeof existing[0]['themeConfigJson']) ?? existing[0].themeConfigJson,
      updatedAt: new Date(),
    }).where(eq(profileSettings.id, existing[0].id)).returning();
    res.status(200).json({ profile: restored });
    return;
  }

  res.status(400).json({ error: 'No active profile row to restore into' });
}
