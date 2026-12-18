import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getProvider, runChaosSuite, verifyWebhook } from '../src/index.js';
import { readRawBody } from '../src/receiver/echo.js';

function listen(server: Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve(`http://127.0.0.1:${port}`);
    });
  });
}

function close(server: Server): Promise<void> {
  return new Promise((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
}

describe('Chaos Mode Runner', () => {
  const stripe = getProvider('stripe');
  let secureServer: Server;
  let vulnerableServer: Server;
  let secureUrl: string;
  let vulnerableUrl: string;

  beforeAll(async () => {
    secureServer = createServer(async (req, res) => {
      const rawBody = await readRawBody(req);
      const check = verifyWebhook(stripe, { rawBody, headers: req.headers });
      if (!check.valid) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: check.reason }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });

    vulnerableServer = createServer(async (req, res) => {
      await readRawBody(req);
      // Vulnerable: accepts every request without checking signatures or timestamps
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });

    secureUrl = await listen(secureServer);
    vulnerableUrl = await listen(vulnerableServer);
  });

  afterAll(async () => {
    await close(secureServer);
    await close(vulnerableServer);
  });

  it('scores 100% against a properly verified idempotent receiver', async () => {
    const report = await runChaosSuite(stripe, 'checkout.session.completed', { to: secureUrl });
    expect(report.total).toBe(6);
    expect(report.passed).toBe(6);
    expect(report.failed).toBe(0);
    expect(report.scorePercent).toBe(100);
  });

  it('catches missing signature, body tampering & replay checks on vulnerable receiver', async () => {
    const report = await runChaosSuite(stripe, 'checkout.session.completed', { to: vulnerableUrl });
    expect(report.failed).toBe(3);

    const byMode = Object.fromEntries(report.cases.map((c) => [c.mode, c]));
    expect(byMode['bad-signature']?.passed).toBe(false);
    expect(byMode['tampered-body']?.passed).toBe(false);
    expect(byMode['expired-timestamp']?.passed).toBe(false);
    expect(byMode['duplicate']?.passed).toBe(true);
    expect(byMode['concurrent']?.passed).toBe(true);
    expect(byMode['bad-signature']?.findings[0]?.code).toBe('MISSING_SIGNATURE_CHECK');
  });
});
