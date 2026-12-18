# 02 — Technical guide (from fundamentals to implementation)

## Problem and scope
A user needs to organize sample medicine entries by date/time, view a reminder in the interface, and record a Taken state. Access is private per account. The brief calls for MERN, not real healthcare functionality. We focus on clean architecture, security, testability and UI clarity using the permitted stack.

## Technology and why each tool exists

| Tool / concept | What it does in this project |
|---|---|
| MongoDB | Document database. Stores users and medicine schedules in separate collections. |
| Mongoose | ODM between JS and MongoDB; schema types, validation, indexes and query methods. |
| Express | Web framework that routes HTTP requests to handlers and runs middleware. |
| Node.js | JavaScript runtime for the backend; native asynchronous I/O and watch/test tools. |
| React | Builds UI as composable functional components with state. |
| React Router | Maps browser URL paths to login/register/dashboard/form views without full reloads. |
| useState | Tracks form values, error messages, session, filters, medicines and clock. |
| useEffect | Handles data fetching, clock intervals, auth expiry event subscription; cleanup prevents stale updates and interval leaks. |
| Props | Pass data/handlers to child components, e.g. StatusBadge(status), Field(label, error), Dashboard(token,user). |
| Fetch API | Makes HTTP requests; async/await handles JSON and response errors. |
| Vite | Development server and production bundler, proxies /api for local development. |
| bcrypt | One-way adaptive salted password hashing; compare verifies a login without decrypting. |
| JWT | Signed token carrying the subject (user ID) and expiry; no passwords in token. |
| dotenv | Loads private environment values for Node on local runs. |
| CORS | Controls browser cross-origin access; not a substitute for authentication. |
| Postman | Calls REST endpoints independently of frontend. |
| Git/GitHub | Track source versions and host the repository. |
| Atlas / Compass | Cloud database / GUI to inspect stored collections. |
| Render | Optional free-tier hosting for Express + compiled client. |
| ChatGPT | AI assistance for scaffolding, debugging and documentation; output must be reviewed/tested. |

## Directory map
```text
MediSafe-Capstone/
  START_HERE.md, README.md, package.json, .gitignore
  client/
    package.json, package-lock.json, .env.example, vite.config.js, index.html
    src/
      main.jsx, App.jsx, styles.css
      components/Brand.jsx, Layout.jsx, Field.jsx, StatusBadge.jsx
      pages/AuthPage.jsx, Dashboard.jsx, MedicineForm.jsx
      utils/api.js, reminders.js, validation.js, reminders.test.js
  server/
    package.json, package-lock.json, .env.example
    src/
      server.js, app.js
      config/db.js
      models/User.js, Medicine.js
      middleware/auth.js, errors.js
      controllers/authController.js, medicineController.js
      routes/authRoutes.js, medicineRoutes.js
      utils/validation.js
    scripts/seed.js, http-suite.js, integration-test.js
    tests/validation.test.js, http.test.js, memoryModels.js, preview-server.js
  docs/ (learning and submission guides)
  postman/ (importable API requests)
  screenshots/ (preview captures and instructions)
```
No node_modules or real .env files in ZIP.

## Server execution order
1. `server/src/server.js` loads env, checks JWT_SECRET, connects DB, initializes indexes, creates/listens to app.
2. `config/db.js`: Mongoose connects using MONGO_URI; connection issues stop startup rather than silently accepting requests.
3. `app.js`: CORS, JSON parser, health, API routes, optional React dist, error middleware.
4. `routes/*`: declarative URL/method-to-controller definitions.
5. `middleware/auth.js`: extract Bearer token, verify signature and expiration, set req.userId from JWT subject.
6. `controllers/*`: validate input, execute database operations, return safe JSON.
7. `models/*`: schemas, references, validation, indexes. `middleware/errors.js` maps error conditions to HTTP statuses.
8. `utils/validation.js`: common date/time/email/password and medicine body validation; whitelists only allowed fields.

## Schema design
```mermaid
erDiagram
    USER ||--o{ MEDICINE : owns
    USER {
      ObjectId _id PK
      string name
      string email UK
      string password
    }
    MEDICINE {
      ObjectId _id PK
      string medicineName
      string dosage
      date date
      string time
      string notes
      string status
      ObjectId user FK
    }
```
- User email unique and normalized. Password is bcrypt hash, excluded from normal queries. timestamps automatically store creation/update.
- Medicine name and dosage are required; notes optional; date validated against real calendar; time HH:mm; stored status enum Pending/Taken, default Pending; required owner ObjectId referencing User.
- Compound index {user:1,date:1,time:1} supports the common owner/day filter and chronological sort. The app returns only safe medicine fields, omitting internal owner field from response. 
- Date is MongoDB Date at UTC midnight chosen solely for calendar normalization; serialization returns YYYY-MM-DD. Browser combines the day with local time. A UTC timestamp is NOT used as the actual moment of a future reminder.

## Register and login algorithm
```mermaid
sequenceDiagram
    participant R as React
    participant E as Express
    participant U as User Model
    R->>E: POST register (name,email,password)
    E->>E: Validate + normalize email
    E->>U: Check duplicate email
    E->>E: bcrypt.hash(password,12)
    E->>U: Create hashed user
    E-->>R: 201 user summary + signed JWT
    Note over R: Store session in sessionStorage
    R->>E: POST login (email,password)
    E->>U: Find email and select hash
    E->>E: bcrypt.compare(password,hash)
    E-->>R: JWT + user summary if correct
```
JWT subject is taken from the database ID. JWT provides integrity/authentication, not encryption. Two-hour expiry; invalid token => 401. The frontend catches an authorized request's 401 and clears local session. Token remains valid until expiry even after local logout; this is a documented classroom simplification. sessionStorage is per browser tab and available to JavaScript; use HTTPS, avoid XSS and never store real health data.

