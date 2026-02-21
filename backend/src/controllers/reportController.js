// ══════════════════════════════════════════════
// ClauseIQ — src/controllers/reportController.js
// ══════════════════════════════════════════════

import { generateHtmlReport } from '../services/reportService.js';
import { ApiError } from '../utils/apiError.js';

// GET /audits/:id/report?format=html
export const generate = async (req, res) => {
  const { format = 'html' } = req.query;
  const auditId = req.params.id;

  const html = await generateHtmlReport(auditId, req.user.id);

  if (format === 'html') {
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  }

  // PDF: return HTML with a header that tells browser to print-to-PDF
  // In production you'd use puppeteer here
  if (format === 'pdf') {
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="clauseiq-report-${auditId.slice(0,8)}.html"`);
    return res.send(html);
  }

  throw ApiError.badRequest('Invalid format. Use: html or pdf');
};
