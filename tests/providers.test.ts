import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  deriveEd25519KeyPair,
  getHeader,
  getProvider,
  listProviders,
  registerProvider,
  signWebhook,
  verifyWebhook
} from '../src/index.js';

describe('Webhook Providers (all 17)', () => {
  const providers = listProviders();

  it('registers all 17 built-in providers', () => {
    expect(providers.length).toBe(17);
    const ids = providers.map((p) => p.id);
    for (const expected of [
      'stripe',
      'github',
      'gitlab',
      'clerk',
      'workos',
      'shopify',
      'woocommerce',
      'razorpay',
      'slack',
      'linear',
      'sentry',
      'paddle',
      'lemonsqueezy',
      'resend',
      'twilio',
      'discord',
      'standard'
    ]) {
      expect(ids).toContain(expected);
    }
  });

  for (const provider of providers) {
    describe(`${provider.name} (${provider.id})`, () => {
      it('signs and verifies every event template cleanly', () => {
        const now = Math.floor(Date.now() / 1000);
        const url = `http://localhost:3000/api/webhooks/${provider.id}`;
        for (const ev of provider.events) {
          const signed = signWebhook(provider, ev.name, { timestamp: now, url });
          const result = verifyWebhook(provider, {
            rawBody: signed.rawBody,
            headers: signed.headers,
            url,
            now
          });
          expect(result.valid, `${provider.id}:${ev.name} failed: ${result.reason}`).toBe(true);
        }
      });

      if (provider.id !== 'gitlab') {
        it('rejects tampered payload body', () => {
          const now = Math.floor(Date.now() / 1000);
          const url = `http://localhost:3000/api/webhooks/${provider.id}`;
          const ev = provider.events[0]!;
          const signed = signWebhook(provider, ev.name, { timestamp: now, url });
          const tampered =
            provider.contentType === 'application/x-www-form-urlencoded'
              ? `${signed.rawBody}&Tampered=1`
              : `${signed.rawBody} `;
          const result = verifyWebhook(provider, {
            rawBody: tampered,
            headers: signed.headers,
            url,
            now
          });
          expect(result.valid).toBe(false);
        });
      }

      it('rejects wrong signing secret', () => {
        const now = Math.floor(Date.now() / 1000);
        const url = `http://localhost:3000/api/webhooks/${provider.id}`;
        const ev = provider.events[0]!;
        const signed = signWebhook(provider, ev.name, { timestamp: now, url });
        const result = verifyWebhook(provider, {
          rawBody: signed.rawBody,
          headers: signed.headers,
          secret: 'wrong_secret_value_123',
          url,
          now
        });
        expect(result.valid).toBe(false);
      });

      if (provider.supportsTimestamp) {
        it('rejects expired timestamps outside tolerance window', () => {
          const now = Math.floor(Date.now() / 1000);
          const ev = provider.events[0]!;
          const signed = signWebhook(provider, ev.name, { timestamp: now - 900 });
          const result = verifyWebhook(provider, {
            rawBody: signed.rawBody,
            headers: signed.headers,
            toleranceSeconds: 300,
            now
          });
          expect(result.valid).toBe(false);
          expect(result.reason).toMatch(/expired|skewed/i);
        });
      }
    });
  }

  it('matches official Stripe HMAC-SHA256 formula exactly', () => {
    const stripe = getProvider('stripe');
    const ts = 1700000000;
    const rawBody = '{"id":"evt_123","type":"payment_intent.succeeded"}';
    const secret = 'whsec_exact_vector';
    const expectedSig = createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex');

    const signed = signWebhook(stripe, 'payment_intent.succeeded', {
      secret,
      rawBody,
      timestamp: ts
    });

    expect(signed.headers['Stripe-Signature']).toBe(`t=${ts},v1=${expectedSig}`);
  });

  it('matches official Slack v0 HMAC-SHA256 formula exactly', () => {
    const slack = getProvider('slack');
    const ts = 1531420618;
    const rawBody = '{"type":"url_verification","challenge":"abc"}';
    const secret = '8f742231b10e8888abcd99yyyzzz85a5';
    const expectedSig = `v0=${createHmac('sha256', secret).update(`v0:${ts}:${rawBody}`).digest('hex')}`;

    const signed = signWebhook(slack, 'url_verification', {
      secret,
      rawBody,
      timestamp: ts
    });

    expect(signed.headers['X-Slack-Signature']).toBe(expectedSig);
    expect(signed.headers['X-Slack-Request-Timestamp']).toBe(String(ts));
  });

  it('matches official GitHub X-Hub-Signature-256 formula exactly', () => {
    const github = getProvider('github');
    const rawBody = '{"ref":"refs/heads/main"}';
    const secret = 'It\'s a Secret to Everybody';
    const expected = `sha256=${createHmac('sha256', secret).update(rawBody).digest('hex')}`;
    const signed = signWebhook(github, 'push', { secret, rawBody });
    expect(signed.headers['X-Hub-Signature-256']).toBe(expected);
  });

  it('verifies GitLab X-Gitlab-Token match, mismatch, and missing header', () => {
    const gitlab = getProvider('gitlab');
    const secret = 'glwh_vector_secret';
    const signed = signWebhook(gitlab, 'Push Hook', { secret });

    expect(signed.headers['X-Gitlab-Token']).toBe(secret);
    expect(signed.headers['X-Gitlab-Event']).toBe('Push Hook');
    expect(signed.headers['X-Gitlab-Event-UUID']).toMatch(/^[0-9a-f-]{36}$/i);
    expect(verifyWebhook(gitlab, { rawBody: signed.rawBody, headers: signed.headers, secret }).valid).toBe(true);
    expect(verifyWebhook(gitlab, { rawBody: signed.rawBody, headers: signed.headers, secret: 'wrong' }).valid).toBe(false);
    expect(verifyWebhook(gitlab, { rawBody: signed.rawBody, headers: {}, secret }).valid).toBe(false);
  });

  it('matches Sentry Sentry-Hook-Signature HMAC-SHA256 hex formula', () => {
    const sentry = getProvider('sentry');
    const rawBody = '{"action":"created"}';
    const secret = 'sentry_vector_secret';
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');

    const signed = signWebhook(sentry, 'issue.created', { secret, rawBody, timestamp: 1700000000 });
    expect(signed.headers['Sentry-Hook-Signature']).toBe(expected);
    expect(signed.headers['Sentry-Hook-Resource']).toBe('issue');
    expect(signed.headers['Sentry-Hook-Timestamp']).toBe('2023-11-14T22:13:20.000Z');
  });

  it('matches Razorpay X-Razorpay-Signature HMAC-SHA256 hex formula', () => {
    const razorpay = getProvider('razorpay');
    const rawBody = '{"event":"payment.captured"}';
    const secret = 'rzp_vector_secret';
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');

    const signed = signWebhook(razorpay, 'payment.captured', { secret, rawBody, eventId: 'evt_rzp_1' });
    expect(signed.headers['X-Razorpay-Signature']).toBe(expected);
    expect(signed.headers['X-Razorpay-Event-Id']).toBe('evt_rzp_1');
  });

  it('matches WooCommerce X-WC-Webhook-Signature HMAC-SHA256 base64 formula', () => {
    const wc = getProvider('woocommerce');
    const rawBody = '{"id":1042}';
    const secret = 'wc_vector_secret';
    const expected = createHmac('sha256', secret).update(rawBody).digest('base64');

    const signed = signWebhook(wc, 'order.created', { secret, rawBody, eventId: 'evt_wc_1' });
    expect(signed.headers['X-WC-Webhook-Signature']).toBe(expected);
    expect(signed.headers['X-WC-Webhook-Topic']).toBe('order.created');
    expect(signed.headers['X-WC-Webhook-Delivery-ID']).toBe('evt_wc_1');
  });

  it('matches WorkOS WorkOS-Signature HMAC-SHA256 t=<ts>, v1=<hex> formula and tolerance', () => {
    const workos = getProvider('workos');
    const ts = 1700000000;
    const rawBody = '{"event":"user.created"}';
    const secret = 'workos_vector_secret';
    const expected = createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex');

    const signed = signWebhook(workos, 'user.created', { secret, rawBody, timestamp: ts });
    expect(signed.headers['WorkOS-Signature']).toBe(`t=${ts}, v1=${expected}`);
    expect(
      verifyWebhook(workos, {
        rawBody,
        headers: signed.headers,
        secret,
        toleranceSeconds: 300,
        now: ts + 60
      }).valid
    ).toBe(true);
    expect(
      verifyWebhook(workos, {
        rawBody,
        headers: signed.headers,
        secret,
        toleranceSeconds: 300,
        now: ts + 900
      }).valid
    ).toBe(false);
  });

  it('matches official Standard Webhooks / Svix whsec_ base64 formula', () => {
    const clerk = getProvider('clerk');
    const secret = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw';
    const key = Buffer.from('MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw', 'base64');
    const ts = 1614265330;
    const eventId = 'msg_p5jXN8AQM9LWM0D4loKWxJek';
    const rawBody = '{"test": 2432232314}';
    const expected = `v1,${createHmac('sha256', key).update(`${eventId}.${ts}.${rawBody}`).digest('base64')}`;

    const signed = signWebhook(clerk, 'user.created', {
      secret,
      eventId,
      timestamp: ts,
      rawBody
    });

    expect(signed.headers['svix-signature']).toBe(expected);
  });

  it('matches official Twilio X-Twilio-Signature formula exactly', () => {
    const twilio = getProvider('twilio');
    const url = 'https://mycompany.com/myapp.php?foo=1&bar=2';
    const rawBody = 'Digits=1234&CallSid=CA1234567890ABCDE&To=%2B18005551212';
    const secret = '12345';
    const expected = createHmac('sha1', secret)
      .update(`${url}CallSidCA1234567890ABCDEDigits1234To+18005551212`)
      .digest('base64');

    const signed = signWebhook(twilio, 'sms.received', { secret, rawBody, url });
    expect(signed.headers['X-Twilio-Signature']).toBe(expected);
  });

  it('generates real verifiable Ed25519 signatures for Discord', () => {
    const discord = getProvider('discord');
    const seed = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
    const kp = deriveEd25519KeyPair(seed);
    const now = Math.floor(Date.now() / 1000);
    const signed = signWebhook(discord, 'interaction.ping', { secret: seed, timestamp: now });

    expect(signed.meta?.publicKey).toBe(kp.publicKeyHex);
    expect(signed.headers['X-Signature-Ed25519']).toMatch(/^[0-9a-f]{128}$/);
    const check = verifyWebhook(discord, {
      rawBody: signed.rawBody,
      headers: signed.headers,
      secret: seed,
      now
    });
    expect(check.valid).toBe(true);
  });

  it('supports custom provider registration via registerProvider()', () => {
    registerProvider({
      id: 'acme-custom',
      name: 'Acme Custom',
      description: 'Test plugin',
      docsUrl: 'https://example.com',
      defaultSecret: 'sec_acme',
      signatureHeader: 'X-Acme-Sig',
      supportsTimestamp: false,
      contentType: 'application/json',
      algorithmLabel: 'HMAC-SHA256',
      events: [{ name: 'ping', description: 'Ping', samplePayload: { ok: true } }],
      sign: ({ rawBody, secret }) => ({
        headers: { 'X-Acme-Sig': createHmac('sha256', secret).update(rawBody).digest('hex') }
      }),
      verify: ({ rawBody, headers, secret }) => {
        const sig = getHeader(headers, 'x-acme-sig');
        const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
        return { valid: sig === expected, provider: 'acme-custom' };
      }
    });

    const acme = getProvider('acme-custom');
    const signed = signWebhook(acme, 'ping');
    expect(verifyWebhook(acme, { rawBody: signed.rawBody, headers: signed.headers }).valid).toBe(true);
  });
});
