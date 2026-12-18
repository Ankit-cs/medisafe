# 03 — Testing and Postman

## Test levels
1. **Unit tests**: deterministic functions check date/time validation, exact reminder boundaries, priority of Taken, sorting, client form validation; backend validates hash limit, password comparison, Mongoose document checks and JWT middleware.
2. **HTTP contract tests**: same production Express routes, middleware and controllers are driven with real Fetch requests, real JWT and bcrypt, plus Mongoose document validation. A test-only in-memory adapter substitutes database operations. This proves HTTP behavior, not MongoDB persistence/indexes. No extra test dependencies.
3. **Real database integration**: optional command explicitly uses configured TEST_MONGO_URI and real Mongoose queries. Runs the same 30 HTTP checks on a separate MongoDB database. It removes the uniquely generated accounts and their medicines when finished (under normal completion).
4. **Postman**: run all endpoint requests through the actual running application.
5. **UI acceptance testing**: login/registration, protected routes, add/edit/delete, Taken and time labels, responsive view, search and filters.

Run from project root:
```bash
npm test
npm run build
```
For actual database testing, configure TEST_MONGO_URI in server/.env to a dedicated disposable test DB, then:
```bash
npm run test:integration --prefix server
```
Never point test URI at an important database.

## Postman setup
- Make sure backend is running, not just Vite.
- Open Postman, Import > file > postman/MediSafe.postman_collection.json.
- In collection Variables, baseUrl should be http://localhost:5000/api (or deployed URL ending /api).
- Open Collection Runner and select all requests in numeric order. Run once. The collection creates unique fake email A/B and temporary bearer tokens. Request 02 pre-request script refreshes them. Request 10 stores medicineId. No real credentials.
- Green status tests are expected. Inspect response body and Test Results tab. Do not export current tokens. On repeated runs the fake users remain but medicine records are removed. Use a dedicated demo/test DB.
- Save your real test result screenshot as separate evidence if allowed.

## API payload example
Register POST /api/auth/register
```json
{"name":"Demo Student","email":"student@example.test","password":"SampleOnly!2026"}
```
Response returns token and user {id, name, email}; password absent. Login POST /api/auth/login with email/password. Copy token only into local Postman Authorization tab (Bearer Token).
Add POST /api/medicines
```json
{"medicineName":"Sample A","dosage":"1 demo unit","date":"2026-12-16","time":"10:05","notes":"Fictional schedule"}
```
Use your current local date for UI testing. The collection uses a fixed date intentionally for deterministic tests. GET list same owner; PUT full five editable fields; PATCH /api/medicines/:id/taken has no body; DELETE returns no content. Status not accepted from add/edit body; new Pending, dedicated endpoint sets Taken.

## Expected test matrix
| Scenario | Expected outcome |
|---|---|
| Register new | 201, token, safe user fields |
| Duplicate email | 409 |
| Invalid form payload | 400 |
| Login correct / wrong | 200 / 401 |
| Missing, forged, expired JWT | 401 |
| Create medicine | 201, Pending |
| List by date or all dates | 200, owner-scoped and sorted |
| Get by own ID | 200 |
| Update own | 200, edited fields, stored status unchanged |
| Mark Taken / repeat | 200, status Taken both times |
| Delete own | 204 |
| Get deleted | 404 |
| Cross-user get / edit / mark / delete | 404 |
| Invalid ID | 400 |
| Future / exact due / 15 min late | Upcoming / Due Now / Missed |
| Taken overrides time | Taken |
| Empty date or filtered result | Helpful empty state |
| Invalid frontend fields | Inline validation, no request |
| Dashboard after sign out | Redirect to login |
| Refresh after creating item | Item still stored (actual MongoDB required) |

## Evidence and honest testing record
See TEST_RESULTS.md for checks actually executed in the build environment. A Postman collection is supplied, not a claim that you personally executed it. Run the collection and real DB test on your workstation/Atlas and record results yourself. When discussing AI checks, distinguish automated contract tests from real database verification.
