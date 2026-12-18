# 01 — Setup on Windows or any desktop

## Step A — Install/check required software
1. Install Node.js 22 LTS or compatible later version, VS Code and Postman. Git is needed to publish.
2. Choose MongoDB Atlas (cloud, recommended for deployment) or MongoDB Community Server (local, convenient for college lab). Compass is optional for visually inspecting collections.
3. In a new terminal check `node -v`, `npm -v`, `git --version`. If PowerShell blocks npm scripts, use Command Prompt terminal or `npm.cmd`, rather than disabling machine security.

## Step B — Extract and install
Right-click the ZIP > Extract All. Open the extracted project folder in VS Code. Ensure Explorer shows README.md, client and server directly beneath the root. Open Terminal > New Terminal.

```bash
npm run install:all
```

For lockfile-based installation, run `npm ci --prefix client --include=dev` and `npm ci --prefix server`. No need to install nodemon globally: Node's built-in --watch flag restarts the server in development.

## Step C — Connect a database
**Option 1: Local MongoDB**
- Install Community Server and start its Windows service (Services app > MongoDB Server > Start if stopped).
- Compass: connect to `mongodb://127.0.0.1:27017`. This is a local connection example.
- Create `server/.env` (not .env.txt) by copying the template. Set MONGO_URI to your local URL with the database name /medisafe, e.g. `mongodb://127.0.0.1:27017/medisafe`.
- MongoDB creates the collections on first write. Compass is a GUI; installing Compass alone does not start a MongoDB server.

**Option 2: MongoDB Atlas**
- Create a project and an available free/small cluster. Create a database user with access to only the demo database and a strong password.
- Add your current public IP to the project's Network Access list. If hosting, also allow your host's documented outbound IP ranges; do not open all IPs permanently.
- In Connect > Drivers select Node.js and copy the connection string. Replace placeholders with your database username/password and specify database `medisafe` before query options. URL-encode special characters in the password.
- Paste URI privately in server/.env. Never share it in screenshots, AI prompts, README or GitHub.

## Step D — Set environment
Copy template in VS Code or in Windows Command Prompt:
```cmd
copy server\.env.example server\.env
copy client\.env.example client\.env
```
On macOS/Linux use cp instead. Open the two new files. Set the MongoDB URI, generate JWT_SECRET as shown in README, keep local PORT 5000 and CLIENT_URL http://localhost:5173, and leave VITE_API_URL as /api.
For a separate test DB set TEST_MONGO_URI to another name, e.g. medisafe_test. Do not copy production/test secrets into Git.

## Step E — Run
Terminal 1, from project root: `npm run dev --prefix server`. Wait for "MongoDB connected" and "Server listening on port 5000". If startup fails, check the database and secret first.
Terminal 2: `npm run dev --prefix client`. Open the displayed Vite URL (normally http://localhost:5173). If Vite selected a different port, use the printed URL; proxy still points to server 5000. 
Terminal 3, optional: `npm run seed --prefix server`. Use the sample login from README. To create your own fictional user, click Create an account.

## Step F — Verify
- Open /api/health via the API port. This checks that the server responds; use a successful register/add/list to verify MongoDB.
- Login, create a fictional item, refresh and verify it persists. Inspect users and medicines in Compass; password must be a bcrypt hash, medicine user must be an ObjectId.
- Add an entry scheduled now, one 30 minutes ago and another later today. Check dashboard labels; mark one Taken.
- Register a second fictitious user; it must see none of the first user's records.
- Log out; visiting /dashboard must redirect to login.

## Troubleshooting
| Issue | What to check |
|---|---|
| npm not recognized | Node installation and PATH; reopen terminal. |
| URI missing | Correct server/.env; run through npm --prefix server so dotenv uses server directory. |
| Server selection timeout / SRV error | Atlas network access, cluster ready, URI/password encoding, DNS/network; if college Wi-Fi blocks Atlas try local MongoDB. |
| ECONNREFUSED 127.0.0.1:27017 | Local MongoDB service not running. |
| 5000 already in use | Stop previous app or change server PORT and Vite proxy target together. |
| Vite fetch fails | Backend running? Check terminal log and /api/health; use relative /api when proxy active. |
| Login invalid | Register or run seed; verify same database. |
| No demo labels | Relative clock and midnight affect sample dates; add samples for today, refresh. |
| bcrypt install failure | Use supported Node LTS and normal npm install; check native build requirements. |
| Session expired | Sign in again; tokens automatically expire after two hours. |
