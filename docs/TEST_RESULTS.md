# Verification record — build environment

Date: 16 December 2026 (user-local date). Node 24.24.0. Sample data exclusively.

| Executed check | Result | Scope |
|---|---|---|
| npm install --prefix client/server | Success | Dependencies installed and lockfiles generated |
| npm run build | Success | Vite produced client/dist; benign library directive warnings during bundling |
| npm test: frontend | 8 passed, 0 failed | Pure time and form validation cases |
| npm test: backend | 8 passed, 0 failed | Schema + bcrypt + validation + JWT + one 30-request HTTP contract |
| Importable Postman collection via Newman runner | 27 requests, 40 assertions, 0 failed | Executed against actual Express routes with test-only in-memory model adapter |
| Headless Chromium browser smoke test | Passed | Protected redirect, login and invalid form feedback, four reminder labels, add/edit/delete, mark Taken, filter, mobile view, logout, no page errors |
| Six UI preview PNGs | Captured and visually reviewed | Actual React build, test fixture, simulated local browser clock |
| Real MongoDB integration | Not executed here | No running local MongoDB instance or provided Atlas credentials; execute test:integration on your own separate test DB |
| GitHub + live hosting | Not published | Account setup, real secrets, and links must be completed by student |

The API contract and Postman-compatible runner exercised Express, JWT, bcrypt and Mongoose validation, but used volatile in-memory model substitutes because MongoDB was unavailable in the build environment. They DO NOT verify real database connectivity, persistence, or database index creation. The UI screenshots use this same test-only harness and fictional data. The actual runtime uses real MongoDB; the adapter is only imported by test/preview files.

The actual submission should include your own Postman run against real MongoDB, screenshots from your running project, and GitHub/live URL. If hosting cannot be completed, record local operation per assignment.

## Representative improvements during verification
- Used explicit time-window limits with boundary tests instead of comparing only HH:mm text.
- Verified authorization by a second user's HTTP calls, including update, marking and deletion.
- Corrected a Postman script variable collision, re-ran all 27 requests, recorded zero failures.
- Improved mobile record layout to display every action without horizontal overflow; re-ran browser smoke test.

## Reproduce
See 03_API_TESTING.md. The Postman collection is compatible with the Newman runner (used only for external verification, not added to the application's dependencies). Production setup has only the dependencies specified in client/server package files.
