import {
  decodeSvixSecret,
  getHeader,
  hmacBase64,
  timingSafeEqualStr,
  validateTimestamp
} from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export function signSvixHeaders(
  rawBody: string,
  secret: string,
  timestamp: number,
  eventId: string,
  prefix: 'svix' | 'webhook' = 'svix'
): Record<string, string> {
  const key = decodeSvixSecret(secret);
  const toSign = `${eventId}.${timestamp}.${rawBody}`;
  const sig = hmacBase64('sha256', key, toSign);
  return {
    [`${prefix}-id`]: eventId,
    [`${prefix}-timestamp`]: String(timestamp),
    [`${prefix}-signature`]: `v1,${sig}`
  };
}

export function verifySvixHeaders(
  providerId: string,
  rawBody: string,
  headers: Record<string, string | string[] | undefined>,
  secret: string,
  prefix: 'svix' | 'webhook' = 'svix',
  toleranceSeconds?: number,
  now?: number
) {
  const id = getHeader(headers, `${prefix}-id`);
  const tsHeader = getHeader(headers, `${prefix}-timestamp`);
  const sigHeader = getHeader(headers, `${prefix}-signature`);

  if (!id || !tsHeader || !sigHeader) {
    return {
      valid: false,
      provider: providerId,
      reason: `Missing ${prefix}-id, ${prefix}-timestamp, or ${prefix}-signature header`
    };
  }

  const timestamp = Number(tsHeader);
  const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
  if (!tsCheck.valid) {
    return {
      valid: false,
      provider: providerId,
      reason: tsCheck.reason,
      timestamp,
      signatureHeader: sigHeader
    };
  }

  const key = decodeSvixSecret(secret);
  const expected = hmacBase64('sha256', key, `${id}.${tsHeader}.${rawBody}`);
  const candidates = sigHeader
    .split(' ')
    .map((part) => part.trim())
    .filter((part) => part.startsWith('v1,'))
    .map((part) => part.slice(3));

  if (candidates.length === 0) {
    return {
      valid: false,
      provider: providerId,
      reason: `No v1 signature found in ${prefix}-signature header`,
      timestamp,
      signatureHeader: sigHeader
    };
  }

  const matched = candidates.some((c) => timingSafeEqualStr(c, expected));
  return matched
    ? { valid: true, provider: providerId, timestamp, signatureHeader: sigHeader }
    : {
        valid: false,
        provider: providerId,
        reason: 'Svix HMAC-SHA256 signature mismatch',
        timestamp,
        signatureHeader: sigHeader
      };
}

export const clerkProvider: ProviderPlugin = {
  id: 'clerk',
  name: 'Clerk',
  description: 'Auth users, sessions & organization events (Svix-signed)',
  docsUrl: 'https://clerk.com/docs/integrations/webhooks/overview',
  defaultSecret: 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw',
  signatureHeader: 'svix-signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'Svix HMAC-SHA256 (v1,<base64>)',
  events: [
    {
      name: 'user.created',
      description: 'New user signed up',
      samplePayload: {
        type: 'user.created',
        object: 'event',
        timestamp: 1735689600000,
        data: {
          id: 'user_2abc123def456',
          first_name: 'Ada',
          last_name: 'Lovelace',
          email_addresses: [{ id: 'idn_1', email_address: 'ada@example.com' }]
        }
      }
    },
    {
      name: 'user.updated',
      description: 'User profile or email updated',
      samplePayload: {
        type: 'user.updated',
        object: 'event',
        timestamp: 1735689660000,
        data: {
          id: 'user_2abc123def456',
          first_name: 'Ada',
          last_name: 'Byron',
          email_addresses: [{ id: 'idn_1', email_address: 'ada@example.com' }]
        }
      }
    },
    {
      name: 'user.deleted',
      description: 'User account deleted',
      samplePayload: {
        type: 'user.deleted',
        object: 'event',
        data: { id: 'user_2abc123def456', deleted: true }
      }
    },
    {
      name: 'organizationMembership.created',
      description: 'User joined an organization',
      samplePayload: {
        type: 'organizationMembership.created',
        object: 'event',
        data: {
          id: 'orgmem_123',
          role: 'org:member',
          organization: { id: 'org_2xyz', name: 'Acme Inc' },
          public_user_data: { user_id: 'user_2abc123def456' }
        }
      }
    }
  ],
  scenarios: [
    {
      name: 'user-onboarding',
      description: 'user.created -> organizationMembership.created -> user.updated',
      steps: [
        {
          event: 'user.created',
          label: 'User created',
          buildPayload: (ctx) => ({
            type: 'user.created',
            object: 'event',
            timestamp: ctx.timestamp * 1000,
            data: {
              id: ctx.userId,
              first_name: 'Ada',
              last_name: 'Lovelace',
              email_addresses: [{ id: 'idn_1', email_address: 'ada@example.com' }]
            }
          })
        },
        {
          event: 'organizationMembership.created',
          label: 'Added to organization',
          buildPayload: (ctx) => ({
            type: 'organizationMembership.created',
            object: 'event',
            timestamp: (ctx.timestamp + 1) * 1000,
            data: {
              id: `orgmem_${ctx.deliveryPrefix}`,
              role: 'org:admin',
              organization: { id: ctx.orgId, name: 'Acme Inc' },
              public_user_data: { user_id: ctx.userId }
            }
          })
        },
        {
          event: 'user.updated',
          label: 'Profile completed',
          buildPayload: (ctx) => ({
            type: 'user.updated',
            object: 'event',
            timestamp: (ctx.timestamp + 2) * 1000,
            data: { id: ctx.userId, first_name: 'Ada', last_name: 'Lovelace', public_metadata: { onboarded: true } }
          })
        }
      ]
    }
  ],
  sign({ rawBody, secret, timestamp, eventId }) {
    return {
      headers: signSvixHeaders(rawBody, secret, timestamp, eventId, 'svix')
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    return verifySvixHeaders('clerk', rawBody, headers, secret, 'svix', toleranceSeconds, now);
  }
};