## Authorization is server-side
A protected React route improves navigation, but cannot protect MongoDB. Any client can attempt a direct API call. Therefore every medicine route runs requireAuth first. Controller scopes every record lookup to `{ _id: req.params.id, user: req.userId }` and list to `{ user: req.userId }`. The user ID comes only from the signed token, never the request body. An attacker who supplies another user's valid ObjectId still gets 404; create forces status Pending. Update whitelists required editable fields and excludes owner/status. Dedicated PATCH updates only status. All these operations use the same owner filter.

## REST CRUD flow
1. Form state stores medicineName, dosage, date, time, notes.
2. Client validation checks empty/invalid fields before network request.
3. `api.js` sends Fetch with JSON and Authorization, awaits response; handles HTTP errors and network failure.
4. Express verifies JWT; server validates normalized fields (never trust frontend).
5. Mongoose create/find/findOneAndUpdate/findOneAndDelete performs persistence.
6. Response is mapped to the UI-friendly JSON shape, e.g. `{ "_id":"...", "medicineName":"Sample A", "dosage":"1 demo unit", "date":"2026-12-16", "time":"10:00", "notes":"Sample only", "status":"Pending" }`.
7. React renders returned objects. Add/edit navigate back to dashboard; Taken/delete update local state from the confirmed response. Date selection triggers a new list request; AbortController avoids displaying old results.

## Core reminder algorithm
The requirement distinguishes Due Now, Upcoming, Missed. A configurable 15-minute grace window was chosen for demonstration (not dosage guidance). Stored status represents user's action only (Pending/Taken), while derived label represents time comparison.

```text
INPUT: medicine.date, medicine.time, medicine.status, currentLocalTime
IF stored status == "Taken":
    RETURN "Taken"
scheduled = local Date(date + "T" + time + ":00")
elapsedMinutes = (currentLocalTime - scheduled) / 60000
IF elapsedMinutes < 0:
    RETURN "Upcoming"
ELSE IF elapsedMinutes < 15:
    RETURN "Due Now"
ELSE:
    RETURN "Missed"
```

Example current clock 10:10 local on the same day:
| Entry time | Stored status | Elapsed | Label |
|---|---|---:|---|
| 13:30 | Pending | -200 minutes | Upcoming |
| 10:05 | Pending | 5 minutes | Due Now |
| 09:15 | Pending | 55 minutes | Missed |
| 08:00 | Taken | Not evaluated | Taken |
| 09:55 | Pending | 15 minutes exactly | Missed |

At the exact scheduled minute the label is Due Now. At exactly 15 minutes late it is Missed. Tomorrow is Upcoming; previous days are Missed except a recent entry crossing midnight can still be within its 15-minute window. Today view only shows records with today's local date; All dates includes adjacent days. No actual medication recommendation is inferred by these labels.

### Timer and complexity
Dashboard useEffect creates setInterval every 15 seconds, calling setNow(new Date()). React recalculates labels via useMemo, re-renders counts, and cleans interval on unmount. The Today date is derived from local clock, so midnight triggers another fetch. The dashboard sorts records by date+time; sorting O(n log n), classification/filter/count O(n), storage O(n). Server query also sorts using index; this explicit frontend sort is defensive and educational. Completion = round(Taken / total * 100), or zero for no entries. All-date progress is for the selected range, not medical adherence.

### Frontend file walkthrough
- main.jsx mounts App in BrowserRouter and StrictMode.
- App.jsx reads/writes sessionStorage, protects route elements, redirects after logout or expiry event.
- AuthPage validates and sends login/register with shared form, displays feedback, passes session to App through onSuccess prop.
- Layout uses sidebar navigation, user profile, logout and children.
- Dashboard uses state for selected date, results, loading/error, search/filter, clock and confirmation. useEffect fetches selected range and refreshes clock. useMemo derives labels. Buttons call PATCH/DELETE.
- MedicineForm shares Add/Edit UI; useParams reads ID, GET preloads edit; POST or PUT submits; uses navigate to show success.
- Field creates accessible label and error relationship; StatusBadge always shows explicit text, not just color.
- styles.css responsive CSS layout, no additional UI library.
- reminders.js is pure except date defaults and display helpers; tests inject a deterministic clock. validation.js provides client validation; backend repeats validation to prevent bypass.
- api.js centralizes headers and Fetch response/error handling instead of copying it in every screen.

## What makes this advanced while staying in scope
Layered backend (routes/controllers/models/middleware), shared UI components, owner-scoped queries, date-only normalization, duplicate email index, validation, no overposting, expiration handling, explicit empty/error states, responsive layout, testable pure functions, documented assumptions, Postman regression collection, and sample seed. No email/SMS, push, cron, ML prediction, extra database collections, or extra application libraries.

## Known boundaries
Single occurrence per medicine entry; manually create another for a separate date. No clinical advice, genuine patient data, background reminders, password reset, token revocation or production security claims. Server timezone does not shift stored date; browser timezone drives reminder time. A DST gap/repeated hour follows native browser Date behavior. Do not use this for clinical or safety-critical scheduling.
