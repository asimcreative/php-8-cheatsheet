import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { root, readText } from './helpers.js';
import { DATA_URL } from '../js/entry.js';
import { versionId, toScript, cleanOutput } from '../scripts/verify-php.js';

const html = readText('index.html');

test('index.html has the SEO basics', () => {
  assert.match(html, /<html lang="en"/);
  assert.match(html, /<title>[^<]{20,70}<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{80,170}">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/asimcreative\.github\.io\/php-8-cheatsheet\/">/);
  for (const prop of ['og:title', 'og:description', 'og:url', 'og:type']) {
    assert.match(html, new RegExp(`<meta property="${prop}" content="[^"]+">`), prop);
  }
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
});

test('footer credits the author', () => {
  assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Muhammad Asim Saleem<\/a>/);
});

test('all local assets exist and nothing loads from a CDN', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (/^https?:\/\//.test(ref)) {
      assert.ok(!/\.(js|css|woff2?|ttf)(\?|$)/.test(ref), `external asset ${ref}`);
      continue;
    }
    if (ref === './') continue;
    assert.ok(existsSync(join(root, ref)), `missing ${ref}`);
  }
  assert.ok(existsSync(join(root, DATA_URL)), `missing ${DATA_URL}`);
  for (const file of ['js/app.js', 'js/search.js', 'js/highlight.js', 'js/entry.js', 'css/styles.css']) {
    assert.ok(!/https?:\/\/(?!www\.w3\.org|localhost)/.test(readText(file)), `${file} references a remote URL`);
  }
});

test('the service worker caches every file the page needs', () => {
  const sw = readText('sw.js');
  const assets = JSON.parse(sw.match(/const ASSETS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  for (const asset of assets) {
    if (asset === './') continue;
    assert.ok(existsSync(join(root, asset)), `sw.js caches a missing file: ${asset}`);
  }
  for (const file of ['index.html', 'css/styles.css', 'js/app.js', 'js/search.js', 'js/highlight.js', 'js/entry.js', DATA_URL]) {
    assert.ok(assets.includes(file), `sw.js does not cache ${file}`);
  }
});

test('verify script helpers', () => {
  assert.equal(versionId('8.4'), 80400);
  assert.equal(versionId('8.3.12'), 80312);
  assert.ok(versionId('8.4') > versionId('8.3.99'));
  assert.equal(toScript('echo 1;'), '<?php\necho 1;\n');
  assert.equal(toScript('<?php echo 1;'), '<?php echo 1;\n');
  assert.equal(cleanOutput('a\r\nb  \n\n'), 'a\nb');
});

test('activating the service worker leaves the caches of other projects alone', async () => {
  const names = ['php8-cheatsheet-v0', 'php8-cheatsheet-v1', 'another-project-v3'];
  const handlers = {};
  const deleted = [];
  const caches = {
    keys: async () => names,
    delete: async (name) => deleted.push(name),
  };
  const self = {
    location: { origin: 'https://asimcreative.github.io' },
    clients: { claim() {} },
    skipWaiting() {},
    addEventListener: (type, handler) => (handlers[type] = handler),
  };
  runInContext(readText('sw.js'), createContext({ self, caches, URL, fetch }));

  let done;
  handlers.activate({ waitUntil: (promise) => (done = promise) });
  await done;
  assert.deepEqual(deleted, ['php8-cheatsheet-v0']);
});
