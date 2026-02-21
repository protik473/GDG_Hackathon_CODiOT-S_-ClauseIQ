/* ══════════════════════════════════════════════
   ClauseIQ — dashboard.js
   Violations Dashboard
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════ */
const VIOLATIONS = [
  {id:0,risk:'critical',type:'Data Retention',reg:'GDPR',article:'Art. 5(1)(e)',title:'Indefinite Retention Period',snippet:'User data is retained indefinitely unless the user submits a formal deletion request in writing via postal mail.',quote:'User data is retained indefinitely unless the user submits a formal deletion request in writing via postal mail.',analysis:'GDPR Article 5(1)(e) mandates storage limitation. "Indefinitely" has no legal basis. Postal-only deletion creates an unlawful barrier to the right of erasure under Article 17.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 5(1)(e) — Storage Limitation'},{flag:'🇪🇺',name:'GDPR',art:'Art. 17 — Right to Erasure'}],remediation:['Define a maximum retention period tied to the specific processing purpose.','Provide at least two accessible deletion channels: email, web form, or in-app request.','Implement automated deletion workflows that trigger on expiry or user request.']},
  {id:1,risk:'critical',type:'Data Sharing',reg:'GDPR',article:'Art. 7',title:'Default Opt-In to Advertising Partners',snippet:'Users are opted into data sharing with advertising partners by default and must actively opt out.',quote:'We share user data with advertising partners. Users are opted into data sharing by default and must actively opt out.',analysis:'GDPR Art. 7 requires affirmative, unambiguous consent. Default opt-in is explicitly invalid. This also violates CCPA §1798.120 granting consumers the right to opt-out.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 7 — Conditions for Consent'},{flag:'🇺🇸',name:'CCPA',art:'§1798.120 — Right to Opt-Out'}],remediation:['Switch to explicit opt-in: users must actively choose to share data.','Provide a "Do Not Sell My Personal Information" link per CCPA.','Log consent timestamps and mechanisms for audit purposes.']},
  {id:2,risk:'high',type:'Data Collection',reg:'GDPR',article:'Art. 14',title:'Silent Third-Party Data Collection',snippet:'We may also collect data from third-party sources without explicit notification to the data subject.',quote:'We may also collect data from third-party sources without explicit notification to the data subject.',analysis:'GDPR Art. 14 requires notification when data is collected from third-party sources within a reasonable period, not exceeding one month.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 14 — Indirect Collection Notice'},{flag:'🇺🇸',name:'CCPA',art:'§1798.100 — Right to Know'}],remediation:['Disclose all third-party data sources in a dedicated policy section.','Notify affected data subjects within 1 month of first collecting their data from third parties.','Document the legal basis for each third-party data source.']},
  {id:3,risk:'high',type:'Cookies',reg:'PECR',article:'Reg. 6',title:'Pre-Consent Cookie Activation',snippet:'Non-essential cookies are activated prior to obtaining user consent.',quote:'Non-essential cookies are activated prior to obtaining user consent.',analysis:'PECR Reg. 6 and GDPR Art. 6 require that non-essential cookies can only be placed after active, informed consent is obtained.',regs:[{flag:'🇬🇧',name:'PECR',art:'Reg. 6 — Cookies & Consent'},{flag:'🇪🇺',name:'GDPR',art:'Art. 6 — Lawfulness of Processing'}],remediation:['Implement a PECR-compliant cookie banner that blocks non-essential scripts until consent is granted.','Audit all third-party scripts to ensure none fire before consent.','Use a Consent Management Platform (CMP) with IAB TCF v2.2 integration.']},
  {id:4,risk:'high',type:'Consent',reg:'GDPR',article:'Recital 32',title:'Pre-Ticked Consent Checkbox',snippet:'Consent is obtained via a pre-ticked checkbox during account registration.',quote:'Consent is obtained via a pre-ticked checkbox during account registration.',analysis:'GDPR Recital 32 and the CJEU ruling in Planet49 explicitly invalidate pre-ticked checkboxes as a consent mechanism.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 7 & Recital 32'},{flag:'🇪🇺',name:'GDPR',art:'Art. 4(11) — Definition of Consent'}],remediation:['Replace pre-ticked box with an un-ticked checkbox requiring user action.','Separate consent for different purposes into distinct checkboxes.','Store consent records with timestamp, policy version, and mechanism used.']},
  {id:5,risk:'medium',type:'User Rights',reg:'GDPR',article:'Art. 12(3)',title:'Portability Response Window Too Long',snippet:'Requests for data portability will be fulfilled within 90 days of receipt.',quote:'Requests for data portability will be fulfilled within 90 days of receipt.',analysis:'GDPR Art. 12(3) requires responses within one calendar month. Extensions to two additional months require individual justification and advance notice.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 12(3) — Response Timelines'},{flag:'🇪🇺',name:'GDPR',art:'Art. 20 — Data Portability'}],remediation:['Update policy: "within 1 month, extendable to 3 months with notice."','Implement internal SLA tracking for subject access requests.','Build automated acknowledgement emails within 72 hours of request receipt.']},
  {id:6,risk:'medium',type:'Data Transfer',reg:'GDPR',article:'Art. 46',title:'No International Transfer Safeguards',snippet:'No reference to SCCs, adequacy decisions, or other transfer mechanisms provided.',quote:'No reference to Standard Contractual Clauses, adequacy decisions, or other transfer mechanisms is provided.',analysis:'GDPR Chapter V requires that transfers to third countries must be protected by adequacy decisions, SCCs, BCRs, or another approved mechanism.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 44 — General Transfer Principle'},{flag:'🇪🇺',name:'GDPR',art:'Art. 46 — Appropriate Safeguards'}],remediation:['Identify all countries where data is transferred.','Implement SCCs (2021 EU SCCs) for transfers to non-adequate countries.','Reference the transfer mechanism used for each destination in the privacy policy.']},
  {id:7,risk:'medium',type:'Governance',reg:'GDPR',article:'Art. 37',title:'No Data Protection Officer Designated',snippet:'The organisation has not designated a Data Protection Officer, despite processing data at scale.',quote:'The organisation has not designated a Data Protection Officer, despite processing data at scale.',analysis:'GDPR Art. 37 requires a DPO when processing personal data at large scale. Failure to appoint where mandatory may incur fines up to €10M.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 37 — DPO Designation'},{flag:'🇪🇺',name:'GDPR',art:'Art. 38 — DPO Position & Tasks'}],remediation:['Conduct a DPO necessity assessment based on processing activities.','Appoint an internal or external DPO if the assessment confirms the obligation.','Publish DPO contact details on the privacy policy.']},
  {id:8,risk:'low',type:'Security',reg:'ISO 27001',article:'A.10',title:'Encryption & Breach Notification — Compliant',snippet:'AES-256 at rest and TLS 1.3 in transit. 72-hour breach notification committed.',quote:'We implement AES-256 encryption at rest and TLS 1.3 in transit. Users will be notified of breach within 72 hours.',analysis:'Compliant. AES-256 meets GDPR Art. 32. TLS 1.3 is best-in-class. 72-hour breach notification aligns with GDPR Art. 33. No remediation required.',regs:[{flag:'🇪🇺',name:'GDPR',art:'Art. 32 — Security of Processing'},{flag:'🔒',name:'ISO 27001',art:'A.10 — Cryptography'}],remediation:['No action required. Document encryption implementation details internally.','Ensure 72-hour notification SLA is backed by an incident response plan.']},
  {id:9,risk:'low',type:"Children's Data",reg:'GDPR',article:'Art. 8',title:'Minor Data Exclusion — Compliant',snippet:'Platform not directed at under-16s. No knowing collection from minors.',quote:'The platform is not directed at individuals under the age of 16. We do not knowingly collect data from minors.',analysis:'Compliant. Age threshold of 16 is consistent with GDPR Art. 8. Recommendation: add an age verification mechanism for added assurance.',regs:[{flag:'🇪🇺',name:'GDPR',art:"Art. 8 — Children's Consent"},{flag:'🇺🇸',name:'CCPA',art:'Sec. 312'}],remediation:["Compliant as-is.",'Consider adding a lightweight age gate at registration for added assurance.']},
];

