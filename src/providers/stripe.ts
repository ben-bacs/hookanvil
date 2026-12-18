import { getHeader, hmacHex, timingSafeEqualStr, validateTimestamp } from '../core/sign.js';
import type { ProviderPlugin, ScenarioContext } from '../core/types.js';

function makeStripeEvent(
  eventName: string,
  obj: Record<string, unknown>,
  ctx?: Partial<ScenarioContext>
): Record<string, unknown> {
  const ts = ctx?.timestamp ?? Math.floor(Date.now() / 1000);
  return {
    id: `evt_test_${ts}`,
    object: 'event',
    api_version: '2025-01-27.acacia',
    created: ts,
    type: eventName,
    livemode: false,
    pending_webhooks: 1,
    data: {
      object: obj
    }
  };
}

export const stripeProvider: ProviderPlugin = {
  id: 'stripe',
  name: 'Stripe',
  description: 'Payments, checkout sessions, subscriptions & invoices',
  docsUrl: 'https://docs.stripe.com/webhooks/signatures',
  defaultSecret: 'whsec_test_hookanvil_stripe_secret',
  signatureHeader: 'Stripe-Signature',
  supportsTimestamp: true,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (t=<ts>,v1=<hex>)',
  events: [
    {
      name: 'checkout.session.completed',
      description: 'Customer completed a Stripe Checkout session',
      samplePayload: makeStripeEvent('checkout.session.completed', {
        id: 'cs_test_a1b2c3d4',
        object: 'checkout.session',
        amount_total: 4900,
        currency: 'usd',
        customer: 'cus_test_1234',
        customer_email: 'ada@example.com',
        mode: 'subscription',
        payment_status: 'paid',
        status: 'complete',
        subscription: 'sub_test_1234'
      })
    },
    {
      name: 'payment_intent.succeeded',
      description: 'Payment intent was successfully charged',
      samplePayload: makeStripeEvent('payment_intent.succeeded', {
        id: 'pi_test_1234',
        object: 'payment_intent',
        amount: 2900,
        currency: 'usd',
        customer: 'cus_test_1234',
        status: 'succeeded'
      })
    },
    {
      name: 'payment_intent.payment_failed',
      description: 'Payment intent failed (card declined, insufficient funds)',
      samplePayload: makeStripeEvent('payment_intent.payment_failed', {
        id: 'pi_test_1234',
        object: 'payment_intent',
        amount: 2900,
        currency: 'usd',
        customer: 'cus_test_1234',
        status: 'requires_payment_method',
        last_payment_error: {
          code: 'card_declined',
          message: 'Your card was declined.'
        }
      })
    },
    {
      name: 'customer.subscription.created',
      description: 'New recurring subscription created',
      samplePayload: makeStripeEvent('customer.subscription.created', {
        id: 'sub_test_1234',
        object: 'subscription',
        customer: 'cus_test_1234',
        status: 'active',
        currency: 'usd',
        items: { data: [{ price: { id: 'price_pro_monthly', unit_amount: 4900 } }] }
      })
    },
    {
      name: 'invoice.paid',
      description: 'Invoice payment succeeded',
      samplePayload: makeStripeEvent('invoice.paid', {
        id: 'in_test_1234',
        object: 'invoice',
        customer: 'cus_test_1234',
        subscription: 'sub_test_1234',
        amount_paid: 4900,
        currency: 'usd',
        status: 'paid'
      })
    },
    {
      name: 'invoice.payment_failed',
      description: 'Subscription renewal invoice failed',
      samplePayload: makeStripeEvent('invoice.payment_failed', {
        id: 'in_test_1234',
        object: 'invoice',
        customer: 'cus_test_1234',
        subscription: 'sub_test_1234',
        amount_due: 4900,
        attempt_count: 1,
        currency: 'usd',
        status: 'open'
      })
    },
    {
      name: 'customer.subscription.deleted',
      description: 'Subscription canceled and ended',
      samplePayload: makeStripeEvent('customer.subscription.deleted', {
        id: 'sub_test_1234',
        object: 'subscription',
        customer: 'cus_test_1234',
        status: 'canceled'
      })
    }
  ],
  scenarios: [
    {
      name: 'subscription-lifecycle',
      description: 'checkout.session.completed -> customer.subscription.created -> invoice.paid -> customer.subscription.deleted',
      steps: [
        {
          event: 'checkout.session.completed',
          label: 'Checkout completed',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'checkout.session.completed',
              {
                id: ctx.sessionId,
                object: 'checkout.session',
                customer: ctx.customerId,
                subscription: ctx.subscriptionId,
                amount_total: 4900,
                currency: 'usd',
                mode: 'subscription',
                payment_status: 'paid',
                status: 'complete'
              },
              ctx
            )
        },
        {
          event: 'customer.subscription.created',
          label: 'Subscription created',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'customer.subscription.created',
              {
                id: ctx.subscriptionId,
                object: 'subscription',
                customer: ctx.customerId,
                status: 'active',
                currency: 'usd'
              },
              ctx
            )
        },
        {
          event: 'invoice.paid',
          label: 'Initial invoice paid',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'invoice.paid',
              {
                id: ctx.invoiceId,
                object: 'invoice',
                customer: ctx.customerId,
                subscription: ctx.subscriptionId,
                amount_paid: 4900,
                currency: 'usd',
                status: 'paid'
              },
              ctx
            )
        },
        {
          event: 'customer.subscription.deleted',
          label: 'Subscription canceled',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'customer.subscription.deleted',
              {
                id: ctx.subscriptionId,
                object: 'subscription',
                customer: ctx.customerId,
                status: 'canceled'
              },
              ctx
            )
        }
      ]
    },
    {
      name: 'payment-failure-recovery',
      description: 'invoice.payment_failed -> payment_intent.payment_failed -> invoice.paid',
      steps: [
        {
          event: 'invoice.payment_failed',
          label: 'Renewal failed',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'invoice.payment_failed',
              {
                id: ctx.invoiceId,
                object: 'invoice',
                customer: ctx.customerId,
                subscription: ctx.subscriptionId,
                amount_due: 4900,
                attempt_count: 1,
                currency: 'usd',
                status: 'open'
              },
              ctx
            )
        },
        {
          event: 'payment_intent.payment_failed',
          label: 'Retry declined',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'payment_intent.payment_failed',
              {
                id: ctx.paymentIntentId,
                object: 'payment_intent',
                customer: ctx.customerId,
                amount: 4900,
                currency: 'usd',
                status: 'requires_payment_method'
              },
              ctx
            )
        },
        {
          event: 'invoice.paid',
          label: 'Recovery payment succeeded',
          buildPayload: (ctx) =>
            makeStripeEvent(
              'invoice.paid',
              {
                id: ctx.invoiceId,
                object: 'invoice',
                customer: ctx.customerId,
                subscription: ctx.subscriptionId,
                amount_paid: 4900,
                currency: 'usd',
                status: 'paid'
              },
              ctx
            )
        }
      ]
    }
  ],
  sign({ rawBody, secret, timestamp }) {
    const signedPayload = `${timestamp}.${rawBody}`;
    const sig = hmacHex('sha256', secret, signedPayload);
    return {
      headers: {
        'Stripe-Signature': `t=${timestamp},v1=${sig}`
      }
    };
  },
  verify({ rawBody, headers, secret, toleranceSeconds, now }) {
    const header = getHeader(headers, 'stripe-signature');
    if (!header) {
      return { valid: false, provider: 'stripe', reason: 'Missing Stripe-Signature header' };
    }
    const parts = header.split(',').map((p) => p.trim());
    let timestamp: number | undefined;
    const signatures: string[] = [];
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const key = part.slice(0, idx);
      const value = part.slice(idx + 1);
      if (key === 't') {
        timestamp = Number(value);
      } else if (key === 'v1') {
        signatures.push(value);
      }
    }
    if (timestamp === undefined || signatures.length === 0) {
      return {
        valid: false,
        provider: 'stripe',
        reason: 'Malformed Stripe-Signature header (expected t=<ts>,v1=<hex>)',
        signatureHeader: header
      };
    }
    const tsCheck = validateTimestamp(timestamp, toleranceSeconds, now);
    if (!tsCheck.valid) {
      return {
        valid: false,
        provider: 'stripe',
        reason: tsCheck.reason,
        timestamp,
        signatureHeader: header
      };
    }
    const expected = hmacHex('sha256', secret, `${timestamp}.${rawBody}`);
    const matched = signatures.some((sig) => timingSafeEqualStr(sig, expected));
    return matched
      ? { valid: true, provider: 'stripe', timestamp, signatureHeader: header }
      : {
          valid: false,
          provider: 'stripe',
          reason: 'Signature digest mismatch',
          timestamp,
          signatureHeader: header
        };
  },
  corruptSignature(headers) {
    const next = { ...headers };
    const sig = next['Stripe-Signature'];
    if (sig) {
      const flipped = sig.endsWith('0') ? sig.slice(0, -1) + '1' : sig.slice(0, -1) + '0';
      next['Stripe-Signature'] = flipped;
    }
    return next;
  }
};
