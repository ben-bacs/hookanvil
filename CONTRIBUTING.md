# Contributing to HookAnvil

Thank you for helping make webhook testing painless for every developer!

## Adding a New Webhook Provider

Adding a provider takes ~10 minutes and requires **zero new dependencies**.

1. Create `src/providers/<provider-id>.ts` implementing `ProviderPlugin`:
   - `id`, `name`, `description`, `docsUrl`
   - `defaultSecret` (clearly fake test secret!)
   - `signatureHeader`, `supportsTimestamp`, `contentType`, `algorithmLabel`
   - `events`: 2–5 realistic event templates with `samplePayload`
   - `scenarios` *(optional)*: correlated lifecycle event sequences using shared IDs from `ScenarioContext`
   - `sign()`: computes exact provider-spec headers using helpers from `src/core/sign.ts`
   - `verify()`: verifies incoming headers using `timingSafeEqualStr` and `validateTimestamp`
2. Register it in `src/providers/index.ts`.
3. Add an official signature test vector (if available) in `tests/providers.test.ts`.
4. Update the Supported Providers table in `README.md`.

## Golden Rules

- **Strictly zero runtime dependencies** (`"dependencies": {}` in `package.json`). Use Node.js built-ins only.
- **No network calls in tests.** Spin up local `node:http` servers on port `0` when testing HTTP delivery.
- **Run all checks before opening a PR:**
  ```bash
  npm run typecheck
  npm run build
  npm test
  ```

## Suggested First Provider PRs

- `gitlab` (`X-Gitlab-Token`)
- `postmark` (`Basic` / custom HMAC)
- `paypal` (`PAYPAL-TRANSMISSION-SIG`)
- `sentry` (`Sentry-Hook-Signature` HMAC-SHA256)
- `razorpay` (`X-Razorpay-Signature` HMAC-SHA256)
- `woocommerce` (`X-WC-Webhook-Signature` base64 HMAC-SHA256)
- `workos` (`WorkOS-Signature` HMAC-SHA256)
- `calcom` (`X-Cal-Signature-256` HMAC-SHA256)
