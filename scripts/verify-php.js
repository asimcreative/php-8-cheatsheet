// Lint and run every PHP example in data/php.json with the local PHP CLI.
//
//   npm run verify                 check every snippet your PHP can run
//   npm run verify -- --update     also rewrite each "output" with the real output
//   npm run verify -- match-expression   check a single entry by id
//
// Entries with "since" newer than your PHP are skipped and listed.
// Set PHP_BINARY to use a different PHP executable.

import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataPath = join(root, 'data', 'php.json');
const workDir = join(root, '.verify');

const args = process.argv.slice(2);
const update = args.includes('--update');
const onlyId = args.find((arg) => !arg.startsWith('--'));
const php = process.env.PHP_BINARY || 'php';

export function versionId(version) {
  const [major, minor = 0, patch = 0] = String(version).split('.').map(Number);
  return major * 10000 + minor * 100 + patch;
}

// Snippets are stored without the opening tag to keep the cards short.
export function toScript(code) {
  return code.startsWith('<?php') ? `${code}\n` : `<?php\n${code}\n`;
}

export function cleanOutput(text) {
  return text.replace(/\r\n/g, '\n').replace(/\s+$/, '');
}

function run(argv, input) {
  return spawnSync(php, argv, { cwd: workDir, encoding: 'utf8', input, timeout: 15000 });
}

function main() {
  const probe = spawnSync(php, ['-r', 'echo PHP_VERSION_ID, " ", PHP_VERSION;'], { encoding: 'utf8' });
  if (probe.status !== 0 || !probe.stdout) {
    console.error(`Could not run "${php}". Install PHP 8.3+ or set PHP_BINARY.`);
    process.exit(2);
  }
  const [localId, localVersion] = probe.stdout.trim().split(' ');

  const data = JSON.parse(readFileSync(dataPath, 'utf8'));
  rmSync(workDir, { recursive: true, force: true });
  mkdirSync(workDir, { recursive: true });

  const failures = [];
  const skipped = [];
  let checked = 0;
  let changed = 0;

  for (const entry of data.entries) {
    if (onlyId && entry.id !== onlyId) continue;
    if ((entry.lang ?? 'php') !== 'php') continue;
    if (entry.since && versionId(entry.since) > Number(localId)) {
      skipped.push(entry.id);
      continue;
    }

    checked++;
    const file = join(workDir, `${entry.id}.php`);
    writeFileSync(file, toScript(entry.code));

    const lint = run(['-l', file]);
    if (lint.status !== 0) {
      failures.push(`${entry.id}: syntax error\n${(lint.stdout + lint.stderr).trim()}`);
      continue;
    }
    if (entry.run === false) continue;

    const result = run([
      '-d', 'display_errors=stderr',
      '-d', 'log_errors=0',
      '-d', 'html_errors=0',
      '-d', 'error_reporting=-1',
      '-d', 'zend.exception_ignore_args=0',
      // php.ini-production sets this to 0, which turns every string in an
      // exception message (e.g. UnhandledMatchError) into '...'.
      '-d', 'zend.exception_string_param_max_len=15',
      file,
    ]);
    const stderr = cleanOutput(result.stderr ?? '');
    if (result.status !== 0) {
      failures.push(`${entry.id}: exited with ${result.status}\n${stderr}`);
      continue;
    }
    if (stderr) {
      failures.push(`${entry.id}: wrote to stderr (notice, warning or deprecation)\n${stderr}`);
      continue;
    }

    if (entry.output !== undefined) {
      const actual = cleanOutput(result.stdout);
      if (update) {
        if (entry.output !== actual) changed++;
        entry.output = actual;
      } else if (entry.output !== actual) {
        failures.push(`${entry.id}: output differs\n--- expected\n${entry.output}\n--- actual\n${actual}`);
      }
    }
  }

  rmSync(workDir, { recursive: true, force: true });
  if (update && changed > 0) {
    writeFileSync(dataPath, `${JSON.stringify(data, null, 2)}\n`);
  }

  console.log(`PHP ${localVersion}: checked ${checked} snippet(s), ${failures.length} failed.`);
  if (update) console.log(`Updated ${changed} output block(s).`);
  if (skipped.length) {
    console.log(`Skipped ${skipped.length} snippet(s) that need a newer PHP: ${skipped.join(', ')}`);
  }
  for (const failure of failures) console.error(`\nFAIL ${failure}`);
  process.exit(failures.length ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  main();
}
