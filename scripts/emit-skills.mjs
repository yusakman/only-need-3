import fs from 'node:fs';
import { SKILLS } from '../src/lib/skills.ts';

for (const s of SKILLS) {
  const dir = `public/skills/${s.slug}`;
  fs.mkdirSync(dir, { recursive: true });
  const frontmatter = `---\nname: ${s.name}\ndescription: ${s.tagline}\n---\n\n`;
  fs.writeFileSync(`${dir}/SKILL.md`, frontmatter + s.body);
  console.log('wrote', `${dir}/SKILL.md`);
}
