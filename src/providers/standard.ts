import { signSvixHeaders, verifySvixHeaders } from './clerk.js';
import type { ProviderPlugin } from '../core/types.js';

export const standardProvider: ProviderPlugin = {
  id: 'standard',
  name: 'Standard Webhooks',
  description: 'Open Standard Webhooks spec (webhook-id/timestamp/signature)',
  docsUrl: 'https://www.standardwebhooks.com/',
  defaultSecret: 'whsec_C2FVsBQIhrscChlQIMV+b5sSYspob7oD',
  signatureHeader: 'webhook-signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'Standard Webhooks HMAC-SHA256 (v1,<base64>)',
  events: [
    {
      name: 'event.created',
      description: 'Generic Standard Webhooks event payload',
      samplePayload: {
        type: 'event.created',
        timestamp: '2026-01-01T00:00:00.000Z',
        data: {
          id: 'obj_test_123',
          message: 'Hello from Standard Webhooks via HookAnvil'
        }
      }
    },
    {
      name: 'resource.updated',
      description: 'Generic resource updated event',
      samplePayload: {
        type: 'resource.updated',
        timestamp: '2026-01-01T00:05:00.000Z',
        data: {
          id: 'obj_test_123',
          changes: { status: 'active' }
        }
      }
    }
  ],
  sign({ rawBody, secret, timestamp, eventId }) {
    return {
      headers: signSvixHeaders(rawBody, secret, timestamp, eventId, 'webhook')
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    return verifySvixHeaders('standard', rawBody, headers, secret, 'webhook', toleranceSeconds, now);
  }
};
