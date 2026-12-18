import { getHeader, hmacHex, timingSafeEqualStr, validateTimestamp } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const paddleProvider: ProviderPlugin = {
  id: 'paddle',
  name: 'Paddle',
  description: 'Billing transactions & SaaS subscriptions',
  docsUrl: 'https://developer.paddle.com/webhooks/signature-verification',
  defaultSecret: 'pdl_ntfset_test_hookanvil_secret',
  signatureHeader: 'Paddle-Signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (ts=<ts>;h1=<hex>)',
  events: [
    {
      name: 'transaction.completed',
      description: 'Transaction payment completed',
      samplePayload: {
        event_id: 'evt_01paddle_txn',
        event_type: 'transaction.completed',
        occurred_at: '2026-01-01T00:00:00.000Z',
        data: {
          id: 'txn_01demo',
          customer_id: 'ctm_01demo',
          status: 'completed',
          currency_code: 'USD',
          details: { totals: { total: '4900' } }
        }
      }
    },
    {
      name: 'subscription.activated',
      description: 'Subscription became active',
      samplePayload: {
        event_id: 'evt_01paddle_sub',
        event_type: 'subscription.activated',
        occurred_at: '2026-01-01T00:00:05.000Z',
        data: {
          id: 'sub_01demo',
          customer_id: 'ctm_01demo',
          status: 'active'
        }
      }
    },
    {
      name: 'subscription.canceled',
      description: 'Subscription was canceled',
      samplePayload: {
        event_id: 'evt_01paddle_cancel',
        event_type: 'subscription.canceled',
        occurred_at: '2026-01-01T01:00:00.000Z',
        data: {
          id: 'sub_01demo',
          customer_id: 'ctm_01demo',
          status: 'canceled'
        }
      }
    }
  ],
  scenarios: [
    {
      name: 'subscription-lifecycle',
      description: 'transaction.completed -> subscription.activated -> subscription.canceled',
      steps: [
        {
          event: 'transaction.completed',
          label: 'Transaction completed',
          buildPayload: (ctx) => ({
            event_id: `${ctx.deliveryPrefix}_1`,
            event_type: 'transaction.completed',
            data: { id: ctx.transactionId, customer_id: ctx.customerId, status: 'completed' }
          })
        },
        {
          event: 'subscription.activated',
          label: 'Subscription activated',
          buildPayload: (ctx) => ({
            event_id: `${ctx.deliveryPrefix}_2`,
            event_type: 'subscription.activated',
            data: { id: ctx.subscriptionId, customer_id: ctx.customerId, status: 'active' }
          })
        },
        {
          event: 'subscription.canceled',
          label: 'Subscription canceled',
          buildPayload: (ctx) => ({
            event_id: `${ctx.deliveryPrefix}_3`,
            event_type: 'subscription.canceled',
            data: { id: ctx.subscriptionId, customer_id: ctx.customerId, status: 'canceled' }
          })
        }
      ]
    }
  ],
  sign({ rawBody, secret, timestamp }) {
    const h1 = hmacHex('sha256', secret, `${timestamp}:${rawBody}`);
    return {
      headers: {
        'Paddle-Signature': `ts=${timestamp};h1=${h1}`
      }
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    const header = getHeader(headers, 'paddle-signature');
    if (!header) {
      return { valid: false, provider: 'paddle', reason: 'Missing Paddle-Signature header' };
    }
    const parts = header.split(';').map((p) => p.trim());
    let timestamp: number | undefined;
    const h1s: string[] = [];
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const key = part.slice(0, idx);
      const val = part.slice(idx + 1);
      if (key === 'ts') timestamp = Number(val);
      if (key === 'h1') h1s.push(val);
    }
    if (timestamp === undefined || h1s.length === 0) {
      return {
        valid: false,
        provider: 'paddle',
        reason: 'Malformed Paddle-Signature header (expected ts=<ts>;h1=<hex>)',
        signatureHeader: header
      };
    }
    const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
    if (!tsCheck.valid) {
      return { valid: false, provider: 'paddle', reason: tsCheck.reason, timestamp, signatureHeader: header };
    }
    const expected = hmacHex('sha256', secret, `${timestamp}:${rawBody}`);
    const matched = h1s.some((sig) => timingSafeEqualStr(sig, expected));
    return matched
      ? { valid: true, provider: 'paddle', timestamp, signatureHeader: header }
      : { valid: false, provider: 'paddle', reason: 'Paddle h1 HMAC-SHA256 mismatch', timestamp, signatureHeader: header };
  }
};
