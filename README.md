# CareerTrack — Full-Stack Job Application Management System

CareerTrack is a full-stack **MERN** web application designed to help students, fresh graduates, and job seekers organize, manage, and analyze their job and internship applications from a single workspace.

> Built as a technical assessment project for the **Software Developer Intern** position at **Frigga Cloud Labs**.

---

## 1. Project Overview

Tracking dozens of job applications across emails, spreadsheets, and browser bookmarks quickly becomes unmanageable. CareerTrack centralizes the entire job-search lifecycle:

- Register and authenticate securely with per-user data isolation.
- Track companies, job postings, compensation, deadlines, descriptions, and notes.
- Maintain status timelines across `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`, and `Withdrawn`.
- Schedule and manage interview rounds with meeting links, times, statuses, and prep notes.
- Monitor real-time progress through dashboard analytics powered directly by MongoDB aggregations.

---

## 2. Problem Statement

When students and job seekers apply to multiple companies simultaneously, they often lose track of:
- Which companies they applied to and for which role.
- Where each application currently stands in the hiring pipeline.
- Upcoming online assessments, interview dates, times, and meeting links.
- Historical notes, referrals, and application momentum over time.

CareerTrack replaces fragmented spreadsheets with a structured, searchable, and analytics-driven web application.

---

## 3. Features

### Authentication & Security
- User registration with full name, email, password strength indicator, and confirm password validation.
- Login with JWT authentication (HttpOnly cookie + Bearer token support) and password visibility toggle.
- Passwords hashed using `bcryptjs` (salt rounds: 12); password hashes are never exposed in API responses.
- Protected frontend routes and protected backend REST endpoints.
- Strict per-user ownership verification on every application and interview query/mutation.
- Security headers via `helmet`, explicit CORS allowlist, and rate limiting on authentication and API routes.
- CSRF defense-in-depth for cookie-authenticated state-changing requests (`Origin` / `X-Requested-With` verification).

### Dashboard Analytics (Live MongoDB Data)
- **5 KPI Cards:** Total Applications, In Progress, Interviews Scheduled, Offers Received, Rejected (plus response rate).
- **Applications by Status:** Donut chart breakdown via Recharts.
- **Monthly Application Activity:** 6-month bar chart via Recharts.
- **Application Trends:** Area chart comparing total applications vs. roles reaching interview/offer stage.
- **Recent Applications**, **Upcoming Interviews**, and unified **Recent Activity** feed.
- One-click **Add Application** modal accessible from any workspace page.

### Applications Management
- Full CRUD (Create, View Details, Edit, Delete with confirmation dialog).
- Table view and responsive Card view toggle.
- Debounced search by company name, job title, or location.
- Multi-filter support: Status, Employment Type (`Internship`, `Full-time`, `Part-time`, `Contract`), and Work Mode (`Remote`, `Hybrid`, `On-site`).
- Sorting (`newest`, `oldest`, `updated`, `company_asc`, `company_desc`) and server-side pagination.
- Automatic `statusHistory` timeline tracking every transition.

### Application Details & Interview Tracker
- Dedicated details page with company links, job description, personal notes, quick status updater (with optional note), status timeline, and linked interviews.
- Dedicated Interview Tracker page with **All / Upcoming / Completed** tabs and interview type filter (`Technical`, `HR`, `Managerial`, `Online Assessment`).
- Scheduling an interview automatically advances an application from `Applied` or `Assessment` to `Interview` and appends a timeline entry.
- Deleting an application cleanly cascades deletion to its linked interviews.

### Profile & Settings
- User summary with live application, interview, and offer counts.
- Update full name and email address (with duplicate-email check).
- Change password with current-password verification and strength checks.
- Safe logout clearing both client token and HttpOnly cookie.

---

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, JavaScript (ESM), Tailwind CSS v4, React Router DOM 7, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js (ESM), Express.js 5, Mongoose 8/9, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `helmet`, `express-rate-limit`, `cookie-parser`, `morgan` |
| **Database** | MongoDB Atlas (Mongoose ODM with schema validation & compound indexes) |
| **Testing** | Vitest, Supertest, `mongodb-memory-server` (for integration suite), Postman collection |
| **Deployment Ready** | Vercel (`frontend/vercel.json`), Render (`backend/`), MongoDB Atlas |

---

## 5. Application Architecture

