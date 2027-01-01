import fs from 'node:fs';

const target = process.argv[2];
if (!target) {
  console.error('usage: node scripts/set-site.mjs https://only-need-3.<subdomain>.workers.dev');
  process.exit(1);
}
const path = 'astro.config.mjs';
const src = fs.readFileSync(path, 'utf8');
const next = src.replace(/site: '[^']*'/, `site: '${target}'`);
if (next === src) {
  console.error('no site: line found in astro.config.mjs');
  process.exit(1);
}
fs.writeFileSync(path, next);
console.log('site set to', target);
