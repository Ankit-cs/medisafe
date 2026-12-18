# 04 — GitHub, MongoDB Atlas and free hosting

## A. Upload your project to GitHub
1. Create a new GitHub repository e.g. medisafe-mern-capstone (no real data or credentials).
2. Confirm root .gitignore exists and excludes .env, node_modules, dist. Use `git status --ignored` and review files before committing.
3. In VS Code terminal at the root:
```bash
git init
git add .
git status
git commit -m "Build MediSafe MERN capstone"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```
If you prefer VS Code Source Control > Publish to GitHub, use that instead, but first inspect staged files. Never add real .env. If a secret was committed, rotate it and remove it from history; deleting current file alone is insufficient. Copy your repo link into README and submission.

## B. Atlas
Follow 01_SETUP.md to create Atlas cluster/database user and private connection URI. Use a dedicated sample database. Atlas access must include the app host's outbound addresses; obtain them from host docs/dashboard and restrict access to those ranges and your own IP if needed. Do not expose the database broadly. Database user and Atlas web login are distinct.

## C. Render single Web Service
The project is intentionally a single deployable service: React compiled to client/dist, Express serves it alongside /api. Relative VITE_API_URL avoids a second host URL. Render's docs describe free web services for previews/testing; plans, limits, UI and availability may change. Select free only if available, and check billing limits.

1. Sign in to Render and choose New > Web Service. Connect your GitHub repo. Select Node, branch main and leave Root Directory empty (repository root).
2. Build command:
```bash
npm ci --prefix server && npm ci --prefix client --include=dev && npm run build
```
3. Start command:
```bash
npm start
```
4. Set environment variables in the private settings:
   - MONGO_URI: your Atlas connection string
   - JWT_SECRET: your generated 32+ character secret
   - NODE_ENV: production
   - VITE_API_URL: /api
   - CLIENT_URL: your service's HTTPS origin (update once you know it)
   - Do not override PORT; Render provides it.
5. Select a supported Node runtime (22 or newer) and available Free plan. Health check path: /api/health. Deploy. From logs confirm MongoDB connected and Server listening.
6. Open assigned HTTPS URL. Register a new fictional account, verify protected dashboard and CRUD. For evaluator login either create a dedicated fictional evaluator account through UI, or seed the same demo account from your local terminal pointed to the same Atlas sample database, then restore your local MONGO_URI. Seed resets only demo account; use sample data only.
7. Verify /api/health, refresh /dashboard and /medicines/:id/edit (SPA fallback), login and two-user authorization. Free hosts can sleep or have slow cold starts.
8. Add actual live URL and a sample test login to README after confirming it works. Shared demo credentials are intentionally public sample credentials; never use private or real data. Keep the signing/database secrets private.

## D. If deployment unavailable
The PDF permits a short screen recording of the local app as fallback. Start both local terminals and record VS Code project structure, login/registration, dashboard labels, CRUD/mark as Taken, logout, and Postman test results. Use only fictional data; hide .env and bearer values. Upload recording via the submission method your coordinator accepts. Supply GitHub URL even when no live link is possible.

## Official references
- Render: https://render.com/docs/deploy-node-express-app
- Render free plans and limitations: https://render.com/docs/free
- Render Web Services: https://render.com/docs/web-services
- Atlas connection troubleshooting: https://www.mongodb.com/docs/atlas/troubleshoot-connection/
