/* ══════════════════════════════════════════════
   ClauseIQ — database.js
   Database / Persistent Storage Layer
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   DATABASE LAYER — Persistent Storage
═══════════════════════════════════════════ */
const DB_KEYS = {
  resolved:    'clauseiq_resolved_violations',
  user:        'clauseiq_user_session',
  preferences: 'clauseiq_preferences',
  datasets:    'clauseiq_connected_datasets',
  auditLog:    'clauseiq_audit_log',
};

let _dbReady = false;
let _saveTimer = null;

function dbDot(state) {
  const d = document.getElementById('db-dot');
  if (!d) return;
  d.className = 'db-dot ' + state;
}

function dbStatusText(msg) {
  const el = document.getElementById('db-status-text');
  if (el) el.innerHTML = msg;
}

function dbLastSaved(ts) {
  const el = document.getElementById('db-last-saved');
  if (el) el.textContent = ts ? 'Last saved: ' + ts : '';
}

async function dbInit() {
  if (typeof window.storage === 'undefined') {
    dbDot('error');
    dbStatusText('<span style="color:#f87171;">Storage unavailable</span>');
    return;
  }
  dbDot('saving');
  dbStatusText('Connecting…');
  try {
    // Load resolved violations
    try {
      const r = await window.storage.get(DB_KEYS.resolved);
      if (r && r.value) {
        const ids = JSON.parse(r.value);
        dashResolved = new Set(ids);
      }
    } catch(e) { /* first run */ }

    // Load connected datasets
    try {
      const r = await window.storage.get(DB_KEYS.datasets);
      if (r && r.value) _connectedDatasets = new Set(JSON.parse(r.value));
    } catch(e) {}

    // Load user preferences
    try {
      const r = await window.storage.get(DB_KEYS.preferences);
      if (r && r.value) {
        const prefs = JSON.parse(r.value);
        if (typeof prefs.monOn !== 'undefined') monOn = prefs.monOn;
      }
    } catch(e) {}

    _dbReady = true;
    dbDot('ok');
    dbStatusText('<span>DB Connected</span> · Persistent storage active');
  } catch(e) {
    dbDot('error');
    dbStatusText('<span style="color:#f87171;">DB Error: ' + e.message + '</span>');
  }
}

async function dbSave(key, value) {
  if (!_dbReady || typeof window.storage === 'undefined') return;
  dbDot('saving');
  try {
    await window.storage.set(key, JSON.stringify(value));
    const now = new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
    dbDot('ok');
    dbLastSaved(now);
    dbStatusText('<span>DB Connected</span> · Saved at ' + now);
  } catch(e) {
    dbDot('error');
    dbStatusText('<span style="color:#f87171;">Save failed: ' + e.message + '</span>');
  }
}

function dbScheduleSave(key, value) {
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => dbSave(key, value), 800);
}

async function dbAppendAuditLog(entry) {
  if (!_dbReady || typeof window.storage === 'undefined') return;
  let log = [];
  try {
    const r = await window.storage.get(DB_KEYS.auditLog);
    if (r && r.value) log = JSON.parse(r.value);
  } catch(e) {}
  log.unshift({ ...entry, ts: new Date().toISOString() });
  if (log.length > 50) log = log.slice(0, 50);
  await window.storage.set(DB_KEYS.auditLog, JSON.stringify(log));
}
