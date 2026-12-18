# MediSafe: Swagger/OpenAPI add-on

This is an additive documentation update for the original MediSafe MERN capstone. It uses Swagger UI with a manually authored OpenAPI 3.0.3 description of all nine existing operations. It does not add new medicine features or change authorization, controllers, database data, application configuration, or any existing files. No secrets are included.

## 1. Copy the one source file

Copy `server/src/openapi.js` from this ZIP into the same location inside your existing MediSafe-Capstone project. Do not replace the entire server folder.

## 2. Install Swagger UI

From the project root in the VS Code PowerShell terminal:

```powershell
npm install --prefix server swagger-ui-express
npm audit --prefix server
```

Do not force-upgrade packages; review audit results first. Commit the updated server/package.json and server/package-lock.json with the code.

## 3. Register the documentation routes

Open your existing `server/src/app.js`.

Add these imports near the other imports:

```js
import swaggerUi from 'swagger-ui-express';
import openApi from './openapi.js';
```

Inside `createApp()`, insert the following directly after the express.json middleware and BEFORE the generic /api 404 route or SPA fallback:

```js
app.get('/api/openapi.json', (_req, res) => res.json(openApi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApi, {
  customSiteTitle: 'MediSafe API Documentation',
  swaggerOptions: { persistAuthorization: false, validatorUrl: null }
}));
```

Leave all existing routes and middleware unchanged.

## 4. Test locally

Keep your working local MongoDB URI and JWT secret in server/.env. From the project root:

```powershell
npm run dev --prefix server
```

Open http://localhost:5000/api-docs/ (use the backend port shown in your terminal if different). Open http://localhost:5000/api/openapi.json to view the machine-readable JSON.

Use fictional data only:
1. Expand GET /health, click Try it out, and Execute; expect 200.
2. Register a new fictional user or log in as a dedicated fictional demo user.
3. Copy the returned token, click Authorize, paste the JWT without the word Bearer, then Authorize.
4. Test POST /medicines with a sample name, sample dosage, date and 24-hour time.
5. Copy the returned _id for GET/PUT/PATCH/DELETE operations. PATCH /medicines/{id}/taken has no body.
6. Test access with no JWT and with another fictional account; expect 401 and 404 respectively.
7. Log out of Swagger's Authorize dialog after testing. Do not capture real passwords or JWTs.
8. Run the original Postman collection as well; Swagger is supplemental, not a replacement.

## 5. Push and redeploy after local verification

Keep your current successful Render startup and database variables unchanged until the original deployment cleanup is completed separately.

```powershell
git status
git add server/src/openapi.js server/src/app.js server/package.json server/package-lock.json
git commit -m "Document MediSafe REST API with Swagger OpenAPI"
git push origin main
```

Use Render's auto-deploy or Manual Deploy > Deploy latest commit. Wait for a successful deploy. Then test:
- https://medisafe-mern-capstone.onrender.com/api-docs/
- https://medisafe-mern-capstone.onrender.com/api/openapi.json

Add the working Swagger links to README.md only after verification. Never commit .env or node_modules. The public Swagger UI is acceptable for this fictional academic demo; actual protected endpoints continue to require a JWT. Do not enter actual personal or health data.

## Verification scope

This add-on is based on the original delivered capstone code. It does not change that code's request schemas or responses. The specification was checked against the original route/controller files; it has not been exercised on your Windows machine, current GitHub version, or Render service. Local dependency installation and end-to-end tests are still required.
