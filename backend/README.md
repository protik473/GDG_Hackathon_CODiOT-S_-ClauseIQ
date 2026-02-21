# ClauseIQ Backend API

AI-powered compliance engine. Extracts clauses from policy documents, runs multi-regulation analysis via GPT-4o, and returns structured violation data with remediation steps.

---

## Architecture

```
clauseiq-backend/
│
├── src/
│   ├── server.js                   ← Express entry point
│   ├── config/
│   │   ├── database.js             ← PostgreSQL pool
│   │   └── redis.js                ← Redis client + cache helpers
│   │
│   ├── middleware/
│   │   ├── auth.js                 ← JWT verify, requireRole(), requirePlan()
│   │   ├── errorHandler.js         ← Global error handler
│   │   ├── upload.js               ← Multer config (PDF/DOCX/TXT)
│   │   └── validate.js             ← Zod schema validation
│   │
│   ├── models/
│   │   ├── User.js                 ← users + refresh_tokens
│   │   ├── Document.js             ← documents
│   │   └── Audit.js                ← audits + clauses + violations
│   │
│   ├── services/
│   │   ├── authService.js          ← register, login, refresh, logout
│   │   ├── documentService.js      ← upload, parse PDF/DOCX/TXT
│   │   ├── aiService.js            ← GPT-4o clause extraction + analysis
│   │   ├── auditService.js         ← full pipeline orchestrator
│   │   └── reportService.js        ← HTML compliance report generator
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── documentController.js
│   │   ├── auditController.js
│   │   └── reportController.js
│   │
│   └── routes/
│       ├── index.js                ← Master router + /health
│       ├── auth.js
│       ├── documents.js
│       └── audits.js
│
├── scripts/
│   ├── migrate.js                  ← Create all DB tables
│   └── seed.js                     ← Insert demo data
│
└── tests/
    ├── unit/
    │   └── apiError.test.js
    └── integration/
        └── auth.test.js
```

---

## Quick Start

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- OpenAI API key

### 2. Install

```bash
cd clauseiq-backend
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Fill in DB_PASSWORD, OPENAI_API_KEY, JWT_SECRET, etc.
```

### 4. Set up database

```bash
# Create database and user in PostgreSQL:
psql -U postgres -c "CREATE USER clauseiq_user WITH PASSWORD 'yourpassword';"
psql -U postgres -c "CREATE DATABASE clauseiq OWNER clauseiq_user;"

# Run migrations
npm run db:migrate

# Seed demo data
npm run db:seed
```

### 5. Start server

```bash
npm run dev    # development (nodemon hot-reload)
npm start      # production
```

Server runs at: `http://localhost:4000`

---

## API Reference

### Base URL
```
http://localhost:4000/api/v1
```

### Authentication
All protected routes require:
```
Authorization: Bearer <accessToken>
```

---

### Auth Endpoints

| Method | Route              | Auth | Description                    |
|--------|--------------------|------|--------------------------------|
| POST   | /auth/register     | No   | Create account                 |
| POST   | /auth/login        | No   | Get token pair                 |
| POST   | /auth/refresh      | No   | Rotate refresh token           |
| POST   | /auth/logout       | No   | Revoke refresh token           |
| GET    | /auth/me           | Yes  | Get current user               |
| PUT    | /auth/me           | Yes  | Update profile                 |

