import { getHeader, hmacHex, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const razorpayProvider: ProviderPlugin = {
  id: 'razorpay',
  name: 'Razorpay',
  description: 'Razorpay payment, order, and subscription webhooks (HMAC-SHA256 hex)',
  docsUrl: 'https://razorpay.com/docs/webhooks/validate-test/',
  defaultSecret: 'rzp_test_webhook_secret_123456',
  signatureHeader: 'X-Razorpay-Signature',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (hex)',
  events: [
    {
      name: 'payment.captured',
      description: 'A payment was successfully captured',
      samplePayload: {
        entity: 'event',
        account_id: 'acc_test_001',
        event: 'payment.captured',
        contains: ['payment'],
        payload: {
          payment: {
            entity: {
              id: 'pay_test_001',
              order_id: 'order_test_001',
              amount: 50000,
              currency: 'INR',
              status: 'captured',
              method: 'card'
            }
          }
        }
      }
    },
    {
      name: 'payment.failed',
      description: 'A payment attempt failed',
      samplePayload: {
        entity: 'event',
        account_id: 'acc_test_001',
        event: 'payment.failed',
        contains: ['payment'],
        payload: {
          payment: {
            entity: {
              id: 'pay_test_002',
              order_id: 'order_test_002',
              amount: 50000,
              currency: 'INR',
              status: 'failed',
              error_code: 'BAD_REQUEST_ERROR',
              error_description: 'Payment failed at issuer bank'
            }
          }
        }
      }
    },
    {
      name: 'order.paid',
      description: 'An order has been paid in full',
      samplePayload: {
        entity: 'event',
        account_id: 'acc_test_001',
        event: 'order.paid',
        contains: ['payment', 'order'],
        payload: {
          order: {
            entity: {
              id: 'order_test_001',
              amount: 50000,
              amount_paid: 50000,
              currency: 'INR',
              status: 'paid'
            }
          }
        }
      }
    },
    {
      name: 'subscription.charged',
      description: 'A recurring subscription charge succeeded',
      samplePayload: {
        entity: 'event',
        account_id: 'acc_test_001',
        event: 'subscription.charged',
        contains: ['subscription', 'payment'],
        payload: {
          subscription: {
            entity: {
              id: 'sub_test_001',
              plan_id: 'plan_test_001',
              status: 'active',
              paid_count: 3
            }
          }
        }
      }
    }
  ],
  sign({ rawBody, secret, eventId }) {
    const signature = hmacHex('sha256', secret, rawBody);
    return {
      headers: {
        'X-Razorpay-Signature': signature,
        'X-Razorpay-Event-Id': eventId
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const signature = getHeader(headers, 'x-razorpay-signature');
    if (!signature) {
      return {
        valid: false,
        provider: 'razorpay',
        reason: 'Missing X-Razorpay-Signature header'
      };
    }
    const expected = hmacHex('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(signature, expected);
    return valid
      ? { valid: true, provider: 'razorpay', signatureHeader: signature }
      : {
          valid: false,
          provider: 'razorpay',
          reason: 'HMAC-SHA256 digest mismatch',
          signatureHeader: signature
        };
  }
};
