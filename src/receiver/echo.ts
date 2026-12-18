import { createServer, type IncomingMessage, type Server } from 'node:http';
import { verifyWebhook } from '../core/sign.js';
import type { ProviderPlugin, VerifyResult } from '../core/types.js';

export interface ListenerOptions {
  port?: number;
  host?: string;
  provider?: ProviderPlugin;
  secret?: string;
  acceptAll?: boolean;
  onRequest?: (info: {
    method: string;
    path: string;
    rawBody: string;
    headers: Record<string, string | string[] | undefined>;
    verifyResult?: VerifyResult;
    status: number;
  }) => void;
}

export interface RunningServer {
  server: Server;
  url: string;
  port: number;
  close: () => Promise<void>;
}

export function readRawBody(req: IncomingMessage, maxBytes = 2 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request body exceeds maximum allowed size'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', reject);
  });
}

/**
 * Starts a lightweight local webhook receiver that reads the raw body,
 * verifies provider signatures, and echoes diagnostic JSON.
 */
export function startListenerServer(options: ListenerOptions = {}): Promise<RunningServer> {
  const port = options.port ?? 4040;
  const host = options.host ?? '127.0.0.1';

  const server = createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const path = req.url ?? '/';

    if (method === 'GET' && path === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'hookanvil-listener' }));
      return;
    }

    if (method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Only POST requests are accepted on webhook routes' }));
      return;
    }

    try {
      const rawBody = await readRawBody(req);
      const fullUrl = `http://${req.headers.host ?? `${host}:${port}`}${path}`;
      let verifyResult: VerifyResult | undefined;

      if (options.provider) {
        verifyResult = verifyWebhook(options.provider, {
          rawBody,
          headers: req.headers,
          secret: options.secret,
          url: fullUrl
        });
      }

      const valid = !verifyResult || verifyResult.valid;
      const status = valid || options.acceptAll ? 200 : 401;

      options.onRequest?.({
        method,
        path,
        rawBody,
        headers: req.headers,
        verifyResult,
        status
      });

      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          received: true,
          valid,
          provider: options.provider?.id ?? 'unverified',
          reason: verifyResult?.reason,
          bytes: Buffer.byteLength(rawBody, 'utf8')
        })
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: message }));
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
