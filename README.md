# ScholarNest — Scholarship Management Portal

A simplified, full-stack scholarship management portal built for a college **Web Technology Lab** using **React + Vite + Tailwind CSS**, **Node.js + Express + MongoDB**, **local OCR (`pdf-parse` / `tesseract.js`)**, and **one scikit-learn ML recommendation model**.

> **Academic Demo Notice:** All scholarships, users, documents (`SAMPLE / FAKE` PDFs), and ML training data are fictional and for demonstration only. No real government agency, bank, or payment gateway is connected.

---

## Key Features
- **2 Roles:** `student` and `admin`
- **10 Clean Pages:** Home (quick check + filterable cards + how it works), Scholarship Detail, Eligibility Checker + ML Recommender, Auth (Login/Register tabs, no OTP), Student Dashboard & Profile, Apply with Upload & OCR, My Applications (`Submitted` → `Approved` / `Rejected`), Admin Review Queue, Admin Scholarships & Rules (rules & docs in the same form), Merit List (plain rule formula)
- **6 Fictional Scholarships:** `MERIT01` Merit Excellence, `NEED01` Need-Based Support, `WSTEM01` Women in STEM, `AFFIRM01` SC/ST/OBC Support *(only scheme requiring a category certificate)*, `PWD01` Disability Support, `RSCH01` Research Fellowship
- **6 Categories:** `General`, `OBC`, `SC`, `ST`, `EWS`, `Minority` *(no default to `ST`)*
- **Academic Stream Input:** `STEM`, `Medical`, `Commerce`, `Arts`, `Law`, `Management`, `Other`
- **Full 3-Language UI + Chatbot:** English (`EN`), Hindi (`हिं`), Kannada (`ಕನ್ನಡ`)
- **Theme:** Light theme default (`#FAF7F2`, teal `#0F766E`, coral `#F97360`, Plus Jakarta Sans / Inter) + persisted dark mode toggle
- **Local OCR Verification:** Extracts marks, income, disability %, and category; flags mismatches cleanly. Missing uploaded files return `404 File not found` (never falls back to another file).
- **ML Scope:** Keeps **only** the scholarship recommendation model (`scheme_recommender.joblib`). Eligibility and merit ranking use plain deterministic rules.

---

## Tech Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router 7, Axios, Lucide Icons
- **Backend:** Node.js, Express 4, MongoDB + Mongoose 8, JWT, Bcrypt, Multer, `pdf-parse`, `tesseract.js`
- **ML:** Python 3.12, `scikit-learn`, `pandas`, `numpy`, `joblib`

---

## Database Models (4 Only)
1. **`User`** — account, role (`student` | `admin`), `preferredLanguage`, profile (`category`, `gender`, `stream`, `level`, `marksPercent`, `familyIncome`, `disability`)
2. **`Scheme`** — metadata, `requiresCategoryCert`, `requiresDisabilityCert`, `eligibilityRules[]`, `requiredDocuments[]`, `meritWeights`
3. **`Application`** — snapshot `formData`, `status` (`Submitted` | `Approved` | `Rejected`), `adminRemark`, `eligibilityPassed`, `meritScore`
4. **`Document`** — uploaded file reference/base64, OCR confidence, detected type, extracted fields, `mismatches[]`

---

## ML Model (Synthetic Data)
- **Model kept:** Multi-class `RandomForestClassifier` (120 trees, `max_depth=10`) recommending best-fit scholarships from profile features (`age`, `category`, `gender`, `state`, `education_level`, `stream`, `marks_percent`, `family_income`, `is_pwd`, `pwd_percent`).
- **Dataset:** `ml/data/scholarnest_schemes_dataset.csv` (`6,445` eligible synthetic rows from `15,000` rule-generated rows).
- **Freshly Measured Metrics (`ml/models/recommender_metrics.json`):**
  - Test Accuracy: **`80.76%`**
  - Weighted F1: **`0.8002`**
  - 5-Fold CV Accuracy: **`82.93%`**
- **Disclosure:** Data is synthetically generated from ScholarNest's fictional rules for academic demo use — not real student data.

To retrain:
```bash
python ml/scripts/generate_datasets.py
python ml/scripts/train_models.py
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally on `127.0.0.1:27017`
- Python 3.10+ with `scikit-learn`, `pandas`, `numpy`, `joblib` *(optional — app falls back cleanly to rules if Python is missing)*

### 1. Backend
```bash
cd server
npm install
# Copy .env.example to .env and adjust MONGODB_URI / PYTHON_BIN if needed
npm run seed    # Generates 14 clearly fake SAMPLE PDFs and seeds 6 schemes + demo logins
npm start       # http://localhost:5001
```

### 2. Frontend
```bash
cd client
npm install
npm run dev     # http://localhost:5173
```

---

## Demo Logins (`@example.com`, No OTP Required)

| Role | Email | Password | Highlights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` | Review queue, Approve/Reject, Scholarships & Rules form, Merit List |
| **Student** | `ananya.sharma@example.com` | `Student@123` | General, STEM, Approved `WSTEM01` application |
| **Student** | `priya.nair@example.com` | `Student@123` | OBC, Category certificate OCR demo |
| **Student** | `arjun.kulkarni@example.com` | `Student@123` | Disability 55%, Kannada preferred language |
| **Student** | `rohan.verma@example.com` | `Student@123` | EWS, Need-Based Grant, Hindi preferred language |
| **Student** | `vikram.rao@example.com` | `Student@123` | Rejected income-mismatch OCR demo |
