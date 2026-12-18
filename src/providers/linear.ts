import { getHeader, hmacHex, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const linearProvider: ProviderPlugin = {
  id: 'linear',
  name: 'Linear',
  description: 'Issue & comment lifecycle webhooks',
  docsUrl: 'https://developers.linear.app/docs/graphql/webhooks#signature-verification',
  defaultSecret: 'lin_wh_test_hookanvil_secret',
  signatureHeader: 'Linear-Signature',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (hex)',
  events: [
    {
      name: 'Issue.create',
      description: 'New issue created in workspace',
      samplePayload: {
        action: 'create',
        type: 'Issue',
        createdAt: '2026-01-01T00:00:00.000Z',
        data: {
          id: 'iss_test_1',
          identifier: 'ENG-101',
          title: 'Add webhook replay protection',
          priority: 2,
          state: { name: 'Todo', type: 'unstarted' }
        }
      }
    },
    {
      name: 'Issue.update',
      description: 'Existing issue updated',
      samplePayload: {
        action: 'update',
        type: 'Issue',
        createdAt: '2026-01-01T00:05:00.000Z',
        data: {
          id: 'iss_test_1',
          identifier: 'ENG-101',
          title: 'Add webhook replay protection',
          state: { name: 'Done', type: 'completed' }
        },
        updatedFrom: { stateId: 'state_todo' }
      }
    },
    {
      name: 'Comment.create',
      description: 'Comment posted on an issue',
      samplePayload: {
        action: 'create',
        type: 'Comment',
        createdAt: '2026-01-01T00:02:00.000Z',
        data: {
          id: 'cmt_test_1',
          issueId: 'iss_test_1',
          body: 'Shipped and verified with HookAnvil chaos mode!'
        }
      }
    }
  ],
  sign({ eventName, rawBody, secret, eventId }) {
    const [eventType] = eventName.split('.');
    const sig = hmacHex('sha256', secret, rawBody);
    return {
      headers: {
        'Linear-Signature': sig,
        'Linear-Event': eventType ?? eventName,
        'Linear-Delivery': eventId
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const header = getHeader(headers, 'linear-signature');
    if (!header) {
      return { valid: false, provider: 'linear', reason: 'Missing Linear-Signature header' };
    }
    const expected = hmacHex('sha256', secret, rawBody);
    const valid = timingSafeEqualStr(header, expected);
    return valid
      ? { valid: true, provider: 'linear', signatureHeader: header }
      : { valid: false, provider: 'linear', reason: 'Linear HMAC-SHA256 mismatch', signatureHeader: header };
  }
};
