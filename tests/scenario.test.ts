import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getProvider, runScenario, verifyWebhook } from '../src/index.js';
import { readRawBody } from '../src/receiver/echo.js';

describe('Lifecycle Scenarios', () => {
  const received: Array<{ type: string; customer?: string; subscription?: string }> = [];
  let server: Server;
  let url: string;
  const stripe = getProvider('stripe');

  beforeAll(async () => {
    server = createServer(async (req, res) => {
      const rawBody = await readRawBody(req);
      const check = verifyWebhook(stripe, { rawBody, headers: req.headers });
      if (!check.valid) {
        res.writeHead(401);
        res.end('invalid');
        return;
      }
      const json = JSON.parse(rawBody) as {
        type: string;
        data: { object: { customer?: string; subscription?: string; id?: string } };
      };
      received.push({
        type: json.type,
        customer: json.data.object.customer,
        subscription: json.data.object.subscription ?? json.data.object.id
      });
      res.writeHead(200);
      res.end('ok');
    });

    url = await new Promise<string>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        resolve(`http://127.0.0.1:${port}`);
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  });

  it('delivers correlated Stripe subscription-lifecycle events with shared IDs', async () => {
    const report = await runScenario(stripe, 'subscription-lifecycle', { to: url });
    expect(report.total).toBe(4);
    expect(report.passed).toBe(4);
    expect(report.failed).toBe(0);

    expect(received.map((r) => r.type)).toEqual([
      'checkout.session.completed',
      'customer.subscription.created',
      'invoice.paid',
      'customer.subscription.deleted'
    ]);

    const customers = new Set(received.map((r) => r.customer));
    const subscriptions = new Set(received.map((r) => r.subscription));
    expect(customers.size).toBe(1);
    expect(subscriptions.size).toBe(1);
  });
});
