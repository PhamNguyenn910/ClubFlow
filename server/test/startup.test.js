import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const entry = fileURLToPath(new URL('../src/start.js', import.meta.url));

async function probe(secret) {
  const cwd = await mkdtemp(join(tmpdir(), 'clubflow-start-'));
  const socket = net.createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  const env = { PORT: String(port), DATABASE_URL: process.env.DATABASE_URL, UPLOAD_DIR: cwd };
  if (secret) env.JWT_SECRET = secret;
  const child = spawn(process.execPath, [entry], { cwd, env, stdio: ['ignore', 'ignore', 'pipe'] });
  const exited = once(child, 'exit');
  let diagnostic = '';
  child.stderr.on('data', data => { diagnostic += data; });
  try {
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) return { code: child.exitCode, diagnostic };
      try {
        const response = await fetch('http://127.0.0.1:' + port, { signal: AbortSignal.timeout(500) });
        await response.arrayBuffer();
        return { listening: true };
      } catch { await sleep(30); }
    }
    throw new Error('Startup neither exited nor served HTTP within 10 seconds');
  } finally {
    child.kill();
    await exited;
    await rm(cwd, { recursive: true, force: true });
  }
}

test('S2 valid environment starts the HTTP listener', async () => {
  assert.equal((await probe(randomBytes(48).toString('hex'))).listening, true);
});

test('S2 missing JWT_SECRET exits before listening and identifies the missing setting', async () => {
  const result = await probe();
  assert.ok(!result.listening, 'server accepted HTTP without JWT_SECRET');
  assert.ok(result.code > 0);
  assert.match(result.diagnostic, /JWT_SECRET/);
});
