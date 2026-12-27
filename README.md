# ScholarNest — Unified Scholarship & Fellowship Portal

A full-stack scholarship management portal built with **React + Vite + Tailwind CSS**, **Node.js + Express + MongoDB**, **Brevo HTTPS Email OTP verification**, **local OCR (`pdf-parse` / `tesseract.js`)**, and a **scikit-learn ML recommendation model**.

> **Sample Data Notice:** All scholarships, demo users, documents (`SAMPLE / FAKE` PDFs), and ML training data are fictional sample data for demonstration. No real government agency, bank, or payment gateway is connected.

---

## Live Deployment

- **Frontend (Vercel):** https://scholarnest-web.vercel.app
- **Backend API (Render):** https://scholarnest-api-ah4t.onrender.com
  - Health check: https://scholarnest-api-ah4t.onrender.com/api/health
  - Public schemes: https://scholarnest-api-ah4t.onrender.com/api/schemes
- **Database:** MongoDB Atlas (`Cluster0`, AWS Mumbai / `AP_SOUTH_1`, database `scholarnest`)
- **Repository:** https://github.com/piyushkashyap160-spec/ScholarNest

*(Note: Render's free tier sleeps after ~15 minutes of inactivity, so the first request after idle takes ~30–50 seconds to wake up. Because Python/`scikit-learn` isn't installed on Render's free Node tier, recommendations automatically use the built-in rule fallback in production.)*

---

## Key Features

- **2 Roles:** `student` and `admin`
- **12 Clean Pages:**
  1. **Home (`/`)** — editorial hero, highlight stats, filterable scholarship cards (search, type, level matched against eligibility rules), and 4-step How It Works
  2. **Scholarship Detail (`/scholarships/:id`)** — stipend, seats, deadline, rules, and required documents
  3. **Eligibility Checker & ML Recommender (`/eligibility`)** — rule-by-rule breakdown with human-readable labels and `₹` formatting, plus rule-verified ML recommendations
  4. **Auth (`/login`, `/register`)** — URL-synced Login & Register pages with **real email OTP verification** on signup, auto-applied preferred language on login, and 1-click demo autofill on `/login` only
  5. **Student Dashboard (`/student`)** — summary counts, ML recommendations with smart status buttons (`Approved` / `Submitted` / `Re-upload` / `Apply`), and compact **Recent Applications** preview
  6. **Profile (`/profile`)** — dedicated sidebar page opening in read-only view with **Edit Profile**, **Save Profile**, and **Cancel**
  7. **Apply with Upload & OCR (`/apply/:schemeId`)** — submit application and upload required documents with strict OCR verification (blocks finishing until all required documents are uploaded)
  8. **My Applications (`/applications`)** — track statuses (`Submitted` → `Approved` / `Rejected`), admin remarks, mismatch alerts, and **Re-upload** for rejected applications (auto-resubmits to `Submitted`)
  9. **Admin Review Queue (`/admin`)** — shows complete applications only (all required docs uploaded); `Review` button appears on `Submitted` rows only (`Approved` → `Finalized`, `Rejected` → `Awaiting resubmit`)
  10. **Admin Scholarships & Rules (`/admin/scholarships`)** — create/edit schemes, eligibility rules, and required documents in one form
  11. **Merit List (`/admin/merit-list`)** — defaults to **`All Scholarships`** (no Rank column), switches to per-scheme ranking with transparent formula weights; shows **complete + `Approved` applications only**
  12. **Students Directory (`/admin/students`)** — read-only admin directory of all registered student accounts (search, profile summary, application counts, join date)
- **6 Fictional Scholarships:** `MERIT01` Merit Excellence, `NEED01` Need-Based Support, `WSTEM01` Women in STEM, `AFFIRM01` SC/ST/OBC Support *(only scheme requiring a category certificate)*, `PWD01` Disability Support, `RSCH01` Research Fellowship
- **6 Categories:** `General`, `OBC`, `SC`, `ST`, `EWS`, `Minority` *(no default to `ST`)*
- **Academic Stream:** `STEM`, `Medical`, `Commerce`, `Arts`, `Law`, `Management`, `Other` *(selecting **`Other`** requires specifying a custom stream across Register, Profile, Eligibility, and Apply)*
- **Real Email OTP Verification:** 6-digit OTP sent via **Brevo HTTPS API** (port `443`, compatible with Render free tier). Codes and verification tokens are bcrypt-hashed in MongoDB with a 10-minute TTL expiry, 45-second resend cooldown, and max 5 attempts. `/api/auth/register` requires a valid server-issued `verificationToken`.
- **Full 3-Language UI + Chatbot:** English (`EN`), Hindi (`हिं`), Kannada (`ಕನ್ನಡ`) — localized pages, dropdowns, scheme cards, statuses, OTP emails, and chatbot responses
- **Clean Navigation & Design:** 3-line (`≡`) dropdown menu (`Home` / `Eligibility`), light theme default (`#FAF7F2`, teal `#0F766E`, accessible coral-red `#C94A38`), `Fraunces` display hero serif + `Plus Jakarta Sans` headings + `Inter` body (+ Devanagari & Kannada serif fallbacks), and persisted dark mode toggle
- **Local OCR Verification:** Extracts marks, income, disability %, and category using `pdf.js` and `tesseract.js`. Unrecognized/unrelated PDFs are capped at **`25%`** confidence with a critical mismatch; unreadable/blank PDFs at **`15%`**; wrong document types at **`30%`**; missing key fields at **`65%`**. Only genuine matching documents score high (`~94%`). Missing uploaded files return `404 File not found` (never falls back to another file).
- **ML Scope:** Keeps **only** the scholarship recommendation model (`scheme_recommender.joblib`). Every recommendation (including fallback) is verified against deterministic `evaluateSchemeRules()` so ineligible profiles return no match instead of false suggestions. Eligibility and merit ranking use plain deterministic rules.
- **Disbursement Scope:** Intentionally ends at **`Approved`** — the finalized **Merit List** is handed off to the college/funding authority for external payout so no sensitive bank details are collected or stored.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router 7, Axios, Lucide Icons
- **Backend:** Node.js, Express 4, MongoDB + Mongoose 8, JWT, Bcrypt, Multer, `pdf-parse`, `tesseract.js`, Brevo Transactional Email API (`fetch`)
- **ML:** Python 3.12, `scikit-learn`, `pandas`, `numpy`, `joblib`
- **Hosting:** Vercel (frontend), Render (backend via `render.yaml`), MongoDB Atlas (database)

---

## Database Models (5)

1. **`User`** — account, role (`student` | `admin`), `preferredLanguage`, profile (`category`, `gender`, `stream`, `customStream`, `level`, `marksPercent`, `familyIncome`, `disability`)
2. **`Scheme`** — metadata, `requiresCategoryCert`, `requiresDisabilityCert`, `eligibilityRules[]`, `requiredDocuments[]`, `meritWeights`
3. **`Application`** — snapshot `formData` (including `customStream`), `status` (`Submitted` | `Approved` | `Rejected`), `adminRemark`, `eligibilityPassed`, `meritScore`
4. **`Document`** — uploaded file reference + persistent base64 `fileData`, OCR confidence, detected type, extracted fields, `mismatches[]`
5. **`OtpVerification`** — email, bcrypt-hashed 6-digit OTP, attempt counter, resend cooldown timestamp, hashed `verificationToken`, TTL `expiresAt` index

---

## API Routes Overview

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/send-otp`, `POST /api/auth/verify-otp`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `GET /api/auth/students` *(admin — read-only)*
- **Schemes:** `GET /api/schemes`, `GET /api/schemes/:id`, `POST /api/schemes`, `PUT /api/schemes/:id`, `DELETE /api/schemes/:id` *(admin mutations)*
- **Eligibility & ML:** `POST /api/eligibility/check`, `POST /api/eligibility/recommend`, `GET /api/eligibility/recommend`
- **Applications:** `POST /api/applications`, `GET /api/applications/mine`, `GET /api/applications` *(admin — complete required docs only)*, `GET /api/applications/:id`, `PATCH /api/applications/:id/status` *(admin — blocks approving incomplete docs)*, `DELETE /api/applications/:id`
- **Documents:** `POST /api/documents/upload/:appId` *(re-uploading on a `Rejected` app resets status to `Submitted`)*, `GET /api/documents/:id/file`
- **Merit List:** `GET /api/merit/:schemeId` *(admin — supports `all`, returns complete + `Approved` apps only)*
- **Chatbot:** `POST /api/chatbot/message`

---

## ML Model (Synthetic Data)

- **Model kept:** Multi-class `RandomForestClassifier` (120 trees, `max_depth=10`) recommending best-fit scholarships from profile features (`age`, `category`, `gender`, `state`, `education_level`, `stream`, `marks_percent`, `family_income`, `is_pwd`, `pwd_percent`).
- **Dataset:** `ml/data/scholarnest_schemes_dataset.csv` (`6,445` eligible synthetic rows from `15,000` rule-generated rows).
- **Measured Metrics (`ml/models/recommender_metrics.json`):**
  - Test Accuracy: **`80.76%`**
  - Weighted F1: **`0.8002`**
  - 5-Fold CV Accuracy: **`82.93%`**
- **Disclosure:** Data is synthetically generated from ScholarNest's fictional rules — not real student data.

To retrain:
```bash
python ml/scripts/generate_datasets.py
python ml/scripts/train_models.py
```

---

## Environment Variables

### Backend (`server/.env` / Render)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No | Server port (default `5001`) |
| `MONGODB_URI` | Yes | MongoDB Atlas or local connection string (with `/scholarnest`) |
| `JWT_SECRET` | Yes | Secret key for signing JWTs |
| `JWT_EXPIRE` | No | Token expiry (default `7d`) |
| `CLIENT_URL` | No | Deployed frontend origin |
| `BREVO_API_KEY` | For OTP | Brevo transactional email API key (`xkeysib-...`) |
| `SENDER_EMAIL` | For OTP | Verified sender email in Brevo |
| `SENDER_NAME` | No | Sender display name (default `ScholarNest`) |
| `PYTHON_BIN` | No | Python executable path for local ML recommender |

### Frontend (`client/.env` / Vercel)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | Yes (prod) | Backend API base URL ending in `/api` (defaults locally to `http://localhost:5001/api`) |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)
- Python 3.10+ with `scikit-learn`, `pandas`, `numpy`, `joblib` *(optional — falls back cleanly to rules if unavailable)*

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # Configure MONGODB_URI, JWT_SECRET, and optional Brevo OTP keys
npm run seed           # Generates 14 clearly fake SAMPLE PDFs and seeds 6 schemes + demo logins
npm start              # http://localhost:5001
```

### 2. Frontend
```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

---

## Deployment

- **Frontend (Vercel):** Connect the repo with Root Directory set to `client`, Framework `Vite`, Output Directory `dist`, and environment variable `VITE_API_URL=https://<your-render-url>/api`. SPA routing is handled by `client/vercel.json`.
- **Backend (Render):** Use the included `render.yaml` Blueprint (`rootDir: server`, `healthCheckPath: /api/health`). Set `MONGODB_URI`, `CLIENT_URL`, `BREVO_API_KEY`, and `SENDER_EMAIL`.
- **Seed Atlas DB:** Run `npm run seed` locally with `MONGODB_URI` pointing to your Atlas cluster's `/scholarnest` database.

---

## Demo Logins (`@example.com`)

Existing seeded demo accounts log in directly without registration OTP:

| Role | Email | Password | Highlights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` | Review queue, Approve/Reject, Scholarships & Rules form, Merit List |
| **Student** | `ananya.sharma@example.com` | `Student@123` | General, STEM, Approved `WSTEM01` application |
| **Student** | `priya.nair@example.com` | `Student@123` | OBC, Category certificate OCR demo |
| **Student** | `arjun.kulkarni@example.com` | `Student@123` | Disability 55%, Kannada preferred language |
| **Student** | `rohan.verma@example.com` | `Student@123` | EWS, Need-Based Grant, Hindi preferred language |
| **Student** | `vikram.rao@example.com` | `Student@123` | Income-mismatch OCR demo (`SAMPLE_mismatched_income.pdf` → `40%`) |

### Sample OCR Test PDFs (`server/src/assets/sample_docs/`)
- **Passes (`94%`, 0 mismatches):** `SAMPLE_category_cert_priya.pdf` (Priya Nair, `OBC`), `SAMPLE_income_cert_priya.pdf`, `SAMPLE_marksheet_priya.pdf`, `SAMPLE_income_cert_rohan.pdf`, `SAMPLE_disability_cert_arjun.pdf`, `SAMPLE_offer_letter_meera.pdf`
- **Fails (flagged with mismatch):** `SAMPLE_marksheet_ananya.pdf` under Category cert (`30%`), `SAMPLE_aadhaar_masked.pdf` under Category cert (`30%`), `SAMPLE_mismatched_income.pdf` under Income cert (`40%`), or any unrelated PDF (`25%`, `unknown`)
