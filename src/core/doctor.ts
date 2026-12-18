import type { ChaosMode, DoctorFinding, SignedWebhookRequest } from './types.js';

export interface DiagnoseInput {
  request: SignedWebhookRequest;
  status: number;
  responseBody: string;
  error?: string;
  expectRejection?: boolean;
  chaosMode?: ChaosMode;
}

/**
 * Signature Doctor analyzes webhook delivery outcomes and emits concrete,
 * provider-aware debugging hints for common integration failures.
 */
export function diagnoseDelivery(input: DiagnoseInput): DoctorFinding[] {
  const findings: DoctorFinding[] = [];
  const { request, status, responseBody, error, expectRejection, chaosMode } = input;
  const bodyLower = `${responseBody}\n${error ?? ''}`.toLowerCase();

  // 1. Network / unreachable errors
  if (status === 0 || error) {
    if (bodyLower.includes('econnrefused') || bodyLower.includes('fetch failed')) {
      findings.push({
        code: 'CONNECTION_REFUSED',
        severity: 'error',
        title: 'Target server is unreachable',
        explanation: 'Could not establish an HTTP connection to your webhook endpoint.',
        fix: 'Verify your local server is running on the expected port, or start `hookanvil listen` / target the built-in `/api/sink`.'
      });
    } else if (bodyLower.includes('abort') || bodyLower.includes('timeout')) {
      findings.push({
        code: 'REQUEST_TIMEOUT',
        severity: 'warning',
        title: 'Webhook handler timed out',
        explanation: 'Providers retry (and eventually disable) endpoints that do not return 2xx quickly.',
        fix: 'Acknowledge the webhook with `200 OK` immediately and process heavy work asynchronously in a queue.'
      });
    }
    return findings;
  }

  // 2. Chaos mode expectation: receiver MUST reject tampered / forged webhooks
  if (expectRejection && status >= 200 && status < 300) {
    if (chaosMode === 'bad-signature') {
      findings.push({
        code: 'MISSING_SIGNATURE_CHECK',
        severity: 'error',
        title: 'Receiver accepted a corrupted signature!',
        explanation: `Your endpoint returned HTTP ${status} for a deliberately invalid \`${request.provider}\` signature. Attackers can forge events.`,
        fix: `Verify the cryptographic signature header using the raw request body and a constant-time comparison, returning 400 or 401 on failure.`
      });
    } else if (chaosMode === 'tampered-body') {
      findings.push({
        code: 'BODY_NOT_VERIFIED',
        severity: 'error',
        title: 'Receiver accepted a tampered payload!',
        explanation: `The JSON body was modified after signing, yet your endpoint returned HTTP ${status}.`,
        fix: 'Compute the HMAC/Ed25519 signature over the exact raw request bytes before parsing JSON.'
      });
    } else if (chaosMode === 'expired-timestamp') {
      findings.push({
        code: 'MISSING_REPLAY_PROTECTION',
        severity: 'warning',
        title: 'Receiver accepted an expired timestamp (15m old)',
        explanation: `Your endpoint returned HTTP ${status} for a stale webhook timestamp, leaving it vulnerable to replay attacks.`,
        fix: 'Enforce a timestamp tolerance window (typically 5 minutes / 300s) and reject older timestamps with 400/401.'
      });
    }
    return findings;
  }

  // 3. Signature rejection diagnostics on normal deliveries
  if (status === 400 || status === 401 || status === 403) {
    if (
      bodyLower.includes('signature') ||
      bodyLower.includes('hmac') ||
      bodyLower.includes('digest') ||
      bodyLower.includes('invalid')
    ) {
      findings.push({
        code: 'RAW_BODY_MISMATCH',
        severity: 'error',
        title: 'Possible JSON re-serialization before signature verification',
        explanation: `Your endpoint returned HTTP ${status} mentioning signature validation. Frameworks like Express/Fastify/Next.js often parse JSON into an object before verification, altering whitespace or key ordering.`,
        fix: 'Read the raw request Buffer/string (e.g., `express.raw({ type: "application/json" })` or `await req.text()`) before calling your verifier.'
      });
    }

    if (
      (request.provider === 'clerk' || request.provider === 'resend' || request.provider === 'standard') &&
      (bodyLower.includes('secret') || bodyLower.includes('whsec') || bodyLower.includes('base64') || bodyLower.includes('signature'))
    ) {
      findings.push({
        code: 'WHSEC_PREFIX_HINT',
        severity: 'info',
        title: 'Check Svix/Standard Webhooks `whsec_` base64 decoding',
        explanation: 'Svix-style secrets start with `whsec_` followed by base64-encoded key bytes.',
        fix: 'Strip `whsec_` and base64-decode the remainder before HMAC-SHA256 signing, or pass the full `whsec_...` string directly into the official `svix` / `standardwebhooks` SDK.'
      });
    }

    if (
      bodyLower.includes('timestamp') ||
      bodyLower.includes('expired') ||
      bodyLower.includes('tolerance') ||
      bodyLower.includes('clock')
    ) {
      findings.push({
        code: 'TIMESTAMP_SKEW',
        severity: 'warning',
        title: 'Timestamp outside receiver tolerance window',
        explanation: 'The webhook timestamp header was rejected as expired or skewed.',
        fix: 'Check your local clock sync (NTP) or verify your test timestamp is within the handler tolerance window (usually 300s).'
      });
    }

    if (request.provider === 'twilio') {
      findings.push({
        code: 'TWILIO_URL_CANONICALIZATION',
        severity: 'info',
        title: 'Twilio signature depends on the exact request URL',
        explanation: 'Twilio computes HMAC-SHA1 over `<exactFullUrl><sortedFormParams>`. Differences in trailing slashes, http vs https, or proxy ports invalidate the signature.',
        fix: 'Ensure your verifier passes the exact public URL (including scheme, host, port, and path) used when sending the webhook.'
      });
    }

    if (request.provider === 'discord') {
      findings.push({
        code: 'DISCORD_ED25519_PUBKEY',
        severity: 'info',
        title: 'Discord uses Ed25519 asymmetric verification',
        explanation: 'Unlike HMAC providers, Discord verifies signatures using a hex public key rather than the shared secret.',
        fix: request.meta?.publicKey
          ? `Configure your local verifier with the derived public key: \`${request.meta.publicKey}\`.`
          : 'Configure your local verifier with the Ed25519 public key derived from your test seed.'
      });
    }
  }

  // 4. Server error (5xx)
  if (status >= 500) {
    findings.push({
      code: 'HANDLER_CRASH',
      severity: 'error',
      title: `Webhook handler crashed with HTTP ${status}`,
      explanation: chaosMode === 'duplicate' || chaosMode === 'concurrent'
        ? 'Your handler likely hit an unhandled unique-constraint violation or race condition on duplicate delivery.'
        : chaosMode === 'out-of-order'
          ? 'Your handler assumed events always arrive in strict chronological order.'
          : 'An unhandled exception occurred while processing the webhook payload.',
      fix: chaosMode === 'duplicate' || chaosMode === 'concurrent'
        ? 'Persist processed event IDs with an atomic unique constraint / upsert (`ON CONFLICT DO NOTHING`) for idempotency.'
        : 'Wrap event transitions in state-aware guards and inspect the response body below for the stack trace.'
    });
  }

  // 5. Missing endpoint
  if (status === 404) {
    findings.push({
      code: 'ENDPOINT_NOT_FOUND',
      severity: 'error',
      title: 'Webhook route returned 404 Not Found',
      explanation: `No POST handler matched \`${request.url ?? 'target URL'}\`.`,
      fix: 'Double-check the route path and ensure it accepts HTTP POST requests.'
    });
  }

  // 6. Wrong HTTP method
  if (status === 405) {
    findings.push({
      code: 'METHOD_NOT_ALLOWED',
      severity: 'error',
      title: 'Webhook route returned 405 Method Not Allowed',
      explanation: 'All HookAnvil deliveries use HTTP POST.',
      fix: 'Export or register a `POST` handler at the target URL.'
    });
  }

  return findings;
}
