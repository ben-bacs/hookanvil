import { getHeader, hmacHex, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

function sentryResource(eventName: string): string {
  const prefix = eventName.split('.')[0] ?? 'issue';
  return prefix;
}

export const sentryProvider: ProviderPlugin = {
  id: 'sentry',
  name: 'Sentry',
  description: 'Sentry internal integration webhook events (HMAC-SHA256 hex)',
  docsUrl:
    'https://docs.sentry.io/organization/integrations/integration-platform/webhooks/#sentry-hook-signature',
  defaultSecret: 'sentry_test_client_secret_123456',
  signatureHeader: 'Sentry-Hook-Signature',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (hex)',
  events: [
    {
      name: 'issue.created',
      description: 'A new error issue was created in Sentry',
      samplePayload: {
        action: 'created',
        data: {
          issue: {
            id: '1234567890',
            shortId: 'HOOKANVIL-1',
            title: 'TypeError: Cannot read properties of undefined',
            level: 'error',
            status: 'unresolved',
            project: { slug: 'hookanvil-api' }
          }
        },
        actor: { type: 'application', name: 'sentry' }
      }
    },
    {
      name: 'issue.resolved',
      description: 'An existing Sentry issue was resolved',
      samplePayload: {
        action: 'resolved',
        data: {
          issue: {
            id: '1234567890',
            shortId: 'HOOKANVIL-1',
            title: 'TypeError: Cannot read properties of undefined',
            level: 'error',
            status: 'resolved',
            project: { slug: 'hookanvil-api' }
          }
        },
        actor: { type: 'user', name: 'On-call Engineer' }
      }
    },
    {
      name: 'event_alert.triggered',
      description: 'An issue or metric alert rule fired',
      samplePayload: {
        action: 'triggered',
        data: {
          event: {
            event_id: 'evt_sentry_001',
            title: 'Spike in HTTP 500 responses',
            level: 'error',
            platform: 'node'
          },
          triggered_rule: 'High error rate alert'
        }
      }
    }
  ],
  sign({ eventName, rawBody, secret, timestamp }) {
    const signature = hmacHex('sha256', secret, rawBody);
    return {
      headers: {
        'Sentry-Hook-Signature': signature,
        'Sentry-Hook-Resource': sentryResource(eventName),
        'Sentry-Hook-Timestamp': new Date(timestamp * 1000).toISOString()
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const signature = getHeader(headers, 'sentry-hook-signature');
    if (!signature) {
      return {
        valid: false,
        provider: 'sentry',
        reason: 'Missing Sentry-Hook-Signature header'
      };
    }
    const expected = hmacHex('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(signature, expected);
    return valid
      ? { valid: true, provider: 'sentry', signatureHeader: signature }
      : {
          valid: false,
          provider: 'sentry',
          reason: 'HMAC-SHA256 digest mismatch',
          signatureHeader: signature
        };
  }
};
