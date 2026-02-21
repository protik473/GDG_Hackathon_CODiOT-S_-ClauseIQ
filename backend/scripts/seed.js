// ══════════════════════════════════════════════
// ClauseIQ — scripts/seed.js
// Seeds demo user, document, audit, violations
// Run: node scripts/seed.js
// ══════════════════════════════════════════════

import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;
const pool = new Pool({
  host:     process.env.DB_HOST || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'clauseiq',
  user:     process.env.DB_USER || 'clauseiq_user',
  password: process.env.DB_PASSWORD,
});

async function seed() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding database...');

    // ── Demo User ──────────────────────────────
    const hash = await bcrypt.hash('Demo1234!', 12);
    const { rows: [user] } = await client.query(`
      INSERT INTO users (email, name, password_hash, role, plan, organisation, job_title, email_verified)
      VALUES ($1,$2,$3,'user','professional','Acme Corp','Privacy Counsel', true)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, email, name
    `, ['sarah@acme.com', 'Sarah Chen', hash]);
    console.log(`  ✓ User: ${user.email}`);

    // ── Admin User ─────────────────────────────
    const { rows: [admin] } = await client.query(`
      INSERT INTO users (email, name, password_hash, role, plan, organisation, email_verified)
      VALUES ($1,$2,$3,'admin','enterprise','ClauseIQ','', true)
      ON CONFLICT (email) DO UPDATE SET role = 'admin'
      RETURNING id, email
    `, ['admin@clauseiq.com', 'Admin', hash]);
    console.log(`  ✓ Admin: ${admin.email}`);

    // ── Demo Document ──────────────────────────
    const { rows: [doc] } = await client.query(`
      INSERT INTO documents (user_id, original_name, stored_name, file_path, file_size, mime_type, page_count, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,'extracted')
      RETURNING id
    `, [user.id, 'Privacy_Policy_Draft_2026.pdf', 'demo.pdf', '/uploads/demo/demo.pdf', 1503232, 'application/pdf', 12]);
    console.log(`  ✓ Document: Privacy_Policy_Draft_2026.pdf`);

    // ── Demo Audit ─────────────────────────────
    const { rows: [audit] } = await client.query(`
      INSERT INTO audits (user_id, document_id, frameworks, scan_type, status, ai_confidence, duration_ms, completed_at)
      VALUES ($1,$2,$3,'full','complete',87.4,42310,NOW())
      RETURNING id
    `, [user.id, doc.id, ['GDPR','CCPA','PECR','ISO 27001']]);
    console.log(`  ✓ Audit: complete (87.4% confidence)`);

    // ── Demo Violations ────────────────────────
    const violations = [
      {
        risk: 'critical', type: 'Data Retention', title: 'Indefinite Retention Period',
        framework: 'GDPR', article: 'Art. 5(1)(e)',
        snippet: 'User data is retained indefinitely unless the user submits a formal deletion request in writing via postal mail.',
        analysis: 'GDPR Article 5(1)(e) mandates storage limitation. "Indefinitely" has no legal basis. Postal-only deletion creates an unlawful barrier to the right of erasure under Article 17.',
        remediation: ['Define a maximum retention period tied to the specific processing purpose.','Provide at least two accessible deletion channels: email, web form, or in-app request.','Implement automated deletion workflows.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 5(1)(e) — Storage Limitation' },{ flag:'🇪🇺', name:'GDPR', art:'Art. 17 — Right to Erasure' }],
      },
      {
        risk: 'critical', type: 'Data Sharing', title: 'Default Opt-In to Advertising Partners',
        framework: 'GDPR', article: 'Art. 7',
        snippet: 'Users are opted into data sharing with advertising partners by default and must actively opt out.',
        analysis: 'GDPR Art. 7 requires affirmative, unambiguous consent. Default opt-in is explicitly invalid. This also violates CCPA §1798.120.',
        remediation: ['Switch to explicit opt-in.','Provide a "Do Not Sell My Personal Information" link per CCPA.','Log consent timestamps.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 7 — Conditions for Consent' },{ flag:'🇺🇸', name:'CCPA', art:'§1798.120 — Right to Opt-Out' }],
      },
      {
        risk: 'high', type: 'Cookies', title: 'Pre-Consent Cookie Activation',
        framework: 'PECR', article: 'Reg. 6',
        snippet: 'Non-essential cookies are activated prior to obtaining user consent.',
        analysis: 'PECR Reg. 6 and GDPR Art. 6 require that non-essential cookies can only be placed after active, informed consent.',
        remediation: ['Implement a PECR-compliant cookie banner.','Audit all third-party scripts.','Use a CMP with IAB TCF v2.2.'],
        regulation_refs: [{ flag:'🇬🇧', name:'PECR', art:'Reg. 6 — Cookies & Consent' },{ flag:'🇪🇺', name:'GDPR', art:'Art. 6 — Lawfulness of Processing' }],
      },
      {
        risk: 'high', type: 'Consent', title: 'Pre-Ticked Consent Checkbox',
        framework: 'GDPR', article: 'Recital 32',
        snippet: 'Consent is obtained via a pre-ticked checkbox during account registration.',
        analysis: 'GDPR Recital 32 and the CJEU ruling in Planet49 explicitly invalidate pre-ticked checkboxes.',
        remediation: ['Replace pre-ticked box with an un-ticked checkbox.','Separate consent for different purposes.','Store consent records with timestamp.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 7 & Recital 32' }],
      },
      {
        risk: 'medium', type: 'User Rights', title: 'Portability Response Window Too Long',
        framework: 'GDPR', article: 'Art. 12(3)',
        snippet: 'Requests for data portability will be fulfilled within 90 days of receipt.',
        analysis: 'GDPR Art. 12(3) requires responses within one calendar month.',
        remediation: ['Update policy: "within 1 month, extendable to 3 months with notice."','Implement internal SLA tracking.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 12(3) — Response Timelines' }],
      },
      {
        risk: 'medium', type: 'Governance', title: 'No Data Protection Officer Designated',
        framework: 'GDPR', article: 'Art. 37',
        snippet: 'The organisation has not designated a Data Protection Officer.',
        analysis: 'GDPR Art. 37 requires a DPO when processing personal data at large scale.',
        remediation: ['Conduct a DPO necessity assessment.','Appoint an internal or external DPO.','Publish DPO contact details.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 37 — DPO Designation' }],
      },
      {
        risk: 'low', type: 'Security', title: 'Encryption & Breach Notification — Compliant',
        framework: 'ISO 27001', article: 'A.10',
        snippet: 'AES-256 at rest and TLS 1.3 in transit. 72-hour breach notification committed.',
        analysis: 'Compliant. AES-256 meets GDPR Art. 32. TLS 1.3 is best-in-class. 72-hour breach notification aligns with GDPR Art. 33.',
        remediation: ['No action required. Document encryption details internally.'],
        regulation_refs: [{ flag:'🇪🇺', name:'GDPR', art:'Art. 32 — Security of Processing' },{ flag:'🔒', name:'ISO 27001', art:'A.10 — Cryptography' }],
      },
    ];

    for (const v of violations) {
      await client.query(`
        INSERT INTO violations (audit_id, risk, type, title, snippet, analysis, framework, article, remediation_steps, regulation_refs)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      `, [audit.id, v.risk, v.type, v.title, v.snippet, v.analysis, v.framework, v.article,
          JSON.stringify(v.remediation), JSON.stringify(v.regulation_refs)]);
    }
    console.log(`  ✓ Violations: ${violations.length} seeded`);

    // ── Audit log entries ──────────────────────
    await client.query(`
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
      VALUES ($1,'audit.started','audit',$2,'{"frameworks":["GDPR","CCPA"]}'),
             ($1,'audit.complete','audit',$2,'{"violations":7,"duration_ms":42310}')
    `, [user.id, audit.id]);

    console.log('\n✅ Seed complete');
    console.log('   Demo login: sarah@acme.com / Demo1234!');
    console.log('   Admin login: admin@clauseiq.com / Demo1234!');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
