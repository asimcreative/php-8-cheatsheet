import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { root } from './helpers.js';

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function startServer(port) {
  const child = spawn(process.execPath, [join(root, 'scripts', 'serve.js')], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  return new Promise((resolve, reject) => {
    let out = '';
    child.once('error', reject);
    child.stdout.on('data', (chunk) => {
      out += chunk;
      if (out.includes('Serving')) resolve({ child, banner: out });
    });
    child.once('exit', (code) => reject(new Error(`serve.js exited early with code ${code}`)));
  });
}

test('the preview server serves the site on the loopback address only and hides dot files', async () => {
  const port = await freePort();
  const { child, banner } = await startServer(port);
  try {
    assert.match(banner, new RegExp(`http://127\\.0\\.0\\.1:${port}`));

    const page = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<html/i);

    for (const path of ['/.git/config', '/.gitignore', '/%2egit/config', '/css/../.git/HEAD']) {
      const res = await fetch(`http://127.0.0.1:${port}${path}`);
      assert.equal(res.status, 404, path);
    }
  } finally {
    child.removeAllListeners('exit');
    child.kill();
  }
});