```text
React + Vite Frontend (Tailwind CSS + Recharts + Axios)
        │  REST API over HTTPS (JSON + Bearer JWT / HttpOnly Cookie)
        ▼
Express.js REST API (Helmet, CORS, Rate Limiter, express-validator, Error Handler)
        │  Controllers -> Services / Mongoose Models (Ownership-scoped queries)
        ▼
MongoDB Atlas (Users, Applications, Interviews with indexes & references)
```

### Design Principles
- **Separation of Concerns:** Backend cleanly separates `config/`, `models/`, `middleware/`, `controllers/`, `routes/`, `utils/`, and `tests/`. `app.js` exports the Express app independently of `server.js` so Supertest can test routes without binding a port.
- **Zero Hardcoded Analytics:** Every KPI card, chart, activity item, and count is computed via MongoDB queries and aggregation pipelines (`$match`, `$group`, `$cond`).
- **Centralized Error Handling:** Operational errors use a custom `AppError` class; Mongoose `CastError`, duplicate key (`11000`), `ValidationError`, and JWT errors are normalized into consistent `{ success: false, message, errors? }` JSON responses without leaking stack traces in production.

---

## 6. Folder Structure

```text
CareerTrack/
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI (Sidebar, Navbar, Modal, Charts, Forms, Badges)
│   │   ├── context/          # AuthContext (session, login, register, logout)
│   │   ├── hooks/            # useDebounce
│   │   ├── layouts/          # AppLayout, AuthLayout
│   │   ├── pages/            # Landing, Auth, Dashboard, Applications, Details, Interviews, Profile
│   │   ├── services/         # Axios instance & typed-like endpoint wrappers
│   │   ├── utils/            # constants, date/password/error formatters
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vercel.json
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── config/               # db.js, env.js
│   ├── controllers/          # auth, application, interview, dashboard, user
│   ├── middleware/           # auth, validate, errorHandler, rateLimiter
│   ├── models/               # User, Application, Interview
│   ├── routes/               # Express route modules
│   ├── tests/                # unit.test.js & api.test.js
│   ├── utils/                # AppError, asyncHandler, constants, generateToken, validators
│   ├── CareerTrack.postman_collection.json
│   ├── app.js
│   ├── server.js
│   ├── vitest.config.js
│   ├── .env.example
│   └── package.json
│
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Database Models (Mongoose)

### `User`
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String (required) | 2–80 chars, trimmed |
| `email` | String (required, unique, indexed) | Lowercase, email regex validated |
| `password` | String (required, `select: false`) | Min 8 chars, hashed with `bcryptjs` (cost 12) in `pre('save')` |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

### `Application`
| Field | Type | Notes |
| --- | --- | --- |
| `user` | ObjectId ref `User` (required, indexed) | Owning user |
| `companyName` | String (required) | Max 120 chars |
| `jobTitle` | String (required) | Max 120 chars |
| `companyWebsite` / `jobUrl` | String | Optional valid HTTP/HTTPS URLs |
| `location` | String | Optional |
| `jobType` | Enum | `Remote`, `Hybrid`, `On-site` |
| `employmentType` | Enum | `Internship`, `Full-time`, `Part-time`, `Contract` |
| `salary` | String | Free-text stipend or salary |
| `applicationDate` | Date (required) | Defaults to current date |
| `status` | Enum | `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`, `Withdrawn` |
| `description` / `notes` | String | Optional long text fields |
| `statusHistory` | Array of `{ status, note, changedAt }` | Tracks status progression |

Indexes: `{ user: 1, applicationDate: -1 }`, `{ user: 1, status: 1 }`, `{ user: 1, createdAt: -1 }`.

### `Interview`
| Field | Type | Notes |
| --- | --- | --- |
| `user` | ObjectId ref `User` (required, indexed) | Owning user |
| `application` | ObjectId ref `Application` (required, indexed) | Linked application (ownership verified) |
| `round` | String (required) | e.g., `Round 1 – Technical` |
| `interviewType` | Enum | `Technical`, `HR`, `Managerial`, `Online Assessment` |
| `interviewDate` | Date (required) | Scheduled date |
| `interviewTime` | String | Optional time string |
| `meetingLink` | String | Optional HTTP/HTTPS link |
| `notes` | String | Preparation notes |
| `status` | Enum | `Scheduled`, `Completed`, `Cancelled`, `Rescheduled` |

Indexes: `{ user: 1, interviewDate: 1 }`, `{ user: 1, status: 1, interviewDate: 1 }`.

---

## 8. API Documentation

Base URL (local): `http://localhost:5000/api`  
A ready-to-import Postman collection is included at [`backend/CareerTrack.postman_collection.json`](backend/CareerTrack.postman_collection.json).

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user, hash password, return JWT + HttpOnly cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user, return JWT + HttpOnly cookie |
| `GET` | `/api/auth/me` | Protected | Return currently authenticated user |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |

