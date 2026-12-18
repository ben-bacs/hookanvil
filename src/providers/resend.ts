import { signSvixHeaders, verifySvixHeaders } from './clerk.js';
import type { ProviderPlugin } from '../core/types.js';

export const resendProvider: ProviderPlugin = {
  id: 'resend',
  name: 'Resend',
  description: 'Transactional email delivery & bounce events (Svix-signed)',
  docsUrl: 'https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests',
  defaultSecret: 'whsec_UmVzZW5kVGVzdFNlY3JldEhvb2tBbnZpbA==',
  signatureHeader: 'svix-signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'Svix HMAC-SHA256 (v1,<base64>)',
  events: [
    {
      name: 'email.sent',
      description: 'Email accepted by Resend for sending',
      samplePayload: {
        type: 'email.sent',
        created_at: '2026-01-01T00:00:00.000Z',
        data: {
          email_id: 're_test_123',
          from: 'HookAnvil <no-reply@example.com>',
          to: ['dev@example.com'],
          subject: 'Welcome aboard'
        }
      }
    },
    {
      name: 'email.delivered',
      description: 'Email successfully delivered to recipient inbox',
      samplePayload: {
        type: 'email.delivered',
        created_at: '2026-01-01T00:00:03.000Z',
        data: {
          email_id: 're_test_123',
          from: 'HookAnvil <no-reply@example.com>',
          to: ['dev@example.com'],
          subject: 'Welcome aboard'
        }
      }
    },
    {
      name: 'email.bounced',
      description: 'Recipient mail server permanently bounced the message',
      samplePayload: {
        type: 'email.bounced',
        created_at: '2026-01-01T00:00:05.000Z',
        data: {
          email_id: 're_test_123',
          to: ['invalid@example.com'],
          bounce: { type: 'Permanent', message: 'Mailbox does not exist' }
        }
      }
    }
  ],
  sign({ rawBody, secret, timestamp, eventId }) {
    return {
      headers: signSvixHeaders(rawBody, secret, timestamp, eventId, 'svix')
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    return verifySvixHeaders('resend', rawBody, headers, secret, 'svix', toleranceSeconds, now);
  }
};
