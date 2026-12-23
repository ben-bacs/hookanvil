import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getProvider, signWebhook } from '../src/index.js';

const cliPath = resolve(process.cwd(), 'dist/cli.js');

describe('CLI binary (dist/cli.js)', () => {
  it('exists after build and prints version', () => {
    expect(existsSync(cliPath)).toBe(true);
    const out = execFileSync(process.execPath, [cliPath, '--version'], { encoding: 'utf8' });
    expect(out.trim()).toBe('0.1.0');
  });

  it('lists all 17 providers in JSON mode', () => {
    const out = execFileSync(process.execPath, [cliPath, 'list', '--json'], { encoding: 'utf8' });
    const list = JSON.parse(out) as Array<{ id: string }>;
    expect(list.length).toBe(17);
  });

  it('exports runnable curl snippets', () => {
    const out = execFileSync(
      process.execPath,
      [cliPath, 'export', 'stripe', 'checkout.session.completed', '--format', 'curl'],
      { encoding: 'utf8' }
    );
    expect(out).toContain('Stripe-Signature:');
    expect(out).toContain('curl -i -X POST');
  });

  it('verifies a valid signature from CLI', () => {
    const signed = signWebhook(getProvider('github'), 'push');
    const header = `X-Hub-Signature-256: ${signed.headers['X-Hub-Signature-256']}`;
    const out = execFileSync(
      process.execPath,
      [cliPath, 'verify', 'github', '--body', signed.rawBody, '--header', header],
      { encoding: 'utf8' }
    );
    expect(out).toContain('VALID');
  });
});
