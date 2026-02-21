// ══════════════════════════════════════════════
// ClauseIQ — src/services/aiService.js
// Core AI engine — clause extraction + risk scoring
// Uses OpenAI GPT-4o with structured JSON outputs
// ══════════════════════════════════════════════

import OpenAI from 'openai';
import logger from '../utils/logger.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL  = process.env.OPENAI_MODEL || 'gpt-4o';

// ── Regulation definitions ────────────────────
const REGULATION_CONTEXTS = {
  GDPR: `
    EU General Data Protection Regulation (2016/679).
    Key articles: Art.5 (principles), Art.6 (lawfulness), Art.7 (consent), Art.8 (children),
    Art.12-22 (data subject rights), Art.25 (privacy by design), Art.32 (security),
    Art.33 (breach notification 72h), Art.37 (DPO), Art.44-46 (transfers).
    Max fine: €20M or 4% global turnover.`,

  CCPA: `
    California Consumer Privacy Act (2018) + CPRA (2023).
    Key sections: §1798.100 (right to know), §1798.105 (right to delete),
    §1798.120 (right to opt-out of sale), §1798.140 (definitions, incl. sensitive PI).
    Applies to businesses collecting CA residents' data above revenue/volume thresholds.`,

  HIPAA: `
    Health Insurance Portability and Accountability Act (US).
    Privacy Rule: PHI use/disclosure; Security Rule: safeguards for ePHI;
    Breach Notification Rule: notify within 60 days.
    Business Associate Agreements required for third parties handling PHI.`,

  'ISO 27001': `
    ISO/IEC 27001:2022 Information Security Management.
    Annex A controls: A.5 (org controls), A.8 (tech controls), A.10 (cryptography),
    A.12 (operations security), A.16 (incident management), A.18 (compliance).`,

  PECR: `
    Privacy and Electronic Communications Regulations (UK, 2003).
    Reg.6: cookies/similar tech require consent before placement.
    Reg.19-26: electronic marketing rules, soft opt-in for existing customers.`,

  'SOC 2': `
    SOC 2 Trust Services Criteria (AICPA).
    Five categories: Security, Availability, Processing Integrity, Confidentiality, Privacy.
    CC6 (logical access), CC7 (system operations), CC9 (risk mitigation).`,

  'PCI-DSS': `
    Payment Card Industry Data Security Standard v4.0.
    12 requirements covering network security, cardholder data protection,
    access control, monitoring, and information security policies.`,

  PDPA: `
    Personal Data Protection Act (Thailand 2019 / Singapore 2012).
    Covers lawful basis for collection, consent, retention limits, cross-border transfers,
    data breach notification, and data subject rights.`,
};

// ── STEP 1: Extract clauses from raw text ─────
export const extractClauses = async (documentText, frameworks) => {
  const systemPrompt = `
You are a senior data privacy attorney and compliance specialist.
Extract all policy clauses from the document text provided.
Return ONLY valid JSON — no markdown, no explanation.

For each clause return:
{
  "type": "<one of: retention|consent|transfer|rights|security|governance|collection|children|marketing|cookies|other>",
  "text": "<exact text of the clause>",
  "page": <page number or null>,
  "position": <sequential integer starting at 1>
}

Return as: { "clauses": [ ...array of clause objects ] }
Extract every substantive clause. Ignore boilerplate headings and navigation.`;

  const userPrompt = `
Document text (analyse all clauses):
---
${documentText.slice(0, 14000)}
---
Frameworks to check against: ${frameworks.join(', ')}`;

  logger.info('AI: extracting clauses', { chars: documentText.length, frameworks });

  const response = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userPrompt },
    ],
    max_tokens: 4096,
  });

  const parsed = JSON.parse(response.choices[0].message.content);
  logger.info('AI: clauses extracted', { count: parsed.clauses?.length });
  return parsed.clauses || [];
};

// ── STEP 2: Analyse a batch of clauses ────────
export const analyseClauses = async (clauses, frameworks) => {
  const regContext = frameworks
    .filter(f => REGULATION_CONTEXTS[f])
    .map(f => `### ${f}\n${REGULATION_CONTEXTS[f]}`)
    .join('\n\n');

  const systemPrompt = `
You are a senior data privacy compliance auditor with 15+ years of experience.
Analyse each clause against the given regulatory frameworks.
For EVERY clause, return a violation object — even compliant clauses (use risk "low" and note compliance).
Return ONLY valid JSON — no markdown, no explanation.

For each clause violation return:
{
  "clause_index": <original position integer>,
  "risk": "<critical|high|medium|low>",
  "type": "<violation category>",
  "title": "<short title, max 60 chars>",
  "snippet": "<the problematic clause excerpt, max 160 chars>",
  "analysis": "<detailed legal analysis referencing specific articles, 2-4 sentences>",
  "framework": "<primary breached framework>",
  "article": "<specific article or section, e.g. Art. 5(1)(e)>",
  "is_compliant": <true if low/no risk, false otherwise>,
  "remediation_steps": ["<step 1>", "<step 2>", "<step 3>"],
  "regulation_refs": [
    { "flag": "<emoji>", "name": "<framework>", "art": "<article + title>" }
  ]
}

Risk levels:
- critical: potential fines >€1M, fundamental rights violations, immediate enforcement risk
- high: significant non-compliance, likely supervisory authority action
- medium: partial compliance, administrative failures
- low: best practice gaps, or fully compliant

Return as: { "violations": [ ...array ] }`;

  const userPrompt = `
REGULATORY CONTEXT:
${regContext}

CLAUSES TO ANALYSE (${clauses.length} total):
${JSON.stringify(clauses.map((c, i) => ({
  index:    c.position || i + 1,
  type:     c.type,
  text:     c.text.slice(0, 400),
})), null, 2)}

Frameworks: ${frameworks.join(', ')}
Analyse every clause. Return one violation object per clause.`;

  logger.info('AI: analysing clauses', { count: clauses.length, frameworks });

  const response = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userPrompt },
    ],
    max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS || '4096'),
  });

  const parsed = JSON.parse(response.choices[0].message.content);
  const violations = parsed.violations || [];

  // Calculate confidence score based on how many clauses got analysed
  const confidence = Math.min(
    100,
    Math.round((violations.length / Math.max(clauses.length, 1)) * 85 + 10)
  );

  logger.info('AI: analysis complete', {
    violations: violations.length,
    critical: violations.filter(v => v.risk === 'critical').length,
    confidence,
  });

  return { violations, confidence };
};

// ── STEP 3: Generate remediation for a single violation ──
export const generateRemediation = async (violation, framework) => {
  const regContext = REGULATION_CONTEXTS[framework] || '';

  const response = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are a data privacy compliance consultant. 
Provide detailed, actionable remediation guidance.
Return ONLY JSON: { "steps": ["step1","step2","step3"], "priority": "immediate|short-term|long-term", "effort": "low|medium|high" }`,
      },
      {
        role: 'user',
        content: `Violation: ${violation.title}\nFramework: ${framework}\nArticle: ${violation.article}\nAnalysis: ${violation.analysis}\nContext: ${regContext}`,
      },
    ],
    max_tokens: 800,
  });

  return JSON.parse(response.choices[0].message.content);
};
