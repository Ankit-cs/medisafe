# MediSafe — Smart Medicine Reminder & Schedule Tracking System

> **Every dose. Right on time.**  
> A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) medicine reminder and schedule tracking platform built with **TanStack Router**, **TanStack Query**, **Redux Toolkit**, **1-Click Demo User Sign-In**, **Swagger/OpenAPI**, and an **Obsidian & Acid Lime** developer-grade UI.

- **Live Frontend:** [https://medisafev1.vercel.app](https://medisafev1.vercel.app)
- **Live Backend API:** [https://medisafe-fbpl.onrender.com/api/health](https://medisafe-fbpl.onrender.com/api/health)
- **Live Swagger Docs:** [https://medisafe-fbpl.onrender.com/api-docs](https://medisafe-fbpl.onrender.com/api-docs)
- **Loom Demo Video:** [Watch Walkthrough Video (Add Your Loom Link Here)](https://www.loom.com/share/your-video-id)
- **GitHub Repository:** [https://github.com/Ankit-cs/medisafe](https://github.com/Ankit-cs/medisafe)

---

## Table of Contents

1. [Project Overview](#-1-project-overview)
2. [Problem Statement & Objectives](#-2-problem-statement--objectives)
3. [Key Features](#-3-key-features)
4. [Technology Stack](#-4-technology-stack)
5. [System Architecture & Data Flow](#-5-system-architecture--data-flow)
6. [Database Design](#-6-database-design)
7. [Reminder Classification Algorithm](#-7-reminder-classification-algorithm)
8. [REST API Documentation](#-8-rest-api-documentation)
9. [Project Structure](#-9-project-structure)
10. [Setup & Installation Instructions](#-10-setup--installation-instructions)
11. [Running the Application & Automated Tests](#-11-running-the-application--automated-tests)
12. [Security & Validation](#-12-security--validation)
13. [Application Screenshots](#-13-application-screenshots)
14. [AI Development Experience (Code0 VS Code Extension)](#-14-ai-development-experience-code0-vs-code-extension)
15. [Known Limitations](#-15-known-limitations)

---

## 1. Project Overview

**MediSafe** is a centralized full-stack web application for organizing daily medicine schedules, tracking reminder states in real time, and monitoring completion progress through an interactive dashboard.

Users can register, sign in (or click **Try Demo User (1-Click Sign In)** for instant evaluation), create and edit scheduled medicine entries, filter schedules by date or status, mark doses as **Taken**, and inspect live completion metrics.

Every scheduled entry is deterministically classified into four states:
- **Upcoming** — Scheduled time has not arrived yet.
- **Due Now** — Scheduled time has arrived and is within the 15-minute active reminder window.
- **Missed** — The 15-minute reminder window has elapsed without completion.
- **Taken** — The user has marked the dose as completed.

---

## 2. Problem Statement & Objectives

### Problem Identification
Tracking multiple daily medicine schedules manually makes it easy to miss doses, lose track of which reminders are currently due versus overdue, and struggle to monitor daily adherence.

### Project Objectives
- Provide a clean, zero-friction MERN web interface for managing medicine schedules.
- Automatically classify reminder statuses against the local clock without manual refreshes.
- Enforce strict user ownership and JWT authentication on all schedule APIs.
- Validate all inputs on both client and server, returning structured JSON errors.
- Support 1-click evaluator/demo onboarding and full API discoverability via Swagger/OpenAPI.

---

## 3. Key Features

- **JWT Authentication + 1-Click Demo Sign-In:**
  - `bcrypt` password hashing and signed JWT Bearer tokens.
  - **Try Demo User (1-Click Sign In)** button on `/login` that signs in with `demo@example.com` (and automatically registers the demo account if the database is empty).
- **Modern Frontend Architecture:**
  - **TanStack Router** (`@tanstack/react-router`) with `beforeLoad` route guards for `/dashboard`, `/medicines/new`, and `/medicines/$id/edit`.
  - **Redux Toolkit** (`authSlice.js`) managing authenticated session state synced with `sessionStorage`.
  - **TanStack Query** (`@tanstack/react-query`) and **Axios** (`axiosInstance.js`) for API requests and `401` session-expiry handling.
- **Live Reminder Dashboard:**
  - Interactive completion ring + summary counters (**Total**, **Taken**, **Due Now**, **Missed**).
  - **Today / Selected Date / All Dates** view modes, live search, and status filter.
  - Active **Due Now** alert banner + 1-click **Mark Taken / Pending** toggle and confirmation delete modal.
- **Obsidian & Acid Lime Design System:**
  - `#0B0D0C` obsidian canvas, `#121513` elevated cards, `#222724` hairline borders, `#B8F467` Acid Lime accents, paired with `Plus Jakarta Sans`, `Instrument Serif` italic, and `JetBrains Mono`.
- **Swagger / OpenAPI Documentation:**
  - Interactive API explorer at `/api-docs` and raw OpenAPI JSON at `/api/openapi.json`.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Database** | MongoDB Atlas, Mongoose ODM (`^9.13.6`) |
| **Backend** | Node.js (`>=22`), Express.js (`^5.1.0`), `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`, `swagger-ui-express` |
| **Frontend** | React (`^19.0.0`), Vite (`^6.1.0`), TanStack Router (`@tanstack/react-router`), TanStack Query (`@tanstack/react-query`), Redux Toolkit (`@reduxjs/toolkit`), Axios |
| **Testing** | Node.js built-in `node:test` + `node:assert` (`FRONTEND` & `BACKEND`), Postman collection |
| **AI Tooling** | Code0 VS Code Extension (`frigga.code0`) |

---

## 5. System Architecture & Data Flow

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                 FRONTEND (React 19 + Vite + TanStack Router)             │
│  Redux Store (authSlice) ──► beforeLoad Route Guards                     │
│  Pages: AuthPage (1-Click Demo) • Dashboard • MedicineForm               │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ Vite Proxy (/api -> 127.0.0.1:5000)
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js + Express 5)                         │
│  /api/health       -> Server & MongoDB connection check                  │
│  /api/auth/*       -> Register / Login (bcrypt + JWT)                    │
│  /api/medicines/*  -> Protected CRUD + Status Toggle (auth middleware)   │
│  /api-docs         -> Swagger UI (OpenAPI 3.0)                           │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ Mongoose ODM
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     MongoDB Atlas (users & medicines)                    │
└──────────────────────────────────────────────────────────────────────────┘
```

1. User signs in (or uses **1-Click Demo User**) -> `POST /api/auth/login` returns a JWT + user object, stored in Redux + `sessionStorage`.
2. Protected routes (`/dashboard`, `/medicines/new`, `/medicines/$id/edit`) check `store.getState().auth.session` in TanStack Router `beforeLoad`.
3. Dashboard fetches schedules via `/api/medicines` (proxied to `127.0.0.1:5000`), classifies each entry locally in `reminders.js`, and renders live status badges and completion metrics.

---

## 6. Database Design

### `users` Collection (`BACKEND/src/models/User.js`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed, max 80 chars |
| `email` | `String` | Required, unique, lowercase, trimmed |
| `passwordHash` | `String` | Required (`bcrypt` hashed) |
| `createdAt` | `Date` | Auto-generated timestamp |

### `medicines` Collection (`BACKEND/src/models/Medicine.js`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `userId` | `ObjectId` | Ref `User`, required, indexed |
| `medicineName` | `String` | Required, trimmed, max 100 chars |
| `dosage` | `String` | Required, trimmed, max 80 chars |
| `date` | `String` | Required, `YYYY-MM-DD` |
| `time` | `String` | Required, `HH:MM` (24-hour) |
| `notes` | `String` | Optional, max 300 chars |
| `status` | `String` | Enum: `'Pending'` \| `'Taken'`, default `'Pending'` |
| `createdAt` / `updatedAt` | `Date` | Mongoose timestamps |

---

## 7. Reminder Classification Algorithm

Implemented in [reminders.js](file:///C:/frigga/URL_SHORTNER/FRONTEND/src/utils/reminders.js) with `DUE_WINDOW_MINUTES = 15`:

1. **Taken Priority:** If `status === 'Taken'`, return **`Taken`** regardless of scheduled date/time.
2. **Local Timestamp Comparison:** Parse `date` (`YYYY-MM-DD`) and `time` (`HH:MM`) in local time:
   - `now < scheduledAt` -> **`Upcoming`**
   - `0 <= (now - scheduledAt) < 15 minutes` -> **`Due Now`**
   - `(now - scheduledAt) >= 15 minutes` -> **`Missed`**
3. **Deterministic Sorting:** Entries are sorted chronologically by `date` then `time` without mutating the input array.

---

## 8. REST API Documentation

Interactive Swagger UI is available at `http://localhost:5000/api-docs` (OpenAPI JSON at `/api/openapi.json`).

| Method + Endpoint | Auth | Purpose & Validation |
| :--- | :---: | :--- |
| `GET /api/health` | Public | Returns server & MongoDB connection status |
| `POST /api/auth/register` | Public | Validates name/email/password, hashes password, returns `201` + JWT |
| `POST /api/auth/login` | Public | Verifies credentials, returns `200` + JWT or `401` |
| `GET /api/medicines` | Bearer JWT | Returns all medicine schedules belonging to `req.user.id` |
| `GET /api/medicines/:id` | Bearer JWT | Validates `ObjectId` (`400`), checks ownership (`404` if missing/other user) |
| `POST /api/medicines` | Bearer JWT | Validates fields (`medicineName`, `dosage`, `date`, `time`), returns `201` |
| `PUT /api/medicines/:id` | Bearer JWT | Updates medicine details or `status` (`Pending` / `Taken`) |
| `DELETE /api/medicines/:id` | Bearer JWT | Deletes schedule owned by user, returns `204 No Content` |

---

## 9. Project Structure

```text
URL_SHORTNER/
├── BACKEND/
│   ├── app.js                      # Entry point delegating to src/server.js
│   ├── package.json                # Backend dependencies & node:test script
│   ├── .env.example                # PORT, MONGO_URI, JWT_SECRET, CLIENT_URL
│   ├── scripts/
│   │   ├── seed.js                 # Sample user & medicine seeder
│   │   ├── http-suite.js           # HTTP endpoint verification suite
│   │   └── integration-test.js     # Full integration runner
│   ├── tests/
│   │   ├── http.test.js            # Express HTTP route tests
│   │   ├── validation.test.js      # Auth & medicine validation unit tests
│   │   └── memoryModels.js         # In-memory test doubles
│   └── src/
│       ├── server.js               # Server bootstrap & MongoDB connection
│       ├── app.js                  # Express middleware, routes, Swagger, error handler
│       ├── openapi.js              # OpenAPI 3.0 specification
│       ├── config/db.js            # Mongoose connection helper
│       ├── controllers/            # authController.js, medicineController.js
│       ├── middleware/             # auth.js (JWT guard), errors.js
│       ├── models/                 # User.js, Medicine.js
│       ├── routes/                 # authRoutes.js, medicineRoutes.js
│       └── utils/validation.js     # Input validation & sanitization
├── FRONTEND/
│   ├── index.html                  # Google Fonts (Plus Jakarta Sans, Instrument Serif, JetBrains Mono)
│   ├── package.json                # React 19, Vite, TanStack Router/Query, Redux Toolkit
│   ├── vite.config.js              # /api proxy -> http://127.0.0.1:5000
│   ├── .env.example                # VITE_API_URL=/api
│   └── src/
│       ├── main.jsx                # Redux Provider + QueryClientProvider + RouterProvider
│       ├── RootLayout.jsx          # TanStack Router root outlet
│       ├── styles.css              # Obsidian + Acid Lime global design system
│       ├── routing/
│       │   ├── routeTree.js        # Root & child route tree
│       │   ├── auth.route.js       # /login and /register routes
│       │   ├── dashboard.js        # Protected /dashboard route
│       │   └── medicine.route.js   # Protected /medicines/new and /medicines/$id/edit
│       ├── store/
│       │   ├── store.js            # Redux Toolkit store
│       │   └── slice/authSlice.js  # Session & notice state slice
│       ├── pages/
│       │   ├── AuthPage.jsx        # Login/Register + 1-Click Demo User Login
│       │   ├── Dashboard.jsx       # Schedule overview, completion ring, filters, table
│       │   ├── MedicineForm.jsx    # Create/Edit medicine form with live status preview
│       │   └── dashboard.css       # Dashboard Obsidian + Acid Lime styling
│       ├── components/             # Brand.jsx, Field.jsx, Layout.jsx, StatusBadge.jsx
│       └── utils/                  # api.js, axiosInstance.js, reminders.js, validation.js, *.test.js
├── docs/                           # Setup, technical, API testing, and presentation guides
├── postman/                        # Postman collection for API testing
├── screenshots/                    # Application & Postman screenshots
├── package.json                    # Root scripts (install:all, build, start, test)
└── .gitignore                      # Excludes node_modules, .env, dist
```

---

## 10. Setup & Installation Instructions

### Prerequisites
- **Node.js `v22+`** (or `v18+`)
- **MongoDB Atlas** free-tier URI (or local MongoDB)

### 1. Configure Environment Variables
```bash
# Backend
cd BACKEND
cp .env.example .env
# Set MONGO_URI, PORT=5000, JWT_SECRET, CLIENT_URL=http://localhost:5173

# Frontend
cd ../FRONTEND
cp .env.example .env
# Default: VITE_API_URL=/api
```

### 2. Install Dependencies
```bash
# From project root
npm run install:all
```

---

## 11. Running the Application & Automated Tests

### Run Backend & Frontend (2 Terminals)
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd BACKEND
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd FRONTEND
npm run dev
```
Open **`http://localhost:5173`** and click **Try Demo User (1-Click Sign In)** to enter the dashboard immediately.

### Automated Tests & Production Build
```bash
# Frontend unit tests (16/16 passing)
npm test --prefix FRONTEND

# Backend unit & HTTP tests
npm test --prefix BACKEND

# Frontend production bundle
npm run build
```

---

## 12. Security & Validation

- **Password Hashing:** `bcrypt` hashing in `authController.js`; plaintext passwords are never stored or returned.
- **JWT Ownership Isolation:** Every `/api/medicines` query filters by `userId: req.user.id` so users can only access their own records.
- **Input Validation:** Date format (`YYYY-MM-DD`), 24-hour time (`HH:MM`), field length caps, and `mongoose.isValidObjectId` checks prevent malformed writes and cast errors.
- **Secret Hygiene:** `.env` files are excluded via `.gitignore`.

---

## 13. Application Screenshots & Demo Video

- **Loom Walkthrough Video:** [Watch MediSafe End-to-End Demo on Loom](https://www.loom.com/share/your-video-id)

Reference screenshots and Postman API verification captures are included in [screenshots/](file:///C:/frigga/URL_SHORTNER/screenshots):
- `01-login-preview.png` / `02-register-preview.png` — Auth workflows
- `03-dashboard-preview.png` — Dashboard metrics, completion ring, and schedule table
- `04-add-medicine-preview.png` / `05-edit-medicine-preview.png` — Schedule creation & editing
- `postman1.png` / `postman2.png` — REST API verification

---

## 14. AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 VS Code Extension (`frigga.code0`)** was used to assist with routing migration, component development, UI styling, backend integration, and test verification while keeping every critical path independently verified.

### Documented Code0 Development Activities

| # | Development Activity | How Code0 Helped | Independent Verification & Final Outcome |
| :--- | :--- | :--- | :--- |
| 1 | **TanStack Router & Redux Toolkit Migration** | Scaffolded `routeTree.js`, modular route files (`auth.route.js`, `dashboard.js`, `medicine.route.js`), and `authSlice.js`. | Verified `beforeLoad` auth redirects, search-param notices, and zero remaining `react-router-dom` imports; resolved Vite `.js` JSX loader errors using `React.createElement`. |
| 2 | **1-Click Demo User Login (`AuthPage.jsx`)** | Generated `handleDemoLogin` with automatic registration fallback when the demo user is not yet in MongoDB. | Verified login/register fallback behavior and confirmed `vite build` succeeded cleanly. |
| 3 | **Obsidian & Acid Lime Design System** | Assisted in updating `styles.css` and `dashboard.css` with `#0B0D0C` surfaces, `#B8F467` accents, and Google Fonts (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`). | Checked contrast, focus states, and responsive table layout across all views; verified CSS bundle built cleanly. |
| 4 | **Backend API & Environment Wiring (`BACKEND/`)** | Assisted with Express route wiring, `.env` / Vite proxy alignment (`PORT=5000`), and Swagger `/api-docs` integration. | Verified MongoDB Atlas connection configuration, `ObjectId` validation, and API endpoints. |
| 5 | **Automated Unit Testing (`node:test`)** | Helped validate reminder classification edge cases (`Due Now` 15-minute window, `Taken` priority, date sorting) and API response handling tests. | Executed `npm test --prefix FRONTEND` locally and confirmed **16/16** unit tests pass. |

---

## 15. Known Limitations

- **Local Clock Evaluation:** Reminder statuses (`Upcoming`, `Due Now`, `Missed`) are computed against the browser's local clock while the tab is open; background push/SMS/email notifications are not included.
- **Single-Account Scope:** Each user manages their own schedule under their JWT account; multi-user caregiver sharing or RBAC is out of scope.
- **Sample Data Only:** Built strictly as a full-stack demonstration—do not enter real medical prescriptions or personal health data.
