// ══════════════════════════════════════════════
// ClauseIQ — src/services/reportService.js
// Generate compliance report as HTML/PDF
// ══════════════════════════════════════════════

import { AuditModel, ViolationModel } from '../models/Audit.js';
import { ApiError } from '../utils/apiError.js';

const RISK_COLORS = {
  critical: '#dc2626',
  high:     '#d97706',
  medium:   '#2563eb',
  low:      '#16a34a',
};

// ── Generate HTML report ─────────────────────
export const generateHtmlReport = async (auditId, userId) => {
  const audit = await AuditModel.findById(auditId, userId);
  if (!audit) throw ApiError.notFound('Audit');

  const violations = await ViolationModel.findByAudit(auditId);
  const open  = violations.filter(v => v.status === 'open');
  const resolved = violations.filter(v => v.status === 'resolved');

  const riskOrder = ['critical','high','medium','low'];
  const grouped   = riskOrder.reduce((acc, r) => {
    acc[r] = violations.filter(v => v.risk === r);
    return acc;
  }, {});

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ClauseIQ Compliance Report — ${audit.document_name}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Georgia', serif; background: #fff; color: #111; line-height: 1.6; }
  .page { max-width: 900px; margin: 0 auto; padding: 48px 56px; }
  header { border-bottom: 3px solid #07101e; padding-bottom: 28px; margin-bottom: 40px; }
  .logo { font-size: 28px; font-weight: bold; letter-spacing: -1px; }
  .logo em { color: #c84b2f; font-style: normal; }
  h1 { font-size: 22px; font-weight: 400; margin-top: 8px; color: #444; }
  .meta-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; margin: 32px 0; }
  .meta-card { background: #f8f8f8; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; }
  .meta-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888; font-family: monospace; }
  .meta-value { font-size: 22px; font-weight: bold; margin-top: 4px; }
  .meta-value.critical { color: #dc2626; }
  h2 { font-size: 18px; border-bottom: 1px solid #e0e0e0; padding-bottom: 8px; margin: 36px 0 20px; }
  .violation { border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-bottom: 16px; page-break-inside: avoid; }
  .violation.critical { border-left: 4px solid #dc2626; }
  .violation.high     { border-left: 4px solid #d97706; }
  .violation.medium   { border-left: 4px solid #2563eb; }
  .violation.low      { border-left: 4px solid #16a34a; }
  .v-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
  .v-title  { font-size: 15px; font-weight: bold; }
  .v-badge  { font-family: monospace; font-size: 11px; padding: 3px 8px; border-radius: 4px; color: white; }
  .v-snippet { font-style: italic; color: #555; background: #f8f8f8; padding: 10px 14px; border-radius: 4px; margin: 10px 0; font-size: 13px; }
  .v-analysis { font-size: 13px; color: #333; margin: 10px 0; }
  .v-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #888; font-family: monospace; margin-top: 14px; margin-bottom: 5px; }
  .v-steps { list-style: none; }
  .v-steps li { font-size: 12px; padding: 4px 0 4px 14px; position: relative; color: #444; }
  .v-steps li::before { content: '→'; position: absolute; left: 0; color: #c84b2f; }
  .refs { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .ref-chip { font-family: monospace; font-size: 10px; padding: 3px 8px; border: 1px solid #ddd; border-radius: 4px; color: #555; }
  footer { margin-top: 56px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #888; text-align: center; }
  @media print { .page { padding: 24px 32px; } }
</style>
</head>
<body>
<div class="page">
  <header>
    <div class="logo">Clause<em>IQ</em></div>
    <h1>Compliance Audit Report — ${audit.document_name}</h1>
    <div style="margin-top:12px;font-size:13px;color:#888;">
      Generated: ${new Date().toLocaleString()} &nbsp;·&nbsp;
      Frameworks: ${audit.frameworks.join(', ')} &nbsp;·&nbsp;
      AI Confidence: ${audit.ai_confidence || '—'}%
    </div>
  </header>

  <div class="meta-grid">
    <div class="meta-card"><div class="meta-label">Total Violations</div><div class="meta-value">${violations.length}</div></div>
    <div class="meta-card"><div class="meta-label">Critical</div><div class="meta-value critical">${grouped.critical.length}</div></div>
    <div class="meta-card"><div class="meta-label">Open</div><div class="meta-value">${open.length}</div></div>
    <div class="meta-card"><div class="meta-label">Resolved</div><div class="meta-value" style="color:#16a34a">${resolved.length}</div></div>
  </div>

  ${riskOrder.map(risk => grouped[risk].length ? `
  <h2>${risk.charAt(0).toUpperCase()+risk.slice(1)} Risk Findings (${grouped[risk].length})</h2>
  ${grouped[risk].map(v => {
    const steps = Array.isArray(v.remediation_steps) ? v.remediation_steps :
                  (typeof v.remediation_steps === 'string' ? JSON.parse(v.remediation_steps || '[]') : []);
    const refs  = Array.isArray(v.regulation_refs) ? v.regulation_refs :
                  (typeof v.regulation_refs === 'string' ? JSON.parse(v.regulation_refs || '[]') : []);
    return `
    <div class="violation ${v.risk}">
      <div class="v-header">
        <div class="v-title">${v.title}</div>
        <div class="v-badge" style="background:${RISK_COLORS[v.risk]}">${v.risk.toUpperCase()}</div>
      </div>
      <div class="v-snippet">"${v.snippet}"</div>
      <div class="v-analysis">${v.analysis}</div>
      ${steps.length ? `
      <div class="v-label">Remediation Steps</div>
      <ul class="v-steps">${steps.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
      ${refs.length ? `
      <div class="v-label">Regulation References</div>
      <div class="refs">${refs.map(r => `<span class="ref-chip">${r.flag} ${r.name} · ${r.art}</span>`).join('')}</div>` : ''}
    </div>`;
  }).join('')}` : '').join('')}

  <footer>
    ClauseIQ — AI-Powered Compliance Agent &nbsp;·&nbsp; clauseiq.com &nbsp;·&nbsp;
    This report is generated by AI and does not constitute legal advice. Consult qualified legal counsel.
  </footer>
</div>
</body>
</html>`;

  return html;
};
