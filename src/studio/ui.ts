/**
 * Renders the self-contained, zero-CDN, offline-ready HookAnvil Studio UI.
 */
export function renderStudioHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HookAnvil Studio — Offline Webhook Simulator &amp; Chaos Tester</title>
  <style>
    :root {
      --bg: #0b0e14;
      --surface: #121721;
      --surface-2: #19202e;
      --border: #263042;
      --text: #e6edf7;
      --muted: #8b9ab2;
      --accent: #f59e0b;
      --accent-hover: #fbbf24;
      --accent-soft: rgba(245, 158, 11, 0.14);
      --green: #10b981;
      --green-soft: rgba(16, 185, 129, 0.14);
      --red: #ef4444;
      --red-soft: rgba(239, 68, 68, 0.14);
      --blue: #3b82f6;
      --blue-soft: rgba(59, 130, 246, 0.14);
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; background: var(--bg); color: var(--text); font-family: var(--sans); font-size: 13px; }

    .app {
      display: grid;
      grid-template-rows: 52px 1fr;
      height: 100vh;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 18px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.01em;
    }

    .logo {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      display: grid;
      place-items: center;
      color: #0b0e14;
      font-weight: 900;
      font-size: 14px;
    }

    .badge-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-2);
      color: var(--muted);
      border: 1px solid var(--border);
    }

    .header-meta { display: flex; align-items: center; gap: 10px; }

    main {
      display: grid;
      grid-template-columns: 280px minmax(280px, 1fr) minmax(320px, 380px);
      min-height: 0;
      overflow: hidden;
    }

    .panel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
      border-right: 1px solid var(--border);
      background: var(--bg);
    }

    .panel:last-child { border-right: none; }
    .panel-controls { background: var(--surface); overflow-y: auto; padding: 12px 13px; gap: 9px; }

    @media (max-width: 820px) {
      .app { height: auto; min-height: 100vh; }
      main { grid-template-columns: 1fr; overflow: visible; }
      .panel { border-right: none; border-bottom: 1px solid var(--border); }
      .center-split { min-height: 520px; }
      .panel-inspector { min-height: 420px; }
    }

    .section-title {
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      font-weight: 600;
      margin-bottom: 4px;
    }

    label.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 7px; }
    label.field span { font-size: 11.5px; color: var(--muted); font-weight: 500; }

    select, input[type="text"], textarea {
      width: 100%;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 6px 9px;
      font-family: var(--sans);
      font-size: 12px;
      outline: none;
    }

    select:focus, input[type="text"]:focus, textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }

    .algo-info {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 5px 8px;
      border-radius: 6px;
      border: 1px solid rgba(245, 158, 11, 0.25);
    }

    .tabs {
      display: flex;
      gap: 4px;
      background: var(--bg);
      padding: 3px;
      border-radius: 8px;
      border: 1px solid var(--border);
      margin-bottom: 10px;
    }

    .tab-btn {
      flex: 1;
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 6px 8px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
    }

    .tab-btn.active { background: var(--surface-2); color: var(--text); }

    .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--muted);
      font-size: 11.5px;
      cursor: pointer;
      user-select: none;
    }

    .chip input { accent-color: var(--accent); cursor: pointer; }
    .chip.on { border-color: rgba(245, 158, 11, 0.45); color: var(--text); background: var(--accent-soft); }

    .btn-row { display: flex; gap: 7px; }

    .btn {
      flex: 1;
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 8px 12px;
      font-weight: 600;
      font-size: 12.5px;
      cursor: pointer;
      background: var(--surface-2);
      color: var(--text);
      transition: background 0.12s ease, border-color 0.12s ease;
    }

    .btn:hover { border-color: var(--muted); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary { background: var(--accent); color: #0b0e14; border-color: var(--accent); }
    .btn-primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
    .btn-chaos { background: var(--red-soft); color: #fca5a5; border-color: rgba(239, 68, 68, 0.4); }
    .btn-chaos:hover { background: rgba(239, 68, 68, 0.24); }
    .btn-sm { flex: 0 0 auto; padding: 4px 9px; font-size: 11.5px; }

    .center-split {
      display: grid;
      grid-template-rows: 1fr 1fr;
      min-height: 0;
    }

    .subpanel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      border-bottom: 1px solid var(--border);
    }

    .subpanel:last-child { border-bottom: none; }

    .subpanel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      font-weight: 600;
      font-size: 12px;
      white-space: nowrap;
    }

    .subpanel-head > span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .payload-editor {
      flex: 1;
      border: none;
      border-radius: 0;
      resize: none;
      font-family: var(--mono);
      font-size: 12px;
      line-height: 1.5;
      padding: 12px 14px;
      background: #0d1118;
    }

    .history-list {
      flex: 1;
      overflow-y: auto;
      divide-y: 1px solid var(--border);
    }

    .history-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 14px;
      border-bottom: 1px solid rgba(38, 48, 66, 0.7);
      cursor: pointer;
    }

    .history-item:hover { background: var(--surface); }
    .history-item.selected { background: var(--surface-2); border-left: 3px solid var(--accent); padding-left: 11px; }

    .status-pill {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 5px;
      min-width: 42px;
      text-align: center;
    }

    .s-ok { background: var(--green-soft); color: var(--green); }
    .s-err { background: var(--red-soft); color: #f87171; }
    .s-info { background: var(--blue-soft); color: #60a5fa; }

    .h-main { flex: 1; min-width: 0; }
    .h-title { font-weight: 600; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .h-sub { font-size: 11px; color: var(--muted); font-family: var(--mono); }

    .inspector-body {
      flex: 1;
      overflow-y: auto;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      scrollbar-gutter: stable;
    }

    pre.code {
      background: #0d1118;
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 10px 12px;
      font-family: var(--mono);
      font-size: 11.5px;
      line-height: 1.5;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .kv-table {
      width: 100%;
      border-collapse: collapse;
      font-family: var(--mono);
      font-size: 11.5px;
    }

    .kv-table td {
      padding: 6px 8px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
      word-break: break-all;
    }

    .kv-table td:first-child { color: var(--accent); width: 42%; font-weight: 600; }

    .finding {
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      background: var(--surface);
      border-radius: 7px;
      padding: 9px 11px;
    }

    .finding.error { border-left-color: var(--red); }
    .finding.info { border-left-color: var(--blue); }
    .finding h4 { font-size: 12.5px; margin-bottom: 4px; }
    .finding p { font-size: 12px; color: var(--muted); margin-bottom: 4px; line-height: 1.4; }
    .finding .fix { font-size: 11.5px; color: var(--text); font-family: var(--mono); }

    .chaos-banner {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 8px;
    }

    .chaos-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
      border-bottom: 1px dashed rgba(38, 48, 66, 0.7);
      font-size: 11.5px;
    }

    .chaos-row span:last-child {
      white-space: nowrap;
      flex-shrink: 0;
    }

    .chaos-row:last-child { border-bottom: none; }

    .empty {
      color: var(--muted);
      padding: 28px 18px;
      text-align: center;
      font-size: 12.5px;
      line-height: 1.6;
    }

    .panel-controls::-webkit-scrollbar,
    .history-list::-webkit-scrollbar,
    .inspector-body::-webkit-scrollbar,
    .payload-editor::-webkit-scrollbar { width: 8px; height: 8px; }
    .panel-controls::-webkit-scrollbar-thumb,
    .history-list::-webkit-scrollbar-thumb,
    .inspector-body::-webkit-scrollbar-thumb,
    .payload-editor::-webkit-scrollbar-thumb { background: #2b3648; border-radius: 4px; }
    .panel-controls::-webkit-scrollbar-track,
    .history-list::-webkit-scrollbar-track,
    .inspector-body::-webkit-scrollbar-track,
    .payload-editor::-webkit-scrollbar-track { background: transparent; }

    .sink-bar {
      display: flex;
      gap: 6px;
      align-items: center;
      margin-top: -2px;
      margin-bottom: 7px;
      font-size: 11px;
      color: var(--muted);
    }

    .sink-bar a { color: var(--accent); cursor: pointer; text-decoration: underline; }
    .err-text { color: #f87171; font-size: 11.5px; font-weight: 600; }
    .ok-text { color: var(--green); font-size: 11.5px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="app">
    <header>
      <div class="brand">
        <div class="logo">H</div>
        <span>HookAnvil Studio</span>
        <span class="badge-pill">100% Offline • Zero Deps</span>
      </div>
      <div class="header-meta">
        <span class="badge-pill" id="providerCount">12 providers</span>
        <span class="badge-pill" style="color:var(--green)">Demo sink active</span>
      </div>
    </header>

    <main>
      <!-- Left Controls -->
      <section class="panel panel-controls">
        <div>
          <div class="section-title">Provider</div>
          <label class="field">
            <select id="providerSelect"></select>
          </label>
          <div class="algo-info" id="algoInfo">Loading...</div>
        </div>

        <div>
          <div class="tabs">
            <button class="tab-btn active" id="tabEvent" type="button">Single Event</button>
            <button class="tab-btn" id="tabScenario" type="button">Scenario</button>
          </div>

          <div id="eventControls">
            <label class="field">
              <span>Event type</span>
              <select id="eventSelect"></select>
            </label>
          </div>

          <div id="scenarioControls" style="display:none">
            <label class="field">
              <span>Lifecycle scenario</span>
              <select id="scenarioSelect"></select>
            </label>
            <div id="scenarioDesc" style="font-size:11.5px;color:var(--muted);margin-bottom:8px;line-height:1.4"></div>
          </div>
        </div>

        <div>
          <div class="section-title">Target Endpoint</div>
          <label class="field">
            <input type="text" id="targetUrl" />
          </label>
          <div class="sink-bar">
            Built-in sink:
            <a id="sinkStrict">strict</a> •
            <a id="sinkBuggy">buggy-json</a> •
            <a id="sinkFlaky">flaky</a>
          </div>

          <label class="field">
            <span>Signing secret</span>
            <input type="text" id="secretInput" />
          </label>
        </div>

        <div class="btn-row" id="primaryActionRow">
          <button class="btn btn-primary" id="fireBtn" type="button">Fire Webhook</button>
        </div>

        <div id="chaosSection" style="border-top:1px solid var(--border);padding-top:12px;">
          <div class="section-title">Chaos Mode Suite</div>
          <div class="chips" id="chaosChips"></div>
          <button class="btn btn-chaos" style="width:100%" id="chaosBtn" type="button">Run Chaos Tests</button>
        </div>

        <div id="statusToast" style="font-size:12px;min-height:18px;"></div>
      </section>

      <!-- Center Split: Payload Editor + History Feed -->
      <section class="panel center-split">
        <div class="subpanel">
          <div class="subpanel-head">
            <span>Payload <span id="jsonValidity" class="ok-text">Valid JSON</span></span>
            <div style="display:flex;gap:5px;flex-shrink:0">
              <button class="btn btn-sm" id="formatJsonBtn" type="button">Format</button>
              <button class="btn btn-sm" id="resetJsonBtn" type="button">Reset</button>
            </div>
          </div>
          <textarea class="payload-editor" id="payloadEditor" spellcheck="false"></textarea>
        </div>

        <div class="subpanel">
          <div class="subpanel-head">
            <span>Delivery History (<span id="historyCount">0</span>)</span>
            <button class="btn btn-sm" id="clearHistoryBtn" type="button">Clear</button>
          </div>
          <div class="history-list" id="historyList">
            <div class="empty">No deliveries yet.<br/>Click <b>Fire Webhook</b> or <b>Run Chaos Tests</b> to test against the built-in sink.</div>
          </div>
        </div>
      </section>

      <!-- Right Inspector -->
      <section class="panel panel-inspector">
        <div class="subpanel-head">
          <span>Inspector</span>
          <button class="btn btn-sm" id="replayBtn" type="button" disabled>Replay</button>
        </div>

        <div style="padding:10px 14px 0">
          <div class="tabs">
            <button class="tab-btn active" data-itab="response" type="button">Response</button>
            <button class="tab-btn" data-itab="headers" type="button">Headers</button>
            <button class="tab-btn" data-itab="doctor" type="button">Doctor</button>
            <button class="tab-btn" data-itab="export" type="button">Export</button>
          </div>
        </div>

        <div class="inspector-body" id="inspectorBody">
          <div class="empty">Select any delivery from history to inspect signed headers, response body, Signature Doctor diagnostics, and copy-paste tests.</div>
        </div>
      </section>
    </main>
  </div>

  <script>
    const CHAOS_MODES = [
      { id: 'bad-signature', label: 'bad-signature' },
      { id: 'tampered-body', label: 'tampered-body' },
      { id: 'expired-timestamp', label: 'expired-timestamp' },
      { id: 'duplicate', label: 'duplicate' },
      { id: 'out-of-order', label: 'out-of-order' },
      { id: 'concurrent', label: 'concurrent' }
    ];

    let providers = [];
    let historyItems = [];
    let selectedId = null;
    let activeTab = 'response';
    let lastChaosReport = null;
    let exportFormat = 'curl';
    let mode = 'event';

    const el = (id) => document.getElementById(id);

    function esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function currentProvider() {
      return providers.find((p) => p.id === el('providerSelect').value) || providers[0];
    }

    function sinkUrl(sinkMode) {
      const p = currentProvider();
      const secret = encodeURIComponent(el('secretInput').value || p.defaultSecret);
      return location.origin + '/api/sink?provider=' + encodeURIComponent(p.id) + '&mode=' + sinkMode + '&secret=' + secret;
    }

    function setToast(msg, isErr) {
      const t = el('statusToast');
      t.textContent = msg;
      t.className = isErr ? 'err-text' : 'ok-text';
    }

    function renderChaosChips() {
      const box = el('chaosChips');
      box.innerHTML = CHAOS_MODES.map(m =>
        '<label class="chip on"><input type="checkbox" value="' + m.id + '" checked />' + m.label + '</label>'
      ).join('');
      box.querySelectorAll('.chip input').forEach(cb => {
        cb.addEventListener('change', () => cb.closest('.chip').classList.toggle('on', cb.checked));
      });
    }

    function selectedChaosModes() {
      return Array.from(el('chaosChips').querySelectorAll('input:checked')).map(i => i.value);
    }

    function loadProvider() {
      const p = currentProvider();
      if (!p) return;
      el('algoInfo').textContent = p.signatureHeader + ' • ' + p.algorithmLabel;
      el('secretInput').value = p.defaultSecret;
      el('targetUrl').value = sinkUrl('strict');

      const evSel = el('eventSelect');
      evSel.innerHTML = p.events.map(e => '<option value="' + esc(e.name) + '">' + esc(e.name) + '</option>').join('');
      loadEventFixture();

      const scSel = el('scenarioSelect');
      if (p.scenarios && p.scenarios.length) {
        scSel.innerHTML = p.scenarios.map(s => '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>').join('');
        el('scenarioDesc').textContent = p.scenarios[0].description;
      } else {
        scSel.innerHTML = '<option value="">No scenarios for this provider</option>';
        el('scenarioDesc').textContent = 'Select Stripe, GitHub, Clerk, Shopify, or Paddle for multi-step scenarios.';
      }
    }

    function loadEventFixture() {
      const p = currentProvider();
      const ev = p.events.find(e => e.name === el('eventSelect').value) || p.events[0];
      if (!ev) return;
      el('payloadEditor').value = JSON.stringify(ev.samplePayload, null, 2);
      validateJsonEditor();
    }

    function validateJsonEditor() {
      try {
        JSON.parse(el('payloadEditor').value);
        el('jsonValidity').textContent = 'Valid JSON';
        el('jsonValidity').className = 'ok-text';
        return true;
      } catch {
        el('jsonValidity').textContent = 'Invalid JSON';
        el('jsonValidity').className = 'err-text';
        return false;
      }
    }

    function renderHistory() {
      el('historyCount').textContent = String(historyItems.length);
      const list = el('historyList');
      if (!historyItems.length) {
        list.innerHTML = '<div class="empty">No deliveries yet.<br/>Click <b>Fire Webhook</b> or <b>Run Chaos Tests</b> to test against the built-in sink.</div>';
        return;
      }
      list.innerHTML = historyItems.map(item => {
        const d = item.delivery;
        const statusCls = d.ok ? 's-ok' : 's-err';
        const selCls = item.id === selectedId ? ' selected' : '';
        return '<div class="history-item' + selCls + '" data-id="' + item.id + '">' +
          '<span class="status-pill ' + statusCls + '">' + (d.status || 'ERR') + '</span>' +
          '<div class="h-main">' +
            '<div class="h-title">' + esc(item.label || (d.request.provider + ':' + d.request.event)) + '</div>' +
            '<div class="h-sub">' + esc(item.kind) + ' • ' + d.latencyMs + 'ms • ' + esc(d.request.eventId) + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
      list.querySelectorAll('.history-item').forEach(node => {
        node.addEventListener('click', () => {
          selectedId = node.dataset.id;
          renderHistory();
          renderInspector();
        });
      });
    }

    async function renderInspector() {
      const body = el('inspectorBody');
      const item = historyItems.find(h => h.id === selectedId);
      el('replayBtn').disabled = !item;

      let chaosHtml = '';
      if (lastChaosReport && activeTab === 'response') {
        chaosHtml = '<div class="chaos-banner">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-weight:700">' +
            '<span>Chaos Score: ' + lastChaosReport.scorePercent + '%</span>' +
            '<span class="' + (lastChaosReport.failed ? 'err-text' : 'ok-text') + '">' + lastChaosReport.passed + '/' + lastChaosReport.total + ' passed</span>' +
          '</div>' +
          lastChaosReport.cases.map(c =>
            '<div class="chaos-row"><span>' + (c.passed ? '✅ ' : '❌ ') + esc(c.label) + '</span><span style="font-family:var(--mono);color:var(--muted)">' + esc(c.actual) + '</span></div>'
          ).join('') +
        '</div>';
      }

      if (!item) {
        body.innerHTML = chaosHtml || '<div class="empty">Select any delivery from history to inspect signed headers, response body, Signature Doctor diagnostics, and copy-paste tests.</div>';
        return;
      }

      const d = item.delivery;
      if (activeTab === 'response') {
        let prettyResp = d.responseBody;
        try { prettyResp = JSON.stringify(JSON.parse(d.responseBody), null, 2); } catch {}
        body.innerHTML = chaosHtml +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<span class="status-pill ' + (d.ok ? 's-ok' : 's-err') + '">HTTP ' + (d.status || 'ERR') + '</span>' +
            '<span style="color:var(--muted);font-family:var(--mono);font-size:11.5px">' + d.latencyMs + 'ms</span>' +
          '</div>' +
          '<div class="section-title" style="margin-top:6px">Response Body</div>' +
          '<pre class="code">' + esc(prettyResp || d.error || '(empty)') + '</pre>' +
          '<div class="section-title" style="margin-top:6px">Sent Payload</div>' +
          '<pre class="code">' + esc(d.request.rawBody) + '</pre>';
      } else if (activeTab === 'headers') {
        const rows = Object.entries(d.request.headers).map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('');
        body.innerHTML = '<div class="section-title">Signed Request Headers</div><table class="kv-table">' + rows + '</table>';
      } else if (activeTab === 'doctor') {
        if (!d.findings || !d.findings.length) {
          body.innerHTML = '<div class="finding info"><h4>No issues detected</h4><p>Delivery returned cleanly with no Signature Doctor warnings.</p></div>';
        } else {
          body.innerHTML = d.findings.map(f =>
            '<div class="finding ' + esc(f.severity) + '"><h4>' + esc(f.title) + '</h4><p>' + esc(f.explanation) + '</p><div class="fix">Fix: ' + esc(f.fix) + '</div></div>'
          ).join('');
        }
      } else if (activeTab === 'export') {
        body.innerHTML = '<div style="display:flex;gap:6px;margin-bottom:8px">' +
          ['curl', 'vitest', 'pytest'].map(fmt =>
            '<button class="btn btn-sm ' + (exportFormat === fmt ? 'btn-primary' : '') + '" data-fmt="' + fmt + '">' + fmt + '</button>'
          ).join('') +
          '<button class="btn btn-sm" id="copyExportBtn" style="margin-left:auto">Copy</button>' +
        '</div><pre class="code" id="exportSnippet">Generating...</pre>';
        body.querySelectorAll('[data-fmt]').forEach(btn => {
          btn.addEventListener('click', () => { exportFormat = btn.dataset.fmt; renderInspector(); });
        });
        const resp = await fetch('/api/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ request: d.request, format: exportFormat, secret: item.secret })
        });
        const data = await resp.json();
        const codeEl = el('exportSnippet');
        if (codeEl) codeEl.textContent = data.snippet || data.error;
        const copyBtn = el('copyExportBtn');
        if (copyBtn) {
          copyBtn.addEventListener('click', async () => {
            await navigator.clipboard.writeText(data.snippet || '');
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
          });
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

    async function init() {
      renderChaosChips();
      const resp = await fetch('/api/providers');
      const data = await resp.json();
      providers = data.providers || [];
      el('providerCount').textContent = providers.length + ' providers';
      el('providerSelect').innerHTML = providers.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + ' (' + esc(p.id) + ')</option>').join('');
      loadProvider();
      await refreshHistory();
    }

    el('providerSelect').addEventListener('change', () => { lastChaosReport = null; loadProvider(); });
    el('eventSelect').addEventListener('change', loadEventFixture);
    el('scenarioSelect').addEventListener('change', () => {
      const p = currentProvider();
      const sc = (p.scenarios || []).find(s => s.name === el('scenarioSelect').value);
      el('scenarioDesc').textContent = sc ? sc.description : '';
    });
    el('payloadEditor').addEventListener('input', validateJsonEditor);
    el('formatJsonBtn').addEventListener('click', () => {
      try {
        el('payloadEditor').value = JSON.stringify(JSON.parse(el('payloadEditor').value), null, 2);
        validateJsonEditor();
      } catch {}
    });
    el('resetJsonBtn').addEventListener('click', loadEventFixture);
    el('sinkStrict').addEventListener('click', () => el('targetUrl').value = sinkUrl('strict'));
    el('sinkBuggy').addEventListener('click', () => el('targetUrl').value = sinkUrl('buggy-json'));
    el('sinkFlaky').addEventListener('click', () => el('targetUrl').value = sinkUrl('flaky'));

    el('tabEvent').addEventListener('click', () => {
      mode = 'event';
      el('tabEvent').classList.add('active');
      el('tabScenario').classList.remove('active');
      el('eventControls').style.display = '';
      el('scenarioControls').style.display = 'none';
      el('fireBtn').textContent = 'Fire Webhook';
    });

    el('tabScenario').addEventListener('click', () => {
      mode = 'scenario';
      el('tabScenario').classList.add('active');
      el('tabEvent').classList.remove('active');
      el('eventControls').style.display = 'none';
      el('scenarioControls').style.display = '';
      el('fireBtn').textContent = 'Run Scenario';
    });

    document.querySelectorAll('[data-itab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.itab;
        document.querySelectorAll('[data-itab]').forEach(b => b.classList.toggle('active', b === btn));
        renderInspector();
      });
    });

    el('fireBtn').addEventListener('click', async () => {
      const p = currentProvider();
      const to = el('targetUrl').value.trim();
      const secret = el('secretInput').value;
      el('fireBtn').disabled = true;
      try {
        if (mode === 'event') {
          if (!validateJsonEditor()) { setToast('Fix invalid JSON before firing.', true); return; }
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
          setToast('Delivered ' + p.id + ':' + el('eventSelect').value + ' -> HTTP ' + (data.entry.delivery.status || 'ERR'), !data.entry.delivery.ok);
        } else {
          const scenario = el('scenarioSelect').value;
          if (!scenario) { setToast('No scenarios for this provider.', true); return; }
          lastChaosReport = null;
          const resp = await fetch('/api/scenario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: p.id, scenario, to, secret })
          });
          const data = await resp.json();
          if (data.error) throw new Error(data.error);
          setToast('Scenario complete: ' + data.report.passed + '/' + data.report.total + ' steps returned 2xx', data.report.failed > 0);
          selectedId = null;
        }
        await refreshHistory();
      } catch (err) {
        setToast(err.message, true);
      } finally {
        el('fireBtn').disabled = false;
      }
    });

    el('chaosBtn').addEventListener('click', async () => {
      const p = currentProvider();
      if (!validateJsonEditor()) { setToast('Fix invalid JSON before running chaos tests.', true); return; }
      const modes = selectedChaosModes();
      if (!modes.length) { setToast('Select at least one chaos mode.', true); return; }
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
        document.querySelectorAll('[data-itab]').forEach(b => b.classList.toggle('active', b.dataset.itab === 'response'));
        setToast('Chaos Score: ' + data.report.scorePercent + '% (' + data.report.passed + '/' + data.report.total + ')', data.report.failed > 0);
        selectedId = null;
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
        setToast('Replayed -> HTTP ' + (data.entry.delivery.status || 'ERR'), !data.entry.delivery.ok);
        await refreshHistory();
      }
    });

    el('clearHistoryBtn').addEventListener('click', async () => {
      await fetch('/api/history', { method: 'DELETE' });
      selectedId = null;
      lastChaosReport = null;
      await refreshHistory();
      setToast('History cleared.', false);
    });

    init();
  </script>
</body>
</html>`;
}
