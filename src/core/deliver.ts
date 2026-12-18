import { performance } from 'node:perf_hooks';
import { diagnoseDelivery } from './doctor.js';
import type { DeliveryOptions, DeliveryResult, SignedWebhookRequest } from './types.js';

const MAX_RESPONSE_BODY_BYTES = 32_768;

/**
 * Delivers a signed webhook request to the target URL using native `fetch`
 * and automatically attaches Signature Doctor diagnostics.
 */
export async function deliverWebhook(
  signedRequest: SignedWebhookRequest,
  options: DeliveryOptions
): Promise<DeliveryResult> {
  const timeoutMs = options.timeoutMs ?? 10_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const reqWithUrl: SignedWebhookRequest = { ...signedRequest, url: options.to };
  const start = performance.now();
  const deliveredAt = new Date().toISOString();

  try {
    const response = await fetch(options.to, {
      method: 'POST',
      headers: reqWithUrl.headers,
      body: reqWithUrl.rawBody,
      signal: controller.signal
    });
    const latencyMs = Math.round((performance.now() - start) * 100) / 100;
    const rawResponseText = await response.text();
    const responseBody =
      rawResponseText.length > MAX_RESPONSE_BODY_BYTES
        ? `${rawResponseText.slice(0, MAX_RESPONSE_BODY_BYTES)}\n… (truncated)`
        : rawResponseText;

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const findings = diagnoseDelivery({
      request: reqWithUrl,
      status: response.status,
      responseBody,
      expectRejection: options.expectRejection,
      chaosMode: options.chaosMode
    });

    return {
      request: reqWithUrl,
      to: options.to,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      latencyMs,
      responseHeaders,
      responseBody,
      findings,
      deliveredAt
    };
  } catch (err) {
    const latencyMs = Math.round((performance.now() - start) * 100) / 100;
    const message = err instanceof Error ? err.message : String(err);
    const findings = diagnoseDelivery({
      request: reqWithUrl,
      status: 0,
      responseBody: '',
      error: message,
      expectRejection: options.expectRejection,
      chaosMode: options.chaosMode
    });

    return {
      request: reqWithUrl,
      to: options.to,
      status: 0,
      statusText: 'Network Error',
      ok: false,
      latencyMs,
      responseHeaders: {},
      responseBody: '',
      error: message,
      findings,
      deliveredAt
    };
  } finally {
    clearTimeout(timer);
  }
}
