# 06 — Presentation, viva and submission

## Project introduction (30–45 seconds)
"MediSafe is an educational medicine reminder application developed with the MERN stack. Its objective is to help users organize fictional medicine schedules and view time-based labels inside the application. I used React for reusable pages and forms, Express and Node for REST APIs, MongoDB with Mongoose for the two related collections, bcrypt for password hashing, and JWT to authorize user-specific medicine queries. The dashboard shows upcoming, due, missed, and taken entries. I reviewed AI-generated suggestions through validation, code inspection and tests. This is a learning project, not medical software."

Adapt in your own words after running the project. Do not claim completed deployment or real DB tests until you have done them.

## Demo sequence (4–6 minutes)
1. Problem, scope, fictional data and project structure.
2. Register or login as demo A; show protected route.
3. Add sample medicines with current, past and future time; explain live labels and 15-minute demo window.
4. Edit a sample, mark Taken, delete another, show date and status filters.
5. Show MongoDB document structure, not private env; explain password hash and user ObjectId.
6. Login with fictitious B; demonstrate isolation and Postman negative tests.
7. Show GitHub README, real test results, live link or local recording, and AI verification notes.

## Viva questions and answers
| Question | Answer outline |
|---|---|
| What is MERN? | MongoDB database, Express web framework, React frontend, Node runtime. |
| Why MongoDB/Mongoose? | Flexible documents; Mongoose schema validation, relationships via ObjectId, indexes and CRUD. |
| What is a REST API? | HTTP resource operations with methods and status codes; medicine collection at /api/medicines. |
| POST vs PUT vs PATCH? | Create vs update full editable fields vs partial status action. |
| Why two models? | User authenticates, Medicine records are many-to-one via user reference. |
| What is bcrypt? | Salted adaptive one-way hash; bcrypt.compare checks plaintext against hash. |
| Why JWT? | Signed token with user ID and expiry; API verifies on every protected request. |
| Is JWT encrypted? | Not by default; signed ensures integrity. Never store a password in token. |
| Why middleware? | Reuses auth checking before medicine handlers; centralized errors. |
| How do you guarantee ownership? | Every medicine query includes user:req.userId; id alone is insufficient. |
| How do React hooks work here? | useState holds form/session/data/filter state; useEffect fetches data and refreshes clock with cleanup. |
| What is a prop? | Parent-to-child data/handler, e.g. StatusBadge receives the computed label. |
| How is Fetch used? | Async request with JSON and Bearer token; response status checked; 401 clears session. |
| Why frontend and backend validation? | Frontend usability, server protection independent of UI, schema defense. |
| What is Due Now? | Pending entry with elapsed local time 0 to less than 15 min; design assumption for demo. |
| Why not store Missed or Upcoming? | Time-dependent derived label changes automatically; DB stores actual Pending/Taken action. |
| How are records sorted? | Date and time ascending, user/date/time index; defensive frontend sort. |
| Time complexity? | Sort O(n log n), classify/filter/count O(n), extra list memory O(n). |
| Why .env? | Keep configuration outside source; secrets only server-side. Client env is public. |
| What is CORS? | Browser cross-origin rule, not authentication. |
| What happens after logout? | Token removed from sessionStorage; protected route redirects. Token expires server-side; no revocation. |
| Why test negative requests? | They prove auth and ownership enforcement, not just successful CRUD. |
| What limitations? | Educational only; single occurrences, no background reminders, real medical use prohibited. |

## Rubric traceability
| PDF criterion | Marks | Implementation and evidence |
|---|---:|---|
| Understanding and Setup | 10 | README, START_HERE, client/server structure and Git instructions |
| Backend API and Database | 25 | Express controllers, two validated Mongoose schemas, REST and Postman collection |
| Authentication and Security | 15 | bcrypt, JWT, auth middleware, owner filters, negative tests |
| React Frontend and Forms | 20 | Register/Login/Dashboard/Add/Edit, props/state/effects/router/validation, responsive layout |
| Reminder and Integration | 15 | Local time algorithm, refresh, labels, Fetch, env/proxy, deployment guide |
| AI Usage and Responsible Practices | 10 | Prompts and verification table, fictional data, limitations |
| Documentation and Presentation | 5 | README, guides, previews/capture plan, viva |
| Total | 100 | Checklist maps to rubric; final assessment by instructor only. |

## Final checklist
- [ ] Actual local or Atlas DB connection established and persistence confirmed
- [ ] All endpoints exercised in Postman with positive and negative results
- [ ] 4–6 real app screenshots: login, register, dashboard labels, add, edit, optional mobile
- [ ] README contains setup, tech/features, environment names, API endpoints and functioning sample login
- [ ] AI documentation contains three or more actual prompts and corrections/checks
- [ ] GitHub repository with client and server, no node_modules/.env
- [ ] Live app verified and link supplied; if unavailable, short local recording
- [ ] Own explanation of algorithm, tools, schema, JWT and privacy, no real data
- [ ] ZIP optional as supplementary deliverable; submit links as PDF requires.
