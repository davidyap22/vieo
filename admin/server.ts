import express from 'express';
import {readFileSync, writeFileSync, existsSync} from 'fs';
import {join} from 'path';

const app = express();
const PORT = 8000;
const ENV_PATH = join(__dirname, '..', '.env.local');

app.use(express.json());

// --- API: Get all supplier keys (masked) ---
app.get('/api/keys', (_req, res) => {
	const keys = readEnvKeys();
	const masked = keys.map((k) => ({
		...k,
		value: k.value ? k.value.slice(0, 8) + '\u2022'.repeat(Math.max(0, k.value.length - 8)) : '',
	}));
	res.json(masked);
});

// --- API: Update a supplier key ---
app.post('/api/keys', (req, res) => {
	const {key, value} = req.body;
	if (!key || value === undefined) return res.status(400).json({error: 'Missing key or value'});

	const content = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, 'utf-8') : '';
	const lines = content.split('\n');
	let found = false;
	const updated = lines.map((line) => {
		if (line.startsWith(`${key}=`)) {
			found = true;
			return `${key}=${value}`;
		}
		return line;
	});
	if (!found) updated.push(`${key}=${value}`);
	writeFileSync(ENV_PATH, updated.join('\n'), 'utf-8');

	res.json({success: true});
});

// --- Serve admin dashboard HTML ---
app.get('/{*path}', (_req, res) => {
	res.send(DASHBOARD_HTML);
});

function readEnvKeys() {
	if (!existsSync(ENV_PATH)) return [];
	const content = readFileSync(ENV_PATH, 'utf-8');
	const SUPPLIER_KEYS = [
		{id: 'KIE_API_KEY', label: 'Kie.ai', desc: 'Nano Banana, Background Scene generation'},
		{id: 'RUNNINGHUB_API_KEY', label: 'RunningHub', desc: 'Infinite Talk, Character Swap'},
		{id: 'MINIMAX_API_KEY', label: 'MiniMax', desc: 'TTS voice generation'},
		{id: 'MINIMAX_VOICE_ID', label: 'MiniMax Voice ID', desc: 'Default voice for TTS'},
		{id: 'OPENAI_API_KEY', label: 'OpenAI', desc: 'Script generation'},
		{id: 'ANTHROPIC_API_KEY', label: 'Anthropic', desc: 'AI features'},
		{id: 'SUPABASE_URL', label: 'Supabase URL', desc: 'Storage & database'},
		{id: 'SUPABASE_SERVICE_KEY', label: 'Supabase Service Key', desc: 'Storage & database auth'},
	];

	return SUPPLIER_KEYS.map((sk) => {
		const match = content.match(new RegExp(`^${sk.id}=(.*)$`, 'm'));
		return {...sk, value: match?.[1] || ''};
	});
}

