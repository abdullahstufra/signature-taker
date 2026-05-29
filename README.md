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

## Datenschutz- Und Einwilligungshinweise

Diese Hinweise sind die Textgrundlage für die Checkbox im Formular. Vor Veröffentlichung muss die Kontaktangabe ersetzt werden.

**Zweck:** Diese Seite sammelt Unterschriften von Bewohnerinnen und Bewohnern der Fritz-Tarnow-Straße 21 für eine gemeinsame Beschwerde wegen wiederholtem Paketdiebstahl im Eingangsbereich.

**Gespeicherte Daten:** Vollständiger Name, Wohnungsnummer, Datum der Unterzeichnung, handschriftliche digitale Unterschrift als Bild, Zeitpunkt der Einreichung und Bestätigung der Einwilligung.

**Rechtsgrundlage:** Die Verarbeitung erfolgt auf Grundlage der Einwilligung gemäß Art. 6 Abs. 1 lit. a DSGVO. Die Teilnahme ist freiwillig.

**Empfänger:** Die Daten sind nicht öffentlich sichtbar. Der Organisator kann die vollständige Liste als geschütztes PDF exportieren und an die GWH Hausverwaltung senden. Technisch werden die Daten über Vercel verarbeitet und in MongoDB Atlas gespeichert.

**Speicherdauer:** Die Daten sollen nur so lange gespeichert werden, wie sie für die Beschwerde und eine angemessene Nachverfolgung erforderlich sind, höchstens jedoch 6 Monate nach Abschluss der Angelegenheit, sofern keine zwingenden Gründe für eine längere Aufbewahrung bestehen.

**Widerruf und Rechte:** Unterzeichnende können ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen. Sie haben im Rahmen der DSGVO insbesondere Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Beschwerde bei einer Datenschutzaufsichtsbehörde.

**Kontakt:** Verantwortlich ist der Organisator der Bewohnerbeschwerde Fritz-Tarnow-Straße 21. Kontakt für Datenschutzanfragen: `abdullahmuhammad.live@gmail.com`.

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
