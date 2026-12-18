// Drop-in CI test example using HookAnvil SDK + Vitest.
// Zero ngrok, zero vendor CLIs, zero live API keys.

import { describe, expect, it } from 'vitest';
import { getProvider, runChaosSuite, runScenario, signWebhook, verifyWebhook } from 'hookanvil';

describe('Webhook CI Integration Example', () => {
  it('signs and verifies Clerk (Svix) webhooks offline', () => {
    const clerk = getProvider('clerk');
    const signed = signWebhook(clerk, 'user.created', {
      secret: 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw'
    });

    const result = verifyWebhook(clerk, {
      rawBody: signed.rawBody,
      headers: signed.headers,
      secret: 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw'
    });

    expect(result.valid).toBe(true);
  });

  // Uncomment and point at your local/CI test server URL:
  // it('passes full chaos suite', async () => {
  //   const report = await runChaosSuite(getProvider('stripe'), 'checkout.session.completed', {
  //     to: 'http://127.0.0.1:3000/api/webhooks/stripe'
  //   });
  //   expect(report.scorePercent).toBe(100);
  // });
  //
  // it('handles subscription lifecycle scenario', async () => {
  //   const report = await runScenario(getProvider('stripe'), 'subscription-lifecycle', {
  //     to: 'http://127.0.0.1:3000/api/webhooks/stripe'
  //   });
  //   expect(report.failed).toBe(0);
  // });
});
