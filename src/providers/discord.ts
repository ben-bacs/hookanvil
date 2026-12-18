import {
  deriveEd25519KeyPair,
  getHeader,
  signEd25519,
  validateTimestamp,
  verifyEd25519
} from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const discordProvider: ProviderPlugin = {
  id: 'discord',
  name: 'Discord',
  description: 'Bot Interactions endpoint with real Ed25519 signatures',
  docsUrl: 'https://discord.com/developers/docs/interactions/receiving-and-responding#security-and-authorization',
  defaultSecret: 'hookanvil-discord-ed25519-test-seed',
  signatureHeader: 'X-Signature-Ed25519',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'Ed25519 (hex over <ts><rawBody>)',
  events: [
    {
      name: 'interaction.ping',
      description: 'Discord endpoint verification PING (type 1)',
      samplePayload: {
        id: '123456789012345678',
        application_id: '987654321098765432',
        type: 1,
        token: 'test_interaction_token',
        version: 1
      }
    },
    {
      name: 'interaction.command',
      description: 'Slash command invocation (type 2)',
      samplePayload: {
        id: '123456789012345679',
        application_id: '987654321098765432',
        type: 2,
        guild_id: '111111111111111111',
        channel_id: '222222222222222222',
        data: {
          name: 'status',
          type: 1,
          options: [{ name: 'service', type: 3, value: 'api' }]
        },
        version: 1
      }
    }
  ],
  sign({ rawBody, secret, timestamp }) {
    const message = `${timestamp}${rawBody}`;
    const { signatureHex, publicKeyHex } = signEd25519(secret, message);
    return {
      headers: {
        'X-Signature-Ed25519': signatureHex,
        'X-Signature-Timestamp': String(timestamp)
      },
      meta: {
        publicKey: publicKeyHex
      }
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    const sigHeader = getHeader(headers, 'x-signature-ed25519');
    const tsHeader = getHeader(headers, 'x-signature-timestamp');
    if (!sigHeader || !tsHeader) {
      return {
        valid: false,
        provider: 'discord',
        reason: 'Missing X-Signature-Ed25519 or X-Signature-Timestamp header'
      };
    }
    const timestamp = Number(tsHeader);
    const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
    if (!tsCheck.valid) {
      return { valid: false, provider: 'discord', reason: tsCheck.reason, timestamp, signatureHeader: sigHeader };
    }
    // Accept either a 64-char public key hex directly or derive public key from seed/secret
    const publicKeyHex = deriveEd25519KeyPair(secret).publicKeyHex;
    const valid = verifyEd25519(publicKeyHex, `${tsHeader}${rawBody}`, sigHeader);
    return valid
      ? { valid: true, provider: 'discord', timestamp, signatureHeader: sigHeader }
      : {
          valid: false,
          provider: 'discord',
          reason: `Ed25519 signature verification failed (expected publicKey: ${publicKeyHex.slice(0, 16)}...)`,
          timestamp,
          signatureHeader: sigHeader
        };
  }
};
