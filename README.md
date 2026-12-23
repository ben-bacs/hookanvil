# HookAnvil

**Offline multi-provider webhook simulator, cryptographic signer, chaos tester & local Web Studio.**

**Zero ngrok. Zero cloud login. Zero vendor CLIs. Zero runtime dependencies.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Try_in_Browser-d9381e.svg)](https://ben-bacs.github.io/hookanvil/)
[![CI](https://img.shields.io/github/actions/workflow/status/ben-bacs/hookanvil/ci.yml?branch=main&label=CI)](https://github.com/ben-bacs/hookanvil/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![Node >=20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![Providers: 17](https://img.shields.io/badge/providers-17-3b82f6.svg)](#supported-providers)

**[Try the live interactive browser sandbox →](https://ben-bacs.github.io/hookanvil/)** *(real Web Crypto signatures, zero install)*

---

Every backend developer eventually fights the same webhook nightmare: juggling vendor-specific CLIs (`stripe listen`, `gh webhook`), spinning up `ngrok` tunnels, debugging raw-body HMAC mismatches, and shipping handlers that **never get tested against forged signatures, replay attacks, duplicate deliveries, or race conditions**.

**HookAnvil** fixes all of that in one command — offline, locally, and in CI.

```bash
# 1. Launch the offline Web Studio (includes a built-in demo sink — works in 5 seconds!)
npx hookanvil studio

# 2. Fire a spec-accurately signed webhook with full chaos testing
npx hookanvil fire stripe checkout.session.completed \
  --to http://localhost:3000/api/webhooks/stripe \
  --secret whsec_test_123 \
  --chaos
```

```text
Chaos Report — stripe:checkout.session.completed → http://localhost:3000/api/webhooks/stripe

  [PASS] Corrupted Signature              HTTP 401 (4.12ms)
  [PASS] Tampered Payload Body            HTTP 401 (2.87ms)
  [PASS] Expired Timestamp (Replay)       HTTP 401 (2.54ms)
  [PASS] Duplicate Delivery (Idempotency) 1st: 200, 2nd: 200 (5.31ms)
  [PASS] Out-of-Order Delivery            Newer: 200, Older: 200 (4.98ms)
  [PASS] Concurrent Burst (3x Race)       Statuses: 200, 200, 200 (6.40ms)

  Score: 100% (6/6 passed)
```

![HookAnvil Studio](docs/studio-preview.png)

---

## Why Developers Use HookAnvil

| Feature | What it solves |
| :--- | :--- |
| **17 Built-In Providers** | Spec-accurate cryptographic signing & verification (HMAC-SHA256, HMAC-SHA1, Svix base64 `whsec_`, static token, and real **Ed25519** for Discord) |
| **Chaos Mode (`--chaos`)** | One flag tests forged signatures, tampered bodies, replay attacks, duplicate idempotency, out-of-order events & 3× concurrent race bursts |
| **Lifecycle Scenarios** | Fires correlated multi-event chains (`checkout.session.completed` → `subscription.created` → `invoice.paid` → `subscription.deleted`) sharing consistent IDs |
| **Signature Doctor** | Automatically diagnoses why your endpoint rejected a webhook (JSON re-serialization, `whsec_` decoding, clock skew, Twilio URL mismatch, Discord pubkey) |
| **Offline Web Studio** | Zero-CDN localhost UI with live JSON editor, delivery history, 1-click replay, Chaos Score banner & a built-in demo sink (`strict`, `buggy-json`, `flaky`) |
| **Test Exporters** | Export any signed delivery as runnable `curl`, `Vitest`, or `pytest` code in one command |
| **Zero Runtime Deps** | Built strictly on Node.js built-ins (`node:crypto`, `node:http`, `node:fs`) — fast, auditable, tiny |

---

## Quickstart

### No-install CLI (`npx`)

```bash
# List all 17 providers, events, and scenarios
npx hookanvil list

# Launch the offline Web Studio on http://127.0.0.1:4173
npx hookanvil studio

# Start a local signature-verifying echo server on http://127.0.0.1:4040
npx hookanvil listen --provider stripe --secret whsec_test_123

# Run a correlated multi-event scenario
npx hookanvil scenario stripe subscription-lifecycle \
  --to http://localhost:3000/api/webhooks/stripe

# Export a signed webhook as curl, Vitest, or pytest
npx hookanvil export clerk user.created --format vitest
npx hookanvil export github pull_request.opened --format curl
npx hookanvil export shopify orders/create --format pytest

# Verify a signature right from the terminal
npx hookanvil verify github --body '{"ref":"refs/heads/main"}' --header "X-Hub-Signature-256: sha256=..."
```

### Programmatic SDK (TypeScript / Node.js ≥20)

```bash
npm install --save-dev hookanvil
```

```ts
import { getProvider, signWebhook, verifyWebhook, runChaosSuite, runScenario } from 'hookanvil';

// Sign & verify in unit tests (zero network)
const stripe = getProvider('stripe');
const signed = signWebhook(stripe, 'checkout.session.completed', {
  secret: 'whsec_test_123'
});

const check = verifyWebhook(stripe, {
  rawBody: signed.rawBody,
  headers: signed.headers,
  secret: 'whsec_test_123'
});
console.log(check.valid); // true

// Run chaos security checks in CI
const report = await runChaosSuite(stripe, 'payment_intent.succeeded', {
  to: 'http://127.0.0.1:3000/api/webhooks/stripe',
  secret: 'whsec_test_123'
});
if (report.failed > 0) process.exit(1);

// Run a correlated subscription lifecycle
await runScenario(stripe, 'subscription-lifecycle', {
  to: 'http://127.0.0.1:3000/api/webhooks/stripe',
  secret: 'whsec_test_123'
});
```

---

## Supported Providers

| Provider | ID | Signature Header | Algorithm | Scenarios |
| :--- | :--- | :--- | :--- | :--- |
| **Stripe** | `stripe` | `Stripe-Signature` | `HMAC-SHA256` (`t=<ts>,v1=<hex>`) | `subscription-lifecycle`, `payment-failure-recovery` |
| **GitHub** | `github` | `X-Hub-Signature-256` | `HMAC-SHA256` (`sha256=<hex>`) | `pr-lifecycle` |
| **GitLab** | `gitlab` | `X-Gitlab-Token` | Static secret token | — |
| **Clerk** | `clerk` | `svix-signature` | Svix `HMAC-SHA256` (`v1,<base64>`) | `user-onboarding` |
| **WorkOS** | `workos` | `WorkOS-Signature` | `HMAC-SHA256` (`t=<ts>, v1=<hex>`) | — |
| **Shopify** | `shopify` | `X-Shopify-Hmac-Sha256` | `HMAC-SHA256` (`base64`) | `order-fulfillment` |
| **WooCommerce** | `woocommerce` | `X-WC-Webhook-Signature` | `HMAC-SHA256` (`base64`) | — |
| **Razorpay** | `razorpay` | `X-Razorpay-Signature` | `HMAC-SHA256` (`hex`) | — |
| **Slack** | `slack` | `X-Slack-Signature` | `HMAC-SHA256` (`v0=<hex>`) | — |
| **Linear** | `linear` | `Linear-Signature` | `HMAC-SHA256` (`hex`) | — |
| **Sentry** | `sentry` | `Sentry-Hook-Signature` | `HMAC-SHA256` (`hex`) | — |
| **Paddle** | `paddle` | `Paddle-Signature` | `HMAC-SHA256` (`ts=<ts>;h1=<hex>`) | `subscription-lifecycle` |
| **Lemon Squeezy** | `lemonsqueezy` | `X-Signature` | `HMAC-SHA256` (`hex`) | — |
| **Resend** | `resend` | `svix-signature` | Svix `HMAC-SHA256` (`v1,<base64>`) | — |
| **Twilio** | `twilio` | `X-Twilio-Signature` | `HMAC-SHA1` (`base64` over URL + sorted form params) | — |
| **Discord** | `discord` | `X-Signature-Ed25519` | **Ed25519** (`hex` over `<ts><rawBody>`) | — |
| **Standard Webhooks** | `standard` | `webhook-signature` | Standard Webhooks `HMAC-SHA256` (`v1,<base64>`) | — |

Missing a provider? Adding one is a single self-contained plugin file in `src/providers/`. See [CONTRIBUTING.md](CONTRIBUTING.md)!

---

## Chaos Modes

| Mode | What HookAnvil Sends | Pass Expectation |
| :--- | :--- | :--- |
| `bad-signature` | Valid payload with corrupted signature header | Receiver rejects (`400`/`401`/`403`/`422`) |
| `tampered-body` | Signature computed on original body, payload mutated after signing | Receiver rejects (`400`/`401`/`403`/`422`) |
| `expired-timestamp` | Valid signature with timestamp 15 minutes in the past | Receiver rejects (`400`/`401`/`403`/`422`) |
| `duplicate` | Identical signed request & event ID delivered twice | Both return `2xx` (idempotent, no `500`) |
| `out-of-order` | Newer timestamp event sent before older timestamp event | Both handled without `5xx` crash |
| `concurrent` | 3 identical signed requests fired simultaneously via `Promise.all` | All 3 return `2xx` (race-safe idempotency) |

---

## Built-In Web Studio

Run `hookanvil studio` and open `http://127.0.0.1:4173`:

![HookAnvil Studio](docs/studio-preview.png)

- **100% offline** — zero external fonts, scripts, or CDNs
- **Built-in Demo Sink** with 3 modes to experience Signature Doctor immediately:
  - `strict` — properly verifies signatures and timestamp tolerance (scores **100%** in Chaos Mode)
  - `buggy-json` — simulates a vulnerable handler that forgets signature verification (caught instantly!)
  - `flaky` — simulates transient `500` errors for testing retries and replay
- **Live JSON payload editor**, **Delivery History**, **Signed Headers table**, **Signature Doctor**, **1-click Replay**, and **Export to `curl` / `Vitest` / `pytest`**

---

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

Try the included zero-dependency Stripe receiver example:

```bash
node examples/stripe-receiver/server.mjs
# In another terminal:
node dist/cli.js fire stripe checkout.session.completed --to http://localhost:3000/api/webhooks/stripe --chaos
```

---

## Contributing

Contributions are welcome — especially **new webhook provider plugins** (Postmark, Sentry, Intercom, PayPal, Adyen, Razorpay, WorkOS, Svix custom, Jira, GitLab, WooCommerce, Mailgun, etc.)!

Check out [CONTRIBUTING.md](CONTRIBUTING.md) and open a PR.

## License

[MIT](LICENSE)
