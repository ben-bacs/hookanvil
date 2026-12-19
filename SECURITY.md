# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `0.1.x` | Yes |

## Reporting a Vulnerability

HookAnvil has **zero runtime dependencies** and runs strictly offline/local using Node.js built-ins (`node:crypto`, `node:http`, `node:fs`).

If you discover a security issue — such as a cryptographic signing/verification bypass, timing flaw, header injection, or local Studio exposure issue:

1. **Do not** open a public issue with exploit details.
2. Report it privately via [GitHub Security Advisories](https://github.com/ben-bacs/hookanvil/security/advisories/new) on `ben-bacs/hookanvil`.
3. Include a minimal reproduction script, expected vs. actual behavior, and Node.js version.

We aim to acknowledge reports within 48 hours and release a fix as quickly as possible.

## Notes on Test Secrets & Signatures

- All default secrets shipped inside `src/providers/` are intentionally fake placeholder values for local offline development.
- Never commit live production webhook signing secrets to repositories or CI logs.
- HookAnvil Studio and Listener bind strictly to `127.0.0.1` by default.
