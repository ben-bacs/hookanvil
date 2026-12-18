#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { DEFAULT_CHAOS_MODES, runChaosSuite } from './core/chaos.js';
import { deliverWebhook } from './core/deliver.js';
import { exportWebhook } from './core/exporters.js';
import { runScenario } from './core/scenario.js';
import { signWebhook, verifyWebhook } from './core/sign.js';
import type { ChaosMode, ExportFormat } from './core/types.js';
import { getProvider, listProviders } from './providers/index.js';
import { startListenerServer } from './receiver/echo.js';
import { startStudioServer } from './studio/server.js';
import { getBoolFlag, getStringFlag, parseArgs } from './cli/args.js';
import { c } from './cli/colors.js';

const VERSION = '0.1.0';

function printHelp(): void {
  console.log(`${c.bold('HookAnvil')} v${VERSION} — Offline multi-provider webhook simulator, signer & chaos tester

${c.bold('USAGE')}
  hookanvil <command> [options]

${c.bold('COMMANDS')}
  ${c.cyan('list')}                               List all built-in providers, events & scenarios
  ${c.cyan('fire')} <provider> <event> --to <url> Sign & deliver a webhook (supports --chaos)
  ${c.cyan('scenario')} <provider> <name> --to <url>
                                     Run a correlated multi-event lifecycle scenario
  ${c.cyan('verify')} <provider> --body <file|str> --header "Key: Value"
                                     Verify a webhook signature locally
  ${c.cyan('export')} <provider> <event>          Export signed webhook as curl, vitest, or pytest
  ${c.cyan('listen')} [--port 4040]               Start a local verification echo server
  ${c.cyan('studio')} [--port 4173]               Launch the offline Web Studio + demo sink

${c.bold('OPTIONS')}
  --to <url>            Target webhook endpoint URL
  --secret <secret>     Signing secret (defaults to provider test secret)
  --payload <file>      Path to custom JSON payload file
  --chaos [modes]       Run chaos modes (all, or comma-separated:
                        bad-signature,tampered-body,expired-timestamp,
                        duplicate,out-of-order,concurrent)
  --format <fmt>        Export format: curl | vitest | pytest (default: curl)
  --delay <ms>          Delay between scenario steps in ms
  --timeout <ms>        HTTP request timeout in ms (default: 10000)
  --provider <id>       Provider to verify in 'listen' mode
  --accept-all          In 'listen' mode, return 200 even on invalid signatures
  --json                Print machine-readable JSON output
  -v, --version         Print version
  -h, --help            Show help

${c.bold('EXAMPLES')}
  hookanvil list
  hookanvil studio
  hookanvil fire stripe checkout.session.completed --to http://localhost:3000/api/webhooks/stripe --chaos
  hookanvil scenario stripe subscription-lifecycle --to http://localhost:3000/api/webhooks/stripe
  hookanvil export clerk user.created --format vitest
`);
}

function loadPayloadFile(path: string): Record<string, unknown> {
  const raw = readFileSync(path, 'utf8');
  return JSON.parse(raw) as Record<string, unknown>;
}

function printFindings(findings: Array<{ severity: string; title: string; fix: string }>): void {
  if (findings.length === 0) return;
  console.log(`\n${c.bold('Signature Doctor:')}`);
  for (const f of findings) {
    const tag =
      f.severity === 'error'
        ? c.red('[ERROR]')
        : f.severity === 'warning'
          ? c.yellow('[WARN]')
          : c.cyan('[INFO]');
    console.log(`  ${tag} ${c.bold(f.title)}`);
    console.log(`         ${c.dim('Fix:')} ${f.fix}`);
  }
}