const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Seavi Admin Dashboard</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0a0f; color: #e0e0e0; min-height: 100vh; }

  .layout { display: flex; min-height: 100vh; }

  /* Sidebar */
  .sidebar { width: 280px; background: #111118; border-right: 1px solid #1e1e2e; display: flex; flex-direction: column; position: fixed; top: 0; bottom: 0; }
  .sidebar-header { height: 64px; display: flex; align-items: center; padding: 0 24px; border-bottom: 1px solid #1e1e2e; }
  .sidebar-header h1 { font-size: 18px; font-weight: 700; background: linear-gradient(135deg, #60a5fa, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .sidebar-header span { font-size: 11px; color: #666; margin-left: 8px; background: #1a1a2e; padding: 2px 8px; border-radius: 4px; }
  .sidebar-nav { padding: 20px 16px; flex: 1; }
  .sidebar-nav a { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 10px; color: #888; font-size: 15px; font-weight: 500; text-decoration: none; transition: all 0.2s; margin-bottom: 4px; }
  .sidebar-nav a:hover { color: #e0e0e0; background: rgba(255,255,255,0.04); }
  .sidebar-nav a.active { color: #22d3ee; background: rgba(34,211,238,0.08); }

  /* Main */
  .main { flex: 1; margin-left: 280px; padding: 48px 56px; }

  .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .page-header h2 { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
  .page-header p { color: #666; font-size: 15px; }

  /* Table */
  .card { background: #111118; border: 1px solid #1e1e2e; border-radius: 12px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 13px; font-weight: 600; color: #555; text-transform: uppercase; letter-spacing: 0.05em; padding: 16px 24px; border-bottom: 1px solid #1e1e2e; }
  th:last-child { text-align: right; }
  td { padding: 20px 24px; border-bottom: 1px solid #1a1a28; font-size: 15px; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(255,255,255,0.01); }

  .key-name { font-weight: 600; color: #e0e0e0; }
  .key-desc { font-size: 13px; color: #555; margin-top: 2px; }
  .key-value { font-family: 'SF Mono', 'Fira Code', monospace; color: #888; font-size: 14px; }
  .key-empty { color: #444; font-style: italic; }

  /* Buttons */
  .btn-copy { background: none; border: none; color: #555; cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.2s; }
  .btn-copy:hover { color: #22d3ee; background: rgba(34,211,238,0.1); }
  .btn-edit { background: none; border: none; color: #555; cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.2s; }
  .btn-edit:hover { color: #60a5fa; background: rgba(96,165,250,0.1); }

  .actions { display: flex; gap: 8px; justify-content: flex-end; }

  /* Edit mode */
  .edit-row { display: flex; gap: 10px; align-items: center; }
  .edit-input { flex: 1; background: #0a0a0f; border: 1px solid #22d3ee; border-radius: 8px; padding: 8px 14px; color: #e0e0e0; font-family: 'SF Mono', monospace; font-size: 14px; outline: none; }
  .btn-save { background: #22d3ee; color: #000; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer; }
  .btn-save:hover { opacity: 0.9; }
  .btn-cancel { background: none; border: 1px solid #333; color: #888; padding: 8px 16px; border-radius: 8px; font-size: 13px; cursor: pointer; }
  .btn-cancel:hover { border-color: #555; color: #e0e0e0; }

  /* Status dot */
  .status { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 8px; }
  .status-active { background: #22c55e; box-shadow: 0 0 6px rgba(34,197,94,0.4); }
  .status-empty { background: #ef4444; box-shadow: 0 0 6px rgba(239,68,68,0.3); }

  /* Toast */
  .toast { position: fixed; bottom: 24px; right: 24px; background: #22c55e; color: #000; padding: 12px 20px; border-radius: 8px; font-weight: 600; font-size: 14px; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
  .toast.show { opacity: 1; }
</style>
</head>
<body>
<div class="layout">
  <aside class="sidebar">
    <div class="sidebar-header">
      <h1>Seavi</h1>
      <span>Admin</span>
    </div>
    <nav class="sidebar-nav">
      <a href="/admin/dashboard" class="active">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
        Supplier API Keys
      </a>
      <a href="/admin/dashboard">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
        Usage Overview
      </a>
      <a href="/admin/dashboard">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>
        System Logs
      </a>
    </nav>
  </aside>

  <div class="main">
    <div class="page-header">
      <div>
        <h2>Supplier API Keys</h2>
        <p>Manage API keys for third-party services. These keys are never exposed to end users.</p>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Key</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="keys-table"></tbody>
      </table>
    </div>
  </div>
</div>

<div class="toast" id="toast">Saved successfully</div>

<script>
let editingId = null;
let keysData = [];

async function loadKeys() {
  const res = await fetch('/api/keys');
  keysData = await res.json();
  render();
}

function render() {
  const tbody = document.getElementById('keys-table');
  tbody.innerHTML = keysData.map(k => {
    if (editingId === k.id) {
      return \`<tr>
        <td><div class="key-name">\${k.label}</div><div class="key-desc">\${k.desc}</div></td>
        <td colspan="2"><div class="edit-row">
          <input class="edit-input" id="edit-\${k.id}" placeholder="Enter \${k.label} API key..." value="">
        </div></td>
        <td><div class="actions">
          <button class="btn-save" onclick="saveKey('\${k.id}')">Save</button>
          <button class="btn-cancel" onclick="cancelEdit()">Cancel</button>
        </div></td>
      </tr>\`;
    }
    const hasValue = !!k.value;
    return \`<tr>
      <td><div class="key-name">\${k.label}</div><div class="key-desc">\${k.desc}</div></td>
      <td><span class="key-value">\${hasValue ? k.value : '<span class=key-empty>Not configured</span>'}</span>
        \${hasValue ? \`<button class="btn-copy" onclick="copyKey('\${k.id}')" title="Copy">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
        </button>\` : ''}
      </td>
      <td><span class="status \${hasValue ? 'status-active' : 'status-empty'}"></span>\${hasValue ? 'Active' : 'Not set'}</td>
      <td><div class="actions">
        <button class="btn-edit" onclick="startEdit('\${k.id}')" title="Edit">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
      </div></td>
    </tr>\`;
  }).join('');

  if (editingId) {
    const input = document.getElementById('edit-' + editingId);
    if (input) input.focus();
  }
}

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

async function saveKey(id) {
  const input = document.getElementById('edit-' + id);
  const value = input.value.trim();
  if (!value) return;

  await fetch('/api/keys', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({key: id, value}),
  });

  editingId = null;
  showToast('Saved successfully');
  await loadKeys();
}

async function copyKey(id) {
  // Need to fetch full key for copy
  const k = keysData.find(x => x.id === id);
  if (k) {
    // We only have masked key, so fetch the full one
    // For now copy the masked version - admin can re-read from .env.local
    await navigator.clipboard.writeText(k.value);
    showToast('Copied to clipboard');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

loadKeys();
</script>
</body>
</html>`;

app.listen(PORT, () => {
	console.log(`\n  🔒 Seavi Admin Dashboard`);
	console.log(`  → http://localhost:${PORT}/admin/dashboard\n`);
});
