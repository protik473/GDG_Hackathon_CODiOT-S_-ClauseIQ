/* ══════════════════════════════════════════════
   ClauseIQ — docs.js
   Documentation Page
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   DOCS PAGE
═══════════════════════════════════════════ */
const DOCS = {
  intro: {
    breadcrumb: 'Getting Started',
    title: 'Introduction to ClauseIQ',
    updated: 'Updated Feb 2026',
    readtime: '3 min read',
    lead: 'ClauseIQ is an AI-powered policy compliance agent that automatically reads, flags, and reports on data policy compliance — turning a process that took days into one that takes minutes.',
    toc: ['What is ClauseIQ', 'How it works', 'Key concepts', 'Next steps'],
    body: `
      <h2 class="docs-h2">What is ClauseIQ?</h2>
      <p class="docs-p">ClauseIQ is a compliance intelligence platform that uses large language models to extract, classify, and risk-score every clause in a policy document — then cross-references those clauses against a living library of regulatory frameworks.</p>
      <p class="docs-p">Think of it as a tireless, always-current compliance analyst that reads your documents word-by-word, never misses a clause, and produces a structured audit report in minutes.</p>
      <div class="docs-callout info"><div class="docs-callout-icon">ℹ️</div><div>ClauseIQ currently supports PDF, DOCX, and TXT formats up to 200 pages on Professional plans. Larger documents can be chunked or handled via the Enterprise plan.</div></div>

      <h2 class="docs-h2">How it works</h2>
      <p class="docs-p">The ClauseIQ pipeline runs in 5 phases, each visible in real-time during a check:</p>
      <div class="docs-steps">
        <div class="docs-step"><div class="docs-step-num">1</div><div class="docs-step-body"><h4>Document Ingestion</h4><p>Your document is uploaded, encrypted, and segmented into logical sections by our pre-processing layer.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">2</div><div class="docs-step-body"><h4>Clause Extraction</h4><p>The AI engine identifies individual clauses and classifies each one by type: Retention, Consent, Transfer, Rights, Security, Governance, etc.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">3</div><div class="docs-step-body"><h4>Regulation Matching</h4><p>Each clause is cross-referenced against your selected frameworks. Article-level citations are generated, not just framework names.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">4</div><div class="docs-step-body"><h4>Risk Scoring</h4><p>Every clause receives a risk score — Critical, High, Medium, Low — based on the severity of the violation and potential regulatory penalty.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">5</div><div class="docs-step-body"><h4>Report Generation</h4><p>A full audit report is assembled with clause excerpts, AI analysis, regulation references, and remediation steps. Exportable as PDF.</p></div></div>
      </div>

      <h2 class="docs-h2">Key concepts</h2>
      <table class="docs-table">
        <thead><tr><th>Term</th><th>Definition</th></tr></thead>
        <tbody>
          <tr><td><span class="docs-inline-code">clause</span></td><td>A discrete statement or policy provision extracted from a document.</td></tr>
          <tr><td><span class="docs-inline-code">violation</span></td><td>A clause that conflicts with one or more regulatory requirements.</td></tr>
          <tr><td><span class="docs-inline-code">risk score</span></td><td>Critical / High / Medium / Low — based on severity and penalty exposure.</td></tr>
          <tr><td><span class="docs-inline-code">remediation</span></td><td>Specific, actionable steps to bring a clause into compliance.</td></tr>
          <tr><td><span class="docs-inline-code">audit</span></td><td>One complete compliance check of a document against selected frameworks.</td></tr>
        </tbody>
      </table>

      <h2 class="docs-h2">Next steps</h2>
      <p class="docs-p">Ready to run your first audit? Follow the Quick Start guide to upload a document and see ClauseIQ in action in under 5 minutes.</p>
    `,
    prev: null,
    next: { id:'quickstart', label:'Quick Start' }
  },
  quickstart: {
    breadcrumb: 'Getting Started',
    title: 'Quick Start Guide',
    updated: 'Updated Feb 2026',
    readtime: '5 min read',
    lead: 'Get from zero to your first compliance report in under 5 minutes. This guide walks through the entire ClauseIQ workflow end-to-end.',
    toc: ['Prerequisites', 'Step 1: Upload', 'Step 2: Select frameworks', 'Step 3: Run the check', 'Step 4: Review violations', 'Step 5: Export report'],
    body: `
      <h2 class="docs-h2">Prerequisites</h2>
      <p class="docs-p">You need a ClauseIQ account (free tier works). Have a policy document ready — a privacy policy, terms of service, or any data processing agreement in PDF, DOCX, or TXT format.</p>
      <div class="docs-callout tip"><div class="docs-callout-icon">💡</div><div>Don't have a document handy? ClauseIQ includes a sample privacy policy with deliberate violations to demo the full system. Click "Use sample document" on the upload screen.</div></div>

      <h2 class="docs-h2">Step 1: Upload your document</h2>
      <p class="docs-p">From the Upload screen, drag and drop your file or click "Browse Files." ClauseIQ accepts files up to 25 MB. Multiple files can be uploaded and analysed together.</p>

      <h2 class="docs-h2">Step 2: Select frameworks</h2>
      <p class="docs-p">Choose which regulations to check against. GDPR and CCPA are selected by default. You can add HIPAA, ISO 27001, SOC 2, PECR, PDPA, or PCI-DSS depending on your plan.</p>
      <div class="docs-callout warn"><div class="docs-callout-icon">⚠️</div><div>Selecting more frameworks increases scan time slightly but produces more comprehensive results. For most teams, GDPR + CCPA is the right starting point.</div></div>

      <h2 class="docs-h2">Step 3: Run the compliance check</h2>
      <p class="docs-p">Click "Run Compliance Check." ClauseIQ will extract clauses, match them against regulations, and score every finding in real-time. You can watch live issues surface in the feed as the scan progresses.</p>

      <h2 class="docs-h2">Step 4: Review violations</h2>
      <p class="docs-p">The Violations Dashboard shows all findings grouped by severity. Click any violation card to see the full AI analysis, the specific regulatory articles breached, and step-by-step remediation guidance.</p>

      <h2 class="docs-h2">Step 5: Export the report</h2>
      <p class="docs-p">Click "Export" in the top-right of the Dashboard to download a full PDF compliance report. The report includes all violations, their analysis, article references, and remediation steps — ready to share with legal counsel or regulators.</p>
    `,
    prev: { id:'intro', label:'Introduction' },
    next: { id:'clauses', label:'Clause Extraction' }
  },
  'api-auth': {
    breadcrumb: 'API Reference',
    title: 'API Authentication',
    updated: 'Updated Feb 2026',
    readtime: '4 min read',
    lead: 'The ClauseIQ API uses API key authentication. All requests must include your API key in the Authorization header.',
    toc: ['Getting your API key', 'Making requests', 'Response format', 'Error codes'],
    body: `
      <h2 class="docs-h2">Getting your API key</h2>
      <p class="docs-p">API keys are available on the Professional and Enterprise plans. Generate a key from your account settings under <span class="docs-inline-code">Settings → API → New Key</span>.</p>
      <div class="docs-callout warn"><div class="docs-callout-icon">⚠️</div><div>Keep your API key secret. Never expose it in client-side code or public repositories. Rotate keys immediately if compromised.</div></div>

      <h2 class="docs-h2">Making requests</h2>
      <p class="docs-p">Include your API key in every request using the <span class="docs-inline-code">Authorization</span> header:</p>
      <div class="docs-code-block">
        <button class="docs-copy-btn" onclick="copyCode(this)">Copy</button>
<span class="tok-com"># Example: trigger a new audit via the API</span>
curl -X POST https://api.clauseiq.com/v1/audit \\
  -H <span class="tok-str">"Authorization: Bearer ciq_live_xxxxxxxxxxxxxxxxxxxx"</span> \\
  -H <span class="tok-str">"Content-Type: multipart/form-data"</span> \\
  -F <span class="tok-str">"document=@privacy_policy.pdf"</span> \\
  -F <span class="tok-str">"frameworks=GDPR,CCPA,HIPAA"</span>
      </div>

      <h2 class="docs-h2">Response format</h2>
      <p class="docs-p">All API responses are JSON. Successful responses include a <span class="docs-inline-code">data</span> key. Errors include an <span class="docs-inline-code">error</span> object with a <span class="docs-inline-code">code</span> and <span class="docs-inline-code">message</span>.</p>
      <div class="docs-code-block">
        <button class="docs-copy-btn" onclick="copyCode(this)">Copy</button>
{
  <span class="tok-key">"data"</span>: {
    <span class="tok-key">"audit_id"</span>: <span class="tok-str">"aud_01hx9..."</span>,
    <span class="tok-key">"status"</span>: <span class="tok-str">"processing"</span>,
    <span class="tok-key">"estimated_seconds"</span>: <span class="tok-num">42</span>,
    <span class="tok-key">"webhook_url"</span>: <span class="tok-str">"https://api.clauseiq.com/v1/results/aud_01hx9..."</span>
  }
}
      </div>

      <h2 class="docs-h2">Error codes</h2>
      <table class="docs-table">
        <thead><tr><th>Code</th><th>Meaning</th></tr></thead>
        <tbody>
          <tr><td><span class="docs-inline-code">401</span></td><td>Invalid or missing API key</td></tr>
          <tr><td><span class="docs-inline-code">403</span></td><td>API access not available on your plan</td></tr>
          <tr><td><span class="docs-inline-code">413</span></td><td>Document exceeds plan size limit</td></tr>
          <tr><td><span class="docs-inline-code">422</span></td><td>Unsupported file format</td></tr>
          <tr><td><span class="docs-inline-code">429</span></td><td>Rate limit exceeded</td></tr>
          <tr><td><span class="docs-inline-code">500</span></td><td>Internal server error — contact support</td></tr>
        </tbody>
      </table>
    `,
    prev: { id:'reports', label:'Generating Reports' },
    next: { id:'api-audit', label:'POST /audit' }
  },
  'guide-gdpr': {
    breadcrumb: 'Guides',
    title: 'GDPR Audit Guide',
    updated: 'Updated Feb 2026',
    readtime: '8 min read',
    lead: 'A comprehensive guide to running a GDPR compliance audit with ClauseIQ — covering which articles to prioritise, common violations, and how to interpret findings.',
    toc: ['GDPR scope', 'Top 5 violations ClauseIQ catches', 'Reading your results', 'Remediation priorities'],
    body: `
      <h2 class="docs-h2">GDPR scope</h2>
      <p class="docs-p">The GDPR applies to any organisation that processes personal data of EU residents, regardless of where the organisation is based. ClauseIQ checks 99 articles with particular depth on the articles most frequently violated in privacy policies.</p>

      <h2 class="docs-h2">Top 5 violations ClauseIQ catches</h2>
      <div class="docs-steps">
        <div class="docs-step"><div class="docs-step-num">1</div><div class="docs-step-body"><h4>Indefinite Data Retention (Art. 5(1)(e))</h4><p>Policies that state data is "kept as long as necessary" without specifying a period — or worse, state data is retained indefinitely — violate the storage limitation principle.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">2</div><div class="docs-step-body"><h4>Pre-Ticked Consent (Art. 7 + Recital 32)</h4><p>The CJEU Planet49 ruling confirmed pre-ticked boxes are invalid consent. ClauseIQ flags any policy referencing this mechanism.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">3</div><div class="docs-step-body"><h4>Missing Transfer Safeguards (Art. 44–46)</h4><p>Any mention of international data transfer without referencing SCCs, adequacy decisions, or BCRs is flagged as a medium-to-high violation.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">4</div><div class="docs-step-body"><h4>Unlawful Portability Timeline (Art. 12(3))</h4><p>GDPR requires data portability responses within 1 month. Policies specifying 90 days, "as soon as reasonably practicable," or no timeline are non-compliant.</p></div></div>
        <div class="docs-step"><div class="docs-step-num">5</div><div class="docs-step-body"><h4>Missing DPO Designation (Art. 37)</h4><p>Organisations processing data at scale must designate a DPO and publish their contact details. ClauseIQ flags absence of DPO references.</p></div></div>
      </div>

      <h2 class="docs-h2">Reading your GDPR results</h2>
      <p class="docs-p">After a GDPR audit, filter the Violations Dashboard by "GDPR" to see only GDPR findings. The regulation article cited in each violation card links directly to the relevant GDPR text at gdpr-info.eu.</p>
      <div class="docs-callout tip"><div class="docs-callout-icon">💡</div><div>Sort violations by "Risk" and start with Critical findings first. In GDPR enforcement, Chapters II and III (lawful processing and data subject rights) account for over 80% of fines issued.</div></div>
    `,
    prev: { id:'guide-team', label:'Team Collaboration' },
    next: { id:'guide-hipaa', label:'HIPAA Policy Guide' }
  },
};