async function cmdList(json: boolean): Promise<number> {
  const providers = listProviders();
  if (json) {
    console.log(
      JSON.stringify(
        providers.map((p) => ({
          id: p.id,
          name: p.name,
          signatureHeader: p.signatureHeader,
          algorithm: p.algorithmLabel,
          events: p.events.map((e) => e.name),
          scenarios: (p.scenarios ?? []).map((s) => s.name)
        })),
        null,
        2
      )
    );
    return 0;
  }

  console.log(`\n${c.bold(`HookAnvil Built-In Providers (${providers.length})`)}\n`);
  for (const p of providers) {
    console.log(`  ${c.cyan(p.id.padEnd(14))} ${c.bold(p.name)}  ${c.dim(p.algorithmLabel)}`);
    console.log(`  ${' '.repeat(14)} ${c.dim('events:')} ${p.events.map((e) => e.name).join(', ')}`);
    if (p.scenarios && p.scenarios.length > 0) {
      console.log(`  ${' '.repeat(14)} ${c.dim('scenarios:')} ${p.scenarios.map((s) => s.name).join(', ')}`);
    }
  }
  console.log('');
  return 0;
}

async function cmdFire(args: ReturnType<typeof parseArgs>): Promise<number> {
  const providerId = args.positionals[1];
  const eventName = args.positionals[2];
  const to = getStringFlag(args.flags, 'to');
  const secret = getStringFlag(args.flags, 'secret');
  const payloadFile = getStringFlag(args.flags, 'payload');
  const timeoutStr = getStringFlag(args.flags, 'timeout');
  const json = getBoolFlag(args.flags, 'json');
  const chaosFlag = args.flags['chaos'];

  if (!providerId || !eventName || !to) {
    console.error(c.red('Usage: hookanvil fire <provider> <event> --to <url> [--secret <s>] [--chaos]'));
    return 2;
  }

  const provider = getProvider(providerId);
  const payload = payloadFile ? loadPayloadFile(payloadFile) : undefined;
  const timeoutMs = timeoutStr ? Number(timeoutStr) : undefined;

  if (chaosFlag !== undefined) {
    const modes: ChaosMode[] =
      typeof chaosFlag === 'string' && chaosFlag !== 'all'
        ? (chaosFlag.split(',').map((m) => m.trim()) as ChaosMode[])
        : DEFAULT_CHAOS_MODES;

    const report = await runChaosSuite(provider, eventName, {
      to,
      secret,
      payload,
      modes,
      timeoutMs
    });

    if (json) {
      console.log(JSON.stringify(report, null, 2));
      return report.failed > 0 ? 1 : 0;
    }

    console.log(
      `\n${c.bold('Chaos Report')} — ${c.cyan(provider.id)}:${eventName} → ${to}\n`
    );
    for (const item of report.cases) {
      const badge = item.passed ? c.green('PASS') : c.red('FAIL');
      console.log(`  [${badge}] ${item.label.padEnd(32)} ${c.dim(item.actual)} (${item.latencyMs}ms)`);
      if (!item.passed && item.findings.length > 0) {
        printFindings(item.findings);
      }
    }
    const scoreColor = report.failed === 0 ? c.green : c.red;
    console.log(
      `\n  Score: ${scoreColor(`${report.scorePercent}%`)} (${report.passed}/${report.total} passed)\n`
    );
    return report.failed > 0 ? 1 : 0;
  }

  const signed = signWebhook(provider, eventName, { secret, payload, url: to });
  const delivery = await deliverWebhook(signed, { to, timeoutMs });

  if (json) {
    console.log(JSON.stringify(delivery, null, 2));
    return delivery.ok ? 0 : 1;
  }

  const statusTag = delivery.ok
    ? c.green(`HTTP ${delivery.status}`)
    : c.red(delivery.status ? `HTTP ${delivery.status}` : `ERROR`);
  console.log(`\n${statusTag} ${c.bold(`${provider.id}:${eventName}`)} → ${to} ${c.dim(`(${delivery.latencyMs}ms)`)}`);
  console.log(`  ${c.dim('event-id:')} ${signed.eventId}`);
  console.log(`  ${c.dim('header:')}   ${provider.signatureHeader}: ${signed.headers[provider.signatureHeader] ?? '(see headers)'}`);
  if (delivery.responseBody) {
    console.log(`  ${c.dim('response:')} ${delivery.responseBody.slice(0, 300)}`);
  } else if (delivery.error) {
    console.log(`  ${c.dim('error:')}    ${delivery.error}`);
  }
  printFindings(delivery.findings);
  console.log('');
  return delivery.ok ? 0 : 1;
}