let dashFilter_='all', dashSelected=null, dashResolved=new Set([8,9]);

function renderDashboard() {
  renderVcards();
}

function renderVcards() {
  const container=document.getElementById('vcard-list-dash');
  container.innerHTML='';
  const filtered=dashFilter_==='all'?VIOLATIONS:VIOLATIONS.filter(v=>v.risk===dashFilter_);
  const groups={};
  filtered.forEach(v=>{if(!groups[v.risk])groups[v.risk]=[];groups[v.risk].push(v);});
  const order=['critical','high','medium','low'];
  const labels={critical:'Critical Violations',high:'High Risk',medium:'Medium Risk',low:'Low / Compliant'};
  let delay=0;
  order.forEach(risk=>{
    if(!groups[risk]) return;
    const hd=document.createElement('div');
    hd.className='section-hd';
    hd.innerHTML=`<div class="section-hd-line"></div><span>${labels[risk]}</span><div class="section-hd-line"></div>`;
    container.appendChild(hd);
    groups[risk].forEach(v=>{
      const el=document.createElement('div');
      el.className=`vcard r-${v.risk}${dashResolved.has(v.id)?' resolved':''}${dashSelected===v.id?' selected':''}`;
      el.id='vc-'+v.id;
      el.style.animationDelay=(delay*0.05)+'s';
      el.innerHTML=`<div class="vcard-inner">
        <div class="vcard-top"><div class="vcard-left"><div class="vcard-type">${v.type}</div><div class="vcard-title">${v.title}</div></div>
        <div class="vcard-right"><span class="rp rp-${v.risk}">${v.risk.toUpperCase()}</span><div class="vcard-regs"><span class="reg-chip">${v.reg}</span><span class="reg-chip">${v.article}</span></div></div></div>
        <div class="vcard-snippet">${v.snippet}</div>
        <div class="vcard-footer"><div class="vcard-meta">${dashResolved.has(v.id)?'✓ Resolved':'Open · Click to review'}</div>
        <div class="vcard-actions">${!dashResolved.has(v.id)?`<button class="va-btn va-comment" onclick="event.stopPropagation();showToast('💬 Comment added','success')">Comment</button><button class="va-btn va-escalate" onclick="event.stopPropagation();dashEscalate(${v.id})">↑ Escalate</button><button class="va-btn va-approve" onclick="event.stopPropagation();dashApprove(${v.id})">✓ Approve</button>`:'<span style="font-size:12px;color:#4ade80;">✓ Done</span>'}
        </div></div></div>`;
      el.onclick=()=>selectDashViolation(v.id);
      container.appendChild(el);
      delay++;
    });
  });
}

