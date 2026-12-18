import { getHeader, hmacBase64, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const shopifyProvider: ProviderPlugin = {
  id: 'shopify',
  name: 'Shopify',
  description: 'E-commerce orders, payments & refund webhooks',
  docsUrl: 'https://shopify.dev/docs/apps/build/webhooks/subscribe/https#step-5-verify-the-webhook',
  defaultSecret: 'shpss_test_hookanvil_shopify_secret',
  signatureHeader: 'X-Shopify-Hmac-Sha256',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (base64)',
  events: [
    {
      name: 'orders/create',
      description: 'New order created in store',
      samplePayload: {
        id: 820982911946154500,
        name: '#1001',
        email: 'buyer@example.com',
        total_price: '79.00',
        currency: 'USD',
        financial_status: 'pending',
        line_items: [{ id: 1, title: 'Mechanical Keycap Set', quantity: 1, price: '79.00' }]
      }
    },
    {
      name: 'orders/paid',
      description: 'Order payment captured',
      samplePayload: {
        id: 820982911946154500,
        name: '#1001',
        total_price: '79.00',
        currency: 'USD',
        financial_status: 'paid'
      }
    },
    {
      name: 'orders/cancelled',
      description: 'Order was cancelled',
      samplePayload: {
        id: 820982911946154500,
        name: '#1001',
        cancel_reason: 'customer',
        financial_status: 'voided'
      }
    },
    {
      name: 'refunds/create',
      description: 'Refund created against an order',
      samplePayload: {
        id: 709875399,
        order_id: 820982911946154500,
        note: 'Damaged box on arrival',
        transactions: [{ amount: '79.00', kind: 'refund', status: 'success' }]
      }
    }
  ],
  scenarios: [
    {
      name: 'order-fulfillment',
      description: 'orders/create -> orders/paid -> refunds/create',
      steps: [
        {
          event: 'orders/create',
          label: 'Order created',
          buildPayload: (ctx) => ({
            id: ctx.orderId,
            name: '#1042',
            total_price: '99.00',
            currency: 'USD',
            financial_status: 'pending'
          })
        },
        {
          event: 'orders/paid',
          label: 'Order paid',
          buildPayload: (ctx) => ({
            id: ctx.orderId,
            name: '#1042',
            total_price: '99.00',
            currency: 'USD',
            financial_status: 'paid'
          })
        },
        {
          event: 'refunds/create',
          label: 'Order refunded',
          buildPayload: (ctx) => ({
            id: ctx.refundId,
            order_id: ctx.orderId,
            transactions: [{ amount: '99.00', kind: 'refund', status: 'success' }]
          })
        }
      ]
    }
  ],
  sign({ eventName, rawBody, secret, eventId }) {
    const hmac = hmacBase64('sha256', secret, rawBody);
    return {
      headers: {
        'X-Shopify-Hmac-Sha256': hmac,
        'X-Shopify-Topic': eventName,
        'X-Shopify-Shop-Domain': 'hookanvil-demo.myshopify.com',
        'X-Shopify-Webhook-Id': eventId,
        'X-Shopify-API-Version': '2025-01'
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const header = getHeader(headers, 'x-shopify-hmac-sha256');
    if (!header) {
      return { valid: false, provider: 'shopify', reason: 'Missing X-Shopify-Hmac-Sha256 header' };
    }
    const expected = hmacBase64('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(header, expected);
    return valid
      ? { valid: true, provider: 'shopify', signatureHeader: header }
      : { valid: false, provider: 'shopify', reason: 'Shopify HMAC-SHA256 mismatch', signatureHeader: header };
  }
};
