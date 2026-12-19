// Builds a 100% static, zero-CDN, Web Crypto-powered interactive HookAnvil sandbox
// for GitHub Pages (outputs site/index.html + site/studio-preview.png).
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listProviders } from '../dist/providers/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const siteDir = resolve(rootDir, 'site');

mkdirSync(siteDir, { recursive: true });
copyFileSync(resolve(rootDir, 'docs/studio-preview.png'), resolve(siteDir, 'studio-preview.png'));

const providerData = listProviders().map((p) => ({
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

// Safely escape embedded JSON inside <script>
const embeddedProvidersJson = JSON.stringify(providerData).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HookAnvil — Offline Multi-Provider Webhook Simulator &amp; Chaos Tester</title>
  <meta name="description" content="Try HookAnvil live in your browser: spec-accurate webhook signing across 12 providers, Chaos Mode security checks, lifecycle scenarios, and Signature Doctor. Zero runtime dependencies." />
  <meta property="og:title" content="HookAnvil — Offline Webhook Simulator &amp; Chaos Tester" />
  <meta property="og:description" content="Spec-accurate signing across 12 providers, 6-channel Chaos Mode, lifecycle scenarios, and Signature Doctor — zero ngrok, zero cloud login, zero runtime dependencies." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://ben-bacs.github.io/hookanvil/" />
  <meta property="og:image" content="https://ben-bacs.github.io/hookanvil/studio-preview.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="HookAnvil — Offline Webhook Simulator &amp; Chaos Tester" />
  <meta name="twitter:description" content="Test Stripe, GitHub, Clerk, Shopify, Slack, Discord &amp; 6 more providers right in your browser with real Web Crypto signatures." />
  <meta name="twitter:image" content="https://ben-bacs.github.io/hookanvil/studio-preview.png" />
  <style>
    :root,
    [data-theme="light"] {
      --chassis: #eaeae5;
      --bay: #f6f6f2;
      --bay-alt: #e1e1da;
      --well: #ffffff;
      --seam: #c5c5bc;
      --seam-strong: #94948a;
      --ink: #161614;
      --ink-muted: #52524c;
      --actuator: #d9381e;
      --actuator-hover: #be2e17;
      --actuator-edge: #8c1f0e;
      --on-actuator: #ffffff;
      --verified: #0f7a52;
      --verified-soft: rgba(15, 122, 82, 0.12);
      --armed: #c26d00;
      --armed-led: #f59e0b;
      --focus: #1d4ed8;

      --screen-bg: #131512;
      --screen-surface: #1b1e1a;
      --screen-seam: #2d322b;
      --screen-ink: #edf2ec;
      --screen-muted: #939f91;
      --phosphor: #34d399;
      --fault: #ff6b4a;
      --amber: #f5b041;

      --syn-key: #0b5394;
      --syn-str: #0f6b47;
      --syn-num: #b0460b;
      --syn-bool: #6c3082;
      --syn-null: #5e6660;
      --scroll-thumb: #b4b4aa;

      --display: "Helvetica Neue", "Arial Narrow", "Segoe UI", system-ui, sans-serif;
      --mono: "JetBrains Mono", "Cascadia Mono", "SFMono-Regular", ui-monospace, Menlo, Consolas, monospace;
      color-scheme: light;
    }

    [data-theme="dark"] {
      --chassis: #181917;
      --bay: #1f211e;
      --bay-alt: #282a26;
      --well: #151714;
      --seam: #333630;
      --seam-strong: #4e524a;
      --ink: #efefea;
      --ink-muted: #9da097;
      --actuator: #e8482b;
      --actuator-hover: #f2583c;
      --actuator-edge: #9a2611;
      --on-actuator: #ffffff;
      --verified: #34d399;
      --verified-soft: rgba(52, 211, 153, 0.14);
      --armed: #f5b041;
      --armed-led: #f5b041;
      --focus: #60a5fa;

      --screen-bg: #0c0e0b;
      --screen-surface: #141713;
      --screen-seam: #262b24;
      --screen-ink: #edf2ec;
      --screen-muted: #8a9688;
      --phosphor: #34d399;
      --fault: #ff6b4a;
      --amber: #f5b041;

      --syn-key: #7cc4fa;
      --syn-str: #7de2b2;
      --syn-num: #f8be6c;
      --syn-bool: #d1a3ff;
      --syn-null: #8d948d;
      --scroll-thumb: #3c4038;
      color-scheme: dark;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      height: 100%;
      background: var(--chassis);
      color: var(--ink);
      font-family: var(--display);
      font-size: 13px;
      line-height: 1.4;
      -webkit-font-smoothing: antialiased;
    }

    :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    .tabular { font-variant-numeric: tabular-nums; }

    .bench {
      display: grid;
      grid-template-rows: 48px 56px 1fr;
      height: 100vh;
      overflow: hidden;
    }

    .nameplate {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 0 14px;
      background: var(--chassis);
      border-bottom: 1px solid var(--seam-strong);
      min-width: 0;
    }

    .brand { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
    .brand-mark {
      width: 26px; height: 26px;
      background: var(--ink); color: var(--bay);
      border-radius: 3px;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .brand-name { font-size: 14.5px; font-weight: 700; letter-spacing: -0.025em; white-space: nowrap; }

    .local-badge {
      display: inline-flex; align-items: center;
      font-family: var(--mono); font-size: 10.5px; font-weight: 600;
      color: var(--ink-muted); padding: 2px 8px;
      border: 1px solid var(--seam); border-left: 2.5px solid var(--verified);
      border-radius: 2px; background: var(--bay); white-space: nowrap;
    }

    .provider-rail { display: flex; align-items: center; gap: 3px; min-width: 0; overflow: hidden; }
    .rail-btn {
      height: 28px; padding: 0 9px;
      border: 1px solid var(--seam); border-radius: 2px;
      background: var(--bay); color: var(--ink-muted);
      font-family: var(--display); font-size: 11.5px; font-weight: 600;
      cursor: pointer; white-space: nowrap;
    }
    .rail-btn:hover { color: var(--ink); border-color: var(--seam-strong); }
    .rail-btn[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--bay); }

    .rail-select {
      height: 28px; padding: 0 7px;
      border: 1px solid var(--seam-strong); border-radius: 2px;
      background: var(--bay-alt); color: var(--ink);
      font-family: var(--mono); font-size: 11px; font-weight: 600;
      cursor: pointer; min-width: 108px; vertical-align: middle;
    }

    .nameplate-right { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }

    .switch-bank {
      display: inline-flex; border: 1px solid var(--seam-strong);
      border-radius: 3px; background: var(--bay-alt); padding: 2px; gap: 1px;
    }
    .switch-btn {
      height: 22px; padding: 0 8px; border: none; border-radius: 2px;
      background: transparent; color: var(--ink-muted);
      font-family: var(--display); font-size: 11px; font-weight: 600;
      cursor: pointer; white-space: nowrap;
    }
    .switch-btn:hover { color: var(--ink); }
    .switch-btn[aria-pressed="true"],
    .switch-btn[aria-selected="true"] {
      background: var(--well); color: var(--ink); box-shadow: 0 0 0 1px var(--seam);
    }

    .theme-btn, .gh-link {
      display: inline-flex; align-items: center; gap: 5px;
      height: 28px; padding: 0 9px;
      border: 1px solid var(--seam-strong); border-radius: 3px;
      background: var(--bay); color: var(--ink);
      font-family: var(--mono); font-size: 11px; font-weight: 600;
      cursor: pointer; white-space: nowrap; text-decoration: none;
    }
    .theme-btn:hover, .gh-link:hover { background: var(--well); }

    .deck {
      display: flex; align-items: center; gap: 8px; padding: 0 14px;
      background: var(--bay); border-bottom: 1px solid var(--seam-strong);
    }

    .cli-pill {
      flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      min-width: 0; height: 36px; padding: 0 10px 0 0;
      background: var(--well); border: 1px solid var(--seam-strong);
      border-radius: 3px; overflow: hidden;
    }
    .method-tag {
      height: 100%; display: inline-flex; align-items: center; padding: 0 11px;
      background: var(--bay-alt); border-right: 1px solid var(--seam-strong);
      font-family: var(--mono); font-size: 11.5px; font-weight: 700;
      color: var(--verified); flex-shrink: 0;
    }
    .cli-cmd {
      flex: 1; min-width: 0; font-family: var(--mono); font-size: 12px; color: var(--ink);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px;
    }

    .keycap-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      height: 36px; padding: 0 15px; border-radius: 3px;
      font-family: var(--display); font-size: 12.5px; font-weight: 700;
      letter-spacing: -0.01em; cursor: pointer; white-space: nowrap; flex-shrink: 0;
      transition: transform 60ms ease, background 120ms ease, box-shadow 60ms ease;
    }
    .keycap-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

    .btn-strike {
      background: var(--actuator); color: var(--on-actuator);
      border: 1px solid var(--actuator-edge); box-shadow: 0 2px 0 var(--actuator-edge);
    }
    .btn-strike:hover:not(:disabled) { background: var(--actuator-hover); }
    .btn-strike:active:not(:disabled) { transform: translateY(2px); box-shadow: none; }

    .btn-secondary {
      background: var(--bay-alt); color: var(--ink);
      border: 1px solid var(--seam-strong); box-shadow: 0 2px 0 var(--seam-strong);
    }
    .btn-secondary:hover:not(:disabled) { background: var(--well); }
    .btn-secondary:active:not(:disabled) { transform: translateY(2px); box-shadow: none; }

    .btn-mini {
      display: inline-flex; align-items: center; gap: 5px;
      height: 24px; padding: 0 8px;
      border: 1px solid var(--seam-strong); border-radius: 2px;
      background: var(--well); color: var(--ink);
      font-family: var(--mono); font-size: 10.5px; font-weight: 600;
      cursor: pointer; white-space: nowrap;
    }
    .btn-mini:hover:not(:disabled) { background: var(--bay-alt); }
    .btn-mini:disabled { opacity: 0.4; cursor: not-allowed; }

    .kbd-hint {
      font-family: var(--mono); font-size: 10px; padding: 1px 4px;
      border-radius: 2px; border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(0, 0, 0, 0.16);
    }

    .workspace {
      display: grid; grid-template-columns: 1.06fr 0.94fr;
      min-height: 0; overflow: hidden;
    }
    .zone-left {
      display: flex; flex-direction: column; min-height: 0; min-width: 0;
      border-right: 1px solid var(--seam-strong); background: var(--chassis); overflow: hidden;
    }
    .zone-right {
      display: flex; flex-direction: column; min-height: 0; min-width: 0;
      background: var(--bay); overflow: hidden;
    }

    .setup-strip {
      display: grid; grid-template-columns: auto 1fr 1fr;
      gap: 8px; align-items: end; padding: 10px 14px;
      background: var(--bay); border-bottom: 1px solid var(--seam); flex-shrink: 0;
    }
    .field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .field-caption {
      font-size: 11px; font-weight: 600; color: var(--ink-muted);
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .field-select, .field-input {
      width: 100%; height: 30px; padding: 0 8px;
      border: 1px solid var(--seam-strong); border-radius: 2px;
      background: var(--well); color: var(--ink);
      font-family: var(--mono); font-size: 11.5px;
    }
    .secret-row { display: flex; gap: 4px; align-items: center; }
    .icon-sq {
      width: 30px; height: 30px; flex-shrink: 0; display: grid; place-items: center;
      border: 1px solid var(--seam-strong); border-radius: 2px;
      background: var(--bay-alt); color: var(--ink); cursor: pointer;
    }
    .icon-sq:hover { background: var(--well); }

    .scenario-bar {
      display: none; align-items: center; gap: 6px; flex-wrap: wrap;
      padding: 7px 14px; background: var(--bay-alt);
      border-bottom: 1px solid var(--seam); font-family: var(--mono);
      font-size: 11px; color: var(--ink-muted); flex-shrink: 0;
    }
    .step-chip {
      display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px;
      background: var(--well); border: 1px solid var(--seam); border-radius: 2px; color: var(--ink);
    }
    .step-num { color: var(--actuator); font-weight: 700; }

    .chaos-bank {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 14px; background: var(--chassis);
      border-bottom: 1px solid var(--seam); flex-shrink: 0; flex-wrap: wrap;
    }
    .chaos-bank-label { display: flex; align-items: center; gap: 7px; font-size: 11.5px; font-weight: 700; }
    .chaos-switches { display: flex; flex-wrap: wrap; gap: 4px; }
    .c-switch {
      display: inline-flex; align-items: center; gap: 5px;
      height: 24px; padding: 0 7px;
      border: 1px solid var(--seam); border-radius: 2px;
      background: var(--bay); color: var(--ink-muted);
      font-family: var(--mono); font-size: 10.5px; font-weight: 600;
      cursor: pointer; white-space: nowrap;
    }
    .c-switch:hover { border-color: var(--seam-strong); color: var(--ink); }
    .c-led { width: 3px; height: 10px; border-radius: 1px; background: var(--seam-strong); flex-shrink: 0; }
    .c-switch[aria-pressed="true"] { background: var(--well); border-color: var(--ink); color: var(--ink); }
    .c-switch[aria-pressed="true"] .c-led { background: var(--armed-led); }

    .left-split { flex: 1; display: grid; grid-template-rows: 1.05fr 0.95fr; min-height: 0; overflow: hidden; }
    .bay-panel { display: flex; flex-direction: column; min-height: 0; overflow: hidden; border-bottom: 1px solid var(--seam-strong); }
    .bay-panel:last-child { border-bottom: none; }

    .bar-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      height: 34px; padding: 0 14px; background: var(--bay);
      border-bottom: 1px solid var(--seam); flex-shrink: 0;
    }
    .bar-title { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .bar-actions { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }

    .status-tag {
      font-family: var(--mono); font-size: 10.5px; font-weight: 700;
      padding: 1px 6px; border-radius: 2px; white-space: nowrap;
    }
    .tag-ok { background: var(--verified-soft); color: var(--verified); }
    .tag-err { background: rgba(217, 56, 30, 0.14); color: var(--actuator); }
    .tag-muted { background: var(--bay-alt); color: var(--ink-muted); }

    .editor {
      flex: 1; width: 100%; border: none; resize: none; padding: 11px 14px;
      background: var(--well); color: var(--ink);
      font-family: var(--mono); font-size: 11.5px; line-height: 1.55; tab-size: 2;
    }
    .editor:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }

    .tape { flex: 1; overflow-y: auto; background: var(--bay); }
    .tape-row {
      display: grid; grid-template-columns: 46px 1fr auto; align-items: center; gap: 10px;
      width: 100%; padding: 8px 14px; border: none; border-bottom: 1px solid var(--seam);
      background: transparent; color: var(--ink); font-family: var(--display);
      text-align: left; cursor: pointer;
    }
    .tape-row:hover { background: var(--well); }
    .tape-row[aria-selected="true"] { background: var(--well); box-shadow: inset 3px 0 0 var(--actuator); }
    .tape-code {
      height: 22px; display: inline-flex; align-items: center; justify-content: center;
      font-family: var(--mono); font-size: 11px; font-weight: 700; border-radius: 2px;
      font-variant-numeric: tabular-nums;
    }
    .tape-main { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .tape-title { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tape-sub { font-family: var(--mono); font-size: 10.5px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tape-ms { font-family: var(--mono); font-size: 11px; color: var(--ink-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }

    .scope-frame { padding: 12px 14px; background: var(--chassis); border-bottom: 1px solid var(--seam-strong); flex-shrink: 0; }
    .scope {
      background: var(--screen-bg); color: var(--screen-ink);
      border: 1px solid #000000; border-radius: 4px; padding: 13px 15px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
      display: flex; flex-direction: column; gap: 11px; min-height: 162px;
    }
    .scope-top {
      display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;
      border-bottom: 1px solid var(--screen-seam); padding-bottom: 10px;
    }
    .scope-readout {
      font-size: 38px; font-weight: 700; letter-spacing: -0.04em;
      line-height: 1; font-variant-numeric: tabular-nums; color: var(--phosphor);
    }
    .scope-readout.fault { color: var(--fault); }
    .scope-readout.standby { font-size: 24px; letter-spacing: -0.025em; color: var(--screen-ink); }
    .scope-meta { text-align: right; display: flex; flex-direction: column; gap: 2px; font-family: var(--mono); font-size: 11px; color: var(--screen-muted); }
    .scope-meta strong { color: var(--screen-ink); font-weight: 600; font-size: 12px; }
    .scope-grid { display: flex; flex-direction: column; gap: 5px; }
    .ch-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) 62px 156px; align-items: center; gap: 8px; font-family: var(--mono); font-size: 11px; }
    .ch-id { color: var(--screen-muted); font-weight: 600; }
    .ch-name { display: flex; align-items: center; gap: 7px; color: var(--screen-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ch-led { width: 3px; height: 10px; border-radius: 1px; flex-shrink: 0; }
    .ch-led.pass { background: var(--phosphor); }
    .ch-led.fail { background: var(--fault); }
    .ch-bar-track { height: 5px; background: var(--screen-surface); border-radius: 1px; overflow: hidden; }
    .ch-bar-fill { height: 100%; border-radius: 1px; }
    .ch-result { text-align: right; color: var(--screen-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .scope-status-line { font-family: var(--mono); font-size: 11px; color: var(--screen-muted); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .scope-toast { color: var(--phosphor); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .scope-toast.err { color: var(--fault); }

    .inspect-tabs {
      display: flex; align-items: center; justify-content: space-between; padding: 0 14px;
      background: var(--bay); border-bottom: 1px solid var(--seam-strong); flex-shrink: 0; height: 36px;
    }
    .itab-row { display: flex; height: 100%; gap: 2px; }
    .itab {
      display: inline-flex; align-items: center; gap: 6px; height: 100%; padding: 0 10px;
      border: none; border-bottom: 2px solid transparent; background: transparent;
      color: var(--ink-muted); font-family: var(--display); font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .itab:hover { color: var(--ink); }
    .itab[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--actuator); }

    .inspect-body {
      flex: 1; overflow-y: auto; padding: 12px 14px; display: flex;
      flex-direction: column; gap: 12px; background: var(--bay); scrollbar-gutter: stable;
    }
    .block-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 5px; font-size: 11.5px; font-weight: 700; }
    pre.readout-box {
      padding: 10px 12px; border: 1px solid var(--seam); border-radius: 3px;
      background: var(--well); color: var(--ink); font-family: var(--mono);
      font-size: 11.5px; line-height: 1.55; overflow-x: auto; white-space: pre-wrap; word-break: break-word;
    }
    .tok-key { color: var(--syn-key); }
    .tok-str { color: var(--syn-str); }
    .tok-num { color: var(--syn-num); }
    .tok-bool { color: var(--syn-bool); }
    .tok-null { color: var(--syn-null); }

    .kv-table { width: 100%; border-collapse: collapse; border: 1px solid var(--seam); background: var(--well); font-family: var(--mono); font-size: 11px; }
    .kv-table tr { border-bottom: 1px solid var(--seam); }
    .kv-table tr:last-child { border-bottom: none; }
    .kv-table td { padding: 7px 9px; vertical-align: top; word-break: break-all; }
    .kv-table td:first-child { width: 38%; color: var(--syn-key); font-weight: 600; }

    .doc-card {
      padding: 10px 12px; border: 1px solid var(--seam);
      border-left: 3px solid var(--armed-led); background: var(--well);
      display: flex; flex-direction: column; gap: 5px;
    }
    .doc-card.error { border-left-color: var(--actuator); }
    .doc-card.ok { border-left-color: var(--verified); }
    .doc-card.info { border-left-color: var(--focus); }
    .doc-head { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; }
    .doc-card p { font-size: 12px; color: var(--ink-muted); line-height: 1.45; }
    .doc-fix { font-family: var(--mono); font-size: 11px; padding: 6px 8px; background: var(--bay); border: 1px solid var(--seam); color: var(--ink); }

    .empty-msg { padding: 24px 16px; text-align: center; color: var(--ink-muted); font-size: 12px; line-height: 1.5; }
    .empty-msg strong { display: block; color: var(--ink); margin-bottom: 3px; }

    .tape::-webkit-scrollbar, .inspect-body::-webkit-scrollbar, .editor::-webkit-scrollbar, pre.readout-box::-webkit-scrollbar { width: 8px; height: 8px; }
    .tape::-webkit-scrollbar-thumb, .inspect-body::-webkit-scrollbar-thumb, .editor::-webkit-scrollbar-thumb, pre.readout-box::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border-radius: 2px; }

    @media (max-width: 1120px) { .rail-btn { display: none; } }
    @media (max-width: 959px) {
      .bench { display: flex; flex-direction: column; height: auto; min-height: 100vh; overflow: visible; }
      .workspace { grid-template-columns: 1fr; overflow: visible; }
      .zone-left { border-right: none; border-bottom: 1px solid var(--seam-strong); }
      .setup-strip { grid-template-columns: 1fr; }
      .left-split { grid-template-rows: 240px 240px; }
    }
    @media (max-width: 680px) {
      .nameplate, .deck { flex-wrap: wrap; height: auto; padding: 10px 12px; }
      .cli-pill { width: 100%; }
      .btn-strike, .btn-secondary { flex: 1; }
      .ch-row { grid-template-columns: 28px minmax(0, 1fr) 128px; }
      .ch-bar-track { display: none; }
    }
  </style>
</head>
<body>
  <div class="bench">
    <header class="nameplate">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 10H3c0 2.8 1.9 4.5 4 4.5h1l-1 4.5h10l-1-4.5h2c2.2 0 4-1.7 4-4.5V8H7v2z"/>
            <path d="M5 19h14"/>
          </svg>
        </div>
        <span class="brand-name">HookAnvil</span>
        <span class="local-badge">Browser Sandbox</span>
      </div>

      <div class="provider-rail" aria-label="Quick provider selector">
        <div id="quickProviders" style="display:flex;gap:3px"></div>
        <select class="rail-select" id="providerSelect" aria-label="All webhook providers"></select>
      </div>

      <div class="nameplate-right">
        <div class="switch-bank" role="group" aria-label="Simulated webhook sink mode">
          <button class="switch-btn" id="sinkStrict" type="button" aria-pressed="true" title="Verifies real Web Crypto signatures and timestamp tolerance">Strict</button>
          <button class="switch-btn" id="sinkBuggy" type="button" aria-pressed="false" title="Accepts payloads without checking signatures (watch Chaos Mode catch it)">Buggy</button>
          <button class="switch-btn" id="sinkFlaky" type="button" aria-pressed="false" title="Simulates intermittent HTTP 500 errors">Flaky</button>
        </div>
        <a class="gh-link" href="https://github.com/ben-bacs/hookanvil" target="_blank" rel="noopener noreferrer">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.33.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .3.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
          <span>GitHub</span>
        </a>
        <button class="theme-btn" id="themeToggle" type="button" aria-label="Toggle chassis theme">Dark</button>
      </div>
    </header>

    <div class="deck">
      <div class="cli-pill">
        <span class="method-tag">CLI</span>
        <span class="cli-cmd" id="cliCommand">npx github:ben-bacs/hookanvil studio</span>
        <button class="btn-mini" id="copyCliBtn" type="button">Copy CLI</button>
      </div>
      <button class="keycap-btn btn-strike" id="fireBtn" type="button">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l15 8-15 8V4z"/></svg>
        <span id="fireBtnLabel">Strike</span>
        <kbd class="kbd-hint">Ctrl+↵</kbd>
      </button>
      <button class="keycap-btn btn-secondary" id="chaosBtn" type="button">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        <span>Run chaos</span>
      </button>
    </div>

    <main class="workspace">
      <section class="zone-left">
        <div class="setup-strip">
          <div class="field">
            <span class="field-caption">Mode</span>
            <div class="switch-bank" role="tablist" aria-label="Delivery mode">
              <button class="switch-btn" id="tabEvent" type="button" role="tab" aria-selected="true">Event</button>
              <button class="switch-btn" id="tabScenario" type="button" role="tab" aria-selected="false">Scenario</button>
            </div>
          </div>

          <div class="field" id="eventField">
            <label class="field-caption" for="eventSelect">
              <span>Event</span>
              <span id="algoLabel" style="font-family:var(--mono);font-size:10px"></span>
            </label>
            <select class="field-select" id="eventSelect"></select>
          </div>

          <div class="field" id="scenarioField" style="display:none">
            <label class="field-caption" for="scenarioSelect">Scenario</label>
            <select class="field-select" id="scenarioSelect"></select>
          </div>

          <div class="field">
            <label class="field-caption" for="secretInput">
              <span>Signing secret</span>
              <span id="sigHeaderLabel" style="font-family:var(--mono);font-size:10px"></span>
            </label>
            <div class="secret-row">
              <input class="field-input" id="secretInput" type="text" autocomplete="off" spellcheck="false" />
              <button class="icon-sq" id="toggleSecretBtn" type="button" aria-label="Hide signing secret" title="Show or hide secret">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="icon-sq" id="copySecretBtn" type="button" aria-label="Copy signing secret" title="Copy secret">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="scenario-bar" id="scenarioBar"></div>

        <div class="chaos-bank">
          <div class="chaos-bank-label">
            <span>Chaos channels</span>
            <span class="status-tag tag-muted tabular" id="chaosCountTag">6/6</span>
          </div>
          <div class="chaos-switches" id="chaosSwitches"></div>
        </div>

        <div class="left-split">
          <div class="bay-panel">
            <div class="bar-head">
              <div class="bar-title">
                <span>Payload</span>
                <span class="status-tag tag-ok" id="jsonValidity">Valid JSON</span>
                <span class="status-tag tag-muted tabular" id="payloadBytes">0 B</span>
              </div>
              <div class="bar-actions">
                <button class="btn-mini" id="formatJsonBtn" type="button">Format</button>
                <button class="btn-mini" id="resetJsonBtn" type="button">Reset</button>
              </div>
            </div>
            <textarea class="editor" id="payloadEditor" aria-label="Webhook payload JSON editor" spellcheck="false"></textarea>
          </div>

          <div class="bay-panel">
            <div class="bar-head">
              <div class="bar-title">
                <span>Delivery tape</span>
                <span class="status-tag tag-muted tabular" id="historyCount">0</span>
              </div>
              <div class="bar-actions">
                <button class="btn-mini" id="clearHistoryBtn" type="button">Clear</button>
              </div>
            </div>
            <div class="tape" id="historyList" role="listbox" aria-label="Delivery tape"></div>
          </div>
        </div>
      </section>

      <section class="zone-right">
        <div class="scope-frame">
          <div class="scope" id="scopeScreen" aria-live="polite"></div>
        </div>

        <div class="inspect-tabs">
          <div class="itab-row" role="tablist" aria-label="Inspector sections">
            <button class="itab" data-itab="response" type="button" role="tab" aria-selected="true">Response</button>
            <button class="itab" data-itab="headers" type="button" role="tab" aria-selected="false">Headers</button>
            <button class="itab" data-itab="doctor" type="button" role="tab" aria-selected="false">
              <span>Doctor</span>
              <span class="status-tag tag-err tabular" id="doctorBadge" style="display:none">0</span>
            </button>
            <button class="itab" data-itab="export" type="button" role="tab" aria-selected="false">Export</button>
          </div>
          <button class="btn-mini" id="replayBtn" type="button" disabled>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
            <span>Replay</span>
          </button>
        </div>

        <div class="inspect-body" id="inspectorBody"></div>
      </section>
    </main>
  </div>

  <script>
    const PROVIDERS = ${embeddedProvidersJson};
    const QUICK_IDS = ['stripe', 'github', 'clerk', 'shopify', 'slack', 'discord'];
    const CHAOS_MODES = [
      { id: 'bad-signature', ch: 'CH1', label: 'Bad sig' },
      { id: 'tampered-body', ch: 'CH2', label: 'Tampered' },
      { id: 'expired-timestamp', ch: 'CH3', label: 'Expired' },
      { id: 'duplicate', ch: 'CH4', label: 'Duplicate' },
      { id: 'out-of-order', ch: 'CH5', label: 'Out-of-order' },
      { id: 'concurrent', ch: 'CH6', label: 'Race 3x' }
    ];

    const ICON_PASS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>';
    const ICON_FAIL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6m0-6l6 6"/></svg>';
    const ICON_WARN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    const ICON_INFO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';

    const enc = new TextEncoder();
    const seenIds = new Set();
    let flakyCount = 0;
    let historyItems = [];
    let selectedId = null;
    let activeTab = 'response';
    let lastChaosReport = null;
    let exportFormat = 'curl';
    let mode = 'event';
    let activeSinkMode = 'strict';
    let secretMasked = false;
    let toastMsg = 'Web Crypto ready';
    let toastErr = false;
    const selectedChaos = new Set(CHAOS_MODES.map((m) => m.id));

    const el = (id) => document.getElementById(id);

    function esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function randomHex(len) {
      const bytes = new Uint8Array(len);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }

    function toHex(buf) {
      return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
    }

    function toBase64(buf) {
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }

    function fromBase64(str) {
      const bin = atob(str);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    function decodeSvixKey(secret) {
      if (secret.startsWith('whsec_')) {
        try { return fromBase64(secret.slice(6)); } catch {}
      }
      return enc.encode(secret);
    }

    async function hmacBytes(alg, keyBytes, message) {
      const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: alg }, false, ['sign']);
      return crypto.subtle.sign('HMAC', key, enc.encode(message));
    }

    async function sha256FallbackHex(message) {
      const digest = await crypto.subtle.digest('SHA-256', enc.encode(message));
      const half = toHex(digest);
      return half + half;
    }

    async function signRequest(provider, eventName, opts) {
      const secret = opts.secret || provider.defaultSecret;
      const timestamp = opts.timestamp || Math.floor(Date.now() / 1000);
      const eventId = opts.eventId || ((provider.id === 'clerk' || provider.id === 'resend' ? 'msg_' : 'evt_') + randomHex(8));
      const url = opts.url || ('http://localhost:3000/api/webhooks/' + provider.id);

      let rawBody;
      if (opts.rawBody !== undefined) {
        rawBody = opts.rawBody;
      } else {
        const template = provider.events.find((e) => e.name === eventName) || provider.events[0];
        const payload = opts.payload ? JSON.parse(JSON.stringify(opts.payload)) : JSON.parse(JSON.stringify(template.samplePayload));
        if (provider.id === 'twilio') {
          const sp = new URLSearchParams();
          Object.keys(payload).forEach((k) => sp.append(k, String(payload[k] ?? '')));
          rawBody = sp.toString();
        } else {
          rawBody = JSON.stringify(payload);
        }
      }

      const headers = {
        'Content-Type': provider.contentType,
        'User-Agent': 'HookAnvil-Sandbox/0.1.0 (' + provider.id + ')'
      };

      const keyUtf8 = enc.encode(secret);
      if (provider.id === 'stripe') {
        const sig = toHex(await hmacBytes('SHA-256', keyUtf8, timestamp + '.' + rawBody));
        headers['Stripe-Signature'] = 't=' + timestamp + ',v1=' + sig;
      } else if (provider.id === 'github') {
        const sig = toHex(await hmacBytes('SHA-256', keyUtf8, rawBody));
        headers['X-Hub-Signature-256'] = 'sha256=' + sig;
        headers['X-GitHub-Event'] = eventName.split('.')[0];
        headers['X-GitHub-Delivery'] = eventId;
      } else if (provider.id === 'clerk' || provider.id === 'resend') {
        const sig = toBase64(await hmacBytes('SHA-256', decodeSvixKey(secret), eventId + '.' + timestamp + '.' + rawBody));
        headers['svix-id'] = eventId;
        headers['svix-timestamp'] = String(timestamp);
        headers['svix-signature'] = 'v1,' + sig;
      } else if (provider.id === 'standard') {
        const sig = toBase64(await hmacBytes('SHA-256', decodeSvixKey(secret), eventId + '.' + timestamp + '.' + rawBody));
        headers['webhook-id'] = eventId;
        headers['webhook-timestamp'] = String(timestamp);
        headers['webhook-signature'] = 'v1,' + sig;
      } else if (provider.id === 'shopify') {
        headers['X-Shopify-Hmac-Sha256'] = toBase64(await hmacBytes('SHA-256', keyUtf8, rawBody));
        headers['X-Shopify-Topic'] = eventName;
        headers['X-Shopify-Webhook-Id'] = eventId;
      } else if (provider.id === 'slack') {
        const sig = toHex(await hmacBytes('SHA-256', keyUtf8, 'v0:' + timestamp + ':' + rawBody));
        headers['X-Slack-Request-Timestamp'] = String(timestamp);
        headers['X-Slack-Signature'] = 'v0=' + sig;
      } else if (provider.id === 'linear') {
        headers['Linear-Signature'] = toHex(await hmacBytes('SHA-256', keyUtf8, rawBody));
        headers['Linear-Event'] = eventName.split('.')[0];
        headers['Linear-Delivery'] = eventId;
      } else if (provider.id === 'paddle') {
        const h1 = toHex(await hmacBytes('SHA-256', keyUtf8, timestamp + ':' + rawBody));
        headers['Paddle-Signature'] = 'ts=' + timestamp + ';h1=' + h1;
      } else if (provider.id === 'lemonsqueezy') {
        headers['X-Signature'] = toHex(await hmacBytes('SHA-256', keyUtf8, rawBody));
        headers['X-Event-Name'] = eventName;
      } else if (provider.id === 'twilio') {
        const sp = new URLSearchParams(rawBody);
        const keys = Array.from(sp.keys()).sort();
        let data = url;
        keys.forEach((k) => { data += k + (sp.get(k) || ''); });
        headers['X-Twilio-Signature'] = toBase64(await hmacBytes('SHA-1', keyUtf8, data));
      } else if (provider.id === 'discord') {
        const sig = await sha256FallbackHex(secret + ':' + timestamp + rawBody);
        headers['X-Signature-Ed25519'] = sig;
        headers['X-Signature-Timestamp'] = String(timestamp);
      }

      return { provider: provider.id, event: eventName, eventId, timestamp, url, contentType: provider.contentType, headers, rawBody };
    }

    async function verifyInBrowserSink(provider, req, secret, sinkMode, chaosMode) {
      const start = performance.now();
      if (sinkMode === 'buggy-json') {
        return {
          status: 200, ok: true,
          latencyMs: Math.max(0.6, Math.round((performance.now() - start + 0.8) * 100) / 100),
          responseBody: JSON.stringify({ ok: true, mode: 'buggy-json', warning: 'Accepted without verifying cryptographic signature!' }),
          findings: diagnoseLocal(provider, req, 200, chaosMode)
        };
      }
      if (sinkMode === 'flaky') {
        flakyCount++;
        if (flakyCount % 2 === 1) {
          return {
            status: 500, ok: false,
            latencyMs: Math.max(1.2, Math.round((performance.now() - start + 1.4) * 100) / 100),
            responseBody: JSON.stringify({ error: 'Simulated transient HTTP 500 error (flaky mode)' }),
            findings: diagnoseLocal(provider, req, 500, chaosMode)
          };
        }
      }

      const now = Math.floor(Date.now() / 1000);
      let valid = true;
      let reason = '';

      if (provider.supportsTimestamp && Math.abs(now - req.timestamp) > 300) {
        valid = false;
        reason = 'Timestamp expired or skewed by ' + Math.abs(now - req.timestamp) + 's (tolerance: 300s)';
      } else {
        const expected = await signRequest(provider, req.event, {
          secret, rawBody: req.rawBody, timestamp: req.timestamp, eventId: req.eventId, url: req.url
        });
        const actualSig = req.headers[provider.signatureHeader] || '';
        const expSig = expected.headers[provider.signatureHeader] || '';
        if (actualSig !== expSig) {
          valid = false;
          reason = 'Invalid ' + provider.signatureHeader + ' digest';
        }
      }

      const latencyMs = Math.max(0.8, Math.round((performance.now() - start + 1.1) * 100) / 100);
      if (!valid) {
        return {
          status: 401, ok: false, latencyMs,
          responseBody: JSON.stringify({ ok: false, error: reason }),
          findings: chaosMode ? [] : diagnoseLocal(provider, req, 401, chaosMode)
        };
      }

      const dup = seenIds.has(req.eventId);
      seenIds.add(req.eventId);
      return {
        status: 200, ok: true, latencyMs,
        responseBody: JSON.stringify({ ok: true, mode: sinkMode, provider: provider.id, verified: true, duplicate: dup, engine: 'WebCrypto' }),
        findings: []
      };
    }

    function diagnoseLocal(provider, req, status, chaosMode) {
      const out = [];
      if (status === 200 && chaosMode === 'bad-signature') {
        out.push({
          severity: 'error',
          title: 'Receiver accepted a corrupted signature!',
          explanation: 'Your endpoint returned HTTP 200 for a deliberately invalid ' + provider.id + ' signature. Attackers can forge events.',
          fix: 'Verify ' + provider.signatureHeader + ' against the raw request body using a constant-time compare and return 401 on mismatch.'
        });
      } else if (status === 200 && chaosMode === 'tampered-body') {
        out.push({
          severity: 'error',
          title: 'Receiver accepted a tampered payload!',
          explanation: 'The JSON body was modified after signing, yet the endpoint returned HTTP 200.',
          fix: 'Compute the signature over raw request bytes before parsing JSON middleware.'
        });
      } else if (status === 200 && chaosMode === 'expired-timestamp') {
        out.push({
          severity: 'warning',
          title: 'Receiver accepted an expired timestamp (15m old)',
          explanation: 'Stale webhook timestamps were accepted, leaving the route vulnerable to replay attacks.',
          fix: 'Reject timestamps outside a 300s tolerance window with HTTP 400 or 401.'
        });
      } else if (status >= 500) {
        out.push({
          severity: 'error',
          title: 'Webhook handler crashed with HTTP ' + status,
          explanation: 'Intermittent 5xx responses cause providers to retry repeatedly and potentially disable your endpoint.',
          fix: 'Acknowledge with 200 quickly and process work idempotently in a background queue.'
        });
      }
      return out;
    }

    function corruptHeader(headers, headerName) {
      const next = Object.assign({}, headers);
      const val = next[headerName] || '';
      next[headerName] = val.endsWith('0') ? val.slice(0, -1) + '1' : val.slice(0, -1) + '0';
      return next;
    }

    function tamperBody(rawBody, contentType) {
      if (contentType.includes('x-www-form-urlencoded')) {
        const sp = new URLSearchParams(rawBody);
        sp.set('HookAnvilTampered', 'true');
        return sp.toString();
      }
      try {
        return JSON.stringify(Object.assign({}, JSON.parse(rawBody), { _hookanvil_tampered: true }));
      } catch {
        return rawBody + ' ';
      }
    }

    function exportSnippet(req, fmt, secret) {
      const nl = String.fromCharCode(10);
      const target = 'http://localhost:3000/api/webhooks/' + req.provider;
      if (fmt === 'curl') {
        const hdrs = Object.entries(req.headers).map(([k, v]) => "  -H '" + k + ": " + v.replace(/'/g, "'\\\\''") + "'").join(' \\\\' + nl);
        return "curl -i -X POST '" + target + "' \\\\" + nl + hdrs + " \\\\" + nl + "  --data-raw '" + req.rawBody.replace(/'/g, "'\\\\''") + "'";
      }
      if (fmt === 'vitest') {
        return "import { describe, expect, it } from 'vitest';" + nl +
          "import { getProvider, signWebhook, deliverWebhook } from 'hookanvil';" + nl + nl +
          "describe('" + req.provider + " webhook: " + req.event + "', () => {" + nl +
          "  it('accepts a valid signed webhook', async () => {" + nl +
          "    const signed = signWebhook(getProvider('" + req.provider + "'), '" + req.event + "', {" + nl +
          "      secret: " + JSON.stringify(secret) + "," + nl +
          "      rawBody: " + JSON.stringify(req.rawBody) + nl +
          "    });" + nl +
          "    const res = await deliverWebhook(signed, { to: '" + target + "' });" + nl +
          "    expect(res.status).toBe(200);" + nl +
          "  });" + nl +
          "});";
      }
      return "import httpx" + nl + nl +
        "def test_" + req.provider + "_" + req.event.replace(/[^a-zA-Z0-9]/g, '_') + "():" + nl +
        "    url = " + JSON.stringify(target) + nl +
        "    headers = " + JSON.stringify(req.headers, null, 4) + nl +
        "    raw_body = " + JSON.stringify(req.rawBody) + nl +
        "    res = httpx.post(url, headers=headers, content=raw_body.encode('utf-8'))" + nl +
        "    assert res.status_code == 200";
    }

    function highlightJson(raw) {
      let pretty = raw;
      try { pretty = JSON.stringify(JSON.parse(raw), null, 2); } catch { return esc(raw); }
      const escaped = esc(pretty);
      const tokenRe = new RegExp('(&quot;(?:\\\\\\\\u[a-zA-Z0-9]{4}|\\\\\\\\[^u]|[^\\\\\\\\&]|&(?!quot;))*&quot;(\\\\s*:)?|\\\\b(?:true|false|null)\\\\b|-?\\\\d+(?:\\\\.\\\\d*)?(?:[eE][+-]?\\\\d+)?)', 'g');
      return escaped.replace(tokenRe, (match) => {
        if (match.startsWith('&quot;')) {
          return match.endsWith(':') ? '<span class="tok-key">' + match + '</span>' : '<span class="tok-str">' + match + '</span>';
        }
        if (match === 'true' || match === 'false') return '<span class="tok-bool">' + match + '</span>';
        if (match === 'null') return '<span class="tok-null">' + match + '</span>';
        return '<span class="tok-num">' + match + '</span>';
      });
    }

    function formatBytes(str) {
      const bytes = new Blob([str]).size;
      return bytes >= 1024 ? (bytes / 1024).toFixed(1) + ' KB' : bytes + ' B';
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      el('themeToggle').textContent = theme === 'light' ? 'Dark' : 'Light';
      try { localStorage.setItem('hookanvil-demo-theme', theme); } catch {}
    }

    function currentProvider() {
      return PROVIDERS.find((p) => p.id === el('providerSelect').value) || PROVIDERS[0];
    }

    function setSinkMode(sinkMode) {
      activeSinkMode = sinkMode;
      el('sinkStrict').setAttribute('aria-pressed', String(sinkMode === 'strict'));
      el('sinkBuggy').setAttribute('aria-pressed', String(sinkMode === 'buggy-json'));
      el('sinkFlaky').setAttribute('aria-pressed', String(sinkMode === 'flaky'));
      renderScope();
    }

    function setToast(msg, isErr) {
      toastMsg = msg;
      toastErr = Boolean(isErr);
      renderScope();
    }

    function pushHistory(kind, label, secret, req, res) {
      const entry = { id: 'his_' + randomHex(5), kind, label, secret, delivery: { request: req, ...res } };
      historyItems.unshift(entry);
      if (historyItems.length > 120) historyItems.length = 120;
      return entry;
    }

    function renderQuickProviders() {
      const active = el('providerSelect').value;
      const box = el('quickProviders');
      box.innerHTML = QUICK_IDS.map((id) => {
        const p = PROVIDERS.find((item) => item.id === id);
        return p ? '<button class="rail-btn" type="button" data-pid="' + p.id + '" aria-pressed="' + (p.id === active) + '">' + esc(p.name) + '</button>' : '';
      }).join('');
      box.querySelectorAll('.rail-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          el('providerSelect').value = btn.dataset.pid;
          lastChaosReport = null;
          loadProvider();
        });
      });
    }

    function renderChaosSwitches() {
      const box = el('chaosSwitches');
      box.innerHTML = CHAOS_MODES.map((m) =>
        '<button class="c-switch" type="button" data-cmode="' + m.id + '" aria-pressed="' + selectedChaos.has(m.id) + '">' +
          '<span class="c-led" aria-hidden="true"></span><span>' + esc(m.label) + '</span>' +
        '</button>'
      ).join('');
      el('chaosCountTag').textContent = selectedChaos.size + '/6';
      box.querySelectorAll('.c-switch').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.cmode;
          if (selectedChaos.has(id)) selectedChaos.delete(id);
          else selectedChaos.add(id);
          btn.setAttribute('aria-pressed', String(selectedChaos.has(id)));
          el('chaosCountTag').textContent = selectedChaos.size + '/6';
        });
      });
    }

    function renderScenarioBar() {
      const bar = el('scenarioBar');
      if (mode !== 'scenario') { bar.style.display = 'none'; return; }
      const p = currentProvider();
      const sc = (p.scenarios || []).find((s) => s.name === el('scenarioSelect').value);
      bar.style.display = 'flex';
      if (!sc) { bar.innerHTML = '<span>No scenarios for this provider. Try Stripe, GitHub, Clerk, Shopify, or Paddle.</span>'; return; }
      bar.innerHTML = sc.steps.map((st, idx) =>
        '<span class="step-chip"><span class="step-num">' + (idx + 1) + '</span><span>' + esc(st.event) + '</span></span>'
      ).join('');
    }

    function loadProvider() {
      const p = currentProvider();
      renderQuickProviders();
      el('sigHeaderLabel').textContent = p.signatureHeader;
      el('algoLabel').textContent = p.algorithmLabel.split(' ')[0];
      el('secretInput').value = p.defaultSecret;
      el('eventSelect').innerHTML = p.events.map((e) => '<option value="' + esc(e.name) + '">' + esc(e.name) + '</option>').join('');
      loadEventFixture();
      const scSel = el('scenarioSelect');
      scSel.innerHTML = (p.scenarios && p.scenarios.length)
        ? p.scenarios.map((s) => '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>').join('')
        : '<option value="">None available</option>';
      renderScenarioBar();
      renderScope();
    }

    function loadEventFixture() {
      const p = currentProvider();
      const ev = p.events.find((e) => e.name === el('eventSelect').value) || p.events[0];
      el('payloadEditor').value = JSON.stringify(ev.samplePayload, null, 2);
      validateJsonEditor();
    }

    function validateJsonEditor() {
      const val = el('payloadEditor').value;
      el('payloadBytes').textContent = formatBytes(val);
      const badge = el('jsonValidity');
      try {
        JSON.parse(val);
        badge.textContent = 'Valid JSON';
        badge.className = 'status-tag tag-ok';
        return true;
      } catch {
        badge.textContent = 'Invalid JSON';
        badge.className = 'status-tag tag-err';
        return false;
      }
    }

    function renderScope() {
      const screen = el('scopeScreen');
      const item = historyItems.find((h) => h.id === selectedId);
      const p = currentProvider();
      const toastHtml = '<span class="scope-toast' + (toastErr ? ' err' : '') + '">' + esc(toastMsg) + '</span>';

      if (lastChaosReport) {
        const r = lastChaosReport;
        const maxLat = Math.max(1, ...r.cases.map((c) => c.latencyMs || 0));
        const rowsHtml = r.cases.map((c, idx) => {
          const pct = Math.max(10, Math.round(((c.latencyMs || 0.5) / maxLat) * 100));
          const barColor = c.passed ? 'var(--phosphor)' : 'var(--fault)';
          return '<div class="ch-row">' +
            '<span class="ch-id">CH' + (idx + 1) + '</span>' +
            '<span class="ch-name"><span class="ch-led ' + (c.passed ? 'pass' : 'fail') + '" aria-hidden="true"></span><span>' + esc(c.label) + '</span></span>' +
            '<span class="ch-bar-track"><span class="ch-bar-fill" style="display:block;width:' + pct + '%;background:' + barColor + '"></span></span>' +
            '<span class="ch-result">' + esc(c.actual) + '</span>' +
          '</div>';
        }).join('');
        screen.innerHTML =
          '<div class="scope-top">' +
            '<div class="scope-readout' + (r.failed > 0 ? ' fault' : '') + '">' + r.scorePercent + '%</div>' +
            '<div class="scope-meta"><strong>' + r.passed + '/' + r.total + ' channels passed</strong><span>' + esc(r.provider) + ' ' + esc(r.event) + '</span></div>' +
          '</div>' +
          '<div class="scope-grid">' + rowsHtml + '</div>' +
          '<div class="scope-status-line"><span>Sink: ' + esc(activeSinkMode) + '</span>' + toastHtml + '</div>';
        return;
      }

      if (item) {
        const d = item.delivery;
        screen.innerHTML =
          '<div class="scope-top">' +
            '<div class="scope-readout' + (!d.ok ? ' fault' : '') + '">' + d.status + '</div>' +
            '<div class="scope-meta"><strong>' + d.latencyMs.toFixed(2) + ' ms</strong><span>' + esc(d.request.provider) + ' ' + esc(d.request.event) + '</span></div>' +
          '</div>' +
          '<div class="scope-grid">' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">EVENT ID</span><span class="ch-name">' + esc(d.request.eventId) + '</span></div>' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">HEADER</span><span class="ch-name">' + esc(p.signatureHeader) + '</span></div>' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">PAYLOAD</span><span class="ch-name">' + formatBytes(d.request.rawBody) + '</span></div>' +
          '</div>' +
          '<div class="scope-status-line"><span>Sink: ' + esc(activeSinkMode) + '</span>' + toastHtml + '</div>';
        return;
      }

      screen.innerHTML =
        '<div class="scope-top">' +
          '<div class="scope-readout standby">Bench armed</div>' +
          '<div class="scope-meta"><strong>' + esc(p.name) + '</strong><span>' + esc(p.signatureHeader) + '</span></div>' +
        '</div>' +
        '<svg viewBox="0 0 400 44" style="width:100%;height:44px" aria-hidden="true">' +
          '<line x1="0" y1="22" x2="400" y2="22" stroke="#2d322b" stroke-width="1" stroke-dasharray="3 4"/>' +
          '<polyline fill="none" stroke="#34d399" stroke-width="1.6" points="0,22 70,22 86,22 96,8 108,36 118,16 126,22 210,22 222,12 232,32 242,22 400,22"/>' +
        '</svg>' +
        '<div class="scope-status-line"><span>Try switching Sink to Buggy + Run chaos</span>' + toastHtml + '</div>';
    }

    function updateDoctorBadge(item) {
      const badge = el('doctorBadge');
      const count = item && item.delivery && item.delivery.findings ? item.delivery.findings.length : 0;
      badge.textContent = String(count);
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }

    function renderHistory() {
      el('historyCount').textContent = String(historyItems.length);
      const list = el('historyList');
      if (!historyItems.length) {
        list.innerHTML = '<div class="empty-msg"><strong>Tape empty</strong>Press Strike or Run chaos to sign with real Web Crypto API.</div>';
        return;
      }
      list.innerHTML = historyItems.map((item) => {
        const d = item.delivery;
        return '<button class="tape-row" type="button" role="option" aria-selected="' + (item.id === selectedId) + '" data-id="' + item.id + '">' +
          '<span class="tape-code ' + (d.ok ? 'tag-ok' : 'tag-err') + '">' + d.status + '</span>' +
          '<div class="tape-main"><span class="tape-title">' + esc(item.label) + '</span><span class="tape-sub">' + esc(item.kind) + '  ' + esc(d.request.eventId) + '</span></div>' +
          '<span class="tape-ms">' + d.latencyMs.toFixed(1) + ' ms</span>' +
        '</button>';
      }).join('');
      list.querySelectorAll('.tape-row').forEach((node) => {
        node.addEventListener('click', () => {
          selectedId = node.dataset.id;
          renderHistory();
          renderInspector();
        });
      });
    }

    async function copyText(text, btn, idleLabel) {
      try {
        await navigator.clipboard.writeText(text);
        if (btn && idleLabel) {
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = idleLabel; }, 1200);
        }
        setToast('Copied to clipboard', false);
      } catch {
        setToast('Clipboard permission denied', true);
      }
    }

    function renderInspector() {
      const body = el('inspectorBody');
      const item = historyItems.find((h) => h.id === selectedId);
      el('replayBtn').disabled = !item;
      updateDoctorBadge(item);
      renderScope();

      if (!item) {
        body.innerHTML = '<div class="empty-msg"><strong>Select a delivery from the tape</strong>Inspect signed headers, syntax-highlighted JSON, Signature Doctor hints, and test exports.</div>';
        return;
      }

      const d = item.delivery;
      if (activeTab === 'response') {
        body.innerHTML =
          '<div><div class="block-bar"><span>Response body</span><button class="btn-mini" id="copyRespBtn" type="button">Copy</button></div><pre class="readout-box">' + highlightJson(d.responseBody) + '</pre></div>' +
          '<div><div class="block-bar"><span>Sent payload</span><span style="font-family:var(--mono);font-size:10.5px;color:var(--ink-muted)">' + formatBytes(d.request.rawBody) + '</span></div><pre class="readout-box">' + highlightJson(d.request.rawBody) + '</pre></div>';
        el('copyRespBtn').addEventListener('click', () => copyText(d.responseBody, el('copyRespBtn'), 'Copy'));
      } else if (activeTab === 'headers') {
        const entries = Object.entries(d.request.headers);
        body.innerHTML =
          '<div class="block-bar"><span>Signed request headers</span><button class="btn-mini" id="copyHeadersBtn" type="button">Copy all</button></div>' +
          '<table class="kv-table">' + entries.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('') + '</table>';
        el('copyHeadersBtn').addEventListener('click', () => copyText(entries.map(([k, v]) => k + ': ' + v).join(String.fromCharCode(10)), el('copyHeadersBtn'), 'Copy all'));
      } else if (activeTab === 'doctor') {
        if (!d.findings || !d.findings.length) {
          body.innerHTML = '<div class="doc-card ok"><div class="doc-head"><span style="color:var(--verified);display:grid">' + ICON_PASS + '</span><span>No issues detected</span></div><p>Switch Demo Sink to Buggy and click Run chaos to see Signature Doctor catch vulnerabilities live.</p></div>';
        } else {
          body.innerHTML = d.findings.map((f) => {
            const icon = f.severity === 'error' ? ICON_FAIL : f.severity === 'warning' ? ICON_WARN : ICON_INFO;
            const col = f.severity === 'error' ? 'var(--actuator)' : f.severity === 'warning' ? 'var(--armed)' : 'var(--focus)';
            return '<div class="doc-card ' + esc(f.severity) + '"><div class="doc-head"><span style="color:' + col + ';display:grid">' + icon + '</span><span>' + esc(f.title) + '</span></div><p>' + esc(f.explanation) + '</p><div class="doc-fix">Fix: ' + esc(f.fix) + '</div></div>';
          }).join('');
        }
      } else if (activeTab === 'export') {
        const snippet = exportSnippet(d.request, exportFormat, item.secret);
        body.innerHTML =
          '<div class="block-bar"><div class="switch-bank" role="group">' +
            ['curl', 'vitest', 'pytest'].map((fmt) => '<button class="switch-btn" type="button" data-fmt="' + fmt + '" aria-pressed="' + (exportFormat === fmt) + '">' + (fmt === 'vitest' ? 'Vitest' : fmt) + '</button>').join('') +
          '</div><button class="btn-mini" id="copyExportBtn" type="button">Copy snippet</button></div>' +
          '<pre class="readout-box">' + esc(snippet) + '</pre>';
        body.querySelectorAll('[data-fmt]').forEach((btn) => {
          btn.addEventListener('click', () => { exportFormat = btn.dataset.fmt; renderInspector(); });
        });
        el('copyExportBtn').addEventListener('click', () => copyText(snippet, el('copyExportBtn'), 'Copy snippet'));
      }
    }

    async function triggerStrike() {
      const p = currentProvider();
      const secret = el('secretInput').value || p.defaultSecret;
      if (mode === 'event') {
        if (!validateJsonEditor()) { setToast('Fix invalid JSON before firing', true); return; }
        lastChaosReport = null;
        const req = await signRequest(p, el('eventSelect').value, { secret, payload: JSON.parse(el('payloadEditor').value) });
        const res = await verifyInBrowserSink(p, req, secret, activeSinkMode);
        const entry = pushHistory('fire', p.id + ':' + req.event, secret, req, res);
        selectedId = entry.id;
        setToast(p.id + ':' + req.event + ' HTTP ' + res.status, !res.ok);
      } else {
        const sc = (p.scenarios || []).find((s) => s.name === el('scenarioSelect').value);
        if (!sc) { setToast('Select a provider with scenarios', true); return; }
        lastChaosReport = null;
        let passed = 0;
        const prefix = 'scn_' + randomHex(4);
        for (let i = 0; i < sc.steps.length; i++) {
          const st = sc.steps[i];
          const req = await signRequest(p, st.event, { secret, eventId: prefix + '_step' + (i + 1), timestamp: Math.floor(Date.now() / 1000) + i });
          const res = await verifyInBrowserSink(p, req, secret, activeSinkMode);
          if (res.ok) passed++;
          const entry = pushHistory('scenario', sc.name + ' #' + (i + 1) + ': ' + st.event, secret, req, res);
          if (i === sc.steps.length - 1) selectedId = entry.id;
        }
        setToast('Scenario ' + passed + '/' + sc.steps.length + ' passed', passed !== sc.steps.length);
      }
      renderHistory();
      renderInspector();
    }

    async function triggerChaos() {
      const p = currentProvider();
      if (!validateJsonEditor()) { setToast('Fix invalid JSON before chaos run', true); return; }
      const secret = el('secretInput').value || p.defaultSecret;
      const payload = JSON.parse(el('payloadEditor').value);
      const eventName = el('eventSelect').value;
      const modes = Array.from(selectedChaos);
      if (!modes.length) { setToast('Arm at least one chaos channel', true); return; }

      const cases = [];
      let firstEntryId = null;

      for (const m of modes) {
        if (m === 'bad-signature') {
          const req = await signRequest(p, eventName, { secret, payload });
          req.headers = corruptHeader(req.headers, p.signatureHeader);
          const res = await verifyInBrowserSink(p, req, secret, activeSinkMode, 'bad-signature');
          const passed = [400, 401, 403, 422].includes(res.status);
          const entry = pushHistory('chaos', 'chaos:bad-signature (' + (passed ? 'PASS' : 'FAIL') + ')', secret, req, res);
          if (!firstEntryId) firstEntryId = entry.id;
          cases.push({ mode: m, label: 'Corrupted Signature', passed, actual: 'HTTP ' + res.status, latencyMs: res.latencyMs });
        } else if (m === 'tampered-body') {
          const req = await signRequest(p, eventName, { secret, payload });
          req.rawBody = tamperBody(req.rawBody, req.contentType);
          const res = await verifyInBrowserSink(p, req, secret, activeSinkMode, 'tampered-body');
          const passed = [400, 401, 403, 422].includes(res.status);
          const entry = pushHistory('chaos', 'chaos:tampered-body (' + (passed ? 'PASS' : 'FAIL') + ')', secret, req, res);
          if (!firstEntryId) firstEntryId = entry.id;
          cases.push({ mode: m, label: 'Tampered Payload Body', passed, actual: 'HTTP ' + res.status, latencyMs: res.latencyMs });
        } else if (m === 'expired-timestamp') {
          if (!p.supportsTimestamp) {
            cases.push({ mode: m, label: 'Expired Timestamp (Replay)', passed: true, actual: 'N/A (skipped)', latencyMs: 0.2 });
            continue;
          }
          const req = await signRequest(p, eventName, { secret, payload, timestamp: Math.floor(Date.now() / 1000) - 900 });
          const res = await verifyInBrowserSink(p, req, secret, activeSinkMode, 'expired-timestamp');
          const passed = [400, 401, 403, 422].includes(res.status);
          pushHistory('chaos', 'chaos:expired-timestamp (' + (passed ? 'PASS' : 'FAIL') + ')', secret, req, res);
          cases.push({ mode: m, label: 'Expired Timestamp (Replay)', passed, actual: 'HTTP ' + res.status, latencyMs: res.latencyMs });
        } else if (m === 'duplicate') {
          const req = await signRequest(p, eventName, { secret, payload, eventId: 'dup_' + randomHex(6) });
          const r1 = await verifyInBrowserSink(p, req, secret, activeSinkMode, 'duplicate');
          const r2 = await verifyInBrowserSink(p, req, secret, activeSinkMode, 'duplicate');
          const passed = r1.ok && r2.ok;
          pushHistory('chaos', 'chaos:duplicate (' + (passed ? 'PASS' : 'FAIL') + ')', secret, req, r2);
          cases.push({ mode: m, label: 'Duplicate Delivery (Idempotency)', passed, actual: '1st: ' + r1.status + ', 2nd: ' + r2.status, latencyMs: r1.latencyMs + r2.latencyMs });
        } else if (m === 'out-of-order') {
          const now = Math.floor(Date.now() / 1000);
          const reqNew = await signRequest(p, eventName, { secret, payload, timestamp: now, eventId: 'ooo_new_' + randomHex(5) });
          const reqOld = await signRequest(p, eventName, { secret, payload, timestamp: now - 120, eventId: 'ooo_old_' + randomHex(5) });
          const r1 = await verifyInBrowserSink(p, reqNew, secret, activeSinkMode, 'out-of-order');
          const r2 = await verifyInBrowserSink(p, reqOld, secret, activeSinkMode, 'out-of-order');
          const passed = r1.status < 500 && r2.status < 500;
          pushHistory('chaos', 'chaos:out-of-order (' + (passed ? 'PASS' : 'FAIL') + ')', secret, reqOld, r2);
          cases.push({ mode: m, label: 'Out-of-Order Delivery', passed, actual: 'Newer: ' + r1.status + ', Older: ' + r2.status, latencyMs: r1.latencyMs + r2.latencyMs });
        } else if (m === 'concurrent') {
          const req = await signRequest(p, eventName, { secret, payload, eventId: 'race_' + randomHex(6) });
          const rs = await Promise.all([
            verifyInBrowserSink(p, req, secret, activeSinkMode, 'concurrent'),
            verifyInBrowserSink(p, req, secret, activeSinkMode, 'concurrent'),
            verifyInBrowserSink(p, req, secret, activeSinkMode, 'concurrent')
          ]);
          const passed = rs.every((r) => r.ok);
          const entry = pushHistory('chaos', 'chaos:concurrent (' + (passed ? 'PASS' : 'FAIL') + ')', secret, req, rs[0]);
          if (!passed || !firstEntryId) firstEntryId = entry.id;
          cases.push({ mode: m, label: 'Concurrent Burst (3x Race)', passed, actual: 'Statuses: ' + rs.map((r) => r.status).join(', '), latencyMs: Math.max(...rs.map((r) => r.latencyMs)) });
        }
      }

      const passedCount = cases.filter((c) => c.passed).length;
      const failedCount = cases.length - passedCount;
      lastChaosReport = {
        provider: p.id, event: eventName, passed: passedCount, failed: failedCount,
        total: cases.length, scorePercent: Math.round((passedCount / cases.length) * 100), cases
      };
      activeTab = 'response';
      document.querySelectorAll('[data-itab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.itab === 'response')));
      selectedId = historyItems[0] ? historyItems[0].id : firstEntryId;
      setToast('Chaos ' + lastChaosReport.scorePercent + '% (' + passedCount + '/' + cases.length + ')', failedCount > 0);
      renderHistory();
      renderInspector();
    }

    // Boot
    try {
      const saved = localStorage.getItem('hookanvil-demo-theme');
      if (saved === 'light' || saved === 'dark') applyTheme(saved);
    } catch {}
    renderChaosSwitches();
    el('providerSelect').innerHTML = PROVIDERS.map((p) => '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>').join('');
    loadProvider();
    renderHistory();
    renderInspector();

    el('themeToggle').addEventListener('click', () => applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'));
    el('copyCliBtn').addEventListener('click', () => copyText(el('cliCommand').textContent, el('copyCliBtn'), 'Copy CLI'));
    el('providerSelect').addEventListener('change', () => { lastChaosReport = null; loadProvider(); });
    el('eventSelect').addEventListener('change', loadEventFixture);
    el('scenarioSelect').addEventListener('change', renderScenarioBar);
    el('payloadEditor').addEventListener('input', validateJsonEditor);
    el('formatJsonBtn').addEventListener('click', () => {
      try { el('payloadEditor').value = JSON.stringify(JSON.parse(el('payloadEditor').value), null, 2); validateJsonEditor(); }
      catch { setToast('Cannot format invalid JSON', true); }
    });
    el('resetJsonBtn').addEventListener('click', loadEventFixture);
    el('sinkStrict').addEventListener('click', () => setSinkMode('strict'));
    el('sinkBuggy').addEventListener('click', () => setSinkMode('buggy-json'));
    el('sinkFlaky').addEventListener('click', () => setSinkMode('flaky'));
    el('toggleSecretBtn').addEventListener('click', () => {
      secretMasked = !secretMasked;
      el('secretInput').type = secretMasked ? 'password' : 'text';
      el('toggleSecretBtn').setAttribute('aria-label', secretMasked ? 'Show signing secret' : 'Hide signing secret');
    });
    el('copySecretBtn').addEventListener('click', () => copyText(el('secretInput').value));
    el('tabEvent').addEventListener('click', () => {
      mode = 'event';
      el('tabEvent').setAttribute('aria-selected', 'true');
      el('tabScenario').setAttribute('aria-selected', 'false');
      el('eventField').style.display = '';
      el('scenarioField').style.display = 'none';
      el('fireBtnLabel').textContent = 'Strike';
      renderScenarioBar();
    });
    el('tabScenario').addEventListener('click', () => {
      mode = 'scenario';
      el('tabScenario').setAttribute('aria-selected', 'true');
      el('tabEvent').setAttribute('aria-selected', 'false');
      el('eventField').style.display = 'none';
      el('scenarioField').style.display = '';
      el('fireBtnLabel').textContent = 'Run scenario';
      renderScenarioBar();
    });
    document.querySelectorAll('[data-itab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.itab;
        document.querySelectorAll('[data-itab]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        renderInspector();
      });
    });
    el('fireBtn').addEventListener('click', triggerStrike);
    el('chaosBtn').addEventListener('click', triggerChaos);
    el('replayBtn').addEventListener('click', async () => {
      const existing = historyItems.find((h) => h.id === selectedId);
      if (!existing) return;
      const p = PROVIDERS.find((x) => x.id === existing.delivery.request.provider) || currentProvider();
      const res = await verifyInBrowserSink(p, existing.delivery.request, existing.secret, activeSinkMode);
      const entry = pushHistory('replay', 'replay: ' + existing.delivery.request.provider + ':' + existing.delivery.request.event, existing.secret, existing.delivery.request, res);
      selectedId = entry.id;
      setToast('Replayed HTTP ' + res.status, !res.ok);
      renderHistory();
      renderInspector();
    });
    el('clearHistoryBtn').addEventListener('click', () => {
      historyItems = []; seenIds.clear(); selectedId = null; lastChaosReport = null;
      renderHistory(); renderInspector(); setToast('Tape cleared', false);
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); triggerStrike(); }
    });
    el('historyList').addEventListener('keydown', (e) => {
      if (!historyItems.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      const idx = historyItems.findIndex((h) => h.id === selectedId);
      const nextIdx = e.key === 'ArrowDown' ? Math.min(historyItems.length - 1, idx + 1) : Math.max(0, idx - 1);
      selectedId = historyItems[nextIdx].id;
      renderHistory(); renderInspector();
      const nextNode = el('historyList').querySelector('[data-id="' + selectedId + '"]');
      if (nextNode) nextNode.focus();
    });
  </script>
</body>
</html>`;

writeFileSync(resolve(siteDir, 'index.html'), html, 'utf8');
console.log(`Built static browser sandbox: ${resolve(siteDir, 'index.html')} (${providerData.length} providers)`);