### Applications
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/applications` | Protected | List user applications (`search`, `status`, `jobType`, `employmentType`, `sort`, `page`, `limit`) |
| `POST` | `/api/applications` | Protected | Create a new application |
| `GET` | `/api/applications/:id` | Protected | Get application details & linked interviews |
| `PUT` | `/api/applications/:id` | Protected | Update application details (tracks status change in `statusHistory`) |
| `DELETE` | `/api/applications/:id` | Protected | Delete application and cascade delete linked interviews |
| `PATCH` | `/api/applications/:id/status` | Protected | Update status & append timeline note |

### Interviews
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/interviews` | Protected | List interviews (`scope=upcoming|completed|past`, `type`, `status`, `applicationId`) |
| `POST` | `/api/interviews` | Protected | Schedule interview (verifies application ownership; auto-advances `Applied`/`Assessment` to `Interview`) |
| `GET` | `/api/interviews/:id` | Protected | Get single interview with populated application |
| `PUT` | `/api/interviews/:id` | Protected | Update interview details or status |
| `DELETE` | `/api/interviews/:id` | Protected | Delete interview |

### Dashboard
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Protected | Aggregated KPI summary, `byStatus`, 6-month `monthlyActivity`, and `recentActivity` |
| `GET` | `/api/dashboard/recent-applications` | Protected | Latest applications (`?limit=5`) |
| `GET` | `/api/dashboard/upcoming-interviews` | Protected | Upcoming scheduled/rescheduled interviews (`?limit=5`) |

### Profile & Settings
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Protected | Get profile + application/interview/offer counts |
| `PUT` | `/api/users/profile` | Protected | Update name and/or email |
| `PUT` | `/api/users/change-password` | Protected | Change password after verifying current password |

---

## 9. Installation & Setup Instructions

### Prerequisites
- Node.js **v20+** (tested on Node v26.7.0)
- npm **v10+**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### Step 1: Clone the repository
```bash
git clone <your-repo-url>
cd frigga_careertrack
```

### Step 2: Configure Environment Variables

Copy `.env.example` into `backend/.env` and `frontend/.env` and fill in your real values.

**`backend/.env`:**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:5000/api
```

> Never commit `.env` files or real credentials to GitHub.

### Step 3: Install Dependencies & Run

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run dev
```
The API starts at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```
The web app starts at `http://localhost:5173` (Vite proxies `/api` to `http://localhost:5000` in development).

### Production Build
```bash
cd frontend
npm run build
npm run preview
```

---

## 10. Deployment Guide

- **Database (MongoDB Atlas):** Create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0` or Render egress IPs), and copy the SRV connection string into `MONGO_URI`.
- **Backend (Render):**
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Env vars: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
- **Frontend (Vercel):**
  - Root Directory: `frontend`
  - Framework Preset: Vite
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Env var: `VITE_API_URL=https://<your-render-service>.onrender.com/api`
  - SPA fallback routing is preconfigured in `frontend/vercel.json`.

---

## 11. Testing Approach & Actual Results

### Automated Backend Tests Executed

| Suite | Command | Status | Details |
| --- | --- | --- | --- |
| Unit, Auth Middleware, Validation & Schema Suite (`backend/tests/unit.test.js`) | `cd backend && npm test` | **PASS (13/13)** | Verified health endpoint, Helmet headers, 404 handler, 401 guard on all 7 protected routes, malformed JWT rejection, registration/login validation rules, logout cookie clearing, JWT signing/verification, bcrypt hashing, and Mongoose validation/enum enforcement for `User`, `Application`, and `Interview`. |
| Frontend Production Build | `cd frontend && npm run build` | **PASS** | Verified Vite/Tailwind v4/React 19 compilation and chunk bundling cleanly with zero errors. |

### Full MongoDB Integration Test Suite (Pending Live DB URI / Binary Download)

A complete end-to-end integration test suite is included at [`backend/tests/api.test.js`](backend/tests/api.test.js) covering:
- Registration, duplicate email (409), weak password (400), login success/failure, logout, protected route blocking.
- Full Application CRUD, search/filter, status history tracking, invalid input rejection, and cross-user ownership isolation.
- Interview CRUD, auto-advancement of application status to `Interview`, and cross-user application ownership protection.
- Dashboard aggregation accuracy (total, in-progress, offers, rejected, upcoming interviews, 6-month activity).
- Profile updates and password changes.

