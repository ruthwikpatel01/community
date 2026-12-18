# FarmConnect — Agricultural Community Platform

This is the complete source of the latest FarmConnect website, including 288 crop-specific illustrative images and the image cache fix. It includes a local development adapter so the application can run on a Mac without ChatGPT Sites hosting.

## Start the website on macOS

Prerequisite: Node.js 22.13 or newer (Node.js 24 or 26 recommended).

1. Extract the ZIP file.
2. Open the `FarmConnect` folder in VS Code.
3. Open Terminal inside that folder.
4. Run:

```bash
npm start
```

5. Open **http://127.0.0.1:3000** in your browser.

No npm dependencies are required. If port 3000 is busy, run:

```bash
PORT=3001 npm start
```

Use the Farmer Login or Consumer Login buttons, then choose the respective demo login. Demo registration is also available. Use non-sensitive test credentials only.

## Project structure

- `web/index.html`: main HTML page
- `web/style.css`: responsive styling, light/dark/system themes
- `web/app.js`: marketplace, farmer and consumer dashboards, enquiries, listings, crop guide
- `web/crops.js`: 288-crop master catalog, seasons and measurement units
- `web/community.js`: community features and business tools
- `web/preferences.js`: language and theme preferences
- `web/sync.js`: synchronization with the state store
- `web/assets/`: 288 crop images, cover images and fallback asset
- `worker/index.js`: hosted server and API logic
- `drizzle/`: SQL database schema
- `scripts/build-local.mjs`: Node.js build script for local use
- `scripts/local-server.mjs`: local HTTP server and SQLite adapter
- `scripts/build.sh`: original hosted build script
- `scripts/validate-artifact.mjs`: build validation
- `data/farmconnect.sqlite`: created automatically on first local start
- `dist/`: generated output, created by the build; not included in the ZIP
- `public/`: generated static output for Vercel; not included in the ZIP

## Local storage and features

The local server binds to 127.0.0.1 only and stores demo data in SQLite. Its fixed local demo identity replaces ChatGPT Sites visitor authentication. Browser storage is also used for session and preferences. This is not production-grade multi-user authentication. Do not expose the local server publicly or use your real passwords.

The local application includes the crop marketplace, separate farmer and consumer demo login, enquiries, crop guide, business tools, community tools, language selection and theme settings. Weather needs internet access; mandi reference prices are manually entered. Payment methods can be recorded, but an online payment service is not integrated. The images are illustrative AI-generated crop references and not verified photographs of individual harvests.

The ZIP excludes private hosted user data, Git credentials, the Git repository, and generated build artifacts. The original hosting manifest is retained for reference; running npm start does not deploy or edit the published Site.

## Deploy a static demo to Vercel

The build produces a static site in `public/`, which Vercel serves using `vercel.json`. This deployment uses browser-local demo data; the authenticated cloud API in `worker/` requires the original hosting platform and is not included in this static Vercel demo.

## Other commands

```bash
npm run build
npm run check
```

Press Control+C to stop the local server.
