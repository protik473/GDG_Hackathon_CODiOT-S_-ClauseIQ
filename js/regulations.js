/* ══════════════════════════════════════════════
   ClauseIQ — regulations.js
   Regulations Page
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   REGULATIONS PAGE
═══════════════════════════════════════════ */
function regFilter(region, btn) {
  document.querySelectorAll('.reg-filter-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#reg-cards-grid .reg-big-card').forEach(card => {
    if (region === 'all' || card.dataset.region === region) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}