> **Honest Note:** `api.test.js` was **not** executed during initial scaffolding because no local `mongod` or `MONGO_URI` was configured in the workspace, and `mongodb-memory-server` attempted to download an ~881 MB MongoDB 8.3 binary on Windows. To run the full integration suite against your MongoDB Atlas test database or local MongoDB:
>
> ```bash
> cd backend
> $env:TEST_MONGO_URI="mongodb+srv://<user>:<pass>@<cluster>/careertrack_test"
> npm run test:integration
> ```

### Manual End-to-End Checklist (Run with MongoDB Atlas Connected)
- [ ] Register a new account and verify password strength guidance & duplicate email error.
- [ ] Log in, toggle password visibility, and confirm redirect to `/dashboard`.
- [ ] Create, search, filter, sort, switch table/card views, edit, and delete applications.
- [ ] Update status on Application Details and verify timeline entry updates.
- [ ] Schedule, join link, edit, mark complete, and delete interviews on `/interviews`.
- [ ] Confirm Dashboard KPIs, charts, and activity reflect live database changes after refresh.
- [ ] Verify responsive layout on mobile, tablet, and desktop widths.
- [ ] Import `backend/CareerTrack.postman_collection.json` into Postman and run all requests.

---

## 12. Screenshots

Add screenshots to the [`screenshots/`](screenshots/) folder and embed them below before final submission:

- `screenshots/landing-page.png` — Landing Page
- `screenshots/dashboard.png` — Analytics Dashboard
- `screenshots/applications.png` — Applications Management (Table / Card view)
- `screenshots/application-details.png` — Application Details & Timeline
- `screenshots/interviews.png` — Interview Tracker

---

## 13. Known Limitations

- Password reset via email ("Forgot password") is not yet implemented (requires an SMTP/transactional email provider such as Resend or Nodemailer).
- File attachments (resume PDFs / cover letters per application) are not stored in this version.
- Rate limiting uses the default in-memory store; multi-instance horizontal scaling should use a shared Redis store.
- Recharts v2 emits a deprecation advisory suggesting an upgrade to Recharts v3 in future maintenance.

---

## 14. Future Enhancements

- Resume version tagging and attachment uploads via S3/Cloudinary.
- Drag-and-drop Kanban pipeline board view alongside Table/Card views.
- Email/calendar reminders (`.ics` export & Google Calendar sync) for upcoming interviews.
- CSV export of filtered applications.
- Dark mode toggle.
- Forgot-password / email verification flow.

---

## 15. AI Development Experience – Code0

> **To be completed before submission:** Frigga Cloud Labs specifically requires documenting **3–5 genuine activities** where the **Code0 VS Code Extension** was used during development. Replace the template entries below with your actual Code0 sessions, prompts, verifications, and optional screenshots. Do **not** fabricate entries.

### Activity 1: [Replace with Task Title]
- **Task performed:** _[e.g., Reviewing/refactoring Mongoose schema indexes or adding CSV export]_
- **Prompt / assistance used:** _[Paste the exact prompt you gave Code0]_
- **How Code0 helped:** _[Summarize what Code0 suggested or generated]_
- **What I independently verified:** _[How you tested, reviewed, or modified the output]_
- **Final outcome:** _[Resulting change and verification status]_

### Activity 2: [Replace with Task Title]
- **Task performed:** _[...]_
- **Prompt / assistance used:** _[...]_
- **How Code0 helped:** _[...]_
- **What I independently verified:** _[...]_
- **Final outcome:** _[...]_

### Activity 3: [Replace with Task Title]
- **Task performed:** _[...]_
- **Prompt / assistance used:** _[...]_
- **How Code0 helped:** _[...]_
- **What I independently verified:** _[...]_
- **Final outcome:** _[...]_

### Activity 4: [Optional — Replace or Remove]
- **Task performed:** _[...]_
- **Prompt / assistance used:** _[...]_
- **How Code0 helped:** _[...]_
- **What I independently verified:** _[...]_
- **Final outcome:** _[...]_

### Activity 5: [Optional — Replace or Remove]
- **Task performed:** _[...]_
- **Prompt / assistance used:** _[...]_
- **How Code0 helped:** _[...]_
- **What I independently verified:** _[...]_
- **Final outcome:** _[...]_

---

## License

MIT License — built for educational and technical assessment purposes.
