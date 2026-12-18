// Zero-dependency runnable Stripe webhook receiver example.
// Run: node examples/stripe-receiver/server.mjs
// Then test it:
//   npx hookanvil fire stripe checkout.session.completed --to http://localhost:3000/api/webhooks/stripe --chaos

import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 3000);
const SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_test_hookanvil_stripe_secret';
const TOLERANCE_SECONDS = 300;
const processedEvents = new Set();

function verifyStripeSignature(rawBody, header, secret) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  const timestamp = Number(parts.t);
  if (!timestamp || !parts.v1) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > TOLERANCE_SECONDS) return false;

  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const a = Buffer.from(parts.v1, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

const server = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/api/webhooks/stripe') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const rawBody = Buffer.concat(chunks).toString('utf8');

  if (!verifyStripeSignature(rawBody, req.headers['stripe-signature'], SECRET)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid Stripe signature or expired timestamp' }));
    return;
  }

  const event = JSON.parse(rawBody);
  const duplicate = processedEvents.has(event.id);
  processedEvents.add(event.id);

  console.log(`[Stripe] ${event.type} (${event.id})${duplicate ? ' [DUPLICATE IGNORED]' : ''}`);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ received: true, duplicate }));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Stripe example receiver listening at http://127.0.0.1:${PORT}/api/webhooks/stripe`);
});
