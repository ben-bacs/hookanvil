/**
 * Renders the self-contained, zero-CDN, offline-ready HookAnvil Studio UI.
 * Aesthetic: Tactile Hardware Signal Bench (Braun / Tektronix laboratory instrument).
 * Default theme: Light anodized aluminum chassis with recessed matte-black oscilloscope screen.
 * Alternate theme: Matte carbon dark hardware chassis.
 */
export function renderStudioHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HookAnvil Studio</title>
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

      /* Signature recessed matte-black oscilloscope screen */
      --screen-bg: #131512;
      --screen-surface: #1b1e1a;
      --screen-seam: #2d322b;
      --screen-ink: #edf2ec;
      --screen-muted: #939f91;
      --phosphor: #34d399;
      --phosphor-dim: rgba(52, 211, 153, 0.16);
      --fault: #ff6b4a;
      --fault-dim: rgba(255, 107, 74, 0.16);
      --amber: #f5b041;

      /* Code well syntax tokens (light paper well) */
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
      --phosphor-dim: rgba(52, 211, 153, 0.16);
      --fault: #ff6b4a;
      --fault-dim: rgba(255, 107, 74, 0.16);
      --amber: #f5b041;

      --syn-key: #7cc4fa;
      --syn-str: #7de2b2;
      --syn-num: #f8be6c;
      --syn-bool: #d1a3ff;
      --syn-null: #8d948d;
      --scroll-thumb: #3c4038;
      color-scheme: dark;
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
      background: var(--chassis);
      color: var(--ink);
      font-family: var(--display);
      font-size: 13px;
      line-height: 1.4;
      -webkit-font-smoothing: antialiased;
    }

    :focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    .tabular {
      font-variant-numeric: tabular-nums;
    }

    .bench {
      display: grid;
      grid-template-rows: 48px 56px 1fr;
      height: 100vh;
      overflow: hidden;
    }

    /* ---------- Top Hardware Nameplate ---------- */
    .nameplate {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 14px;
      background: var(--chassis);
      border-bottom: 1px solid var(--seam-strong);
      min-width: 0;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 9px;
      flex-shrink: 0;
    }

    .brand-mark {
      width: 26px;
      height: 26px;
      background: var(--ink);
      color: var(--bay);
      border-radius: 3px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .brand-name {
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: -0.025em;
      white-space: nowrap;
    }

    .local-led {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--ink-muted);
      padding: 2px 7px;
      border: 1px solid var(--seam);
      border-radius: 2px;
      background: var(--bay);
      white-space: nowrap;
    }

    .led-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--verified);
      flex-shrink: 0;
    }

    .provider-rail {
      display: flex;
      align-items: center;
      gap: 3px;
      min-width: 0;
      overflow: hidden;
    }

    .rail-btn {
      height: 28px;
      padding: 0 9px;
      border: 1px solid var(--seam);
      border-radius: 2px;
      background: var(--bay);
      color: var(--ink-muted);
      font-family: var(--display);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .rail-btn:hover {
      color: var(--ink);
      border-color: var(--seam-strong);
    }

    .rail-btn[aria-pressed="true"] {
      background: var(--ink);
      border-color: var(--ink);
      color: var(--bay);
    }

    .rail-select {
      height: 28px;
      padding: 0 7px;
      border: 1px solid var(--seam-strong);
      border-radius: 2px;
      background: var(--bay-alt);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      min-width: 112px;
      vertical-align: middle;
    }

    .nameplate-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .switch-bank {
      display: inline-flex;
      border: 1px solid var(--seam-strong);
      border-radius: 3px;
      background: var(--bay-alt);
      padding: 2px;
      gap: 1px;
    }

    .switch-btn {
      height: 22px;
      padding: 0 8px;
      border: none;
      border-radius: 2px;
      background: transparent;
      color: var(--ink-muted);
      font-family: var(--display);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .switch-btn:hover {
      color: var(--ink);
    }

    .switch-btn[aria-pressed="true"],
    .switch-btn[aria-selected="true"] {
      background: var(--well);
      color: var(--ink);
      box-shadow: 0 0 0 1px var(--seam);
    }

    .theme-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 9px;
      border: 1px solid var(--seam-strong);
      border-radius: 3px;
      background: var(--bay);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .theme-btn:hover {
      background: var(--well);
    }

    /* ---------- Target & Actuator Deck ---------- */
    .deck {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 14px;
      background: var(--bay);
      border-bottom: 1px solid var(--seam-strong);
    }

    .channel-bar {
      flex: 1;
      display: flex;
      align-items: center;
      min-width: 0;
      height: 36px;
      background: var(--well);
      border: 1px solid var(--seam-strong);
      border-radius: 3px;
      overflow: hidden;
    }

    .channel-bar:focus-within {
      outline: 2px solid var(--focus);
      outline-offset: -1px;
    }

    .method-tag {
      height: 100%;
      display: inline-flex;
      align-items: center;
      padding: 0 11px;
      background: var(--bay-alt);
      border-right: 1px solid var(--seam-strong);
      font-family: var(--mono);
      font-size: 11.5px;
      font-weight: 700;
      color: var(--verified);
      flex-shrink: 0;
    }

    .target-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      background: transparent;
      color: var(--ink);
      font-family: var(--mono);
      font-size: 12px;
      padding: 0 11px;
    }

    .target-input:focus-visible {
      outline: none;
    }

    .keycap-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 36px;
      padding: 0 15px;
      border-radius: 3px;
      font-family: var(--display);
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: transform 60ms ease, background 120ms ease, box-shadow 60ms ease;
    }

    .keycap-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      transform: none;
    }

    .btn-strike {
      background: var(--actuator);
      color: var(--on-actuator);
      border: 1px solid var(--actuator-edge);
      box-shadow: 0 2px 0 var(--actuator-edge);
    }

    .btn-strike:hover:not(:disabled) {
      background: var(--actuator-hover);
    }

    .btn-strike:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: none;
    }

    .btn-secondary {
      background: var(--bay-alt);
      color: var(--ink);
      border: 1px solid var(--seam-strong);
      box-shadow: 0 2px 0 var(--seam-strong);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--well);
    }

    .btn-secondary:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: none;
    }

    .btn-mini {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 8px;
      border: 1px solid var(--seam-strong);
      border-radius: 2px;
      background: var(--well);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .btn-mini:hover:not(:disabled) {
      background: var(--bay-alt);
    }

    .btn-mini:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .kbd-hint {
      font-family: var(--mono);
      font-size: 10px;
      padding: 1px 4px;
      border-radius: 2px;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(0, 0, 0, 0.16);
    }

    /* ---------- Asymmetric 2-Zone Workbench ---------- */
    .workspace {
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      min-height: 0;
      overflow: hidden;
    }

    .zone-left {
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      border-right: 1px solid var(--seam-strong);
      background: var(--chassis);
      overflow: hidden;
    }

    .zone-right {
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      background: var(--bay);
      overflow: hidden;
    }

    /* Setup Strip */
    .setup-strip {
      display: grid;
      grid-template-columns: auto 1fr 1fr;
      gap: 8px;
      align-items: end;
      padding: 10px 14px;
      background: var(--bay);
      border-bottom: 1px solid var(--seam);
      flex-shrink: 0;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .field-caption {
      font-size: 11px;
      font-weight: 600;
      color: var(--ink-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .field-select,
    .field-input {
      width: 100%;
      height: 30px;
      padding: 0 8px;
      border: 1px solid var(--seam-strong);
      border-radius: 2px;
      background: var(--well);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 11.5px;
    }

    .secret-row {
      display: flex;
      gap: 4px;
      align-items: center;
    }

    .icon-sq {
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border: 1px solid var(--seam-strong);
      border-radius: 2px;
      background: var(--bay-alt);
      color: var(--ink);
      cursor: pointer;
    }

    .icon-sq:hover {
      background: var(--well);
    }

    .scenario-bar {
      display: none;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      padding: 7px 14px;
      background: var(--bay-alt);
      border-bottom: 1px solid var(--seam);
      font-family: var(--mono);
      font-size: 11px;
      color: var(--ink-muted);
      flex-shrink: 0;
    }

    .step-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 7px;
      background: var(--well);
      border: 1px solid var(--seam);
      border-radius: 2px;
      color: var(--ink);
    }

    .step-num {
      color: var(--actuator);
      font-weight: 700;
    }

    /* Chaos Switch Bank */
    .chaos-bank {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 14px;
      background: var(--chassis);
      border-bottom: 1px solid var(--seam);
      flex-shrink: 0;
      flex-wrap: wrap;
    }

    .chaos-bank-label {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
    }

    .chaos-switches {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .c-switch {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 7px;
      border: 1px solid var(--seam);
      border-radius: 2px;
      background: var(--bay);
      color: var(--ink-muted);
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .c-switch:hover {
      border-color: var(--seam-strong);
      color: var(--ink);
    }

    .c-led {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--seam-strong);
      flex-shrink: 0;
    }

    .c-switch[aria-pressed="true"] {
      background: var(--well);
      border-color: var(--ink);
      color: var(--ink);
    }

    .c-switch[aria-pressed="true"] .c-led {
      background: var(--armed-led);
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.22);
    }

    /* Payload + Delivery Tape */
    .left-split {
      flex: 1;
      display: grid;
      grid-template-rows: 1.05fr 0.95fr;
      min-height: 0;
      overflow: hidden;
    }

    .bay-panel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
      border-bottom: 1px solid var(--seam-strong);
    }

    .bay-panel:last-child {
      border-bottom: none;
    }

    .bar-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 34px;
      padding: 0 14px;
      background: var(--bay);
      border-bottom: 1px solid var(--seam);
      flex-shrink: 0;
    }

    .bar-title {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      min-width: 0;
      white-space: nowrap;
    }

    .bar-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }

    .status-tag {
      font-family: var(--mono);
      font-size: 10.5px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 2px;
      white-space: nowrap;
    }

    .tag-ok {
      background: var(--verified-soft);
      color: var(--verified);
    }

    .tag-err {
      background: rgba(217, 56, 30, 0.14);
      color: var(--actuator);
    }

    .tag-muted {
      background: var(--bay-alt);
      color: var(--ink-muted);
    }

    .editor {
      flex: 1;
      width: 100%;
      border: none;
      resize: none;
      padding: 11px 14px;
      background: var(--well);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 11.5px;
      line-height: 1.55;
      tab-size: 2;
      scroll-padding-top: 10px;
    }

    .editor:focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: -2px;
    }

    /* Delivery Tape */
    .tape {
      flex: 1;
      overflow-y: auto;
      background: var(--bay);
      scroll-padding-top: 8px;
    }

    .tape-row {
      display: grid;
      grid-template-columns: 46px 1fr auto;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 14px;
      border: none;
      border-bottom: 1px solid var(--seam);
      background: transparent;
      color: var(--ink);
      font-family: var(--display);
      text-align: left;
      cursor: pointer;
    }

    .tape-row:hover {
      background: var(--well);
    }

    .tape-row[aria-selected="true"] {
      background: var(--well);
      box-shadow: inset 3px 0 0 var(--actuator);
    }

    .tape-code {
      height: 22px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      border-radius: 2px;
      font-variant-numeric: tabular-nums;
    }

    .tape-main {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .tape-title {
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tape-sub {
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--ink-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tape-ms {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--ink-muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    /* ---------- Right Zone: Recessed Oscilloscope Screen ---------- */
    .scope-frame {
      padding: 12px 14px;
      background: var(--chassis);
      border-bottom: 1px solid var(--seam-strong);
      flex-shrink: 0;
    }

    .scope {
      background: var(--screen-bg);
      color: var(--screen-ink);
      border: 1px solid #000000;
      border-radius: 4px;
      padding: 13px 15px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
      display: flex;
      flex-direction: column;
      gap: 11px;
      min-height: 162px;
    }

    .scope-top {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--screen-seam);
      padding-bottom: 10px;
    }

    .scope-readout {
      font-size: 38px;
      font-weight: 700;
      letter-spacing: -0.04em;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--phosphor);
    }

    .scope-readout.fault {
      color: var(--fault);
    }

    .scope-readout.standby {
      font-size: 24px;
      letter-spacing: -0.025em;
      color: var(--screen-ink);
    }

    .scope-meta {
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--screen-muted);
    }

    .scope-meta strong {
      color: var(--screen-ink);
      font-weight: 600;
      font-size: 12px;
    }

    .scope-grid {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .ch-row {
      display: grid;
      grid-template-columns: 28px minmax(0, 1fr) 62px 156px;
      align-items: center;
      gap: 8px;
      font-family: var(--mono);
      font-size: 11px;
    }

    .ch-id {
      color: var(--screen-muted);
      font-weight: 600;
    }

    .ch-name {
      display: flex;
      align-items: center;
      gap: 7px;
      color: var(--screen-ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ch-led {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .ch-led.pass {
      background: var(--phosphor);
    }

    .ch-led.fail {
      background: var(--fault);
    }

    .ch-bar-track {
      height: 5px;
      background: var(--screen-surface);
      border-radius: 1px;
      overflow: hidden;
    }

    .ch-bar-fill {
      height: 100%;
      border-radius: 1px;
    }

    .ch-result {
      text-align: right;
      color: var(--screen-muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .scope-status-line {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--screen-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .scope-toast {
      color: var(--phosphor);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .scope-toast.err {
      color: var(--fault);
    }

    /* Inspector Deck */
    .inspect-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
      background: var(--bay);
      border-bottom: 1px solid var(--seam-strong);
      flex-shrink: 0;
      height: 36px;
    }

    .itab-row {
      display: flex;
      height: 100%;
      gap: 2px;
    }

    .itab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 100%;
      padding: 0 10px;
      border: none;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--ink-muted);
      font-family: var(--display);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .itab:hover {
      color: var(--ink);
    }

    .itab[aria-selected="true"] {
      color: var(--ink);
      border-bottom-color: var(--actuator);
    }

    .inspect-body {
      flex: 1;
      overflow-y: auto;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: var(--bay);
      scrollbar-gutter: stable;
    }

    .block-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 5px;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ink);
    }

    pre.readout-box {
      padding: 10px 12px;
      border: 1px solid var(--seam);
      border-radius: 3px;
      background: var(--well);
      color: var(--ink);
      font-family: var(--mono);
      font-size: 11.5px;
      line-height: 1.55;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .tok-key { color: var(--syn-key); }
    .tok-str { color: var(--syn-str); }
    .tok-num { color: var(--syn-num); }
    .tok-bool { color: var(--syn-bool); }
    .tok-null { color: var(--syn-null); }

    .kv-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid var(--seam);
      background: var(--well);
      font-family: var(--mono);
      font-size: 11px;
    }

    .kv-table tr {
      border-bottom: 1px solid var(--seam);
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

    .doc-card {
      padding: 10px 12px;
      border: 1px solid var(--seam);
      border-left: 3px solid var(--armed-led);
      background: var(--well);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .doc-card.error { border-left-color: var(--actuator); }
    .doc-card.ok { border-left-color: var(--verified); }
    .doc-card.info { border-left-color: var(--focus); }

    .doc-head {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 700;
    }

    .doc-card p {
      font-size: 12px;
      color: var(--ink-muted);
      line-height: 1.45;
    }

    .doc-fix {
      font-family: var(--mono);
      font-size: 11px;
      padding: 6px 8px;
      background: var(--bay);
      border: 1px solid var(--seam);
      color: var(--ink);
    }

    .empty-msg {
      padding: 24px 16px;
      text-align: center;
      color: var(--ink-muted);
      font-size: 12px;
      line-height: 1.5;
    }

    .empty-msg strong {
      display: block;
      color: var(--ink);
      margin-bottom: 3px;
    }

    /* Scrollbars */
    .tape::-webkit-scrollbar,
    .inspect-body::-webkit-scrollbar,
    .editor::-webkit-scrollbar,
    pre.readout-box::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    .tape::-webkit-scrollbar-thumb,
    .inspect-body::-webkit-scrollbar-thumb,
    .editor::-webkit-scrollbar-thumb,
    pre.readout-box::-webkit-scrollbar-thumb {
      background: var(--scroll-thumb);
      border-radius: 2px;
    }

    /* Responsive */
    @media (max-width: 1080px) {
      .rail-btn {
        display: none;
      }
    }

    @media (max-width: 959px) {
      .bench {
        display: flex;
        flex-direction: column;
        height: auto;
        min-height: 100vh;
        overflow: visible;
      }

      .workspace {
        grid-template-columns: 1fr;
        overflow: visible;
      }

      .zone-left {
        border-right: none;
        border-bottom: 1px solid var(--seam-strong);
      }

      .setup-strip {
        grid-template-columns: 1fr;
      }

      .left-split {
        grid-template-rows: 240px 240px;
      }
    }

    @media (max-width: 680px) {
      .nameplate,
      .deck {
        flex-wrap: wrap;
        height: auto;
        padding: 10px 12px;
      }

      .channel-bar {
        width: 100%;
      }

      .btn-strike,
      .btn-secondary {
        flex: 1;
      }

      .ch-row {
        grid-template-columns: 28px 1fr 84px;
      }

      .ch-bar-track {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="bench">
    <!-- Row 1: Hardware Nameplate -->
    <header class="nameplate">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 10H3c0 2.8 1.9 4.5 4 4.5h1l-1 4.5h10l-1-4.5h2c2.2 0 4-1.7 4-4.5V8H7v2z"/>
            <path d="M5 19h14"/>
          </svg>
        </div>
        <span class="brand-name">HookAnvil Studio</span>
        <span class="local-led"><span class="led-dot" aria-hidden="true"></span>Local</span>
      </div>

      <div class="provider-rail" aria-label="Quick provider selector">
        <div id="quickProviders" style="display:flex;gap:3px"></div>
        <select class="rail-select" id="providerSelect" aria-label="All webhook providers"></select>
      </div>

      <div class="nameplate-right">
        <div class="switch-bank" role="group" aria-label="Built-in demo sink mode">
          <button class="switch-btn" id="sinkStrict" type="button" aria-pressed="true" title="Verifies cryptographic signature and timestamp window">Strict</button>
          <button class="switch-btn" id="sinkBuggy" type="button" aria-pressed="false" title="Accepts payloads without checking signatures">Buggy</button>
          <button class="switch-btn" id="sinkFlaky" type="button" aria-pressed="false" title="Returns intermittent HTTP 500 errors">Flaky</button>
        </div>
        <button class="theme-btn" id="themeToggle" type="button" aria-label="Toggle chassis theme">Dark</button>
      </div>
    </header>

    <!-- Row 2: Target & Actuator Deck -->
    <div class="deck">
      <div class="channel-bar">
        <span class="method-tag">POST</span>
        <input class="target-input" id="targetUrl" type="url" aria-label="Target webhook endpoint URL" spellcheck="false" />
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

    <!-- Row 3: Asymmetric 2-Zone Workbench -->
    <main class="workspace">
      <!-- Left Zone: Forge & Payload Bench -->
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

      <!-- Right Zone: Recessed Oscilloscope & Inspection Deck -->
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

    let providers = [];
    let historyItems = [];
    let selectedId = null;
    let activeTab = 'response';
    let lastChaosReport = null;
    let exportFormat = 'curl';
    let mode = 'event';
    let activeSinkMode = 'strict';
    let secretMasked = false;
    let toastMsg = 'Ready';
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
      el('themeToggle').textContent = theme === 'light' ? 'Dark' : 'Light';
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

    function setToast(msg, isErr) {
      toastMsg = msg;
      toastErr = Boolean(isErr);
      renderScope();
    }

    function renderQuickProviders() {
      const active = el('providerSelect').value;
      const box = el('quickProviders');
      box.innerHTML = QUICK_IDS.map((id) => {
        const p = providers.find((item) => item.id === id);
        if (!p) return '';
        return '<button class="rail-btn" type="button" data-pid="' + p.id + '" aria-pressed="' + (p.id === active) + '">' + esc(p.name) + '</button>';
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
          '<span class="c-led" aria-hidden="true"></span>' +
          '<span>' + esc(m.label) + '</span>' +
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
      if (mode !== 'scenario') {
        bar.style.display = 'none';
        return;
      }
      const p = currentProvider();
      const sc = (p.scenarios || []).find((s) => s.name === el('scenarioSelect').value);
      bar.style.display = 'flex';
      if (!sc) {
        bar.innerHTML = '<span>No lifecycle scenarios for this provider. Try Stripe, GitHub, Clerk, Shopify, or Paddle.</span>';
        return;
      }
      bar.innerHTML = sc.steps.map((st, idx) =>
        '<span class="step-chip"><span class="step-num">' + (idx + 1) + '</span><span>' + esc(st.event) + '</span></span>'
      ).join('');
    }

    function loadProvider() {
      const p = currentProvider();
      if (!p) return;
      renderQuickProviders();
      el('sigHeaderLabel').textContent = p.signatureHeader;
      el('algoLabel').textContent = p.algorithmLabel.split(' ')[0];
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
        scSel.innerHTML = '<option value="">None available</option>';
      }
      renderScenarioBar();
      renderScope();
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
        const isFault = r.failed > 0;
        const rowsHtml = r.cases.map((c, idx) => {
          const pct = Math.max(8, Math.round(((c.latencyMs || 0.5) / maxLat) * 100));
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
            '<div class="scope-readout' + (isFault ? ' fault' : '') + '">' + r.scorePercent + '%</div>' +
            '<div class="scope-meta">' +
              '<strong>' + r.passed + '/' + r.total + ' channels passed</strong>' +
              '<span>' + esc(r.provider) + ' ' + esc(r.event) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="scope-grid">' + rowsHtml + '</div>' +
          '<div class="scope-status-line"><span>Sink: ' + esc(activeSinkMode) + '</span>' + toastHtml + '</div>';
        return;
      }

      if (item) {
        const d = item.delivery;
        const isFault = !d.ok;
        screen.innerHTML =
          '<div class="scope-top">' +
            '<div class="scope-readout' + (isFault ? ' fault' : '') + '">' + (d.status || 'ERR') + '</div>' +
            '<div class="scope-meta">' +
              '<strong>' + d.latencyMs.toFixed(2) + ' ms</strong>' +
              '<span>' + esc(d.request.provider) + ' ' + esc(d.request.event) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="scope-grid">' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">EVENT ID</span><span class="ch-name">' + esc(d.request.eventId) + '</span></div>' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">HEADER</span><span class="ch-name">' + esc(p ? p.signatureHeader : '') + '</span></div>' +
            '<div class="ch-row" style="grid-template-columns:82px 1fr"><span class="ch-id">PAYLOAD</span><span class="ch-name">' + formatBytes(d.request.rawBody) + '</span></div>' +
          '</div>' +
          '<div class="scope-status-line"><span>Sink: ' + esc(activeSinkMode) + '</span>' + toastHtml + '</div>';
        return;
      }

      screen.innerHTML =
        '<div class="scope-top">' +
          '<div class="scope-readout standby">Bench armed</div>' +
          '<div class="scope-meta">' +
            '<strong>' + esc(p ? p.name : 'HookAnvil') + '</strong>' +
            '<span>' + esc(p ? p.signatureHeader : 'Ready') + '</span>' +
          '</div>' +
        '</div>' +
        '<svg viewBox="0 0 400 44" style="width:100%;height:44px" aria-hidden="true">' +
          '<line x1="0" y1="22" x2="400" y2="22" stroke="#2d322b" stroke-width="1" stroke-dasharray="3 4"/>' +
          '<polyline fill="none" stroke="#34d399" stroke-width="1.6" points="0,22 70,22 86,22 96,8 108,36 118,16 126,22 210,22 222,12 232,32 242,22 400,22"/>' +
        '</svg>' +
        '<div class="scope-status-line"><span>Press Strike or Run chaos</span>' + toastHtml + '</div>';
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
        list.innerHTML = '<div class="empty-msg"><strong>Tape empty</strong>Press Strike or Run chaos to record signed webhook deliveries.</div>';
        return;
      }
      list.innerHTML = historyItems.map((item) => {
        const d = item.delivery;
        const cls = d.ok ? 'tag-ok' : 'tag-err';
        return '<button class="tape-row" type="button" role="option" aria-selected="' + (item.id === selectedId) + '" data-id="' + item.id + '">' +
          '<span class="tape-code ' + cls + '">' + (d.status || 'ERR') + '</span>' +
          '<div class="tape-main">' +
            '<span class="tape-title">' + esc(item.label || (d.request.provider + ':' + d.request.event)) + '</span>' +
            '<span class="tape-sub">' + esc(item.kind) + '  ' + esc(d.request.eventId) + '</span>' +
          '</div>' +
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

    async function renderInspector() {
      const body = el('inspectorBody');
      const item = historyItems.find((h) => h.id === selectedId);
      el('replayBtn').disabled = !item;
      updateDoctorBadge(item);
      renderScope();

      if (!item) {
        body.innerHTML = '<div class="empty-msg"><strong>Select a delivery from the tape</strong>Inspect syntax-highlighted JSON, signed headers, Signature Doctor diagnostics, and test exports.</div>';
        return;
      }

      const d = item.delivery;
      if (activeTab === 'response') {
        body.innerHTML =
          '<div>' +
            '<div class="block-bar"><span>Response body</span><button class="btn-mini" id="copyRespBtn" type="button">Copy</button></div>' +
            '<pre class="readout-box">' + highlightJson(d.responseBody || d.error || '(empty)') + '</pre>' +
          '</div>' +
          '<div>' +
            '<div class="block-bar"><span>Sent payload</span><span style="font-family:var(--mono);font-size:10.5px;color:var(--ink-muted)">' + formatBytes(d.request.rawBody) + '</span></div>' +
            '<pre class="readout-box">' + highlightJson(d.request.rawBody) + '</pre>' +
          '</div>';
        const copyRespBtn = el('copyRespBtn');
        if (copyRespBtn) {
          copyRespBtn.addEventListener('click', () => copyText(d.responseBody || d.error || '', copyRespBtn, 'Copy'));
        }
      } else if (activeTab === 'headers') {
        const entries = Object.entries(d.request.headers);
        const rows = entries.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('');
        body.innerHTML =
          '<div class="block-bar"><span>Signed request headers</span><button class="btn-mini" id="copyHeadersBtn" type="button">Copy all</button></div>' +
          '<table class="kv-table">' + rows + '</table>';
        const copyHeadersBtn = el('copyHeadersBtn');
        if (copyHeadersBtn) {
          const formatted = entries.map(([k, v]) => k + ': ' + v).join(String.fromCharCode(10));
          copyHeadersBtn.addEventListener('click', () => copyText(formatted, copyHeadersBtn, 'Copy all'));
        }
      } else if (activeTab === 'doctor') {
        if (!d.findings || !d.findings.length) {
          body.innerHTML =
            '<div class="doc-card ok">' +
              '<div class="doc-head"><span style="color:var(--verified);display:grid">' + ICON_PASS + '</span><span>No issues detected</span></div>' +
              '<p>This delivery passed cleanly with no signature, timestamp, or idempotency warnings.</p>' +
            '</div>';
        } else {
          body.innerHTML = d.findings.map((f) => {
            const icon = f.severity === 'error' ? ICON_FAIL : f.severity === 'warning' ? ICON_WARN : ICON_INFO;
            const col = f.severity === 'error' ? 'var(--actuator)' : f.severity === 'warning' ? 'var(--armed)' : 'var(--focus)';
            return '<div class="doc-card ' + esc(f.severity) + '">' +
              '<div class="doc-head"><span style="color:' + col + ';display:grid">' + icon + '</span><span>' + esc(f.title) + '</span></div>' +
              '<p>' + esc(f.explanation) + '</p>' +
              '<div class="doc-fix">Fix: ' + esc(f.fix) + '</div>' +
            '</div>';
          }).join('');
        }
      } else if (activeTab === 'export') {
        body.innerHTML =
          '<div class="block-bar">' +
            '<div class="switch-bank" role="group" aria-label="Export snippet format">' +
              ['curl', 'vitest', 'pytest'].map((fmt) =>
                '<button class="switch-btn" type="button" data-fmt="' + fmt + '" aria-pressed="' + (exportFormat === fmt) + '">' + (fmt === 'vitest' ? 'Vitest' : fmt) + '</button>'
              ).join('') +
            '</div>' +
            '<button class="btn-mini" id="copyExportBtn" type="button">Copy snippet</button>' +
          '</div>' +
          '<pre class="readout-box" id="exportSnippet">Generating snippet...</pre>';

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

    async function triggerStrike() {
      const p = currentProvider();
      const to = el('targetUrl').value.trim();
      const secret = el('secretInput').value;
      el('fireBtn').disabled = true;
      try {
        if (mode === 'event') {
          if (!validateJsonEditor()) {
            setToast('Fix invalid JSON before firing', true);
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
          setToast(p.id + ':' + el('eventSelect').value + ' HTTP ' + (data.entry.delivery.status || 'ERR'), !data.entry.delivery.ok);
        } else {
          const scenario = el('scenarioSelect').value;
          if (!scenario) {
            setToast('Select a provider with scenarios', true);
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
          setToast('Scenario ' + data.report.passed + '/' + data.report.total + ' passed', data.report.failed > 0);
        }
        await refreshHistory();
      } catch (err) {
        setToast(err.message, true);
      } finally {
        el('fireBtn').disabled = false;
      }
    }

    async function init() {
      try {
        const saved = localStorage.getItem('hookanvil-theme');
        if (saved === 'light' || saved === 'dark') applyTheme(saved);
      } catch {}

      renderChaosSwitches();
      const resp = await fetch('/api/providers');
      const data = await resp.json();
      providers = data.providers || [];
      el('providerSelect').innerHTML = providers.map((p) =>
        '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'
      ).join('');
      loadProvider();
      await refreshHistory();
    }

    el('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });

    el('providerSelect').addEventListener('change', () => {
      lastChaosReport = null;
      loadProvider();
    });
    el('eventSelect').addEventListener('change', loadEventFixture);
    el('scenarioSelect').addEventListener('change', renderScenarioBar);
    el('payloadEditor').addEventListener('input', validateJsonEditor);

    el('formatJsonBtn').addEventListener('click', () => {
      try {
        el('payloadEditor').value = JSON.stringify(JSON.parse(el('payloadEditor').value), null, 2);
        validateJsonEditor();
      } catch {
        setToast('Cannot format invalid JSON', true);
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

    el('chaosBtn').addEventListener('click', async () => {
      const p = currentProvider();
      if (!validateJsonEditor()) {
        setToast('Fix invalid JSON before chaos run', true);
        return;
      }
      const modes = Array.from(selectedChaos);
      if (!modes.length) {
        setToast('Arm at least one chaos channel', true);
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
        setToast('Chaos ' + data.report.scorePercent + '% (' + data.report.passed + '/' + data.report.total + ')', data.report.failed > 0);
        await refreshHistory();
      } catch (err) {
        setToast(err.message, true);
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
        setToast('Replayed HTTP ' + (data.entry.delivery.status || 'ERR'), !data.entry.delivery.ok);
        await refreshHistory();
      }
    });

    el('clearHistoryBtn').addEventListener('click', async () => {
      await fetch('/api/history', { method: 'DELETE' });
      selectedId = null;
      lastChaosReport = null;
      await refreshHistory();
      setToast('Tape cleared', false);
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !el('fireBtn').disabled) {
        e.preventDefault();
        triggerStrike();
      }
    });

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
