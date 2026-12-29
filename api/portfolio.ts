import { asc, eq } from 'drizzle-orm';
import { db } from '../src/db/client.js';
import { profileSettings, projects, experiences, skills } from '../src/db/schema.js';
import { SEED_PORTFOLIO } from '../src/data/seedData.js';
import type { VercelRequest, VercelResponse } from './_types.js';

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const [profileRows, projectRows, expRows, skillRows] = await Promise.all([
      db.select().from(profileSettings).limit(1),
      db.select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.sortOrder)),
      db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
      db.select().from(skills).orderBy(asc(skills.sortOrder)),
    ]);

    if (profileRows.length === 0) {
      res.status(200).json(SEED_PORTFOLIO);
      return;
    }

    res.status(200).json({
      profile: profileRows[0],
      projects: projectRows,
      experiences: expRows,
      skills: skillRows,
    });
  } catch {
    res.status(200).json(SEED_PORTFOLIO);
  }
}
