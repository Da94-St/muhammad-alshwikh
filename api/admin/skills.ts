import { asc, eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { skills } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }

  if (req.method === 'GET') {
    const rows = await db.select().from(skills).orderBy(asc(skills.sortOrder));
    res.status(200).json({ skills: rows });
    return;
  }

  const body = parseBody<Record<string, unknown>>(req);

  if (req.method === 'POST') {
    const [created] = await db.insert(skills).values({
      category: String(body.category ?? 'AI, LLMs & Data Science'),
      name: String(body.name ?? ''),
      proficiency: Math.min(100, Math.max(1, Number(body.proficiency ?? 85))),
      sortOrder: Number(body.sortOrder ?? 0),
    }).returning();
    res.status(201).json({ skill: created });
    return;
  }

  if (req.method === 'PUT') {
    const id = Number(body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    const [updated] = await db.update(skills).set({
      category: String(body.category ?? 'AI, LLMs & Data Science'),
      name: String(body.name ?? ''),
      proficiency: Math.min(100, Math.max(1, Number(body.proficiency ?? 85))),
      sortOrder: Number(body.sortOrder ?? 0),
    }).where(eq(skills.id, id)).returning();
    res.status(200).json({ skill: updated });
    return;
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id ?? body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    await db.delete(skills).where(eq(skills.id, id));
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
