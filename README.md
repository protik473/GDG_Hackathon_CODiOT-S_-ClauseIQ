# ClauseIQ

**AI-powered data policy compliance agent.**  
Reads, flags, and reports on compliance violations across GDPR, CCPA, HIPAA, ISO 27001 and more — cutting review time from days to minutes.

---

## Project Structure

```
clauseiq/
│
├── index.html                  ← Entry point (assembles all pages)
├── package.json
├── README.md
│
├── css/                        ← Modular CSS (16 files)
│   ├── main.css                ← Master import (use this OR link individually)
│   ├── variables.css           ← Design tokens, CSS custom properties, global reset
│   ├── router.css              ← Page show/hide system, page transitions
│   ├── components.css          ← Shared UI: nav, buttons, risk pills, toast, scrollbar
│   ├── landing.css             ← Landing / hero page
│   ├── auth.css                ← Login + Register forms
│   ├── upload.css              ← File upload, dropzone, options
│   ├── extract.css             ← Document viewer, clause list, analysis panel
│   ├── runcheck.css            ← Compliance scan progress, live feed, phase stepper
│   ├── dashboard.css           ← Violations dashboard, detail panel, sidenav
│   ├── database.css            ← DB status bar (bottom of screen)
│   ├── marketing.css           ← Shared marketing page layout, nav, footer, sections
│   ├── features.css            ← Features marketing page
│   ├── regulations.css         ← Regulations coverage page
│   ├── pricing.css             ← Pricing tiers, FAQ, comparison table
│   ├── docs.css                ← Documentation layout, code blocks, TOC
│   └── datasources.css         ← Data Sources page (Kaggle datasets)
│
├── js/                         ← Modular JavaScript (12 files)
│   ├── main.js                 ← Load order reference (not executed directly)
│   ├── router.js               ← Page routing, go(), renderSteps()
│   ├── toast.js                ← showToast() notification system
│   ├── auth.js                 ← Login/register flow, password toggle
│   ├── upload.js               ← File upload, drag & drop, progress simulation
│   ├── extract.js              ← Clause list rendering, clause detail, analysis tabs
│   ├── runcheck.js             ← Scan animation, live feed, phase progression, timer
│   ├── dashboard.js            ← Violations data, card rendering, filters, sort, detail
│   ├── regulations.js          ← Regulations page filter
│   ├── pricing.js              ← Billing toggle (monthly/annual), FAQ accordion
│   ├── docs.js                 ← Docs content data, showDoc(), TOC, code copy
│   ├── database.js             ← Persistent storage layer (window.storage API)
│   └── datasources.js          ← Dataset connection logic, status rendering
│
├── pages/                      ← HTML page fragments (11 files)
│   ├── page-landing.html       ← Landing / hero with orbs, features strip
│   ├── page-auth.html          ← Auth (login + register tabs)
│   ├── page-upload.html        ← Upload workflow step
│   ├── page-extract.html       ← Document viewer + clause extraction
│   ├── page-runcheck.html      ← Live compliance scan
│   ├── page-dashboard.html     ← Violations dashboard
│   ├── page-features.html      ← Features marketing page
│   ├── page-regulations.html   ← Regulations coverage marketing page
│   ├── page-pricing.html       ← Pricing tiers marketing page
│   ├── page-docs.html          ← Documentation page
│   └── page-datasources.html   ← Data Sources (Kaggle datasets) page
│
└── assets/                     ← Static assets (fonts loaded via Google Fonts CDN)
    └── (place any icons, images, or custom fonts here)
```

---

## Quick Start

### Option A — Self-contained (easiest)

Open `clauseiq-complete-with-db.html` directly in any browser. No build step, no server required.

### Option B — Modular (development)

```bash
# Install dev server
npm install

# Start local server
npm run dev

# Open http://localhost:3000
```

> **Important:** The modular version requires a local server (not `file://`) because browsers block relative imports on the file protocol. Use `npm run dev`, Python's `http.server`, or any static server.

