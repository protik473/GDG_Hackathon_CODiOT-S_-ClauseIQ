/* ══════════════════════════════════════════════
   ClauseIQ — upload.js
   File Upload & Management
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   UPLOAD
═══════════════════════════════════════════ */
const uploadFiles = [];

function preloadUpload() {
  if (uploadFiles.length === 0) {
    setTimeout(() => {
      const demo = { id:'demo1', name:'Privacy_Policy_Draft_2026.pdf', size:1.43*1024*1024, status:'uploading', progress:0 };
      uploadFiles.push(demo);
      renderUploadFiles();
      updateUploadSummary();
      simulateFileUpload('demo1');
    }, 600);
  }
}

function onDragOver(e) { e.preventDefault(); document.getElementById('dropzone').classList.add('drag-over'); }
function onDragLeave(e) { document.getElementById('dropzone').classList.remove('drag-over'); }
function onDrop(e) { e.preventDefault(); document.getElementById('dropzone').classList.remove('drag-over'); handleFiles(e.dataTransfer.files); }

function handleFiles(fileList) {
  Array.from(fileList).forEach(file => {
    if (uploadFiles.find(f=>f.name===file.name)) return;
    const id = 'f'+Date.now()+Math.random().toString(36).slice(2,5);
    uploadFiles.push({ id, name:file.name, size:file.size, status:'uploading', progress:0 });
    renderUploadFiles();
    simulateFileUpload(id);
  });
  updateUploadSummary();
}

function simulateFileUpload(id) {
  const f = uploadFiles.find(f=>f.id===id);
  if (!f) return;
  let p = 0;
  const iv = setInterval(() => {
    p += Math.random()*18+5;
    if (p>=100) { p=100; f.status='done'; f.progress=100; clearInterval(iv); updateUploadSubmit(); }
    else f.progress = Math.round(p);
    updateFileItem(f);
  }, 200);
}

function renderUploadFiles() {
  const list = document.getElementById('file-list');
  const container = document.getElementById('file-items');
  list.style.display = 'flex';
  uploadFiles.forEach(f => {
    if (document.getElementById(f.id)) return;
    const el = document.createElement('div');
    el.id = f.id; el.className = 'file-item uploading';
    el.innerHTML = fileItemHTML(f);
    container.appendChild(el);
  });
}

function fileItemHTML(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  const icons = {pdf:'📕',docx:'📘',doc:'📘',txt:'📄'};
  const icon = icons[ext]||'📄';
  const size = f.size ? (f.size/1024/1024).toFixed(2)+' MB' : '—';
  return `<div class="fi-icon ${ext==='pdf'?'pdf':ext==='docx'||ext==='doc'?'docx':'txt'}">${icon}</div>
    <div><div class="fi-name">${f.name}</div><div class="fi-meta"><span>${size}</span><span class="fi-status uploading" id="fis-${f.id}">Uploading 0%</span></div><div class="fi-prog-bar"><div class="fi-prog-fill" id="fip-${f.id}" style="width:0%"></div></div></div>
    <button class="fi-rm" onclick="removeFile('${f.id}')">✕</button>`;
}

function updateFileItem(f) {
  const el = document.getElementById(f.id); if(!el) return;
  el.className = 'file-item '+f.status;
  const s = document.getElementById('fis-'+f.id);
  const p = document.getElementById('fip-'+f.id);
  if(s) { s.className='fi-status '+f.status; s.textContent = f.status==='done'?'Uploaded ✓':'Uploading '+f.progress+'%'; }
  if(p) { p.style.width=f.progress+'%'; if(f.status==='done') p.classList.add('done'); }
}

function removeFile(id) {
  const idx = uploadFiles.findIndex(f=>f.id===id);
  if(idx>-1) uploadFiles.splice(idx,1);
  const el = document.getElementById(id); if(el) el.remove();
  if(uploadFiles.length===0) document.getElementById('file-list').style.display='none';
  updateUploadSummary(); updateUploadSubmit();
}

function clearAllFiles() {
  uploadFiles.length=0;
  document.getElementById('file-items').innerHTML='';
  document.getElementById('file-list').style.display='none';
  updateUploadSummary(); updateUploadSubmit();
}

function updateUploadSummary() {
  document.getElementById('sum-files').textContent = uploadFiles.length||'0';
  const tb = uploadFiles.reduce((a,f)=>a+(f.size||0),0);
  document.getElementById('sum-size').textContent = tb>0?(tb/1024/1024).toFixed(2)+' MB':'—';
  document.getElementById('sum-time').textContent = uploadFiles.length===0?'—':uploadFiles.length<=2?'~2 min':uploadFiles.length<=5?'~4 min':'~8 min';
}

function updateUploadSubmit() {
  const allDone = uploadFiles.length>0 && uploadFiles.every(f=>f.status==='done');
  const btn = document.getElementById('upload-submit-btn');
  btn.disabled = !allDone;
  if(allDone) btn.style.opacity='1'; else btn.style.opacity='0.4';
}

function toggleOption(card, label) {
  document.querySelectorAll('.option-card').forEach(c=>{c.classList.remove('selected');c.querySelector('.oc-check').textContent='';});
  card.classList.add('selected'); card.querySelector('.oc-check').textContent='✓';
  document.getElementById('sum-scan').textContent = label;
}

function toggleReg(tag) {
  tag.classList.toggle('selected');
  const sel = Array.from(document.querySelectorAll('.reg-tag.selected')).map(t=>t.textContent);
  document.getElementById('sum-regs').textContent = sel.length>0?sel.join(', '):'None';
}
