import { createServer, type ServerResponse } from 'node:http';
import { runChaosSuite } from '../core/chaos.js';
import { deliverWebhook } from '../core/deliver.js';
import { exportWebhook } from '../core/exporters.js';
import { runScenario } from '../core/scenario.js';
import { randomId, signWebhook, verifyWebhook } from '../core/sign.js';
import type {
  ChaosMode,
  DeliveryResult,
  ExportFormat,
  SignedWebhookRequest
} from '../core/types.js';
import { getProvider, listProviders } from '../providers/index.js';
import { readRawBody, type RunningServer } from '../receiver/echo.js';
import { renderStudioHtml } from './ui.js';

export interface HistoryEntry {
  id: string;
  kind: 'fire' | 'chaos' | 'scenario' | 'replay';
  label?: string;
  secret?: string;
  delivery: DeliveryResult;
  createdAt: string;
}

export interface StudioOptions {
  port?: number;
  host?: string;
}

const MAX_HISTORY = 200;

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(body));
}

function parseJsonBody<T>(raw: string): T {
  return JSON.parse(raw || '{}') as T;
}

/**
 * Starts the local zero-dependency HookAnvil Web Studio server.
 * Includes a built-in demo sink at POST /api/sink so developers can test
 * signing, chaos mode, scenarios, and Signature Doctor in under 5 seconds.
 */
