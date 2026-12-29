import { desc, eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { messages } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }

  if (req.method === 'GET') {
    const rows = await db.select().from(messages).orderBy(desc(messages.createdAt));
    res.status(200).json({ messages: rows });
    return;
  }

  const body = parseBody<Record<string, unknown>>(req);

  if (req.method === 'PATCH') {
    const id = Number(body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    const [updated] = await db.update(messages).set({ isRead: Boolean(body.isRead) }).where(eq(messages.id, id)).returning();
    res.status(200).json({ message: updated });
    return;
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id ?? body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    await db.delete(messages).where(eq(messages.id, id));
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
