import fs from 'node:fs';
import path from 'node:path';
import { SEED_PORTFOLIO } from '../src/data/seedData.js';

const SITE_URL = 'https://vercel.app';
const staticPaths = ['/', '/projects', '/about', '/contact'];
const projectPaths = SEED_PORTFOLIO.projects
  .filter((p) => p.published)
  .map((p) => `/projects/${p.slug}`);

const urls = [...staticPaths, ...projectPaths]
  .map((route) => `  <url><loc>${SITE_URL}${route}</loc></url>`)
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://sitemaps.org">\n${urls}\n</urlset>\n`;
fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), xml, 'utf8');
console.log('Generated public/sitemap.xml');
