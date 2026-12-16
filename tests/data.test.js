import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, plain } from './helpers.js';
import { highlight } from '../js/highlight.js';
import { SEARCH_FIELDS } from '../js/entry.js';

const data = readJson('data/php.json');
const VERSIONS = ['8.0', '8.1', '8.2', '8.3', '8.4'];
const LANGS = ['php', 'ini', 'text'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

test('top level shape', () => {
  assert.equal(typeof data.title, 'string');
  assert.equal(typeof data.description, 'string');
  assert.equal(typeof data.testedWith, 'string');
  assert.ok(Array.isArray(data.categories) && data.categories.length > 0);
  assert.ok(Array.isArray(data.entries) && data.entries.length > 0);
});

test('categories have unique ids, names and at least one entry', () => {
  const ids = new Set();
  for (const category of data.categories) {
    assert.match(category.id, ID, category.id);
    assert.ok(!ids.has(category.id), `duplicate category ${category.id}`);
    ids.add(category.id);
    assert.ok(category.name.trim(), `${category.id} name`);
    assert.ok(data.entries.some((e) => e.category === category.id), `${category.id} is empty`);
  }
});

test('entry ids are unique slugs and do not clash with category ids', () => {
  const seen = new Set(data.categories.map((c) => `cat-${c.id}`));
  for (const entry of data.entries) {
    assert.match(entry.id, ID, entry.id);
    assert.ok(!seen.has(entry.id), `duplicate id ${entry.id}`);
    seen.add(entry.id);
  }
});

test('every entry has the required fields with the right types', () => {
  const categoryIds = new Set(data.categories.map((c) => c.id));
  const allowed = new Set(['id', 'category', 'title', 'since', 'summary', 'lang', 'code', 'output', 'run', 'exitCode', 'notes', 'tags']);
  for (const e of data.entries) {
    for (const key of Object.keys(e)) assert.ok(allowed.has(key), `${e.id}: unknown key ${key}`);
    assert.ok(categoryIds.has(e.category), `${e.id}: unknown category ${e.category}`);
    for (const key of ['title', 'summary', 'code']) {
      assert.equal(typeof e[key], 'string', `${e.id}.${key}`);
      assert.ok(e[key].trim(), `${e.id}.${key} is empty`);
    }
    if (e.since !== undefined) assert.ok(VERSIONS.includes(e.since), `${e.id}: since ${e.since}`);
    if (e.lang !== undefined) assert.ok(LANGS.includes(e.lang), `${e.id}: lang ${e.lang}`);
    if (e.output !== undefined) assert.equal(typeof e.output, 'string', `${e.id}.output`);
    if (e.run !== undefined) assert.equal(e.run, false, `${e.id}.run`);
    if (e.exitCode !== undefined) assert.ok(Number.isInteger(e.exitCode), `${e.id}.exitCode`);
    for (const key of ['notes', 'tags']) {
      if (e[key] === undefined) continue;
      assert.ok(Array.isArray(e[key]) && e[key].length > 0, `${e.id}.${key}`);
      for (const item of e[key]) assert.ok(typeof item === 'string' && item.trim(), `${e.id}.${key} item`);
    }
  }
});

test('version sections only hold entries from that version', () => {
  for (const e of data.entries) {
    const match = e.category.match(/^php-(\d)-(\d)$/);
    if (match) assert.equal(e.since, `${match[1]}.${match[2]}`, `${e.id} is in ${e.category}`);
  }
});

test('PHP 8.4 entries carry no output, because the suite cannot run them on 8.3', () => {
  for (const e of data.entries.filter((x) => x.since === '8.4')) {
    assert.equal(e.output, undefined, `${e.id} has an unverified output block`);
  }
});

test('runnable PHP entries show their output', () => {
  for (const e of data.entries) {
    if ((e.lang ?? 'php') === 'php' && e.since !== '8.4' && e.run !== false) {
      assert.ok(e.output !== undefined, `${e.id} has no output block`);
      assert.ok(e.output.length > 0, `${e.id} output is empty (run npm run verify -- --update)`);
    }
  }
});

test('code is tidy: no opening tag, tabs, trailing spaces or blank edges', () => {
  for (const e of data.entries) {
    assert.ok(!e.code.startsWith('<?php'), `${e.id}: drop the opening tag`);
    assert.ok(!e.code.includes('\t'), `${e.id}: use spaces`);
    assert.ok(!/[ \t]+$/m.test(e.code), `${e.id}: trailing whitespace`);
    assert.equal(e.code, e.code.trim(), `${e.id}: leading or trailing blank lines`);
  }
});

test('highlighting round-trips every code sample', () => {
  for (const e of data.entries) {
    assert.equal(plain(highlight(e.code, e.lang ?? 'php')), e.code, e.id);
  }
});

test('search fields return text for every entry', () => {
  for (const e of data.entries) {
    for (const field of SEARCH_FIELDS) {
      const value = field.get(e);
      assert.ok(typeof value === 'string' || Array.isArray(value), `${e.id}.${field.name}`);
    }
  }
});
