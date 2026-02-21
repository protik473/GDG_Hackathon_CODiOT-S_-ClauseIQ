/* ══════════════════════════════════════════════
   ClauseIQ — datasources.js
   Data Sources Page Logic
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   DATA SOURCES PAGE LOGIC
═══════════════════════════════════════════ */
let _connectedDatasets = new Set();

async function dsConnect(id) {
  const names = { ibm:'IBM AML Transactions', paysim:'PaySim Fraud (6.3M)', emp:'Employee Compliance' };
  const name = names[id];
  if (_connectedDatasets.has(id)) {
    showToast('Already connected: ' + name, 'warn');
    return;
  }
  showToast('⚡ Connecting to ' + name + '…', 'success');
  await new Promise(r => setTimeout(r, 1200));
  _connectedDatasets.add(id);
  dbSave(DB_KEYS.datasets, Array.from(_connectedDatasets));
  dbAppendAuditLog({ action:'dataset_connected', dataset:id, name });
  renderDsConnections();
  showToast('✓ ' + name + ' connected to ClauseIQ', 'success');
}

function renderDsConnections() {
  const statusIds = { ibm:'ds-ibm-status', paysim:'ds-paysim-status', emp:'ds-emp-status' };
  const names = { ibm:'IBM AML', paysim:'PaySim', emp:'Employee' };

  Object.entries(statusIds).forEach(([id, elId]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    if (_connectedDatasets.has(id)) {
      el.className = 'ds-connected-badge dsb-ok';
      el.textContent = '✓ Connected';
    } else {
      el.className = 'ds-connected-badge dsb-pending';
      el.textContent = '⬜ Not connected';
    }
  });

  const listEl = document.getElementById('ds-connection-list');
  if (!listEl) return;
  if (_connectedDatasets.size === 0) {
    listEl.innerHTML = '<div style="font-size:12px;color:var(--muted);font-family:\'DM Mono\',monospace;">No datasets connected yet.</div>';
    return;
  }
  const labels = { ibm:'IBM AML Transactions', paysim:'PaySim Fraud (6.3M)', emp:'Employee Compliance' };
  const icons  = { ibm:'💰', paysim:'📊', emp:'👥' };
  listEl.innerHTML = Array.from(_connectedDatasets).map(id => `
    <div class="ds-connected-badge dsb-ok" style="margin-bottom:6px;">
      ${icons[id]||'🗄'} ${labels[id]||id}
    </div>
  `).join('');
}