async function cmdScenario(args: ReturnType<typeof parseArgs>): Promise<number> {
  const providerId = args.positionals[1];
  const scenarioName = args.positionals[2];
  const to = getStringFlag(args.flags, 'to');
  const secret = getStringFlag(args.flags, 'secret');
  const delayStr = getStringFlag(args.flags, 'delay');
  const timeoutStr = getStringFlag(args.flags, 'timeout');
  const json = getBoolFlag(args.flags, 'json');

  if (!providerId || !scenarioName || !to) {
    console.error(c.red('Usage: hookanvil scenario <provider> <name> --to <url> [--secret <s>]'));
    return 2;
  }

  const provider = getProvider(providerId);
  const report = await runScenario(provider, scenarioName, {
    to,
    secret,
    delayMs: delayStr ? Number(delayStr) : undefined,
    timeoutMs: timeoutStr ? Number(timeoutStr) : undefined
  });

  if (json) {
    console.log(JSON.stringify(report, null, 2));
    return report.failed > 0 ? 1 : 0;
  }

  console.log(`\n${c.bold('Scenario')} — ${c.cyan(provider.id)}:${scenarioName} → ${to}\n`);
  for (const step of report.steps) {
    const tag = step.delivery.ok ? c.green(`HTTP ${step.delivery.status}`) : c.red(`HTTP ${step.delivery.status || 'ERR'}`);
    console.log(`  ${step.index}. [${tag}] ${step.label.padEnd(28)} ${c.dim(step.event)} (${step.delivery.latencyMs}ms)`);
    if (!step.delivery.ok) {
      printFindings(step.delivery.findings);
    }
  }
  console.log(`\n  Result: ${report.passed}/${report.total} steps succeeded\n`);
  return report.failed > 0 ? 1 : 0;
}

async function cmdVerify(args: ReturnType<typeof parseArgs>): Promise<number> {
  const providerId = args.positionals[1];
  const bodyArg = getStringFlag(args.flags, 'body');
  const secret = getStringFlag(args.flags, 'secret');
  const url = getStringFlag(args.flags, 'to', 'url');
  const headerArg = getStringFlag(args.flags, 'header');
  const toleranceStr = getStringFlag(args.flags, 'tolerance');

  if (!providerId || !bodyArg || !headerArg) {
    console.error(c.red('Usage: hookanvil verify <provider> --body <string-or-file> --header "Key: Value" [--secret <s>]'));
    return 2;
  }

  const provider = getProvider(providerId);
  let rawBody = bodyArg;
  try {
    rawBody = readFileSync(bodyArg, 'utf8');
  } catch {
    // Treat as raw string literal
  }

  const headers: Record<string, string> = {};
  for (const part of headerArg.split(';')) {
    const idx = part.indexOf(':');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    headers[key] = val;
  }

  const result = verifyWebhook(provider, {
    rawBody,
    headers,
    secret,
    url,
    toleranceSeconds: toleranceStr ? Number(toleranceStr) : 0
  });

  if (result.valid) {
    console.log(`${c.green('VALID')} ${provider.id} signature verified`);
    return 0;
  }
  console.error(`${c.red('INVALID')} ${result.reason ?? 'Signature verification failed'}`);
  return 1;
}

