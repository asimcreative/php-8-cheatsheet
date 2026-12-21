import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, readText } from './helpers.js';
import { renderMarkdown, githubSlug, mdInline } from '../scripts/build-markdown.js';

const data = readJson('data/php.json');

test('CHEATSHEET.md is in sync with data/php.json (run npm run build)', () => {
  const onDisk = readText('CHEATSHEET.md').replace(/\r\n/g, '\n');
  assert.equal(onDisk, renderMarkdown(data));
});

test('every entry has an anchor and its code in the Markdown', () => {
  const md = readText('CHEATSHEET.md');
  for (const entry of data.entries) {
    assert.ok(md.includes(`<a id="${entry.id}"></a>`), entry.id);
    assert.ok(md.includes(entry.code), `${entry.id} code`);
  }
});

test('the Markdown says which snippets are only linted', () => {
  const md = renderMarkdown(data);
  const meta = (id) => md.split(`<a id="${id}"></a>`)[1].match(/<sub>(.*)<\/sub>/)[1];
  for (const entry of data.entries) {
    assert.equal(meta(entry.id).includes('linted, not run'), entry.run === false, entry.id);
  }
  assert.ok(meta('property-hooks').startsWith('**PHP 8.4+** · '));
});

test('githubSlug matches GitHub heading anchors', () => {
  assert.equal(githubSlug('PHP 8.0'), 'php-80');
  assert.equal(githubSlug('Errors and exceptions'), 'errors-and-exceptions');
  assert.equal(githubSlug('1xx Informational'), '1xx-informational');
});

test('mdInline escapes Markdown outside code spans only', () => {
  assert.equal(mdInline('__get and `__get`'), '\\_\\_get and `__get`');
  assert.equal(mdInline('#[\\Override]'), '#\\[\\\\Override\\]');
  assert.equal(mdInline('a <b> c'), 'a \\<b\\> c');
});
