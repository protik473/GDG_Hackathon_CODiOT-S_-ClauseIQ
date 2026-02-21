/* ══════════════════════════════════════════════
   ClauseIQ — runcheck.js
   Run Check Animation & Scan
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   RUN CHECK ANIMATION
═══════════════════════════════════════════ */
const RC_EVENTS = [
  {t:800,  sev:'info',     text:'<strong>Scan started</strong> — Loading GDPR ruleset (287 articles).'},
  {t:1800, sev:'info',     text:'<strong>GDPR ruleset loaded</strong> — Beginning clause-by-clause matching.'},
  {t:2800, sev:'critical', text:'<strong>CRITICAL</strong> — Art. 5(1)(e): Indefinite data retention detected.'},
  {t:3600, sev:'critical', text:'<strong>CRITICAL</strong> — Art. 7: Default opt-in to advertising violates consent rules.'},
  {t:4400, sev:'high',     text:'<strong>HIGH</strong> — Art. 14: Third-party data without notification.'},
  {t:5000, sev:'high',     text:'<strong>HIGH</strong> — PECR Reg. 6: Cookies activated before consent.'},
  {t:5700, sev:'high',     text:'<strong>HIGH</strong> — Recital 32: Pre-ticked checkbox is invalid consent.'},
  {t:6400, sev:'info',     text:'<strong>GDPR complete</strong> — Switching to CCPA ruleset.'},
  {t:7200, sev:'info',     text:'<strong>CCPA loaded</strong> — Checking Secs. 1798.100–1798.199.'},
  {t:8000, sev:'high',     text:'<strong>HIGH</strong> — CCPA §1798.120: No opt-out mechanism for data sale.'},
  {t:8800, sev:'medium',   text:'<strong>MEDIUM</strong> — CCPA §1798.100: Portability response window exceeds standard.'},
  {t:9500, sev:'info',     text:'<strong>CCPA complete</strong> — Switching to ISO 27001 ruleset.'},
  {t:10200,sev:'info',     text:'<strong>ISO 27001 loaded</strong> — Checking Annex A controls.'},
  {t:11000,sev:'medium',   text:'<strong>MEDIUM</strong> — A.18.1.4: No DPO designated for large-scale processing.'},
  {t:11700,sev:'medium',   text:'<strong>MEDIUM</strong> — A.18.1.3: International transfer safeguards missing.'},
  {t:12400,sev:'low',      text:'<strong>LOW ✓</strong> — A.10.1.1: AES-256 and TLS 1.3 confirmed compliant.'},
  {t:13100,sev:'low',      text:'<strong>LOW ✓</strong> — A.18.1.1: Minors data handling policy is compliant.'},
  {t:13900,sev:'info',     text:'<strong>ISO 27001 complete</strong> — All Annex A controls checked.'},
  {t:14600,sev:'info',     text:'<strong>Risk scoring complete</strong> — Generating compliance report…'},
  {t:15400,sev:'info',     text:'<strong>Report generated</strong> — Scan complete!'},
];
const RC_REGS = [{id:'gdpr',start:0,end:0.42},{id:'ccpa',start:0.42,end:0.72},{id:'iso',start:0.72,end:1.0}];
const TOTAL_RC = 16000;
let rcStart,rcElapsed=0,rcAnim,rcTimer,rcPosted=new Set(),rcCounters={critical:0,high:0,medium:0,low:0},rcDone=false,rcPhaseAdv={};

function startRCScan() {
  rcStart=Date.now(); rcDone=false; rcPosted=new Set(); rcCounters={critical:0,high:0,medium:0,low:0}; rcPhaseAdv={};
  document.getElementById('rc-start').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  rcTimer=setInterval(()=>{
    if(rcDone){clearInterval(rcTimer);return;}
    const s=Math.floor((Date.now()-rcStart)/1000);
    document.getElementById('rc-elapsed').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  },500);
  rcAnimate();
}