export function startStudioServer(options: StudioOptions = {}): Promise<RunningServer> {
  const port = options.port ?? 4173;
  const host = options.host ?? '127.0.0.1';
  const history: HistoryEntry[] = [];
  const sinkSeenIds = new Set<string>();
  let flakyCounter = 0;

  function pushHistory(entry: Omit<HistoryEntry, 'id' | 'createdAt'>): HistoryEntry {
    const record: HistoryEntry = {
      id: randomId('his', 6),
      createdAt: new Date().toISOString(),
      ...entry
    };
    history.unshift(record);
    if (history.length > MAX_HISTORY) {
      history.length = MAX_HISTORY;
    }
    return record;
  }

  const server = createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const rawUrl = req.url ?? '/';
    const parsedUrl = new URL(rawUrl, `http://${req.headers.host ?? `${host}:${port}`}`);
    const pathname = parsedUrl.pathname;

    try {
      // 1. Studio HTML UI
      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        const html = renderStudioHtml();
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(html);
        return;
      }

      // 2. Built-in demo webhook sink for instant zero-setup testing
      if (method === 'POST' && pathname === '/api/sink') {
        const providerId = parsedUrl.searchParams.get('provider') ?? 'stripe';
        const mode = parsedUrl.searchParams.get('mode') ?? 'strict';
        const provider = getProvider(providerId);
        const secret = parsedUrl.searchParams.get('secret') ?? provider.defaultSecret;
        const rawBody = await readRawBody(req);
        const fullUrl = `${parsedUrl.origin}${parsedUrl.pathname}${parsedUrl.search}`;

        if (mode === 'buggy-json') {
          // Intentionally mimics a vulnerable handler: accepts any signature & re-serializes JSON
          sendJson(res, 200, {
            ok: true,
            mode: 'buggy-json',
            warning: 'Accepted without verifying cryptographic signature!'
          });
          return;
        }

        if (mode === 'flaky') {
          flakyCounter++;
          if (flakyCounter % 2 === 1) {
            sendJson(res, 500, { error: 'Simulated transient 500 error (flaky mode)' });
            return;
          }
        }

        const verification = verifyWebhook(provider, {
          rawBody,
          headers: req.headers,
          secret,
          url: fullUrl
        });

        if (!verification.valid) {
          sendJson(res, 401, {
            ok: false,
            error: `Invalid ${provider.id} signature: ${verification.reason}`
          });
          return;
        }

        // Track idempotency key for visibility
        const idHeader =
          req.headers['svix-id'] ??
          req.headers['webhook-id'] ??
          req.headers['x-github-delivery'] ??
          req.headers['x-shopify-webhook-id'] ??
          req.headers['linear-delivery'];
        const idKey = Array.isArray(idHeader) ? idHeader[0] : idHeader;
        const duplicate = idKey ? sinkSeenIds.has(idKey) : false;
        if (idKey) sinkSeenIds.add(idKey);

        sendJson(res, 200, {
          ok: true,
          mode,
          provider: provider.id,
          verified: true,
          duplicate
        });
        return;
      }

      // 3. List providers & fixtures
      if (method === 'GET' && pathname === '/api/providers') {
        const providers = listProviders().map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          docsUrl: p.docsUrl,
          defaultSecret: p.defaultSecret,
          signatureHeader: p.signatureHeader,
          supportsTimestamp: p.supportsTimestamp,
          contentType: p.contentType,
          algorithmLabel: p.algorithmLabel,
          events: p.events,
          scenarios: (p.scenarios ?? []).map((s) => ({
            name: s.name,
            description: s.description,
            steps: s.steps.map((st) => ({ event: st.event, label: st.label ?? st.event }))
          }))
        }));
        sendJson(res, 200, { providers });
        return;
      }

      // 4. Fire a single signed webhook
      if (method === 'POST' && pathname === '/api/fire') {
        const raw = await readRawBody(req);
        const body = parseJsonBody<{
          provider: string;
          event: string;
          to: string;
          secret?: string;
          payload?: Record<string, unknown>;
          rawBody?: string;
        }>(raw);

        const provider = getProvider(body.provider);
        const secret = body.secret || provider.defaultSecret;
        const signed = signWebhook(provider, body.event, {
          secret,
          payload: body.payload,
          rawBody: body.rawBody,
          url: body.to
        });
        const delivery = await deliverWebhook(signed, { to: body.to });
        const entry = pushHistory({
          kind: 'fire',
          label: `${provider.id}:${body.event}`,
          secret,
          delivery
        });
        sendJson(res, 200, { entry });
        return;
      }

      // 5. Run Chaos Suite
      if (method === 'POST' && pathname === '/api/chaos') {
        const raw = await readRawBody(req);
        const body = parseJsonBody<{
          provider: string;
          event: string;
          to: string;
          secret?: string;
          payload?: Record<string, unknown>;
          modes?: ChaosMode[];
        }>(raw);

        const provider = getProvider(body.provider);
        const secret = body.secret || provider.defaultSecret;
        const report = await runChaosSuite(provider, body.event, {
          to: body.to,
          secret,
          payload: body.payload,
          modes: body.modes
        });

        for (const c of report.cases) {
          for (const d of c.deliveries) {
            pushHistory({
              kind: 'chaos',
              label: `chaos:${c.mode} (${c.passed ? 'PASS' : 'FAIL'})`,
              secret,
              delivery: d
            });
          }
        }
        sendJson(res, 200, { report });
        return;
      }

      // 6. Run Multi-Event Scenario
      if (method === 'POST' && pathname === '/api/scenario') {
        const raw = await readRawBody(req);
        const body = parseJsonBody<{
          provider: string;
          scenario: string;
          to: string;
          secret?: string;
          delayMs?: number;
        }>(raw);

        const provider = getProvider(body.provider);
        const secret = body.secret || provider.defaultSecret;
        const report = await runScenario(provider, body.scenario, {
          to: body.to,
          secret,
          delayMs: body.delayMs
        });

        for (const step of report.steps) {
          pushHistory({
            kind: 'scenario',
            label: `${body.scenario} #${step.index}: ${step.event}`,
            secret,
            delivery: step.delivery
          });
        }
        sendJson(res, 200, { report });
        return;
      }

      // 7. History list & clear
      if (method === 'GET' && pathname === '/api/history') {
        sendJson(res, 200, { history });
        return;
      }

      if (method === 'DELETE' && pathname === '/api/history') {
        history.length = 0;
        sinkSeenIds.clear();
        sendJson(res, 200, { ok: true });
        return;
      }

      // 8. Replay entry by id
      if (method === 'POST' && pathname.startsWith('/api/replay/')) {
        const id = pathname.slice('/api/replay/'.length);
        const existing = history.find((item) => item.id === id);
        if (!existing) {
          sendJson(res, 404, { error: `History item "${id}" not found` });
          return;
        }
        const delivery = await deliverWebhook(existing.delivery.request, {
          to: existing.delivery.to
        });
        const entry = pushHistory({
          kind: 'replay',
          label: `replay: ${existing.delivery.request.provider}:${existing.delivery.request.event}`,
          secret: existing.secret,
          delivery
        });
        sendJson(res, 200, { entry });
        return;
      }

      // 9. Export snippet
      if (method === 'POST' && pathname === '/api/export') {
        const raw = await readRawBody(req);
        const body = parseJsonBody<{
          request: SignedWebhookRequest;
          format: ExportFormat;
          secret?: string;
        }>(raw);

        const snippet = exportWebhook(body.request, body.format, body.secret);
        sendJson(res, 200, { format: body.format, snippet });
        return;
      }

      sendJson(res, 404, { error: `Route not found: ${method} ${pathname}` });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      sendJson(res, 400, { error: message });
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      const url = `http://${host}:${actualPort}`;
      resolve({
        server,
        url,
        port: actualPort,
        close: () =>
          new Promise<void>((resClose, rejClose) => {
            server.close((err) => (err ? rejClose(err) : resClose()));
          })
      });
    });
  });
}
