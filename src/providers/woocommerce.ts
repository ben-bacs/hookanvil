import { getHeader, hmacBase64, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const woocommerceProvider: ProviderPlugin = {
  id: 'woocommerce',
  name: 'WooCommerce',
  description: 'WooCommerce store webhooks (HMAC-SHA256 base64)',
  docsUrl: 'https://woocommerce.com/document/webhooks/#delivery-payloads',
  defaultSecret: 'wc_test_webhook_secret_123456',
  signatureHeader: 'X-WC-Webhook-Signature',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (base64)',
  events: [
    {
      name: 'order.created',
      description: 'A new store order was created',
      samplePayload: {
        id: 1042,
        status: 'processing',
        currency: 'USD',
        total: '79.00',
        billing: {
          first_name: 'Alex',
          last_name: 'Rivera',
          email: 'alex@example.com'
        },
        line_items: [
          { id: 1, name: 'HookAnvil Pro License', quantity: 1, total: '79.00' }
        ]
      }
    },
    {
      name: 'order.updated',
      description: 'An existing order status or detail changed',
      samplePayload: {
        id: 1042,
        status: 'completed',
        currency: 'USD',
        total: '79.00',
        date_completed: '2026-12-23T12:00:00Z'
      }
    },
    {
      name: 'order.deleted',
      description: 'An order was moved to trash or deleted',
      samplePayload: {
        id: 1042,
        status: 'trash',
        currency: 'USD',
        total: '79.00'
      }
    }
  ],
  sign({ eventName, rawBody, secret, eventId }) {
    const signature = hmacBase64('sha256', secret, rawBody);
    return {
      headers: {
        'X-WC-Webhook-Signature': signature,
        'X-WC-Webhook-Topic': eventName,
        'X-WC-Webhook-Delivery-ID': eventId
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const signature = getHeader(headers, 'x-wc-webhook-signature');
    if (!signature) {
      return {
        valid: false,
        provider: 'woocommerce',
        reason: 'Missing X-WC-Webhook-Signature header'
      };
    }
    const expected = hmacBase64('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(signature, expected);
    return valid
      ? { valid: true, provider: 'woocommerce', signatureHeader: signature }
      : {
          valid: false,
          provider: 'woocommerce',
          reason: 'HMAC-SHA256 base64 digest mismatch',
          signatureHeader: signature
        };
  }
};
