# GWH Petition Signature App

This version stores signatures on the server instead of in each visitor's browser.
For Vercel, signatures are stored in MongoDB Atlas through serverless API routes.

## Project Files

```text
signature.html
api/signatures.js
api/signatures/count.js
api/signatures/admin.js
lib/http.js
lib/mongo.js
lib/signature-store.js
package.json
vercel.json
.gitignore
```

`server.js` is only a local/Render fallback. Vercel uses the `api/` folder.

## Deploy To Vercel

Upload/push the project to GitHub, then import it in Vercel.

Use these Vercel environment variables:

```text
ADMIN_PASSWORD=your-private-password
MONGODB_URI=mongodb+srv://...
MONGODB_DB=gwh_petition
MONGODB_COLLECTION=signatures
```

Only `ADMIN_PASSWORD` and `MONGODB_URI` are required. `MONGODB_DB` and `MONGODB_COLLECTION` are optional defaults.

Vercel does not need a real build step for this project. If Vercel asks for a build command, use `npm run build` or leave it empty. The API functions install dependencies from `package.json`.

## Run Locally With Node Fallback

Install Node.js 18 or newer.

Install dependencies once:

```bash
npm install
```

PowerShell:

```powershell
$env:ADMIN_PASSWORD="your-private-password"
$env:MONGODB_URI="mongodb+srv://..."
npm start
```

Command Prompt:

```bat
set ADMIN_PASSWORD=your-private-password
set MONGODB_URI=mongodb+srv://...
npm start
```

macOS/Linux:

```bash
ADMIN_PASSWORD="your-private-password" MONGODB_URI="mongodb+srv://..." npm start
```

Open:

```text
http://localhost:3000
```
