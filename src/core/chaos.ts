import { deliverWebhook } from './deliver.js';
import { defaultCorruptSignature, randomId, signWebhook } from './sign.js';
import type {
  ChaosCaseResult,
  ChaosMode,
  ChaosOptions,
  ChaosReport,
  ProviderPlugin
} from './types.js';

export const DEFAULT_CHAOS_MODES: ChaosMode[] = [
  'bad-signature',
  'tampered-body',
  'expired-timestamp',
  'duplicate',
  'out-of-order',
  'concurrent'
];

function isRejectionStatus(status: number): boolean {
  return status === 400 || status === 401 || status === 403 || status === 422;
}

function tamperBody(rawBody: string, contentType: string): string {
  if (contentType.includes('x-www-form-urlencoded')) {
    const params = new URLSearchParams(rawBody);
    params.set('HookAnvilTampered', 'true');
    return params.toString();
  }
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    return JSON.stringify({ ...parsed, _hookanvil_tampered: true });
  } catch {
    return `${rawBody} `;
  }
}

/**
 * Runs a suite of webhook resilience & security chaos checks against a live URL.
 */
export async function runChaosSuite(
  provider: ProviderPlugin,
  eventName: string,
  options: ChaosOptions
): Promise<ChaosReport> {
  const modes = options.modes && options.modes.length > 0 ? options.modes : DEFAULT_CHAOS_MODES;
  const cases: ChaosCaseResult[] = [];
  const timeoutMs = options.timeoutMs ?? 10_000;

  for (const mode of modes) {
    if (mode === 'bad-signature') {
      const signed = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        url: options.to
      });
      const corruptedHeaders = provider.corruptSignature
        ? provider.corruptSignature(signed.headers)
        : defaultCorruptSignature(signed.headers, provider.signatureHeader);
      const delivery = await deliverWebhook(
        { ...signed, headers: corruptedHeaders },
        { to: options.to, timeoutMs, expectRejection: true, chaosMode: 'bad-signature' }
      );
      const passed = isRejectionStatus(delivery.status);
      cases.push({
        mode,
        label: 'Corrupted Signature',
        passed,
        expected: 'Reject with 400/401/403',
        actual: delivery.status === 0 ? `Error: ${delivery.error}` : `HTTP ${delivery.status}`,
        latencyMs: delivery.latencyMs,
        deliveries: [delivery],
        findings: delivery.findings
      });
    } else if (mode === 'tampered-body') {
      const signed = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        url: options.to
      });
      const tampered = tamperBody(signed.rawBody, signed.contentType);
      const delivery = await deliverWebhook(
        { ...signed, rawBody: tampered },
        { to: options.to, timeoutMs, expectRejection: true, chaosMode: 'tampered-body' }
      );
      const passed = isRejectionStatus(delivery.status);
      cases.push({
        mode,
        label: 'Tampered Payload Body',
        passed,
        expected: 'Reject with 400/401/403',
        actual: delivery.status === 0 ? `Error: ${delivery.error}` : `HTTP ${delivery.status}`,
        latencyMs: delivery.latencyMs,
        deliveries: [delivery],
        findings: delivery.findings
      });
    } else if (mode === 'expired-timestamp') {
      if (!provider.supportsTimestamp) {
        cases.push({
          mode,
          label: 'Expired Timestamp (Replay)',
          passed: true,
          expected: 'Skipped (provider does not include timestamp header)',
          actual: 'N/A (not applicable)',
          latencyMs: 0,
          deliveries: [],
          findings: []
        });
        continue;
      }
      const staleTs = Math.floor(Date.now() / 1000) - 900; // 15 minutes ago
      const signed = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        timestamp: staleTs,
        url: options.to
      });
      const delivery = await deliverWebhook(signed, {
        to: options.to,
        timeoutMs,
        expectRejection: true,
        chaosMode: 'expired-timestamp'
      });
      const passed = isRejectionStatus(delivery.status);
      cases.push({
        mode,
        label: 'Expired Timestamp (Replay)',
        passed,
        expected: 'Reject 15m stale timestamp with 400/401/403',
        actual: delivery.status === 0 ? `Error: ${delivery.error}` : `HTTP ${delivery.status}`,
        latencyMs: delivery.latencyMs,
        deliveries: [delivery],
        findings: delivery.findings
      });
    } else if (mode === 'duplicate') {
      const signed = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        eventId: randomId('dup'),
        url: options.to
      });
      const first = await deliverWebhook(signed, { to: options.to, timeoutMs, chaosMode: 'duplicate' });
      const second = await deliverWebhook(signed, { to: options.to, timeoutMs, chaosMode: 'duplicate' });
      const passed = first.ok && second.ok;
      cases.push({
        mode,
        label: 'Duplicate Delivery (Idempotency)',
        passed,
        expected: 'Both identical deliveries return 2xx',
        actual: `1st: ${first.status || 'ERR'}, 2nd: ${second.status || 'ERR'}`,
        latencyMs: Math.round((first.latencyMs + second.latencyMs) * 100) / 100,
        deliveries: [first, second],
        findings: [...first.findings, ...second.findings]
      });
    } else if (mode === 'out-of-order') {
      const nowTs = Math.floor(Date.now() / 1000);
      const newer = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        timestamp: nowTs,
        eventId: randomId('ooo_new'),
        url: options.to
      });
      const older = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        timestamp: nowTs - 120,
        eventId: randomId('ooo_old'),
        url: options.to
      });
      const first = await deliverWebhook(newer, { to: options.to, timeoutMs, chaosMode: 'out-of-order' });
      const second = await deliverWebhook(older, { to: options.to, timeoutMs, chaosMode: 'out-of-order' });
      const passed = first.status > 0 && second.status > 0 && first.status < 500 && second.status < 500;
      cases.push({
        mode,
        label: 'Out-of-Order Delivery',
        passed,
        expected: 'Handle reversed timestamps without 5xx crash',
        actual: `Newer: ${first.status || 'ERR'}, Older: ${second.status || 'ERR'}`,
        latencyMs: Math.round((first.latencyMs + second.latencyMs) * 100) / 100,
        deliveries: [first, second],
        findings: [...first.findings, ...second.findings]
      });
    } else if (mode === 'concurrent') {
      const signed = signWebhook(provider, eventName, {
        secret: options.secret,
        payload: options.payload,
        eventId: randomId('race'),
        url: options.to
      });
      const deliveries = await Promise.all([
        deliverWebhook(signed, { to: options.to, timeoutMs, chaosMode: 'concurrent' }),
        deliverWebhook(signed, { to: options.to, timeoutMs, chaosMode: 'concurrent' }),
        deliverWebhook(signed, { to: options.to, timeoutMs, chaosMode: 'concurrent' })
      ]);
      const passed = deliveries.every((d) => d.ok);
      const maxLatency = Math.max(...deliveries.map((d) => d.latencyMs));
      cases.push({
        mode,
        label: 'Concurrent Burst (3x Race)',
        passed,
        expected: 'All 3 concurrent duplicates return 2xx',
        actual: `Statuses: ${deliveries.map((d) => d.status || 'ERR').join(', ')}`,
        latencyMs: maxLatency,
        deliveries,
        findings: deliveries.flatMap((d) => d.findings)
      });
    }
  }

  const passed = cases.filter((c) => c.passed).length;
  const total = cases.length;
  const failed = total - passed;

  return {
    provider: provider.id,
    event: eventName,
    to: options.to,
    passed,
    failed,
    total,
    scorePercent: total === 0 ? 100 : Math.round((passed / total) * 100),
    cases,
    executedAt: new Date().toISOString()
  };
}
