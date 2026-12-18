import { getHeader, hmacBase64, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export function computeTwilioSignature(
  url: string,
  params: Record<string, string>,
  authToken: string
): string {
  const sortedKeys = Object.keys(params).sort();
  let data = url;
  for (const key of sortedKeys) {
    data += key + (params[key] ?? '');
  }
  return hmacBase64('sha1', authToken, data);
}

function serializeForm(payload: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(payload)) {
    params.append(key, value === undefined || value === null ? '' : String(value));
  }
  return params.toString();
}

function parseForm(rawBody: string): Record<string, string> {
  const params = new URLSearchParams(rawBody);
  const out: Record<string, string> = {};
  params.forEach((value, key) => {
    out[key] = value;
  });
  return out;
}

export const twilioProvider: ProviderPlugin = {
  id: 'twilio',
  name: 'Twilio',
  description: 'Inbound SMS & voice call status webhooks (form-urlencoded)',
  docsUrl: 'https://www.twilio.com/docs/usage/webhooks/webhooks-security',
  defaultSecret: 'twilio_test_auth_token_hookanvil',
  signatureHeader: 'X-Twilio-Signature',
  supportsTimestamp: false,
  contentType: 'application/x-www-form-urlencoded',
  algorithmLabel: 'HMAC-SHA1 (base64 over url+sorted params)',
  serializeBody: serializeForm,
  events: [
    {
      name: 'sms.received',
      description: 'Inbound SMS message received',
      samplePayload: {
        MessageSid: 'SM1234567890abcdef1234567890abcdef',
        AccountSid: 'AC_TEST_HOOKANVIL_ACCOUNT_SID',
        From: '+15551234567',
        To: '+15557654321',
        Body: 'Hello from HookAnvil!',
        NumMedia: '0'
      }
    },
    {
      name: 'call.status',
      description: 'Voice call status callback',
      samplePayload: {
        CallSid: 'CA1234567890abcdef1234567890abcdef',
        AccountSid: 'AC_TEST_HOOKANVIL_ACCOUNT_SID',
        From: '+15551234567',
        To: '+15557654321',
        CallStatus: 'completed',
        CallDuration: '42'
      }
    }
  ],
  sign({ rawBody, secret, url }) {
    const targetUrl = url ?? 'http://localhost:3000/api/webhooks/twilio';
    const params = parseForm(rawBody);
    const sig = computeTwilioSignature(targetUrl, params, secret);
    return {
      contentType: 'application/x-www-form-urlencoded',
      headers: {
        'X-Twilio-Signature': sig
      },
      meta: {
        signedUrl: targetUrl
      }
    };
  },
  verify({ rawBody, headers, secret, url }) {
    const header = getHeader(headers, 'x-twilio-signature');
    if (!header) {
      return { valid: false, provider: 'twilio', reason: 'Missing X-Twilio-Signature header' };
    }
    const targetUrl = url ?? 'http://localhost:3000/api/webhooks/twilio';
    const params = parseForm(rawBody);
    const expected = computeTwilioSignature(targetUrl, params, secret);
    const valid = timingSafeEqualStr(header, expected);
    return valid
      ? { valid: true, provider: 'twilio', signatureHeader: header }
      : {
          valid: false,
          provider: 'twilio',
          reason: `Twilio HMAC-SHA1 mismatch (computed for URL: ${targetUrl})`,
          signatureHeader: header
        };
  }
};
