import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUTPUT_FILE = path.join(ROOT, 'portfolio-bundle.txt');

const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  '.vercel',
  '.next',
  'coverage',
  'public/uploads',
]);

const IGNORE_FILES = new Set([
  'pnpm-lock.yaml',
  'package-lock.json',
  'yarn.lock',
  'portfolio-bundle.txt',
  '.env',
  '.env.local',
  '.env.production',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.html',
  '.json',
  '.sql',
  '.md',
]);

function walk(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(ROOT, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name) && !IGNORE_DIRS.has(relPath)) {
        walk(fullPath, fileList);
      }
    } else if (entry.isFile()) {
      if (IGNORE_FILES.has(entry.name) || entry.name.startsWith('.env')) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_EXTENSIONS.has(ext)) {
        fileList.push(relPath);
      }
    }
  }
  return fileList;
}

const files = walk(ROOT).sort();
const lines = [
  `# PORTFOLIO CODEBASE EXPORT (${new Date().toISOString()})`,
  `# Total files: ${files.length}`,
  '',
  '## FILE TREE',
  ...files.map((f) => `- ${f}`),
  '',
  '## FILE CONTENTS',
  '',
];

for (const relPath of files) {
  const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  lines.push(`==================== FILE: ${relPath} ====================`);
  lines.push(content);
  lines.push(`==================== END FILE: ${relPath} ====================`);
  lines.push('');
}

fs.writeFileSync(OUTPUT_FILE, lines.join('\n'), 'utf8');
console.log(`Exported ${files.length} files to ${OUTPUT_FILE}`);
