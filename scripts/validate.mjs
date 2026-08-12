#!/usr/bin/env node
/**
 * Validate the active POV manifest.
 *
 *   npm run validate            — validate the POV named in pov.config.js
 *   npm run validate -- <slug>  — validate a specific one
 *   npm run validate -- --all   — validate every POV in povs/
 *
 * Errors block the build. Warnings are craft notes.
 */
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validatePov } from '../schema/validate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const povsDir = join(root, 'povs');

const C = {
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

const args = process.argv.slice(2);
let slugs;

if (args.includes('--all')) {
  slugs = readdirSync(povsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name);
} else if (args[0] && !args[0].startsWith('--')) {
  slugs = [args[0]];
} else {
  const { ACTIVE_POV } = await import(join(root, 'pov.config.js'));
  slugs = [ACTIVE_POV];
}

let failed = false;

for (const slug of slugs) {
  const entry = join(povsDir, slug, 'index.js');
  if (!existsSync(entry)) {
    console.error(C.red(`\n✗ ${slug} — no povs/${slug}/index.js`));
    failed = true;
    continue;
  }

  let pov;
  try {
    pov = (await import(entry)).default;
  } catch (err) {
    console.error(C.red(`\n✗ ${slug} — failed to load: ${err.message}`));
    failed = true;
    continue;
  }

  const { errors, warnings } = validatePov(pov);

  console.log(`\n${C.bold(slug)} ${C.dim(`— ${pov?.meta?.title ?? 'untitled'}`)}`);

  if (errors.length) {
    failed = true;
    console.log(C.red(`  ${errors.length} error${errors.length === 1 ? '' : 's'}`));
    for (const e of errors) console.log(`    ${C.red('✗')} ${C.bold(e.path)}  ${e.msg}`);
  }
  if (warnings.length) {
    console.log(C.yellow(`  ${warnings.length} warning${warnings.length === 1 ? '' : 's'}`));
    for (const w of warnings) console.log(`    ${C.yellow('!')} ${C.bold(w.path)}  ${C.dim(w.msg)}`);
  }
  if (!errors.length && !warnings.length) console.log(C.green('  ✓ clean'));
  else if (!errors.length) console.log(C.green('  ✓ no errors'));
}

console.log('');
process.exit(failed ? 1 : 0);
