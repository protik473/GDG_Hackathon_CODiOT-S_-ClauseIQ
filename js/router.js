/* ══════════════════════════════════════════════
   ClauseIQ — router.js
   Page Router & Navigation
══════════════════════════════════════════════ */

ROUTER
═══════════════════════════════════════════ */
const PAGES = { landing:'page-landing', auth:'page-auth', upload:'page-upload', extract:'page-extract', runcheck:'page-runcheck', dashboard:'page-dashboard', datasources:'page-datasources', features:'page-features', regulations:'page-regulations', pricing:'page-pricing', docs:'page-docs' };
const STEP_ORDER = ['landing','auth','upload','extract','runcheck','dashboard'];
let currentPage = 'landing';
let rcStarted = false;

function go(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(PAGES[page]).classList.add('active');
  currentPage = page;
  if (page === 'upload')      { renderSteps('steps-upload', 2); preloadUpload(); }
  if (page === 'extract')     { renderSteps('steps-extract', 3); renderClauseList(); setTimeout(()=>selectClauseEx(1),500); }
  if (page === 'runcheck')    { renderSteps('steps-runcheck', 4); if(!rcStarted){rcStarted=true;startRCScan();} }
  if (page === 'dashboard')   { renderDashboard(); setTimeout(()=>selectDashViolation(0),400); }
  if (page === 'datasources') { renderDsConnections(); }
  if (page === 'docs')        { showDoc('intro', document.querySelector('.docs-nav-item')); }
}

function renderSteps(containerId, activeStep) {
  const labels = ['—','Login','Upload','Extract','Run Check','Dashboard'];
  let html = '';
  for (let i=1;i<=5;i++) {
    const done   = i < activeStep;
    const active = i === activeStep;
    const cls    = done?'done':active?'active':'';
    html += `<div class="nav-step ${cls}" ${done?'onclick="goStep('+i+')"':''}><div class="nav-step-num">${done?'✓':i}</div>${labels[i]}</div>`;
    if(i<5) html += '<div class="step-sep">›</div>';
  }
  document.getElementById(containerId).innerHTML = html;
}

function goStep(step) {
  const pages = ['','auth','upload','extract','runcheck','dashboard'];
  if (pages[step]) go(pages[step]);
}