function rcAnimate() {
  if(rcDone) return;
  rcElapsed=Date.now()-rcStart;
  const pct=Math.min(rcElapsed/TOTAL_RC,1);
  const dp=Math.round(pct*100);
  document.getElementById('rc-bar').style.width=dp+'%';
  document.getElementById('rc-pct').textContent=dp+'%';
  const rem=Math.max(0,Math.round((TOTAL_RC-rcElapsed)/1000));
  document.getElementById('rc-eta').textContent=rem>0?`~${rem}s remaining`:'Finalising…';
  document.getElementById('rc-eta-side').textContent=rem>0?`~${rem}s`:'done';
  RC_REGS.forEach(rp=>{
    const rel=Math.max(0,Math.min((pct-rp.start)/(rp.end-rp.start),1));
    const bar=document.getElementById('rpf-'+rp.id);
    const pctEl=document.getElementById('rpp-'+rp.id);
    const st=document.getElementById('rst-'+rp.id);
    const row=document.getElementById('rr-'+rp.id);
    if(pct<rp.start){row.className='reg-row pending';}
    else if(pct>=rp.end){bar.style.width='100%';bar.classList.add('done');pctEl.textContent='100%';st.className='reg-status rs-done';st.textContent='DONE';row.className='reg-row done';}
    else{const p=Math.round(rel*100);bar.style.width=p+'%';pctEl.textContent=p+'%';st.className='reg-status rs-running';st.textContent='RUNNING';row.className='reg-row running';}
  });
  if(pct>=0.42) rcAdvPhase(2,3);
  if(pct>=0.72) rcAdvPhase(3,4);
  if(pct>=0.95) rcAdvPhase(4,-1);
  RC_EVENTS.forEach(ev=>{
    if(!rcPosted.has(ev.t)&&rcElapsed>=ev.t){
      rcPosted.add(ev.t);
      rcAppendFeed(ev);
      if(ev.sev==='critical') rcBump('critical');
      else if(ev.sev==='high') rcBump('high');
      else if(ev.sev==='medium') rcBump('medium');
      else if(ev.sev==='low'&&ev.text.includes('✓')) rcBump('low');
    }
  });
  if(pct>=1){rcFinish();return;}
  rcAnim=requestAnimationFrame(rcAnimate);
}

function rcAdvPhase(from,to) {
  if(rcPhaseAdv[from]) return; rcPhaseAdv[from]=true;
  const f=document.getElementById('ph'+from);
  f.className='phase done'; f.querySelector('.phase-num').textContent='✓'; f.querySelector('.phase-desc').textContent='Complete';
  if(to>=0){const t=document.getElementById('ph'+to);t.className='phase active';t.querySelector('.phase-desc').textContent='Running…';}
}

function rcAppendFeed(ev) {
  const feed=document.getElementById('rc-feed');
  const dc={critical:'fd-critical',high:'fd-high',medium:'fd-medium',info:'fd-info',low:'fd-info'}[ev.sev]||'fd-info';
  const time=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const el=document.createElement('div'); el.className='feed-item';
  el.innerHTML=`<div class="feed-dot ${dc}"></div><div class="feed-item-text">${ev.text}</div><div class="feed-time">${time}</div>`;
  feed.prepend(el);
}

function rcBump(type) {
  rcCounters[type]++;
  const el=document.getElementById('cc-'+type);
  el.textContent=rcCounters[type];
  el.style.transform='scale(1.3)'; el.style.transition='transform 0.2s cubic-bezier(0.34,1.56,0.64,1)';
  setTimeout(()=>el.style.transform='scale(1)',250);
}

function rcFinish() {
  if(rcDone) return; rcDone=true;
  [0,1,2,3,4].forEach(i=>{const e=document.getElementById('ph'+i);if(e){e.className='phase done';e.querySelector('.phase-num').textContent='✓';const d=e.querySelector('.phase-desc');if(d)d.textContent='Complete';}});
  document.getElementById('rc-sub').textContent='10 clauses checked · Report generated · Ready to view dashboard.';
  document.getElementById('rc-status').textContent='Complete ✓';
  const btn=document.getElementById('rc-cta-btn');
  btn.disabled=false; btn.style.opacity='1'; btn.style.cursor='pointer';
  document.getElementById('rc-cta-text').textContent='View Violations Dashboard →';
  document.getElementById('rc-cancel').style.display='none';
  const total=Object.values(rcCounters).reduce((a,b)=>a+b,0);
  document.getElementById('rc-cta-note').textContent=`${total} issues found · Full report ready`;
}

function cancelRCScan() {
  rcDone=true; cancelAnimationFrame(rcAnim); clearInterval(rcTimer);
  document.getElementById('rc-status').textContent='Cancelled';
  document.getElementById('rc-cta-text').textContent='Restart Scan?';
  const btn=document.getElementById('rc-cta-btn');
  btn.disabled=false; btn.style.opacity='1'; btn.onclick=()=>go('upload');
  document.getElementById('rc-cancel').style.display='none';
}
