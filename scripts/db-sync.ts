import { config } from 'dotenv';
import { count } from 'drizzle-orm';
import { db } from '../src/db/client.js';
import { profileSettings, projects, experiences, skills } from '../src/db/schema.js';
import { SEED_PORTFOLIO } from '../src/data/seedData.js';

config({ path: '.env.local' });
config();

async function main() {
  console.log('Seeding Neon PostgreSQL database...');
  const [{ value: pCount }] = await db.select({ value: count() }).from(profileSettings);
  if (pCount === 0) {
    const { id: _id, ...profileData } = SEED_PORTFOLIO.profile;
    void _id;
    await db.insert(profileSettings).values(profileData);
  }
  const [{ value: prCount }] = await db.select({ value: count() }).from(projects);
  if (prCount === 0) {
    for (const item of SEED_PORTFOLIO.projects) {
      const { id: _id, ...row } = item;
      void _id;
      await db.insert(projects).values(row);
    }
  }
  const [{ value: eCount }] = await db.select({ value: count() }).from(experiences);
  if (eCount === 0) {
    for (const item of SEED_PORTFOLIO.experiences) {
      const { id: _id, ...row } = item;
      void _id;
      await db.insert(experiences).values(row);
    }
  }
  const [{ value: sCount }] = await db.select({ value: count() }).from(skills);
  if (sCount === 0) {
    for (const item of SEED_PORTFOLIO.skills) {
      const { id: _id, ...row } = item;
      void _id;
      await db.insert(skills).values(row);
    }
  }
  console.log('Database sync complete.');
}

main().catch((err: unknown) => { console.error(err); process.exit(1); });
