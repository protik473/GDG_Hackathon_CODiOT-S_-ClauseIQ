/* ══════════════════════════════════════════════
   ClauseIQ — pricing.js
   Pricing Page
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   PRICING PAGE
═══════════════════════════════════════════ */
let _isAnnual = false;
function toggleBilling() {
  _isAnnual = !_isAnnual;
  const toggle = document.getElementById('pricing-toggle');
  toggle.classList.toggle('annual', _isAnnual);
  document.querySelectorAll('.price-val').forEach(el => {
    const val = _isAnnual ? el.dataset.annual : el.dataset.monthly;
    el.textContent = val;
  });
  document.querySelectorAll('.bill-period').forEach(el => {
    el.textContent = _isAnnual ? 'annually' : 'monthly';
  });
}

function toggleFaq(qEl) {
  const item = qEl.closest('.faq-item');
  item.classList.toggle('open');
}
