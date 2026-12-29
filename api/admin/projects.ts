import { asc, eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { projects } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }

  if (req.method === 'GET') {
    const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
    res.status(200).json({ projects: rows });
    return;
  }

  const body = parseBody<Record<string, unknown>>(req);

  if (req.method === 'POST') {
    const [created] = await db.insert(projects).values({
      slug: String(body.slug ?? `project-${Date.now()}`),
      title: String(body.title ?? 'Untitled Project'),
      category: String(body.category ?? 'AI & LLM Systems'),
      status: String(body.status ?? 'live'),
      year: Number(body.year ?? new Date().getFullYear()),
      summary: String(body.summary ?? ''),
      architectureNotes: String(body.architectureNotes ?? ''),
      metricsBadge: String(body.metricsBadge ?? ''),
      techStack: Array.isArray(body.techStack) ? (body.techStack as string[]) : [],
      thumbnailUrl: String(body.thumbnailUrl ?? ''),
      liveUrl: String(body.liveUrl ?? ''),
      repoUrl: String(body.repoUrl ?? ''),
      featured: Boolean(body.featured),
      published: body.published !== false,
      sortOrder: Number(body.sortOrder ?? 0),
    }).returning();
    res.status(201).json({ project: created });
    return;
  }

  if (req.method === 'PUT') {
    const id = Number(body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    const [updated] = await db.update(projects).set({
      slug: String(body.slug ?? ''),
      title: String(body.title ?? ''),
      category: String(body.category ?? 'AI & LLM Systems'),
      status: String(body.status ?? 'live'),
      year: Number(body.year ?? 2025),
      summary: String(body.summary ?? ''),
      architectureNotes: String(body.architectureNotes ?? ''),
      metricsBadge: String(body.metricsBadge ?? ''),
      techStack: Array.isArray(body.techStack) ? (body.techStack as string[]) : [],
      thumbnailUrl: String(body.thumbnailUrl ?? ''),
      liveUrl: String(body.liveUrl ?? ''),
      repoUrl: String(body.repoUrl ?? ''),
      featured: Boolean(body.featured),
      published: body.published !== false,
      sortOrder: Number(body.sortOrder ?? 0),
      updatedAt: new Date(),
    }).where(eq(projects.id, id)).returning();
    res.status(200).json({ project: updated });
    return;
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id ?? body.id);
    if (!id) { res.status(400).json({ error: 'Missing id' }); return; }
    await db.delete(projects).where(eq(projects.id, id));
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
