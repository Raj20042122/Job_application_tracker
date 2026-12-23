<div align="center">

# Job Application Tracker & ATS Resume Analyzer

**A full-stack MERN application to organize job searches, manage interview pipelines, analyze resumes against job descriptions, and visualize application progress.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://job-application-tracker-seven-peach.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[Live Demo](https://job-application-tracker-seven-peach.vercel.app) · [Features](#key-features) · [Architecture](#architecture) · [API Reference](#api-reference) · [Local Setup](#local-setup)

</div>

---

## Overview

Job hunting quickly turns messy across spreadsheets, notes, and email threads. **Job Application Tracker & ATS Resume Analyzer** brings the entire workflow into one dashboard:

- Track every opportunity across six pipeline stages (`Wishlist` → `Applied` → `OA` → `Interview` → `Offer` / `Rejected`).
- Store recruiter contact details, compensation ranges, job links, interview schedules, and preparation notes.
- Upload a PDF resume (with an optional target job description) to get an **ATS-style score (0–100)**, matched/missing keywords, section checklist, formatting audit, and prioritized improvement suggestions.
- Explore the full product immediately with **one-click Demo Mode**, which provisions a pre-populated workspace—no manual sign-up required.

---

## Key Features

### Authentication & Access Control
- **Email & Password** signup/login with `bcrypt` password hashing (10 salt rounds) and 30-day **JWT** bearer tokens.
- **Google OAuth** sign-in via `@react-oauth/google` with server-side ID token verification against Google's `tokeninfo` endpoint.
- **One-Click Demo Login** (`POST /api/auth/demo`) that signs visitors into a sample account preloaded with realistic applications (Stripe, Linear, Vercel, Figma, Datadog) and an upcoming interview.
- **Protected Routes** on both client (`ProtectedRoute`) and server (`authMiddleware`), automatic `401` session cleanup via Axios interceptors, and full account deletion (cascading removal of all user jobs).

### Job Pipeline Management
- Full **CRUD** lifecycle for applications with modal creation/editing, inline status updates, and confirmation dialogs.
- **Six tracked stages:** `Wishlist`, `Applied`, `OA` (Online Assessment), `Interview`, `Offer`, and `Rejected`.
- **Rich metadata:** role title, company, location, salary range, job URL, application date, freeform notes, and nested recruiter contact (`name`, `email`, `phone`, `notes`).
- **Search, filter, sort & pagination:** case-insensitive server-side search across title, company, location, notes, and recruiter name; filter by status; sort by company, status, date, or creation time; optional `page`/`limit` pagination.

### Dashboard, Calendar & Analytics
- **Overview Dashboard** with live KPI cards, weekly application goal tracking, pipeline charts, and upcoming interviews widget.
- **Interview Calendar** dedicated to upcoming interview dates, times, and types (`Video call`, `Phone call`, `On-site`, `Technical`, `HR Round`, `General`, `Online Assessment`).
- **Analytics Page** powered by **Recharts** to visualize application distribution and progress trends.
- **Settings** page to manage profile metadata, weekly target, and account lifecycle.

### ATS-Style PDF Resume Analyzer
- Upload PDF resumes (up to **5 MB**, validated by MIME type and held safely in memory via `multer`—no files written to disk).
- Text extraction via `pdf-parse` with optional **Job Description** targeting.
- Returns overall **Score (0–100)**, **Grade (`A`–`D`)**, matched & missing keywords, 7-section checklist, formatting diagnostics, detected issues, and priority-ranked suggestions (`high` / `medium` / `low`).

---

## ATS Resume Analyzer Scoring

The analyzer applies a deterministic, rule-based weighting model in `server/utils/resumeAnalyzer.js`:

| Dimension | Weight | What It Evaluates |
|---|---:|---|
| **Keyword Matching** | **50%** | Matches resume text against keywords extracted from the supplied job description (or a curated default tech keyword list when omitted). |
| **Section Detection** | **30%** | Presence of 7 standard sections: Contact, Summary, Skills, Experience, Education, Projects, and Certifications. |
| **Formatting Checks** | **20%** | Word count balance (ideal: 200–700 words), bullet-point count (≥ 5 recommended), email address, phone number, and URL/profile links. |

**Grading scale:** `A` (90–100, ATS Optimized) · `B` (75–89, Good) · `C` (60–74, Needs Improvement) · `D` (< 60, Major Revision Required).

---

## Architecture

```mermaid
flowchart LR
    User["Browser (React 19 + Vite 8)"] -->|HTTPS / Bearer JWT| API["Express 5 REST API"]
    User -->|ID Token| Google["Google OAuth 2.0"]
    API -->|Verify Token| Google
    API -->|Mongoose 9 ODM| DB[("MongoDB")]
    API -->|In-Memory Multer + pdf-parse| ATS["Rule-Based ATS Analyzer"]
```

- **Decoupled monorepo:** `client/` (SPA deployed to Vercel) and `server/` (REST API deployed separately).
- **Per-user data isolation:** Every `Job` document references its owning `User` (`index: true`), and all queries/mutations are scoped to `req.user.id`.
- **Stateless auth:** JWTs are sent via the `Authorization: Bearer <token>` header; protected routes reject missing or invalid tokens before hitting controllers.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS, Axios, Recharts, Lucide React, React Hot Toast, `@react-oauth/google` |
| **Backend** | Node.js, Express 5, Mongoose 9, MongoDB, `bcrypt`, `jsonwebtoken`, `multer`, `pdf-parse`, `cors`, `dotenv` |
| **Tooling** | Concurrently (unified dev script), ESLint, Nodemon |
| **Deployment** | Vercel (Frontend), configurable Node host (Backend) |

