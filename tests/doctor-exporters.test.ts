import { describe, expect, it } from 'vitest';
import { diagnoseDelivery, exportWebhook, getProvider, signWebhook } from '../src/index.js';

describe('Signature Doctor', () => {
  it('detects raw-body JSON re-serialization on 400 signature errors', () => {
    const req = signWebhook(getProvider('stripe'), 'payment_intent.succeeded');
    const findings = diagnoseDelivery({
      request: req,
      status: 400,
      responseBody: 'Webhook Error: No signatures found matching the expected signature for payload.'
    });
    expect(findings.some((f) => f.code === 'RAW_BODY_MISMATCH')).toBe(true);
  });

  it('adds Svix whsec_ base64 hint for Clerk/Resend/Standard', () => {
    const req = signWebhook(getProvider('clerk'), 'user.created');
    const findings = diagnoseDelivery({
      request: req,
      status: 401,
      responseBody: 'Invalid signature'
    });
    expect(findings.some((f) => f.code === 'WHSEC_PREFIX_HINT')).toBe(true);
  });

  it('explains Twilio URL canonicalization issues', () => {
    const req = signWebhook(getProvider('twilio'), 'sms.received');
    const findings = diagnoseDelivery({
      request: req,
      status: 403,
      responseBody: 'Invalid signature'
    });
    expect(findings.some((f) => f.code === 'TWILIO_URL_CANONICALIZATION')).toBe(true);
  });

  it('explains Discord Ed25519 public key verification', () => {
    const req = signWebhook(getProvider('discord'), 'interaction.ping');
    const findings = diagnoseDelivery({
      request: req,
      status: 401,
      responseBody: 'invalid request signature'
    });
    expect(findings.some((f) => f.code === 'DISCORD_ED25519_PUBKEY')).toBe(true);
  });

  it('diagnoses connection refused errors clearly', () => {
    const req = signWebhook(getProvider('github'), 'push');
    const findings = diagnoseDelivery({
      request: req,
      status: 0,
      responseBody: '',
      error: 'fetch failed: ECONNREFUSED'
    });
    expect(findings.some((f) => f.code === 'CONNECTION_REFUSED')).toBe(true);
  });
});

describe('Exporters', () => {
  it('exports curl, vitest, and pytest snippets', () => {
    const req = signWebhook(getProvider('stripe'), 'invoice.paid', {
      url: 'http://localhost:3000/api/webhooks/stripe'
    });

    const curl = exportWebhook(req, 'curl');
    expect(curl).toContain('curl -i -X POST');
    expect(curl).toContain('Stripe-Signature:');
    expect(curl).toContain('--data-raw');

    const vitest = exportWebhook(req, 'vitest', 'whsec_test');
    expect(vitest).toContain("from 'hookanvil'");
    expect(vitest).toContain("expect([400, 401, 403])");

    const pytest = exportWebhook(req, 'pytest');
    expect(pytest).toContain('import httpx');
    expect(pytest).toContain('def test_stripe_invoice_paid():');
  });
});