async function cmdExport(args: ReturnType<typeof parseArgs>): Promise<number> {
  const providerId = args.positionals[1];
  const eventName = args.positionals[2];
  const format = (getStringFlag(args.flags, 'format') ?? 'curl') as ExportFormat;
  const to = getStringFlag(args.flags, 'to');
  const secret = getStringFlag(args.flags, 'secret');
  const payloadFile = getStringFlag(args.flags, 'payload');

  if (!providerId || !eventName) {
    console.error(c.red('Usage: hookanvil export <provider> <event> [--format curl|vitest|pytest] [--to <url>]'));
    return 2;
  }

  if (!['curl', 'vitest', 'pytest'].includes(format)) {
    console.error(c.red(`Unsupported format "${format}". Choose: curl | vitest | pytest`));
    return 2;
  }

  const provider = getProvider(providerId);
  const payload = payloadFile ? loadPayloadFile(payloadFile) : undefined;
  const signed = signWebhook(provider, eventName, { secret, payload, url: to });
  console.log(exportWebhook(signed, format, secret ?? provider.defaultSecret));
  return 0;
}

async function cmdListen(args: ReturnType<typeof parseArgs>): Promise<number> {
  const portStr = getStringFlag(args.flags, 'port', 'p');
  const providerId = getStringFlag(args.flags, 'provider');
  const secret = getStringFlag(args.flags, 'secret');
  const acceptAll = getBoolFlag(args.flags, 'accept-all');

  const provider = providerId ? getProvider(providerId) : undefined;
  const running = await startListenerServer({
    port: portStr ? Number(portStr) : 4040,
    provider,
    secret,
    acceptAll,
    onRequest(info) {
      const tag =
        info.status >= 200 && info.status < 300
          ? c.green(`HTTP ${info.status}`)
          : c.red(`HTTP ${info.status}`);
      const sigBadge = info.verifyResult
        ? info.verifyResult.valid
          ? c.green('SIG OK')
          : c.red(`SIG FAIL (${info.verifyResult.reason})`)
        : c.dim('UNVERIFIED');
      console.log(`${new Date().toISOString()}  ${tag}  ${sigBadge}  ${info.method} ${info.path}  (${info.rawBody.length}B)`);
    }
  });

  console.log(`\n${c.bold('HookAnvil Listener')} running at ${c.cyan(running.url)}`);
  console.log(`  Provider: ${provider ? `${provider.name} (${provider.id})` : 'any (unverified)'}`);
  console.log(`  Press Ctrl+C to stop.\n`);

  await new Promise<void>(() => {
    process.on('SIGINT', async () => {
      await running.close();
      process.exit(0);
    });
  });
  return 0;
}

async function cmdStudio(args: ReturnType<typeof parseArgs>): Promise<number> {
  const portStr = getStringFlag(args.flags, 'port', 'p');
  const running = await startStudioServer({
    port: portStr ? Number(portStr) : 4173
  });

  console.log(`\n${c.bold('HookAnvil Studio')} running at ${c.cyan(running.url)}`);
  console.log(`  Built-in demo sink: ${c.dim(`${running.url}/api/sink`)}`);
  console.log(`  100% offline • Zero dependencies • Press Ctrl+C to stop.\n`);

  await new Promise<void>(() => {
    process.on('SIGINT', async () => {
      await running.close();
      process.exit(0);
    });
  });
  return 0;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args.positionals[0];

  if (getBoolFlag(args.flags, 'version', 'v')) {
    console.log(VERSION);
    return;
  }

  if (!cmd || cmd === 'help' || getBoolFlag(args.flags, 'help', 'h')) {
    printHelp();
    return;
  }

  let code = 0;
  try {
    switch (cmd) {
      case 'list':
        code = await cmdList(getBoolFlag(args.flags, 'json'));
        break;
      case 'fire':
        code = await cmdFire(args);
        break;
      case 'scenario':
        code = await cmdScenario(args);
        break;
      case 'verify':
        code = await cmdVerify(args);
        break;
      case 'export':
        code = await cmdExport(args);
        break;
      case 'listen':
        code = await cmdListen(args);
        break;
      case 'studio':
        code = await cmdStudio(args);
        break;
      default:
        console.error(c.red(`Unknown command "${cmd}". Run \`hookanvil --help\` for usage.`));
        code = 2;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(c.red(`Error: ${message}`));
    code = 1;
  }

  process.exitCode = code;
}

void main();