---

## API Reference

All protected routes require header: `Authorization: Bearer <token>`.

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user account and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate with email/password and return JWT |
| `POST` | `/api/auth/google` | Public | Verify Google ID token and sign in / link account |
| `POST` | `/api/auth/demo` | Public | Sign in to the pre-populated demo workspace |
| `GET` | `/api/auth/me` | Required | Fetch the currently authenticated user profile |
| `DELETE` | `/api/auth/account` | Required | Delete the user account and all associated jobs |

### Jobs (`/api/jobs`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/jobs` | Required | List jobs (supports `status`, `search`, `sort`, `page`, `limit`) |
| `GET` | `/api/jobs/stats` | Required | Aggregated application counts and status statistics |
| `POST` | `/api/jobs` | Required | Create a new job application |
| `GET` | `/api/jobs/:id` | Required | Retrieve a single job application |
| `PUT` | `/api/jobs/:id` | Required | Update application details, status, notes, or interview info |
| `DELETE` | `/api/jobs/:id` | Required | Delete a job application |

### Resume, Interviews & User
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/resume/analyze` | Required | Upload PDF (`multipart/form-data`, field `resume`) + optional `jobDescription` |
| `GET` | `/api/interviews` | Required | Retrieve upcoming scheduled interviews |
| `GET` / `PUT` | `/api/users/profile` | Required | View or update user profile details |
| `GET` / `PUT` | `/api/users/settings` | Required | View or update workspace preferences |

---

## Project Structure

```text
Job_application_tracker/
├── package.json                 # Root scripts (concurrently runs server + client)
├── client/                      # React 19 + Vite 8 + Tailwind frontend
│   ├── src/
│   │   ├── components/          # Modals, tables, charts, layout & resume/* widgets
│   │   ├── context/             # AuthContext (session, login, logout, demo)
│   │   ├── pages/               # Auth, Dashboard, Applications, Calendar, Analytics, ResumeAnalyzer, Settings
│   │   ├── services/api.js      # Axios instance with JWT & 401 interceptors
│   │   └── utils/jobMeta.js     # Pipeline status metadata & styling helpers
│   └── package.json
└── server/                      # Express 5 + Mongoose 9 REST API
    ├── config/                  # MongoDB connection & Swagger config
    ├── controllers/             # auth, job, resume, interview, user controllers
    ├── middleware/              # JWT auth, error handler, validators, response helpers
    ├── models/                  # User & Job Mongoose schemas
    ├── routes/                  # Modular Express routers
    ├── utils/                   # resumeAnalyzer.js & keywordList.js
    └── server.js                # App entry point
```

---

## Local Setup

### Prerequisites
- **Node.js** 18+ and `npm`
- **MongoDB** (local instance or MongoDB Atlas URI)
- Optional: Google OAuth 2.0 **Web Client ID** (for Google Sign-In)

### 1. Clone and install dependencies
```bash
git clone https://github.com/Raj20042122/Job_application_tracker.git
cd Job_application_tracker

npm install
npm run install:all
```

### 2. Configure environment variables

Create `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/job-tracker
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=<optional-google-oauth-client-id>
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=<optional-google-oauth-client-id>
```

### 3. Run both frontend and backend
```bash
npm run dev
```

Or run them separately:
```bash
npm run server   # http://localhost:5000
npm run client   # http://localhost:5173
```

---

## Security & Engineering Notes

- Passwords are salted and hashed with `bcrypt`; password fields are stripped before API responses leave auth controllers.
- PDF uploads are constrained to `application/pdf` and `5 MB` max size and processed purely in memory (`multer.memoryStorage()`).
- **Production hardening roadmap:** wire up the already-installed `helmet`, `express-rate-limit`, `express-validator`, and `swagger-ui-express` middleware in `server/server.js`, enforce a required `JWT_SECRET` in production, and verify Google OAuth token `aud` claims against `GOOGLE_CLIENT_ID`.

---

## Planned Improvements

- [ ] Interactive Swagger/OpenAPI docs mounted at `/api/docs`
- [ ] Security middleware integration (`helmet`, rate limiting, strict CORS origin allowlist)
- [ ] Automated API integration tests and GitHub Actions CI workflow
- [ ] Email/browser reminders for upcoming interviews and follow-ups
- [ ] AI-assisted resume bullet rewriting alongside rule-based ATS scoring

---

## Author

**Pratush Raj** — Final-year B.Tech CSE Student · Full-Stack, Backend & Cloud/DevOps

- Portfolio: [portfolio-webiste-tau.vercel.app](https://portfolio-webiste-tau.vercel.app)
- GitHub: [@Raj20042122](https://github.com/Raj20042122)
- LinkedIn: [linkedin.com/in/pratush-raj](https://www.linkedin.com/in/pratush-raj/)
- Email: [pratushraj875@gmail.com](mailto:pratushraj875@gmail.com)