**POST /auth/register**
```json
{
  "name":         "Sarah Chen",
  "email":        "sarah@acme.com",
  "password":     "SecurePass1!",
  "organisation": "Acme Corp",
  "job_title":    "Privacy Counsel"
}
```
Response `201`:
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "Sarah Chen", "email": "...", "role": "user", "plan": "starter" },
    "accessToken":  "eyJ...",
    "refreshToken": "550e8400-..."
  }
}
```

**POST /auth/login**
```json
{ "email": "sarah@acme.com", "password": "SecurePass1!" }
```

---

### Document Endpoints

| Method | Route            | Auth | Description              |
|--------|------------------|------|--------------------------|
| POST   | /documents       | Yes  | Upload a document        |
| GET    | /documents       | Yes  | List documents           |
| GET    | /documents/:id   | Yes  | Get document + status    |
| DELETE | /documents/:id   | Yes  | Delete document          |

**POST /documents** — multipart/form-data
```
Field: document (file)
Allowed types: PDF, DOCX, DOC, TXT
Max size: 25 MB
```
Response `201`:
```json
{
  "success": true,
  "data": {
    "id":            "uuid",
    "original_name": "Privacy_Policy.pdf",
    "file_size":     1503232,
    "status":        "uploaded"
  }
}
```
Status progresses: `uploaded` → `extracting` → `extracted`

---

### Audit Endpoints

| Method | Route                          | Auth | Description                     |
|--------|--------------------------------|------|---------------------------------|
| POST   | /audits                        | Yes  | Start compliance audit          |
| GET    | /audits                        | Yes  | List audits                     |
| GET    | /audits/:id                    | Yes  | Get audit + all violations      |
| GET    | /audits/:id/status             | Yes  | Poll scan progress              |
| GET    | /audits/:id/report             | Yes  | Download HTML/PDF report        |
| PATCH  | /audits/:id/violations/:vid    | Yes  | Resolve / escalate violation    |

**POST /audits**
```json
{
  "documentId": "uuid-of-extracted-document",
  "frameworks": ["GDPR", "CCPA", "HIPAA"],
  "scanType":   "full"
}
```
Response `201`:
```json
{
  "success": true,
  "data": {
    "auditId": "uuid",
    "status":  "pending",
    "message": "Audit started. Poll /audits/:id for status."
  }
}
```

**GET /audits/:id/status** — poll every 3s until `status === "complete"`
```json
{
  "data": {
    "id":              "uuid",
    "status":          "scanning",
    "violation_count": 7,
    "critical_count":  2,
    "ai_confidence":   87.4,
    "duration_ms":     null
  }
}
```

**PATCH /audits/:id/violations/:vid**
```json
{ "action": "resolve", "comment": "Fixed in v2.3 of privacy policy" }
```
Actions: `resolve` | `escalate` | `ignore`

**GET /audits/:id/report?format=html**

Returns full HTML compliance report. Use `format=pdf` to trigger browser download.

---

## Database Schema

```
users              — accounts, roles, plans
refresh_tokens     — JWT refresh token store (rotated)
documents          — uploaded policy files
audits             — compliance scan runs
clauses            — extracted document clauses
violations         — detected compliance issues
audit_logs         — immutable activity trail
```

---

## AI Pipeline

The compliance engine runs in 4 phases:

```
1. EXTRACTING  — GPT-4o reads document, segments into typed clauses
                 (retention | consent | transfer | rights | security | governance | ...)

2. SCANNING    — Each clause batch analysed against selected frameworks
                 Returns: risk level, title, analysis, article, remediation steps

3. STORING     — Violations written to DB with regulation refs + remediation

4. COMPLETE    — Audit marked complete, confidence score calculated
```

Frameworks supported: `GDPR`, `CCPA`, `HIPAA`, `ISO 27001`, `PECR`, `SOC 2`, `PCI-DSS`, `PDPA`

---

## Plans & Limits

| Plan         | Monthly Audits | Frameworks              |
|--------------|---------------|--------------------------|
| starter      | 3             | GDPR, CCPA only          |
| professional | Unlimited     | All 8 frameworks         |
| enterprise   | Unlimited     | All + custom models      |

---

## Demo Credentials

After `npm run db:seed`:

| Role  | Email                  | Password    |
|-------|------------------------|-------------|
| User  | sarah@acme.com         | Demo1234!   |
| Admin | admin@clauseiq.com     | Demo1234!   |

---

## Running Tests

```bash
npm test            # run all tests
npm run test:watch  # watch mode
```

---

## Environment Variables

See `.env.example` for all required variables.

Critical ones:
- `DB_PASSWORD` — PostgreSQL password
- `JWT_SECRET` — min 32 chars, random string
- `OPENAI_API_KEY` — from platform.openai.com
- `FRONTEND_URL` — for CORS (default: http://localhost:3000)