function selectDashViolation(id) {
  dashSelected=id;
  document.querySelectorAll('.vcard').forEach(e=>e.classList.remove('selected'));
  const el=document.getElementById('vc-'+id); if(el){el.classList.add('selected');el.scrollIntoView({behavior:'smooth',block:'nearest'});}
  const v=VIOLATIONS.find(x=>x.id===id); if(!v) return;
  document.getElementById('dash-detail-empty').style.display='none';
  const dc=document.getElementById('dash-detail-content');
  dc.style.display='flex';
  const regsHTML=v.regs.map(r=>`<div class="rm-row"><div class="rm-flag">${r.flag}</div><div class="rm-nm">${r.name}</div><div class="rm-art">${r.art}</div></div>`).join('');
  const remHTML=v.remediation.map((r,i)=>`<div class="remed-item"><div class="remed-num">${i+1}</div><div>${r}</div></div>`).join('');
  dc.innerHTML=`
    <div class="detail-header"><div class="dh-type">${v.type} · ${v.reg}</div><div class="dh-title">${v.title}</div>
    <div class="dh-pills"><span class="rp rp-${v.risk}">${v.risk.toUpperCase()}</span><span class="reg-chip" style="font-size:11px;padding:3px 9px;">${v.article}</span>${dashResolved.has(v.id)?'<span class="reg-chip" style="color:#4ade80;border-color:rgba(22,163,74,0.3);">✓ Resolved</span>':''}</div></div>
    <div class="detail-body-inner">
      <div><div class="db-label">Extracted Clause</div><div class="db-quote">"${v.quote}"</div></div>
      <div><div class="db-label">ClauseIQ Analysis</div><div class="db-analysis">${v.analysis}</div></div>
      <div><div class="db-label">Regulation Articles Breached</div>${regsHTML}</div>
      <div><div class="db-label">Remediation Steps</div>${remHTML}</div>
    </div>
    ${!dashResolved.has(v.id)?`<div class="detail-actions"><button class="da-btn da-escalate" onclick="dashEscalate(${v.id})">↑ Escalate to Team</button><button class="da-btn da-approve" onclick="dashApprove(${v.id})">✓ Mark Resolved</button></div>`:''}`;
}

function dashApprove(id) {
  dashResolved.add(id);
  dbScheduleSave(DB_KEYS.resolved, Array.from(dashResolved));
  dbAppendAuditLog({ action:'violation_resolved', violationId:id });
  showToast('✓ Violation marked as resolved','success');
  renderVcards();
  if(dashSelected===id) selectDashViolation(id);
}

function dashEscalate(id) {
  const v=VIOLATIONS.find(x=>x.id===id);
  showToast('↑ Escalated: '+v.title,'warn');
}

function dashFilter(f,btn) {
  dashFilter_=f;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active','f-all'));
  btn.classList.add('active');
  if(f==='all') btn.classList.add('f-all');
  renderVcards();
}

function dashSort(by) {
  if(by==='risk') VIOLATIONS.sort((a,b)=>['critical','high','medium','low'].indexOf(a.risk)-['critical','high','medium','low'].indexOf(b.risk));
  else if(by==='reg') VIOLATIONS.sort((a,b)=>a.reg.localeCompare(b.reg));
  else if(by==='type') VIOLATIONS.sort((a,b)=>a.type.localeCompare(b.type));
  renderVcards();
}

function setSnav(el) {
  document.querySelectorAll('.sn-item').forEach(i=>i.classList.remove('active'));
  el.classList.add('active');
}

let monOn=true;
function toggleMonitor() {
  monOn=!monOn;
  const t=document.getElementById('mon-toggle');
  t.classList.toggle('off',!monOn);
  dbScheduleSave(DB_KEYS.preferences, { monOn });
  showToast(monOn?'🛡 Monitoring enabled':'Monitoring paused',monOn?'success':'warn');
}
