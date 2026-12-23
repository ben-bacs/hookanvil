import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startStudioServer, type RunningServer } from '../src/index.js';

describe('HookAnvil Studio Server', () => {
  let studio: RunningServer;

  beforeAll(async () => {
    studio = await startStudioServer({ port: 0 });
  });

  afterAll(async () => {
    await studio.close();
  });

  it('serves self-contained offline Studio UI HTML', async () => {
    const res = await fetch(studio.url);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('HookAnvil Studio');
    expect(html).not.toContain('cdn.jsdelivr');
    expect(html).not.toContain('fonts.googleapis.com');
  });

  it('lists all 17 providers via /api/providers', async () => {
    const res = await fetch(`${studio.url}/api/providers`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { providers: Array<{ id: string }> };
    expect(data.providers.length).toBe(17);
  });

  it('fires, runs chaos, runs scenario, replays, and exports against /api/sink', async () => {
    const strictSink = `${studio.url}/api/sink?provider=stripe&mode=strict`;

    // Fire
    const fireRes = await fetch(`${studio.url}/api/fire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'stripe',
        event: 'checkout.session.completed',
        to: strictSink
      })
    });
    expect(fireRes.status).toBe(200);
    const fireData = (await fireRes.json()) as {
      entry: { id: string; delivery: { ok: boolean; status: number; request: unknown } };
    };
    expect(fireData.entry.delivery.ok).toBe(true);
    expect(fireData.entry.delivery.status).toBe(200);

    // Chaos against strict sink = 100%
    const chaosStrict = await fetch(`${studio.url}/api/chaos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'stripe',
        event: 'payment_intent.succeeded',
        to: strictSink
      })
    });
    const strictReport = (await chaosStrict.json()) as { report: { scorePercent: number } };
    expect(strictReport.report.scorePercent).toBe(100);

    // Chaos against buggy-json sink catches security holes
    const buggySink = `${studio.url}/api/sink?provider=stripe&mode=buggy-json`;
    const chaosBuggy = await fetch(`${studio.url}/api/chaos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'stripe',
        event: 'payment_intent.succeeded',
        to: buggySink,
        modes: ['bad-signature', 'tampered-body']
      })
    });
    const buggyReport = (await chaosBuggy.json()) as { report: { failed: number } };
    expect(buggyReport.report.failed).toBe(2);

    // Scenario
    const scenRes = await fetch(`${studio.url}/api/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'stripe',
        scenario: 'subscription-lifecycle',
        to: strictSink
      })
    });
    const scenData = (await scenRes.json()) as { report: { passed: number; total: number } };
    expect(scenData.report.passed).toBe(scenData.report.total);

    // History + Replay
    const replayRes = await fetch(`${studio.url}/api/replay/${fireData.entry.id}`, {
      method: 'POST'
    });
    expect(replayRes.status).toBe(200);

    // Export
    const expRes = await fetch(`${studio.url}/api/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request: fireData.entry.delivery.request, format: 'curl' })
    });
    const expData = (await expRes.json()) as { snippet: string };
    expect(expData.snippet).toContain('curl -i -X POST');
  });
});
