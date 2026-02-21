/* ══════════════════════════════════════════════
   ClauseIQ — toast.js
   Toast Notifications
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   TOAST
═══════════════════════════════════════════ */
let toastTimer;
function showToast(msg,type='success') {
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.className='show '+type;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),3200);
}

// Init DB on page load
dbInit();
