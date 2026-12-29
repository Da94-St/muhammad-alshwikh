import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function applyManifest(manifest) {
  const { write = {}, remove = [] } = manifest;

  for (const relPath of remove) {
    const fullPath = path.join(ROOT, relPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(`Deleted: ${relPath}`);
    }
  }

  for (const [relPath, content] of Object.entries(write)) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Wrote:   ${relPath}`);
  }
}

const jsonArg = process.argv[2];
if (!jsonArg) {
  console.error('Usage: node scripts/apply-updates.mjs <patch.json>');
  process.exit(1);
}

const raw = fs.readFileSync(path.resolve(ROOT, jsonArg), 'utf8');
applyManifest(JSON.parse(raw));
