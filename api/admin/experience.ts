import { asc, eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { experiences } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }

  if (req.method === 'GET') {
    const rows = await db.select().from(experiences).orderBy(asc(experiences.sortOrder));
    res.status(200).json({ experiences: rows });
    return;
  }

  const body = parseBody<Record<string, unknown>>(req);

  if (req.method === 'POST') {
    const [created] = await db.insert(experiences).values({
      type: String(body.type ?? 'work'),
      title: String(body.title ?? ''),
      organization: String(body.organization ?? ''),
      location: String(body.location ?? ''),
      period: String(body.period ?? ''),
      highlights: Array.isArray(body.highlights) ? (body.highlights as string[]) : [],
      sortOrder: Number(body.sortOrder ?? 0),
    }).returning();
    res.status(201).json({ experience: created });
    return;
  }

  if (req.method === 'PUT') {
    const id = Number(body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    const [updated] = await db.update(experiences).set({
      type: String(body.type ?? 'work'),
      title: String(body.title ?? ''),
      organization: String(body.organization ?? ''),
      location: String(body.location ?? ''),
      period: String(body.period ?? ''),
      highlights: Array.isArray(body.highlights) ? (body.highlights as string[]) : [],
      sortOrder: Number(body.sortOrder ?? 0),
    }).where(eq(experiences.id, id)).returning();
    res.status(200).json({ experience: updated });
    return;
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id ?? body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    await db.delete(experiences).where(eq(experiences.id, id));
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