### Option C — Python quick server

```bash
python3 -m http.server 3000
# Open http://localhost:3000
```

---

## Pages

| Route (internal) | File | Description |
|---|---|---|
| `landing` | `page-landing.html` | Marketing hero with animated orbs |
| `auth` | `page-auth.html` | Login / Register with SSO |
| `upload` | `page-upload.html` | Document upload + framework selection |
| `extract` | `page-extract.html` | AI clause extraction & document viewer |
| `runcheck` | `page-runcheck.html` | Live compliance scan with progress feed |
| `dashboard` | `page-dashboard.html` | Violations dashboard + detail panel |
| `features` | `page-features.html` | Features marketing page |
| `regulations` | `page-regulations.html` | Regulation coverage overview |
| `pricing` | `page-pricing.html` | Pricing tiers + FAQ |
| `docs` | `page-docs.html` | Documentation with sidebar + TOC |
| `datasources` | `page-datasources.html` | Kaggle dataset connections |

---

## CSS Architecture

All CSS uses **CSS Custom Properties** (variables) defined in `variables.css`. The design system is:

```css
/* Core palette */
--ink:         #07101e;   /* Background dark */
--ink2:        #0c1827;   /* Surface dark */
--accent:      #c84b2f;   /* Brand red-orange */
--green:       #16a34a;   /* Success / compliant */
--yellow:      #d97706;   /* Warning / high risk */
--red:         #dc2626;   /* Critical / error */
--blue:        #2563eb;   /* Medium risk */
--muted:       rgba(255,255,255,0.35);
```

Typography is loaded from Google Fonts:
- `DM Serif Display` — headings & brand name
- `DM Mono` — labels, code, metadata
- `DM Sans` — body text & UI

---

## JavaScript Architecture

ClauseIQ uses a **simple client-side router** (no framework). All pages live in the DOM simultaneously; the router shows/hides the active one.

```js
// Navigate between pages
go('dashboard');     // show dashboard
go('pricing');       // show pricing page
go('auth');          // show login
```

### Database Layer (`database.js`)

Uses the `window.storage` API (Claude.ai artifacts persistent storage) to persist:

| Key | Data | When saved |
|---|---|---|
| `clauseiq_resolved_violations` | `Set` of resolved violation IDs | On every "Mark Resolved" |
| `clauseiq_preferences` | `{ monOn: bool }` | On monitoring toggle |
| `clauseiq_connected_datasets` | `Set` of dataset IDs | On dataset connect |
| `clauseiq_audit_log` | Last 50 audit events | On any significant action |

---

## Regulations Covered

| Framework | Region | Coverage |
|---|---|---|
| GDPR (EU 2016/679) | 🇪🇺 EU | 100% — all 99 articles |
| CCPA / CPRA | 🇺🇸 California | Full |
| HIPAA | 🇺🇸 US | Privacy + Security + Breach Rules |
| ISO 27001:2022 | 🌐 International | 93 Annex A controls |
| PECR | 🇬🇧 UK | Full |
| DPDP Act 2023 | 🇮🇳 India | ~70% (Q2 2026 full) |
| PDPA | 🌏 Thailand / Singapore | Covered |
| PCI-DSS v4.0 | 🔒 Security | Covered |

---

## Recommended Datasets

For testing the compliance engine with real structured data:

| Dataset | License | Use Case |
|---|---|---|
| [IBM AML Transactions](https://www.kaggle.com/datasets/ealtman2019/ibm-transactions-for-anti-money-laundering-aml) | CDLA-1.0 | Financial AML compliance |
| [PaySim Fraud (6.3M rows)](https://www.kaggle.com/datasets/ealaxi/paysim1) | CC BY-SA 4.0 | Fraud detection rules |
| [Employee Compliance](https://www.kaggle.com/datasets/laraibnadeem2023/employee-policy-compliance-dataset) | Kaggle | HR policy compliance |

---

## License

UNLICENSED — ClauseIQ proprietary. All rights reserved.
