import type { ExportFormat, SignedWebhookRequest } from './types.js';

function escapeSingleQuotesShell(value: string): string {
  return value.replace(/'/g, `'\\''`);
}

function escapeSingleQuotesJs(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Exports a signed webhook request into a runnable snippet (`curl`, `vitest`, or `pytest`).
 */
export function exportWebhook(
  signedReq: SignedWebhookRequest,
  format: ExportFormat,
  secret?: string
): string {
  const targetUrl = signedReq.url ?? 'http://localhost:3000/api/webhooks/' + signedReq.provider;

  if (format === 'curl') {
    const headerLines = Object.entries(signedReq.headers)
      .map(([k, v]) => `  -H '${escapeSingleQuotesShell(`${k}: ${v}`)}'`)
      .join(' \\\n');
    const escapedBody = escapeSingleQuotesShell(signedReq.rawBody);
    return `curl -i -X POST '${escapeSingleQuotesShell(targetUrl)}' \\\n${headerLines} \\\n  --data-raw '${escapedBody}'`;
  }

  if (format === 'vitest') {
    const secretExpr = secret
      ? `'${escapeSingleQuotesJs(secret)}'`
      : `process.env.WEBHOOK_SECRET ?? 'your-test-secret'`;
    return `import { describe, expect, it } from 'vitest';
import { getProvider, signWebhook, deliverWebhook } from 'hookanvil';

describe('${signedReq.provider} webhook: ${signedReq.event}', () => {
  it('accepts a valid signed webhook', async () => {
    const provider = getProvider('${signedReq.provider}');
    const signed = signWebhook(provider, '${signedReq.event}', {
      secret: ${secretExpr},
      url: '${escapeSingleQuotesJs(targetUrl)}',
      rawBody: ${JSON.stringify(signedReq.rawBody)}
    });

    const result = await deliverWebhook(signed, { to: '${escapeSingleQuotesJs(targetUrl)}' });
    expect(result.status).toBe(200);
  });

  it('rejects a tampered payload', async () => {
    const provider = getProvider('${signedReq.provider}');
    const signed = signWebhook(provider, '${signedReq.event}', {
      secret: ${secretExpr},
      url: '${escapeSingleQuotesJs(targetUrl)}',
      rawBody: ${JSON.stringify(signedReq.rawBody)}
    });

    const result = await deliverWebhook(
      { ...signed, rawBody: signed.rawBody + ' ' },
      { to: '${escapeSingleQuotesJs(targetUrl)}', expectRejection: true }
    );
    expect([400, 401, 403]).toContain(result.status);
  });
});
`;
  }

  // pytest
  const headersJson = JSON.stringify(signedReq.headers, null, 8)
    .split('\n')
    .map((line, idx) => (idx === 0 ? line : `    ${line}`))
    .join('\n');

  return `import httpx

def test_${signedReq.provider.replace(/[^a-zA-Z0-9]/g, '_')}_${signedReq.event.replace(/[^a-zA-Z0-9]/g, '_')}():
    url = ${JSON.stringify(targetUrl)}
    headers = ${headersJson}
    raw_body = ${JSON.stringify(signedReq.rawBody)}

    response = httpx.post(url, headers=headers, content=raw_body.encode("utf-8"))
    assert response.status_code == 200
`;
}
