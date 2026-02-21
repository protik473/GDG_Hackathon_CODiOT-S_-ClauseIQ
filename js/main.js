/* ══════════════════════════════════════════════
   ClauseIQ — main.js
   Master JS entry point.
   Load this as a single <script> in index.html,
   OR use a bundler (Vite/Webpack) with ES imports.

   Load order matters: router must come first,
   database before datasources, toast last.
══════════════════════════════════════════════ */

/* ── Utility ── */
// import './toast.js';

/* ── Core routing (must be first) ── */
// import './router.js';

/* ── Auth ── */
// import './auth.js';

/* ── Workflow pages ── */
// import './upload.js';
// import './extract.js';
// import './runcheck.js';
// import './dashboard.js';

/* ── Marketing pages ── */
// import './regulations.js';
// import './pricing.js';
// import './docs.js';

/* ── Infrastructure (load after pages) ── */
// import './database.js';
// import './datasources.js';

/*
 ╔════════════════════════════════════════════╗
 ║  FLAT SCRIPT LOADING ORDER (no bundler)    ║
 ║  Add these to index.html in this order:    ║
 ╠════════════════════════════════════════════╣
 ║  <script src="js/toast.js"></script>        ║
 ║  <script src="js/router.js"></script>       ║
 ║  <script src="js/auth.js"></script>         ║
 ║  <script src="js/upload.js"></script>       ║
 ║  <script src="js/extract.js"></script>      ║
 ║  <script src="js/runcheck.js"></script>     ║
 ║  <script src="js/dashboard.js"></script>    ║
 ║  <script src="js/regulations.js"></script>  ║
 ║  <script src="js/pricing.js"></script>      ║
 ║  <script src="js/docs.js"></script>         ║
 ║  <script src="js/database.js"></script>     ║
 ║  <script src="js/datasources.js"></script>  ║
 ╚════════════════════════════════════════════╝
*/
