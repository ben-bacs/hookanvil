/**
 * Renders the self-contained, zero-CDN, offline-ready HookAnvil Studio UI.
 * Design system: Forged Graphite (dark) & Swiss Drafting Paper (light).
 */
export function renderStudioHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HookAnvil Studio</title>
  <style>
    :root,
    [data-theme="dark"] {
      --bg: #0c0f14;
      --surface: #12161e;
      --surface-2: #181e29;
      --well: #090c10;
      --border: #222a36;
      --border-strong: #323e50;
      --text: #eef2f8;
      --muted: #8b98ab;
      --accent: #f0a500;
      --accent-hover: #ffb71b;
      --accent-soft: rgba(240, 165, 0, 0.14);
      --on-accent: #0c0f14;
      --ok: #18b87a;
      --ok-soft: rgba(24, 184, 122, 0.14);
      --danger: #f05252;
      --danger-soft: rgba(240, 82, 82, 0.14);
      --info: #3b82f6;
      --info-soft: rgba(59, 130, 246, 0.14);
      --ring: #60a5fa;
      --syn-key: #7dd3fc;
      --syn-str: #86efac;
      --syn-num: #fcd34d;
      --syn-bool: #c4b5fd;
      --syn-null: #94a3b8;
      --scrollbar-thumb: #2b3545;
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
      --sans: "IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
      --mono: "JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color-scheme: dark;
    }

    [data-theme="light"] {
      --bg: #f6f8fb;
      --surface: #ffffff;
      --surface-2: #eef2f7;
      --well: #f1f4f8;
      --border: #dce2ec;
      --border-strong: #bfc9d9;
      --text: #111827;
      --muted: #4b5563;
      --accent: #b45309;
      --accent-hover: #92400e;
      --accent-soft: rgba(180, 83, 9, 0.1);
      --on-accent: #ffffff;
      --ok: #047857;
      --ok-soft: rgba(4, 120, 87, 0.11);
      --danger: #b91c1c;
      --danger-soft: rgba(185, 28, 28, 0.11);
      --info: #1d4ed8;
      --info-soft: rgba(29, 78, 216, 0.11);
      --ring: #2563eb;
      --syn-key: #0369a1;
      --syn-str: #15803d;
      --syn-num: #b45309;
      --syn-bool: #6d28d9;
      --syn-null: #64748b;
      --scrollbar-thumb: #c5cedb;
      --shadow-sm: 0 1px 2px rgba(17, 24, 39, 0.06);
      color-scheme: light;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html,
    body {
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      font-size: 13px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }

    .tabular {
      font-variant-numeric: tabular-nums;
    }

    .mono {
      font-family: var(--mono);
    }

    :focus-visible {
      outline: 2px solid var(--ring);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }

    .app {
      display: grid;
      grid-template-rows: 50px 52px 1fr;
      height: 100vh;
      overflow: hidden;
    }

    /* ---------- Header ---------- */
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 16px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .brand-mark {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      background: var(--accent);
      color: var(--on-accent);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: var(--shadow-sm);
    }

    .brand-title {
      font-weight: 700;
      font-size: 14.5px;
      letter-spacing: -0.015em;
      white-space: nowrap;
    }

    .status-dot {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--muted);
      font-size: 11.5px;
      font-weight: 500;
      white-space: nowrap;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--ok);
      flex-shrink: 0;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    .sink-switch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--muted);
    }

    .sink-label {
      white-space: nowrap;
      font-weight: 500;
    }

    .segmented {
      display: inline-flex;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 2px;
      gap: 2px;
    }

    .seg-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 4px 9px;
      border-radius: 5px;
      font-family: var(--sans);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 150ms ease, color 150ms ease;
    }

    .seg-btn:hover {
      color: var(--text);
    }

    .seg-btn[aria-pressed="true"],
    .seg-btn[aria-selected="true"] {
      background: var(--surface-2);
      color: var(--text);
      box-shadow: inset 0 0 0 1px var(--border-strong);
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--muted);
      cursor: pointer;
      flex-shrink: 0;
      transition: color 150ms ease, border-color 150ms ease, background 150ms ease;
    }

    .icon-btn:hover {
      color: var(--text);
      border-color: var(--border-strong);
      background: var(--surface-2);
    }

    /* ---------- Prominent Request Bar ---------- */
    .request-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 16px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .endpoint-group {
      flex: 1;
      display: flex;
      align-items: center;
      min-width: 0;
      height: 34px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--well);
      overflow: hidden;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }

    .endpoint-group:focus-within {
      border-color: var(--ring);
      box-shadow: 0 0 0 2px var(--info-soft);
    }

    .method-badge {
      display: inline-flex;
      align-items: center;
      height: 100%;
      padding: 0 11px;
      font-family: var(--mono);
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ok);
      background: var(--ok-soft);
      border-right: 1px solid var(--border);
      flex-shrink: 0;
    }

    .endpoint-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      font-family: var(--mono);
      font-size: 12px;
      padding: 0 11px;
    }

    .endpoint-input:focus-visible {
      outline: none;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 34px;
      padding: 0 13px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-family: var(--sans);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 150ms ease, border-color 150ms ease, transform 80ms ease;
    }

    .btn:hover:not(:disabled) {
      border-color: var(--border-strong);
      background: var(--surface);
    }

    .btn:active:not(:disabled) {
      transform: translateY(1px);
    }

    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--on-accent);
      padding: 0 15px;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }

    .btn-chaos {
      width: 100%;
      background: var(--danger-soft);
      border-color: rgba(240, 82, 82, 0.4);
      color: var(--danger);
    }

    .btn-chaos:hover:not(:disabled) {
      background: rgba(240, 82, 82, 0.2);
      border-color: var(--danger);
    }

    .btn-sm {
      height: 26px;
      padding: 0 9px;
      font-size: 11.5px;
      border-radius: 6px;
    }

    .kbd {
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      padding: 1px 5px;
      border-radius: 4px;
      border: 1px solid rgba(12, 15, 20, 0.25);
      background: rgba(12, 15, 20, 0.14);
    }

    [data-theme="light"] .btn-primary .kbd {
      border-color: rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.18);
    }

    /* ---------- 3-Column Workbench ---------- */
    .workbench {
      display: grid;
      grid-template-columns: 276px minmax(300px, 1fr) minmax(350px, 410px);
      min-height: 0;
      overflow: hidden;
    }

    .pane {
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
      border-right: 1px solid var(--border);
      background: var(--bg);
    }

    .pane:last-child {
      border-right: none;
    }

    .pane-controls {
      background: var(--surface);
      padding: 14px;
      gap: 14px;
      overflow-y: auto;
      scroll-padding-top: 12px;
    }

    .control-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .control-group + .control-group {
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }

    .field-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .field-hint {
      font-size: 11px;
      font-weight: 400;
      color: var(--muted);
    }

    select,
    .text-input {
      width: 100%;
      height: 33px;
      padding: 0 10px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--well);
      color: var(--text);
      font-family: var(--sans);
      font-size: 12.5px;
      transition: border-color 150ms ease;
    }

    select:hover,
    .text-input:hover {
      border-color: var(--border-strong);
    }

    .algo-pill {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 7px 10px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--well);
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
    }

    .algo-pill strong {
      color: var(--accent);
      font-weight: 600;
    }

    .mode-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 2px;
      gap: 2px;
    }

    .mode-switch .seg-btn {
      padding: 5px 8px;
      font-size: 12px;
    }

    .secret-wrap {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .secret-wrap .text-input {
      font-family: var(--mono);
      font-size: 11.5px;
    }

    .scenario-steps {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 10px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--well);
      font-size: 11.5px;
      color: var(--muted);
    }

    .scenario-steps li {
      display: flex;
      align-items: center;
      gap: 7px;
      font-family: var(--mono);
    }

    .step-index {
      width: 17px;
      height: 17px;
      border-radius: 4px;
      background: var(--surface-2);
      color: var(--text);
      font-size: 10px;
      font-weight: 700;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    /* Chaos chips */
    .chaos-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .chaos-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--well);
      color: var(--muted);
      font-family: var(--sans);
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: border-color 150ms ease, background 150ms ease, color 150ms ease;
    }

    .chaos-chip:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }

    .chaos-chip[aria-pressed="true"] {
      border-color: rgba(240, 165, 0, 0.5);
      background: var(--accent-soft);
      color: var(--text);
    }

    .chaos-chip .chip-box {
      width: 14px;
      height: 14px;
      border-radius: 4px;
      border: 1px solid var(--border-strong);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      color: transparent;
      background: transparent;
      transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
    }

    .chaos-chip[aria-pressed="true"] .chip-box {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--on-accent);
    }

    .toast-bar {
      min-height: 20px;
      font-size: 12px;
      font-weight: 500;
      color: var(--muted);
      line-height: 1.35;
    }

    .toast-bar.ok {
      color: var(--ok);
    }

    .toast-bar.err {
      color: var(--danger);
    }

    /* ---------- Center Split ---------- */
    .center-split {
      display: grid;
      grid-template-rows: minmax(200px, 1.05fr) minmax(180px, 1fr);
      min-height: 0;
      overflow: hidden;
    }

    .subpane {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
      border-bottom: 1px solid var(--border);
    }

    .subpane:last-child {
      border-bottom: none;
    }

    .pane-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 40px;
      padding: 0 12px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
      white-space: nowrap;
    }

    .pane-head-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      font-size: 12.5px;
      font-weight: 600;
    }

    .pane-head-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
    }

    .pill-ok {
      background: var(--ok-soft);
      color: var(--ok);
    }

    .pill-err {
      background: var(--danger-soft);
      color: var(--danger);
    }

    .pill-neutral {
      background: var(--surface-2);
      color: var(--muted);
    }

    .payload-editor {
      flex: 1;
      width: 100%;
      border: none;
      resize: none;
      padding: 12px 14px;
      background: var(--well);
      color: var(--text);
      font-family: var(--mono);
      font-size: 12px;
      line-height: 1.55;
      tab-size: 2;
      scroll-padding-top: 12px;
    }

    .payload-editor:focus-visible {
      outline: 2px solid var(--ring);
      outline-offset: -2px;
    }

    .history-list {
      flex: 1;
      overflow-y: auto;
      scroll-padding-top: 12px;
      background: var(--bg);
    }

    .history-row {
      display: grid;
      grid-template-columns: 44px 1fr auto;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 12px;
      border: none;
      border-bottom: 1px solid var(--border);
      background: transparent;
      color: var(--text);
      font-family: var(--sans);
      text-align: left;
      cursor: pointer;
      transition: background 120ms ease;
    }

    .history-row:hover {
      background: var(--surface);
    }

    .history-row[aria-selected="true"] {
      background: var(--surface-2);
      box-shadow: inset 3px 0 0 var(--accent);
    }

    .status-code {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 22px;
      border-radius: 5px;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .history-meta {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .history-title {
      font-size: 12.5px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-sub {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: var(--muted);
      font-family: var(--mono);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .kind-tag {
      padding: 0 5px;
      border-radius: 4px;
      background: var(--surface-2);
      color: var(--muted);
      font-family: var(--sans);
      font-size: 10.5px;
      font-weight: 600;
    }

    .history-latency {
      font-family: var(--mono);
      font-size: 11.5px;
      color: var(--muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    /* ---------- Right Inspector ---------- */
    .inspector-tabs {
      display: flex;
      gap: 2px;
      padding: 6px 12px 0;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }

    .itab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--muted);
      padding: 6px 10px 8px;
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: color 150ms ease, border-color 150ms ease;
    }

    .itab:hover {
      color: var(--text);
    }

    .itab[aria-selected="true"] {
      color: var(--text);
      border-bottom-color: var(--accent);
    }

    .inspector-body {
      flex: 1;
      overflow-y: auto;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scrollbar-gutter: stable;
      scroll-padding-top: 12px;
    }

    /* Chaos SVG Gauge Card */
    .chaos-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .chaos-summary {
      display: flex;
      align-items: center;
      gap: 13px;
    }

    .gauge-wrap {
      position: relative;
      width: 58px;
      height: 58px;
      flex-shrink: 0;
    }

    .gauge-svg {
      width: 58px;
      height: 58px;
      transform: rotate(-90deg);
    }

    .gauge-track {
      fill: none;
      stroke: var(--surface-2);
      stroke-width: 6;
    }

    .gauge-arc {
      fill: none;
      stroke-width: 6;
      stroke-linecap: round;
      transition: stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .gauge-label {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-family: var(--mono);
      font-size: 12.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .chaos-headline {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .chaos-headline strong {
      font-size: 13.5px;
      font-weight: 700;
    }

    .chaos-headline span {
      font-size: 12px;
      color: var(--muted);
    }

    .chaos-list {
      display: flex;
      flex-direction: column;
      border-top: 1px solid var(--border);
      padding-top: 6px;
    }

    .chaos-item {
      display: grid;
      grid-template-columns: 16px 1fr auto;
      align-items: center;
      gap: 8px;
      padding: 5px 0;
      font-size: 12px;
      border-bottom: 1px dashed var(--border);
    }

    .chaos-item:last-child {
      border-bottom: none;
    }

    .chaos-item-icon {
      display: grid;
      place-items: center;
    }

    .chaos-item-icon.pass {
      color: var(--ok);
    }

    .chaos-item-icon.fail {
      color: var(--danger);
    }

    .chaos-item-result {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .detail-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .block-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 5px;
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
    }

    pre.code-box {
      background: var(--well);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      font-family: var(--mono);
      font-size: 11.5px;
      line-height: 1.55;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
      color: var(--text);
    }

    .tok-key { color: var(--syn-key); }
    .tok-str { color: var(--syn-str); }
    .tok-num { color: var(--syn-num); }
    .tok-bool { color: var(--syn-bool); }
    .tok-null { color: var(--syn-null); }

    .kv-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      font-family: var(--mono);
      font-size: 11.5px;
      background: var(--well);
    }

    .kv-table tr {
      border-bottom: 1px solid var(--border);
    }

    .kv-table tr:last-child {
      border-bottom: none;
    }

    .kv-table td {
      padding: 7px 9px;
      vertical-align: top;
      word-break: break-all;
    }

    .kv-table td:first-child {
      width: 38%;
      color: var(--syn-key);
      font-weight: 600;
    }

    .finding {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 11px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      background: var(--surface);
    }

    .finding.error { border-left-color: var(--danger); }
    .finding.info { border-left-color: var(--info); }
    .finding.ok { border-left-color: var(--ok); }

    .finding-title {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 12.5px;
      font-weight: 700;
    }

    .finding p {
      font-size: 12px;
      color: var(--muted);
      line-height: 1.45;
    }

    .finding-fix {
      font-family: var(--mono);
      font-size: 11.5px;
      padding: 6px 8px;
      border-radius: 6px;
      background: var(--well);
      border: 1px solid var(--border);
      color: var(--text);
    }

    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 8px;
      padding: 28px 20px;
      color: var(--muted);
      font-size: 12.5px;
      line-height: 1.5;
    }

    .empty strong {
      color: var(--text);
      font-weight: 600;
    }

    /* Scrollbars */
    .pane-controls::-webkit-scrollbar,
    .history-list::-webkit-scrollbar,
    .inspector-body::-webkit-scrollbar,
    .payload-editor::-webkit-scrollbar,
    pre.code-box::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    .pane-controls::-webkit-scrollbar-thumb,
    .history-list::-webkit-scrollbar-thumb,
    .inspector-body::-webkit-scrollbar-thumb,
    .payload-editor::-webkit-scrollbar-thumb,
    pre.code-box::-webkit-scrollbar-thumb {
      background: var(--scrollbar-thumb);
      border-radius: 4px;
    }

    .pane-controls::-webkit-scrollbar-track,
    .history-list::-webkit-scrollbar-track,
    .inspector-body::-webkit-scrollbar-track,
    .payload-editor::-webkit-scrollbar-track,
    pre.code-box::-webkit-scrollbar-track {
      background: transparent;
    }

    /* ---------- Responsive ---------- */
    @media (max-width: 959px) {
      .app {
        display: flex;
        flex-direction: column;
        height: auto;
        min-height: 100vh;
        overflow: visible;
      }

      .workbench {
        grid-template-columns: 1fr;
        overflow: visible;
      }

      .pane {
        border-right: none;
        border-bottom: 1px solid var(--border);
        overflow: visible;
      }

      .center-split {
        grid-template-rows: 260px 260px;
      }

      .sink-label {
        display: none;
      }
    }

    @media (max-width: 640px) {
      .topbar {
        flex-wrap: wrap;
        height: auto;
        padding: 10px 12px;
      }

      .request-bar {
        flex-wrap: wrap;
        height: auto;
        padding: 10px 12px;
      }

      .endpoint-group {
        width: 100%;
      }

      #fireBtn {
        width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="app">
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 10H3c0 2.8 1.9 4.5 4 4.5h1l-1 4.5h10l-1-4.5h2c2.2 0 4-1.7 4-4.5V8H7v2z"/>
            <path d="M5 19h14"/>
          </svg>
        </div>
        <span class="brand-title">HookAnvil Studio</span>
        <span class="status-dot"><span class="dot" aria-hidden="true"></span>Offline</span>
      </div>

      <div class="topbar-right">
        <span class="pill pill-neutral tabular" id="providerCount">12 providers</span>
        <div class="sink-switch">
          <span class="sink-label">Demo sink</span>
          <div class="segmented" role="group" aria-label="Built-in demo sink mode">
            <button class="seg-btn" id="sinkStrict" type="button" aria-pressed="true" title="Verifies cryptographic signature and timestamp tolerance">Strict</button>
            <button class="seg-btn" id="sinkBuggy" type="button" aria-pressed="false" title="Accepts any payload without checking signature">Buggy</button>
            <button class="seg-btn" id="sinkFlaky" type="button" aria-pressed="false" title="Simulates intermittent HTTP 500 errors">Flaky</button>
          </div>
        </div>
        <button class="icon-btn" id="themeToggle" type="button" aria-label="Switch color theme" title="Toggle light and dark theme">
          <svg id="themeIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
          </svg>
        </button>
      </div>
    </header>

    <div class="request-bar">
      <div class="endpoint-group">
        <span class="method-badge">POST</span>
        <input class="endpoint-input" id="targetUrl" type="url" aria-label="Target webhook endpoint URL" spellcheck="false" />
      </div>
      <button class="btn btn-primary" id="fireBtn" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l15 8-15 8V4z"/></svg>
        <span id="fireBtnLabel">Fire webhook</span>
        <kbd class="kbd">Ctrl+↵</kbd>
      </button>
    </div>

    <main class="workbench">
      <!-- Left Rail -->
      <aside class="pane pane-controls">
        <div class="control-group">
          <label class="field-label" for="providerSelect">Provider</label>
          <select id="providerSelect"></select>
          <div class="algo-pill" id="algoInfo">Loading provider metadata...</div>
        </div>

        <div class="control-group">
          <div class="mode-switch" role="tablist" aria-label="Delivery mode">
            <button class="seg-btn" id="tabEvent" type="button" role="tab" aria-selected="true">Single event</button>
            <button class="seg-btn" id="tabScenario" type="button" role="tab" aria-selected="false">Scenario</button>
          </div>

          <div id="eventControls" class="control-group" style="padding-top:4px;border-top:none">
            <label class="field-label" for="eventSelect">Event type</label>
            <select id="eventSelect"></select>
          </div>

          <div id="scenarioControls" class="control-group" style="display:none;padding-top:4px;border-top:none">
            <label class="field-label" for="scenarioSelect">Lifecycle scenario</label>
            <select id="scenarioSelect"></select>
            <div class="field-hint" id="scenarioDesc"></div>
            <ol class="scenario-steps" id="scenarioSteps"></ol>
          </div>
        </div>

        <div class="control-group">
          <label class="field-label" for="secretInput">
            <span>Signing secret</span>
            <span class="field-hint">Test key</span>
          </label>
          <div class="secret-wrap">
            <input class="text-input" id="secretInput" type="text" autocomplete="off" spellcheck="false" />
            <button class="icon-btn" id="toggleSecretBtn" type="button" aria-label="Hide signing secret" title="Show or hide signing secret">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
            <button class="icon-btn" id="copySecretBtn" type="button" aria-label="Copy signing secret" title="Copy signing secret">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="control-group">
          <div class="field-label">
            <span>Chaos suite</span>
            <span class="field-hint tabular" id="chaosSelectedCount">6 selected</span>
          </div>
          <div class="chaos-grid" id="chaosChips"></div>
          <button class="btn btn-chaos" id="chaosBtn" type="button">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            <span>Run chaos suite</span>
          </button>
        </div>

        <div class="toast-bar" id="statusToast" role="status" aria-live="polite"></div>
      </aside>

      <!-- Center Split -->
      <section class="pane center-split">
        <div class="subpane">
          <div class="pane-head">
            <div class="pane-head-left">
              <span>Payload</span>
              <span class="pill pill-ok" id="jsonValidity">Valid JSON</span>
              <span class="field-hint mono tabular" id="payloadBytes">0 B</span>
            </div>
            <div class="pane-head-right">
              <button class="btn btn-sm" id="formatJsonBtn" type="button">Format</button>
              <button class="btn btn-sm" id="resetJsonBtn" type="button">Reset</button>
            </div>
          </div>
          <textarea class="payload-editor" id="payloadEditor" aria-label="Webhook JSON payload editor" spellcheck="false"></textarea>
        </div>

        <div class="subpane">
          <div class="pane-head">
            <div class="pane-head-left">
              <span>Delivery history</span>
              <span class="pill pill-neutral tabular" id="historyCount">0</span>
            </div>
            <div class="pane-head-right">
              <button class="btn btn-sm" id="clearHistoryBtn" type="button">Clear</button>
            </div>
          </div>
          <div class="history-list" id="historyList" role="listbox" aria-label="Delivery history"></div>
        </div>
      </section>

      <!-- Right Inspector -->
      <section class="pane">
        <div class="pane-head">
          <div class="pane-head-left">Inspector</div>
          <div class="pane-head-right">
            <button class="btn btn-sm" id="replayBtn" type="button" disabled>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                <path d="M3 3v5h5"/>
              </svg>
              <span>Replay</span>
            </button>
          </div>
        </div>

        <div class="inspector-tabs" role="tablist" aria-label="Inspector sections">
          <button class="itab" data-itab="response" type="button" role="tab" aria-selected="true">Response</button>
          <button class="itab" data-itab="headers" type="button" role="tab" aria-selected="false">Headers</button>
          <button class="itab" data-itab="doctor" type="button" role="tab" aria-selected="false">
            <span>Doctor</span>
            <span class="pill pill-err tabular" id="doctorBadge" style="display:none">0</span>
          </button>
          <button class="itab" data-itab="export" type="button" role="tab" aria-selected="false">Export</button>
        </div>

        <div class="inspector-body" id="inspectorBody"></div>
      </section>
    </main>
  </div>

  <script>
    const CHAOS_MODES = [
      { id: 'bad-signature', label: 'Bad signature' },
      { id: 'tampered-body', label: 'Tampered body' },
      { id: 'expired-timestamp', label: 'Expired time' },
      { id: 'duplicate', label: 'Duplicate' },
      { id: 'out-of-order', label: 'Out-of-order' },
      { id: 'concurrent', label: 'Concurrent 3x' }
    ];

    const ICON_CHECK = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    const ICON_PASS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>';
    const ICON_FAIL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6m0-6l6 6"/></svg>';
    const ICON_WARN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    const ICON_INFO = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    const ICON_SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
    const ICON_MOON = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

    let providers = [];
    let historyItems = [];
    let selectedId = null;
    let activeTab = 'response';
    let lastChaosReport = null;
    let exportFormat = 'curl';
    let mode = 'event';
    let activeSinkMode = 'strict';
    let secretMasked = false;
    const selectedChaos = new Set(CHAOS_MODES.map((m) => m.id));

    const el = (id) => document.getElementById(id);

    function esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function highlightJson(raw) {
      let pretty = raw;
      try {
        pretty = JSON.stringify(JSON.parse(raw), null, 2);
      } catch {
        return esc(raw);
      }
      const escaped = esc(pretty);
      const tokenRe = new RegExp('(&quot;(?:\\\\\\\\u[a-zA-Z0-9]{4}|\\\\\\\\[^u]|[^\\\\\\\\&]|&(?!quot;))*&quot;(\\\\s*:)?|\\\\b(?:true|false|null)\\\\b|-?\\\\d+(?:\\\\.\\\\d*)?(?:[eE][+-]?\\\\d+)?)', 'g');
      return escaped.replace(tokenRe, (match) => {
        if (match.startsWith('&quot;')) {
          return match.endsWith(':')
            ? '<span class="tok-key">' + match + '</span>'
            : '<span class="tok-str">' + match + '</span>';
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
      el('themeIcon').innerHTML = theme === 'light' ? ICON_MOON : ICON_SUN;
      try { localStorage.setItem('hookanvil-theme', theme); } catch {}
    }

    function currentProvider() {
      return providers.find((p) => p.id === el('providerSelect').value) || providers[0];
    }

    function sinkUrl(sinkMode) {
      const p = currentProvider();
      const secret = encodeURIComponent(el('secretInput').value || p.defaultSecret);
      return location.origin + '/api/sink?provider=' + encodeURIComponent(p.id) + '&mode=' + sinkMode + '&secret=' + secret;
    }

    function setSinkMode(sinkMode) {
      activeSinkMode = sinkMode;
      el('sinkStrict').setAttribute('aria-pressed', String(sinkMode === 'strict'));
      el('sinkBuggy').setAttribute('aria-pressed', String(sinkMode === 'buggy-json'));
      el('sinkFlaky').setAttribute('aria-pressed', String(sinkMode === 'flaky'));
      el('targetUrl').value = sinkUrl(sinkMode);
    }

    function setToast(msg, tone) {
      const t = el('statusToast');
      t.textContent = msg;
      t.className = 'toast-bar' + (tone ? ' ' + tone : '');
    }

    function renderChaosChips() {
      const box = el('chaosChips');
      box.innerHTML = CHAOS_MODES.map((m) => {
        const on = selectedChaos.has(m.id);
        return '<button class="chaos-chip" type="button" data-cmode="' + m.id + '" aria-pressed="' + on + '">' +
          '<span class="chip-box">' + ICON_CHECK + '</span>' +
          '<span>' + esc(m.label) + '</span>' +
        '</button>';
      }).join('');
      el('chaosSelectedCount').textContent = selectedChaos.size + ' selected';

      box.querySelectorAll('.chaos-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.cmode;
          if (selectedChaos.has(id)) selectedChaos.delete(id);
          else selectedChaos.add(id);
          btn.setAttribute('aria-pressed', String(selectedChaos.has(id)));
          el('chaosSelectedCount').textContent = selectedChaos.size + ' selected';
        });
      });
    }

    function renderScenarioMeta() {
      const p = currentProvider();
      const sc = (p.scenarios || []).find((s) => s.name === el('scenarioSelect').value);
      const descEl = el('scenarioDesc');
      const stepsEl = el('scenarioSteps');
      if (!sc) {
        descEl.textContent = 'Select Stripe, GitHub, Clerk, Shopify, or Paddle to run multi-step lifecycle scenarios.';
        stepsEl.style.display = 'none';
        stepsEl.innerHTML = '';
        return;
      }
      descEl.textContent = sc.description;
      stepsEl.style.display = 'flex';
      stepsEl.innerHTML = sc.steps.map((st, idx) =>
        '<li><span class="step-index">' + (idx + 1) + '</span><span>' + esc(st.event) + '</span></li>'
      ).join('');
    }

    function loadProvider() {
      const p = currentProvider();
      if (!p) return;
      el('algoInfo').innerHTML = '<strong>' + esc(p.signatureHeader) + '</strong><span>' + esc(p.algorithmLabel) + '</span>';
      el('secretInput').value = p.defaultSecret;
      setSinkMode(activeSinkMode);

      el('eventSelect').innerHTML = p.events.map((e) =>
        '<option value="' + esc(e.name) + '">' + esc(e.name) + '</option>'
      ).join('');
      loadEventFixture();

      const scSel = el('scenarioSelect');
      if (p.scenarios && p.scenarios.length) {
        scSel.innerHTML = p.scenarios.map((s) =>
          '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>'
        ).join('');
      } else {
        scSel.innerHTML = '<option value="">No scenarios available</option>';
      }
      renderScenarioMeta();
    }

    function loadEventFixture() {
      const p = currentProvider();
      const ev = p.events.find((e) => e.name === el('eventSelect').value) || p.events[0];
      if (!ev) return;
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
        badge.className = 'pill pill-ok';
        return true;
      } catch {
        badge.textContent = 'Invalid JSON';
        badge.className = 'pill pill-err';
        return false;
      }
    }

    function updateDoctorBadge(item) {
      const badge = el('doctorBadge');
      const count = item && item.delivery && item.delivery.findings ? item.delivery.findings.length : 0;
      if (count > 0) {
        badge.textContent = String(count);
        badge.style.display = 'inline-flex';
      } else {
        badge.style.display = 'none';
      }
    }

    function renderHistory() {
      el('historyCount').textContent = String(historyItems.length);
      const list = el('historyList');
      if (!historyItems.length) {
        list.innerHTML = '<div class="empty">' +
          '<strong>No deliveries yet</strong>' +
          '<span>Fire a webhook or run the chaos suite to inspect signed headers and responses.</span>' +
        '</div>';
        return;
      }
      list.innerHTML = historyItems.map((item) => {
        const d = item.delivery;
        const okCls = d.ok ? 'pill-ok' : 'pill-err';
        const isSel = item.id === selectedId;
        return '<button class="history-row" type="button" role="option" aria-selected="' + isSel + '" data-id="' + item.id + '">' +
          '<span class="status-code ' + okCls + '">' + (d.status || 'ERR') + '</span>' +
          '<div class="history-meta">' +
            '<span class="history-title">' + esc(item.label || (d.request.provider + ':' + d.request.event)) + '</span>' +
            '<span class="history-sub"><span class="kind-tag">' + esc(item.kind) + '</span><span>' + esc(d.request.eventId) + '</span></span>' +
          '</div>' +
          '<span class="history-latency">' + d.latencyMs.toFixed(1) + ' ms</span>' +
        '</button>';
      }).join('');

      list.querySelectorAll('.history-row').forEach((node) => {
        node.addEventListener('click', () => {
          selectedId = node.dataset.id;
          renderHistory();
          renderInspector();
        });
      });
    }

    function renderChaosGaugeCard(report) {
      const r = 24;
      const circumference = 2 * Math.PI * r;
      const pct = Math.max(0, Math.min(100, report.scorePercent));
      const offset = circumference * (1 - pct / 100);
      const color = report.failed === 0 ? 'var(--ok)' : pct >= 50 ? 'var(--accent)' : 'var(--danger)';

      return '<div class="chaos-card">' +
        '<div class="chaos-summary">' +
          '<div class="gauge-wrap">' +
            '<svg class="gauge-svg" viewBox="0 0 58 58" aria-hidden="true">' +
              '<circle class="gauge-track" cx="29" cy="29" r="' + r + '"/>' +
              '<circle class="gauge-arc" cx="29" cy="29" r="' + r + '" stroke="' + color + '" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '"/>' +
            '</svg>' +
            '<span class="gauge-label" style="color:' + color + '">' + pct + '%</span>' +
          '</div>' +
          '<div class="chaos-headline">' +
            '<strong>' + (report.failed === 0 ? 'Resilience checks passed' : report.failed + ' check' + (report.failed === 1 ? '' : 's') + ' failed') + '</strong>' +
            '<span class="tabular">' + report.passed + ' of ' + report.total + ' passed against target</span>' +
          '</div>' +
        '</div>' +
        '<div class="chaos-list">' +
          report.cases.map((c) =>
            '<div class="chaos-item">' +
              '<span class="chaos-item-icon ' + (c.passed ? 'pass' : 'fail') + '">' + (c.passed ? ICON_PASS : ICON_FAIL) + '</span>' +
              '<span>' + esc(c.label) + '</span>' +
              '<span class="chaos-item-result">' + esc(c.actual) + '</span>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>';
    }

    async function copyText(text, btn, idleLabel) {
      try {
        await navigator.clipboard.writeText(text);
        if (btn && idleLabel) {
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = idleLabel; }, 1200);
        }
        setToast('Copied to clipboard.', 'ok');
      } catch {
        setToast('Clipboard permission denied.', 'err');
      }
    }

    async function renderInspector() {
      const body = el('inspectorBody');
      const item = historyItems.find((h) => h.id === selectedId);
      el('replayBtn').disabled = !item;
      updateDoctorBadge(item);

      const chaosHtml = lastChaosReport && activeTab === 'response'
        ? renderChaosGaugeCard(lastChaosReport)
        : '';

      if (!item) {
        body.innerHTML = chaosHtml || '<div class="empty">' +
          '<strong>Select a delivery</strong>' +
          '<span>Inspect signed headers, syntax-highlighted JSON, Signature Doctor hints, and runnable test exports.</span>' +
        '</div>';
        return;
      }

      const d = item.delivery;
      if (activeTab === 'response') {
        body.innerHTML = chaosHtml +
          '<div class="detail-meta">' +
            '<span class="pill ' + (d.ok ? 'pill-ok' : 'pill-err') + ' mono tabular">HTTP ' + (d.status || 'ERR') + '</span>' +
            '<span class="field-hint mono tabular">' + d.latencyMs.toFixed(2) + ' ms</span>' +
          '</div>' +
          '<div>' +
            '<div class="block-head"><span>Response body</span><button class="btn btn-sm" id="copyRespBtn" type="button">Copy</button></div>' +
            '<pre class="code-box">' + highlightJson(d.responseBody || d.error || '(empty)') + '</pre>' +
          '</div>' +
          '<div>' +
            '<div class="block-head"><span>Sent payload</span><span class="field-hint mono tabular">' + formatBytes(d.request.rawBody) + '</span></div>' +
            '<pre class="code-box">' + highlightJson(d.request.rawBody) + '</pre>' +
          '</div>';
        const copyRespBtn = el('copyRespBtn');
        if (copyRespBtn) {
          copyRespBtn.addEventListener('click', () => copyText(d.responseBody || d.error || '', copyRespBtn, 'Copy'));
        }
      } else if (activeTab === 'headers') {
        const entries = Object.entries(d.request.headers);
        const rows = entries.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('');
        body.innerHTML =
          '<div class="block-head"><span>Signed request headers</span><button class="btn btn-sm" id="copyHeadersBtn" type="button">Copy all</button></div>' +
          '<table class="kv-table">' + rows + '</table>';
        const copyHeadersBtn = el('copyHeadersBtn');
        if (copyHeadersBtn) {
          const formatted = entries.map(([k, v]) => k + ': ' + v).join(String.fromCharCode(10));
          copyHeadersBtn.addEventListener('click', () => copyText(formatted, copyHeadersBtn, 'Copy all'));
        }
      } else if (activeTab === 'doctor') {
        if (!d.findings || !d.findings.length) {
          body.innerHTML = '<div class="finding ok">' +
            '<div class="finding-title"><span style="color:var(--ok);display:grid">' + ICON_PASS + '</span><span>No issues detected</span></div>' +
            '<p>This delivery completed cleanly with no signature, replay, or idempotency warnings.</p>' +
          '</div>';
        } else {
          body.innerHTML = d.findings.map((f) => {
            const icon = f.severity === 'error' ? ICON_FAIL : f.severity === 'warning' ? ICON_WARN : ICON_INFO;
            const iconColor = f.severity === 'error' ? 'var(--danger)' : f.severity === 'warning' ? 'var(--accent)' : 'var(--info)';
            return '<div class="finding ' + esc(f.severity) + '">' +
              '<div class="finding-title"><span style="color:' + iconColor + ';display:grid">' + icon + '</span><span>' + esc(f.title) + '</span></div>' +
              '<p>' + esc(f.explanation) + '</p>' +
              '<div class="finding-fix">Fix: ' + esc(f.fix) + '</div>' +
            '</div>';
          }).join('');
        }
      } else if (activeTab === 'export') {
        body.innerHTML =
          '<div class="detail-meta">' +
            '<div class="segmented" role="group" aria-label="Export snippet format">' +
              ['curl', 'vitest', 'pytest'].map((fmt) =>
                '<button class="seg-btn" type="button" data-fmt="' + fmt + '" aria-pressed="' + (exportFormat === fmt) + '">' +
                  (fmt === 'vitest' ? 'Vitest' : fmt) +
                '</button>'
              ).join('') +
            '</div>' +
            '<button class="btn btn-sm" id="copyExportBtn" type="button">Copy snippet</button>' +
          '</div>' +
          '<pre class="code-box" id="exportSnippet">Generating snippet...</pre>';

        body.querySelectorAll('[data-fmt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            exportFormat = btn.dataset.fmt;
            renderInspector();
          });
        });

        const resp = await fetch('/api/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ request: d.request, format: exportFormat, secret: item.secret })
        });
        const data = await resp.json();
        const codeEl = el('exportSnippet');
        if (codeEl) codeEl.textContent = data.snippet || data.error || '';
        const copyBtn = el('copyExportBtn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => copyText(data.snippet || '', copyBtn, 'Copy snippet'));
        }
      }
    }

    async function refreshHistory() {
      const resp = await fetch('/api/history');
      const data = await resp.json();
      historyItems = data.history || [];
      if (!selectedId && historyItems.length) selectedId = historyItems[0].id;
      renderHistory();
      renderInspector();
    }

    async function triggerPrimaryAction() {
      const p = currentProvider();
      const to = el('targetUrl').value.trim();
      const secret = el('secretInput').value;
      const fireBtn = el('fireBtn');
      fireBtn.disabled = true;
      try {
        if (mode === 'event') {
          if (!validateJsonEditor()) {
            setToast('Fix invalid JSON before firing.', 'err');
            return;
          }
          const payload = JSON.parse(el('payloadEditor').value);
          lastChaosReport = null;
          const resp = await fetch('/api/fire', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: p.id, event: el('eventSelect').value, to, secret, payload })
          });
          const data = await resp.json();
          if (data.error) throw new Error(data.error);
          selectedId = data.entry.id;
          setToast(
            'Delivered ' + p.id + ':' + el('eventSelect').value + ' (HTTP ' + (data.entry.delivery.status || 'ERR') + ')',
            data.entry.delivery.ok ? 'ok' : 'err'
          );
        } else {
          const scenario = el('scenarioSelect').value;
          if (!scenario) {
            setToast('Select a provider with scenarios.', 'err');
            return;
          }
          lastChaosReport = null;
          const resp = await fetch('/api/scenario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: p.id, scenario, to, secret })
          });
          const data = await resp.json();
          if (data.error) throw new Error(data.error);
          selectedId = null;
          setToast(
            'Scenario finished: ' + data.report.passed + ' of ' + data.report.total + ' passed',
            data.report.failed === 0 ? 'ok' : 'err'
          );
        }
        await refreshHistory();
      } catch (err) {
        setToast(err.message, 'err');
      } finally {
        fireBtn.disabled = false;
      }
    }

    async function init() {
      try {
        const saved = localStorage.getItem('hookanvil-theme');
        if (saved === 'light' || saved === 'dark') applyTheme(saved);
      } catch {}

      renderChaosChips();
      const resp = await fetch('/api/providers');
      const data = await resp.json();
      providers = data.providers || [];
      el('providerCount').textContent = providers.length + ' providers';
      el('providerSelect').innerHTML = providers.map((p) =>
        '<option value="' + esc(p.id) + '">' + esc(p.name) + ' (' + esc(p.id) + ')</option>'
      ).join('');
      loadProvider();
      await refreshHistory();
    }

    // Event bindings
    el('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });

    el('providerSelect').addEventListener('change', () => {
      lastChaosReport = null;
      loadProvider();
    });
    el('eventSelect').addEventListener('change', loadEventFixture);
    el('scenarioSelect').addEventListener('change', renderScenarioMeta);
    el('payloadEditor').addEventListener('input', validateJsonEditor);

    el('formatJsonBtn').addEventListener('click', () => {
      try {
        el('payloadEditor').value = JSON.stringify(JSON.parse(el('payloadEditor').value), null, 2);
        validateJsonEditor();
      } catch {
        setToast('Cannot format invalid JSON.', 'err');
      }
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

    el('copySecretBtn').addEventListener('click', () => {
      copyText(el('secretInput').value);
    });

    el('tabEvent').addEventListener('click', () => {
      mode = 'event';
      el('tabEvent').setAttribute('aria-selected', 'true');
      el('tabScenario').setAttribute('aria-selected', 'false');
      el('eventControls').style.display = '';
      el('scenarioControls').style.display = 'none';
      el('fireBtnLabel').textContent = 'Fire webhook';
    });

    el('tabScenario').addEventListener('click', () => {
      mode = 'scenario';
      el('tabScenario').setAttribute('aria-selected', 'true');
      el('tabEvent').setAttribute('aria-selected', 'false');
      el('eventControls').style.display = 'none';
      el('scenarioControls').style.display = '';
      el('fireBtnLabel').textContent = 'Run scenario';
    });

    document.querySelectorAll('[data-itab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.itab;
        document.querySelectorAll('[data-itab]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        renderInspector();
      });
    });

    el('fireBtn').addEventListener('click', triggerPrimaryAction);

    el('chaosBtn').addEventListener('click', async () => {
      const p = currentProvider();
      if (!validateJsonEditor()) {
        setToast('Fix invalid JSON before running chaos suite.', 'err');
        return;
      }
      const modes = Array.from(selectedChaos);
      if (!modes.length) {
        setToast('Select at least one chaos mode.', 'err');
        return;
      }
      el('chaosBtn').disabled = true;
      try {
        const resp = await fetch('/api/chaos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: p.id,
            event: el('eventSelect').value,
            to: el('targetUrl').value.trim(),
            secret: el('secretInput').value,
            payload: JSON.parse(el('payloadEditor').value),
            modes
          })
        });
        const data = await resp.json();
        if (data.error) throw new Error(data.error);
        lastChaosReport = data.report;
        activeTab = 'response';
        document.querySelectorAll('[data-itab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.itab === 'response')));
        selectedId = null;
        setToast(
          'Chaos score: ' + data.report.scorePercent + '% (' + data.report.passed + ' of ' + data.report.total + ' passed)',
          data.report.failed === 0 ? 'ok' : 'err'
        );
        await refreshHistory();
      } catch (err) {
        setToast(err.message, 'err');
      } finally {
        el('chaosBtn').disabled = false;
      }
    });

    el('replayBtn').addEventListener('click', async () => {
      if (!selectedId) return;
      const resp = await fetch('/api/replay/' + selectedId, { method: 'POST' });
      const data = await resp.json();
      if (data.entry) {
        selectedId = data.entry.id;
        setToast('Replayed delivery (HTTP ' + (data.entry.delivery.status || 'ERR') + ')', data.entry.delivery.ok ? 'ok' : 'err');
        await refreshHistory();
      }
    });

    el('clearHistoryBtn').addEventListener('click', async () => {
      await fetch('/api/history', { method: 'DELETE' });
      selectedId = null;
      lastChaosReport = null;
      await refreshHistory();
      setToast('History cleared.', 'ok');
    });

    // Global shortcut: Ctrl/Cmd + Enter to fire
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !el('fireBtn').disabled) {
        e.preventDefault();
        triggerPrimaryAction();
      }
    });

    // Arrow key navigation inside Delivery history
    el('historyList').addEventListener('keydown', (e) => {
      if (!historyItems.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      const idx = historyItems.findIndex((h) => h.id === selectedId);
      const nextIdx = e.key === 'ArrowDown'
        ? Math.min(historyItems.length - 1, idx + 1)
        : Math.max(0, idx - 1);
      selectedId = historyItems[nextIdx].id;
      renderHistory();
      renderInspector();
      const nextNode = el('historyList').querySelector('[data-id="' + selectedId + '"]');
      if (nextNode) nextNode.focus();
    });

    init();
  </script>
</body>
</html>`;
}
