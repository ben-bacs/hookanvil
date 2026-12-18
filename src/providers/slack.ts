import { getHeader, hmacHex, timingSafeEqualStr, validateTimestamp } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const slackProvider: ProviderPlugin = {
  id: 'slack',
  name: 'Slack',
  description: 'Events API, mentions, channels & URL verification',
  docsUrl: 'https://api.slack.com/authentication/verifying-requests-from-slack',
  defaultSecret: '8f742231b10e8888abcd99yyyzzz85a5',
  signatureHeader: 'X-Slack-Signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (v0=<hex>)',
  events: [
    {
      name: 'url_verification',
      description: 'Slack Events API endpoint challenge handshake',
      samplePayload: {
        token: 'verification_token_example',
        challenge: '3eZbrw1aBm2rZgRNFdxV2595E9CY3gmdALWMmHkvFXO7tYXAYM8P',
        type: 'url_verification'
      }
    },
    {
      name: 'app_mention',
      description: 'Bot was @mentioned in a channel',
      samplePayload: {
        token: 'verification_token_example',
        team_id: 'T0001',
        type: 'event_callback',
        event_id: 'Ev08MBUGKT',
        event: {
          type: 'app_mention',
          user: 'U061F7AUR',
          text: '<@U0LAN0Z89> deploy status?',
          channel: 'C0LAN2Q65',
          ts: '1735689600.000200'
        }
      }
    },
    {
      name: 'message.channels',
      description: 'New message posted in a public channel',
      samplePayload: {
        token: 'verification_token_example',
        team_id: 'T0001',
        type: 'event_callback',
        event_id: 'Ev08MSG001',
        event: {
          type: 'message',
          channel_type: 'channel',
          user: 'U061F7AUR',
          text: 'Hello from HookAnvil!',
          channel: 'C0LAN2Q65',
          ts: '1735689605.000100'
        }
      }
    }
  ],
  sign({ rawBody, secret, timestamp }) {
    const baseString = `v0:${timestamp}:${rawBody}`;
    const sig = hmacHex('sha256', secret, baseString);
    return {
      headers: {
        'X-Slack-Request-Timestamp': String(timestamp),
        'X-Slack-Signature': `v0=${sig}`
      }
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    const tsHeader = getHeader(headers, 'x-slack-request-timestamp');
    const sigHeader = getHeader(headers, 'x-slack-signature');
    if (!tsHeader || !sigHeader) {
      return {
        valid: false,
        provider: 'slack',
        reason: 'Missing X-Slack-Request-Timestamp or X-Slack-Signature header'
      };
    }
    const timestamp = Number(tsHeader);
    const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
    if (!tsCheck.valid) {
      return {
        valid: false,
        provider: 'slack',
        reason: tsCheck.reason,
        timestamp,
        signatureHeader: sigHeader
      };
    }
    const expected = `v0=${hmacHex('sha256', secret, `v0:${tsHeader}:${rawBody}`)}`;
    const valid = timingSafeEqualStr(sigHeader, expected);
    return valid
      ? { valid: true, provider: 'slack', timestamp, signatureHeader: sigHeader }
      : {
          valid: false,
          provider: 'slack',
          reason: 'Slack v0 HMAC-SHA256 mismatch',
          timestamp,
          signatureHeader: sigHeader
        };
  }
};
