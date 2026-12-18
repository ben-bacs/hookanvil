# Changelog

All notable changes to HookAnvil will be documented in this file.

## [0.1.0] - 2026-12-19

### Added
- Zero-runtime-dependency TypeScript core (`node:crypto`, `node:http`, `node:fs` only).
- **12 built-in webhook provider plugins** with spec-accurate signing & verification:
  - Stripe, GitHub, Clerk (Svix), Shopify, Slack, Linear, Paddle, Lemon Squeezy, Resend (Svix), Twilio (form-urlencoded + HMAC-SHA1), Discord (real Ed25519), and Standard Webhooks.
- **Chaos Mode runner** (`bad-signature`, `tampered-body`, `expired-timestamp`, `duplicate`, `out-of-order`, `concurrent`).
- **Correlated Lifecycle Scenarios** for Stripe, GitHub, Clerk, Shopify, and Paddle.
- **Signature Doctor** diagnostic engine for common integration & security issues.
- **CLI** (`list`, `fire`, `scenario`, `verify`, `export`, `listen`, `studio`).
- **Offline Web Studio** with built-in demo sink (`strict`, `buggy-json`, `flaky`), JSON editor, delivery history, 1-click replay, and export to `curl`, `Vitest`, and `pytest`.
- Full Vitest test suite, GitHub Actions CI matrix (Node 20/22/24 on Ubuntu & Windows), issue/PR templates, and runnable examples.
