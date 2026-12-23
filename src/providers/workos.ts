import {
  getHeader,
  hmacHex,
  timingSafeEqualStr,
  validateTimestamp
} from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const workosProvider: ProviderPlugin = {
  id: 'workos',
  name: 'WorkOS',
  description: 'WorkOS SSO, Directory Sync, and user lifecycle webhooks',
  docsUrl: 'https://workos.com/docs/events/data-syncing/webhooks',
  defaultSecret: 'workos_test_webhook_secret_123456',
  signatureHeader: 'WorkOS-Signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (t=<ts>, v1=<hex>)',
  events: [
    {
      name: 'user.created',
      description: 'A new user record was created in WorkOS',
      samplePayload: {
        id: 'event_01TESTUSERCREATED',
        event: 'user.created',
        data: {
          object: 'user',
          id: 'user_01TESTUSER',
          email: 'ada@example.com',
          first_name: 'Ada',
          last_name: 'Lovelace',
          email_verified: true
        },
        created_at: '2026-12-23T12:00:00.000Z'
      }
    },
    {
      name: 'organization.created',
      description: 'A new enterprise organization was created',
      samplePayload: {
        id: 'event_01TESTORGCREATED',
        event: 'organization.created',
        data: {
          object: 'organization',
          id: 'org_01TESTORG',
          name: 'Acme Corporation',
          allow_profiles_outside_organization: false
        },
        created_at: '2026-12-23T12:00:00.000Z'
      }
    },
    {
      name: 'dsync.user.created',
      description: 'A directory user was provisioned via SCIM',
      samplePayload: {
        id: 'event_01TESTDSYNCUSER',
        event: 'dsync.user.created',
        data: {
          object: 'directory_user',
          id: 'directory_user_01TEST',
          directory_id: 'directory_01TEST',
          organization_id: 'org_01TESTORG',
          username: 'ada@acme.example',
          state: 'active'
        },
        created_at: '2026-12-23T12:00:00.000Z'
      }
    }
  ],
  sign({ rawBody, secret, timestamp }) {
    const sig = hmacHex('sha256', secret, `${timestamp}.${rawBody}`);
    return {
      headers: {
        'WorkOS-Signature': `t=${timestamp}, v1=${sig}`
      }
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    const header = getHeader(headers, 'workos-signature');
    if (!header) {
      return {
        valid: false,
        provider: 'workos',
        reason: 'Missing WorkOS-Signature header'
      };
    }

    const parts = header.split(',').map((part) => part.trim());
    let timestamp: number | undefined;
    const signatures: string[] = [];
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (key === 't') {
        timestamp = Number(value);
      } else if (key === 'v1') {
        signatures.push(value);
      }
    }

    if (timestamp === undefined || signatures.length === 0) {
      return {
        valid: false,
        provider: 'workos',
        reason: 'Malformed WorkOS-Signature header (expected t=<ts>, v1=<hex>)',
        signatureHeader: header
      };
    }

    const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
    if (!tsCheck.valid) {
      return {
        valid: false,
        provider: 'workos',
        reason: tsCheck.reason,
        timestamp,
        signatureHeader: header
      };
    }

    const expected = hmacHex('sha256', secret, `${timestamp}.${rawBody}`);
    const matched = signatures.some((sig) => timingSafeEqualStr(sig, expected));
    return matched
      ? { valid: true, provider: 'workos', timestamp, signatureHeader: header }
      : {
          valid: false,
          provider: 'workos',
          reason: 'Signature digest mismatch',
          timestamp,
          signatureHeader: header
        };
  },
  corruptSignature(headers) {
    const next = { ...headers };
    const sig = next['WorkOS-Signature'];
    if (sig) {
      next['WorkOS-Signature'] = sig.endsWith('0')
        ? sig.slice(0, -1) + '1'
        : sig.slice(0, -1) + '0';
    }
    return next;
  }
};