// Default content for docs not in the map
const DEFAULT_DOC = (id) => ({
  breadcrumb: 'Documentation',
  title: id.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),
  updated: 'Updated Feb 2026', readtime: '—',
  lead: 'This documentation section is coming soon.',
  toc: ['Overview'],
  body: `<div class="docs-callout info"><div class="docs-callout-icon">ℹ️</div><div>This section is being written. Check back soon or explore the other documentation sections.</div></div>`
});

function showDoc(id, triggerEl) {
  // Update sidebar active state
  document.querySelectorAll('.docs-nav-item').forEach(el => el.classList.remove('active'));
  if (triggerEl) triggerEl.classList.add('active');

  const doc = DOCS[id] || DEFAULT_DOC(id);
  const area = document.getElementById('docs-article');
  if (!area) return;

  const pnHTML = `
    <div class="docs-prev-next">
      ${doc.prev ? `<button class="docs-pn-btn" onclick="showDoc('${doc.prev.id}', document.querySelector('[onclick*=\\'${doc.prev.id}\\']'))"><div class="docs-pn-label">← Previous</div><div class="docs-pn-title">${doc.prev.label}</div></button>` : '<div></div>'}
      ${doc.next ? `<button class="docs-pn-btn next" onclick="showDoc('${doc.next.id}', document.querySelector('[onclick*=\\'${doc.next.id}\\']'))"><div class="docs-pn-label">Next →</div><div class="docs-pn-title">${doc.next.label}</div></button>` : '<div></div>'}
    </div>`;

  area.innerHTML = `
    <div class="docs-breadcrumb">Docs <span>›</span> ${doc.breadcrumb} <span>›</span> ${doc.title}</div>
    <h1 class="docs-h1">${doc.title}</h1>
    <div class="docs-meta"><span>📅 ${doc.updated}</span><span>⏱ ${doc.readtime}</span></div>
    <p class="docs-lead">${doc.lead}</p>
    ${doc.body}
    ${pnHTML}
  `;

  // Render TOC
  const tocEl = document.getElementById('toc-items');
  if (tocEl && doc.toc) {
    tocEl.innerHTML = doc.toc.map(t => `<div class="toc-item">${t}</div>`).join('');
  }

  // Scroll to top
  const contentArea = document.getElementById('docs-content-area');
  if (contentArea) contentArea.scrollTop = 0;
}

function copyCode(btn) {
  const block = btn.closest('.docs-code-block');
  const text = block.innerText.replace('Copy','').trim();
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 2000);
  });
}
