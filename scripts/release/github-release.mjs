import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const { version, name } = JSON.parse(readFileSync('package.json', 'utf8'));
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const lines = changelog.split('\n');
const start = lines.findIndex((line) => {
  const match = line.match(/^##\s+(\S+)/);
  return match?.[1].replace(/^\[|\]$/g, '') === version;
});

if (start === -1) {
  throw new Error(`Aucune entrée CHANGELOG.md trouvée pour la version ${version}.`);
}

const end = lines.findIndex((line, index) => index > start && /^##\s/.test(line));
const notes = lines.slice(start + 1, end === -1 ? undefined : end).join('\n').trim();

if (!notes) {
  throw new Error(`L'entrée CHANGELOG.md de ${version} est vide.`);
}

const tag = `v${version}`;

try {
  execFileSync('gh', ['release', 'view', tag], { stdio: 'ignore' });
  console.log(`GitHub Release ${tag} existe déjà ; aucune action.`);
} catch {
  const target = process.env.GITHUB_SHA;
  if (!target) throw new Error('GITHUB_SHA est absent.');

  execFileSync(
    'gh',
    ['release', 'create', tag, '--target', target, '--title', `${name} ${version}`, '--notes', notes],
    { stdio: 'inherit' },
  );
  console.log(`New tag: ${name}@${version}`);
}
