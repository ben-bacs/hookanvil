import { getHeader, hmacHex, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const lemonSqueezyProvider: ProviderPlugin = {
  id: 'lemonsqueezy',
  name: 'Lemon Squeezy',
  description: 'Digital product orders & subscription webhooks',
  docsUrl: 'https://docs.lemonsqueezy.com/help/webhooks#signing-requests',
  defaultSecret: 'ls_test_hookanvil_secret',
  signatureHeader: 'X-Signature',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (hex)',
  events: [
    {
      name: 'order_created',
      description: 'Customer placed a new order',
      samplePayload: {
        meta: { event_name: 'order_created', test_mode: true },
        data: {
          type: 'orders',
          id: '1001',
          attributes: {
            user_email: 'buyer@example.com',
            currency: 'USD',
            total: 3900,
            status: 'paid'
          }
        }
      }
    },
    {
      name: 'subscription_created',
      description: 'Recurring subscription created',
      samplePayload: {
        meta: { event_name: 'subscription_created', test_mode: true },
        data: {
          type: 'subscriptions',
          id: '2001',
          attributes: {
            user_email: 'buyer@example.com',
            product_name: 'Pro Plan',
            status: 'active'
          }
        }
      }
    },
    {
      name: 'subscription_cancelled',
      description: 'Subscription was cancelled',
      samplePayload: {
        meta: { event_name: 'subscription_cancelled', test_mode: true },
        data: {
          type: 'subscriptions',
          id: '2001',
          attributes: {
            user_email: 'buyer@example.com',
            status: 'cancelled'
          }
        }
      }
    }
  ],
  sign({ eventName, rawBody, secret }) {
    return {
      headers: {
        'X-Signature': hmacHex('sha256', secret, rawBody),
        'X-Event-Name': eventName
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const header = getHeader(headers, 'x-signature');
    if (!header) {
      return { valid: false, provider: 'lemonsqueezy', reason: 'Missing X-Signature header' };
    }
    const expected = hmacHex('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(header, expected);
    return valid
      ? { valid: true, provider: 'lemonsqueezy', signatureHeader: header }
      : { valid: false, provider: 'lemonsqueezy', reason: 'Lemon Squeezy HMAC-SHA256 mismatch', signatureHeader: header };
  }
};
