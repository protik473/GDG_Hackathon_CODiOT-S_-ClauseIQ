/* ══════════════════════════════════════════════
   ClauseIQ — extract.js
   Clause Extraction & Review
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   EXTRACT & REVIEW
═══════════════════════════════════════════ */
const CLAUSES_EX = [
  {id:0,risk:'high',type:'Data Collection',name:'Third-Party Data Collection',text:'We may also collect data from third-party sources without explicit notification to the data subject.',explanation:'GDPR Article 14 requires notification when data is collected indirectly from third-party sources.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 14'},{icon:'🇺🇸',name:'CCPA',art:'§1798.100'}]},
  {id:1,risk:'critical',type:'Data Retention',name:'Indefinite Retention Period',text:'User data is retained indefinitely unless the user submits a formal deletion request in writing via postal mail.',explanation:'GDPR Art. 5(1)(e) mandates storage limitation. Indefinite retention has no legal basis. Postal-only deletion creates an unlawful barrier to erasure under Art. 17.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 5(1)(e)'},{icon:'🇪🇺',name:'GDPR',art:'Art. 17'}]},
  {id:2,risk:'medium',type:'User Rights',name:'Portability Response Window',text:'Requests for data portability will be fulfilled within 90 days of receipt.',explanation:'GDPR Art. 12(3) requires responses within 1 month. Extensions to 3 months require individual justification and notice — a blanket 90-day window is non-compliant.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 12(3)'},{icon:'🇪🇺',name:'GDPR',art:'Art. 20'}]},
  {id:3,risk:'critical',type:'Data Sharing',name:'Default Opt-In to Advertising',text:'Users are opted into data sharing with advertising partners by default and must actively opt out.',explanation:'GDPR Art. 7 requires affirmative consent. Default opt-in is invalid. CCPA §1798.120 also grants the right to opt-out of data sharing.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 7'},{icon:'🇺🇸',name:'CCPA',art:'§1798.120'}]},
  {id:4,risk:'high',type:'Cookies',name:'Pre-Consent Cookie Activation',text:'Non-essential cookies are activated prior to obtaining user consent.',explanation:'PECR Reg. 6 and GDPR Art. 6 require non-essential cookies only after active, informed consent.',regs:[{icon:'🇬🇧',name:'PECR',art:'Reg. 6'},{icon:'🇪🇺',name:'GDPR',art:'Art. 6'}]},
  {id:5,risk:'low',type:'Security',name:'Encryption & Breach Notification',text:'AES-256 at rest and TLS 1.3 in transit. Users notified of breach within 72 hours.',explanation:'Compliant. AES-256 and TLS 1.3 meet GDPR Art. 32. 72-hour notification aligns with Art. 33.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 32'},{icon:'🔒',name:'ISO 27001',art:'A.10'}]},
  {id:6,risk:'high',type:'Consent',name:'Pre-Ticked Consent Checkbox',text:'Consent is obtained via a pre-ticked checkbox during account registration.',explanation:'GDPR Recital 32 and CJEU Planet49 ruling explicitly invalidate pre-ticked consent checkboxes.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 7 & Recital 32'}]},
  {id:7,risk:'medium',type:'Data Transfer',name:'No International Transfer Safeguards',text:'No reference to SCCs, adequacy decisions, or other transfer mechanisms provided.',explanation:'GDPR Chapter V (Arts. 44–49) requires approved mechanisms for transfers to non-adequate countries.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 46'}]},
  {id:8,risk:'low',type:"Children's Data",name:'Minor Data Exclusion',text:'Platform not directed at under-16s. No knowingly collection from minors.',explanation:'Compliant. Age threshold of 16 is consistent with GDPR Art. 8.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 8'}]},
  {id:9,risk:'medium',type:'Governance',name:'No DPO Designated',text:'The organisation has not designated a Data Protection Officer, despite processing data at scale.',explanation:'GDPR Art. 37 mandates a DPO for organisations processing personal data at scale. Failure may incur fines up to €10M.',regs:[{icon:'🇪🇺',name:'GDPR',art:'Art. 37'}]},
];

function renderClauseList() {
  const list = document.getElementById('clause-list-ex');
  list.innerHTML='';
  const order = {critical:0,high:1,medium:2,low:3};
  [...CLAUSES_EX].sort((a,b)=>order[a.risk]-order[b.risk]).forEach((c,i)=>{
    const el=document.createElement('div');
    el.className='clause-item'; el.id='ci-ex-'+c.id;
    el.style.animationDelay=(i*0.05)+'s';
    el.innerHTML=`<div class="ci-type-row"><span class="ci-type">${c.type}</span><span class="rp rp-${c.risk}">${c.risk.toUpperCase()}</span></div><div class="ci-snippet">${c.text}</div>`;
    el.onclick=()=>selectClauseEx(c.id);
    list.appendChild(el);
  });
}

function selectClauseEx(id) {
  const c=CLAUSES_EX[id]; if(!c) return;
  document.querySelectorAll('.clause-item').forEach(e=>e.classList.remove('active'));
  const li=document.getElementById('ci-ex-'+id); if(li){li.classList.add('active');li.scrollIntoView({behavior:'smooth',block:'nearest'});}
  document.querySelectorAll('.clause-hl').forEach(e=>{e.style.outline='none';e.style.borderRadius='2px';});
  const de=document.querySelector(`.clause-hl[data-c="${id}"]`);
  if(de){de.style.outline='2px solid white';de.style.borderRadius='3px';de.scrollIntoView({behavior:'smooth',block:'center'});}
  switchAtab('detail');
  const regsHTML=c.regs.map(r=>`<div class="reg-match"><div class="rm-icon">${r.icon}</div><div class="rm-name">${r.name}</div><div class="rm-art">${r.art}</div></div>`).join('');
  document.getElementById('ex-detail-body').innerHTML=`
    <div class="detail-view">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:14px;">
        <div><div class="detail-type-label">${c.type}</div><div class="detail-name">${c.name}</div></div>
        <span class="rp rp-${c.risk}">${c.risk.toUpperCase()}</span>
      </div>
      <div class="detail-section"><div class="detail-section-label">Extracted Text</div><div class="extracted-text">"${c.text}"</div></div>
      <div class="detail-section"><div class="detail-section-label">ClauseIQ Analysis</div><div class="detail-explanation">${c.explanation}</div></div>
      <div class="detail-section"><div class="detail-section-label">Regulation Matches</div>${regsHTML}</div>
      <div class="action-row">
        <button class="action-btn ab-approve" onclick="showToast('✓ Risk accepted and logged','success')">✓ Approve Risk</button>
        <button class="action-btn ab-escalate" onclick="showToast('↑ Escalated to senior officer','warn')">↑ Escalate</button>
      </div>
    </div>`;
}

function switchAtab(tab) {
  document.querySelectorAll('.atab').forEach((t,i)=>t.classList.toggle('active',i===(tab==='detail'?0:1)));
  document.getElementById('atab-detail').classList.toggle('active',tab==='detail');
  document.getElementById('atab-stats').classList.toggle('active',tab==='stats');
}
