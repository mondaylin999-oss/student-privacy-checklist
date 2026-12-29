# Student Privacy Checklist

Local prototype for **CODEX Buildathon 2027**, Cybersecurity & Digital Safety track.

A student walks through a seeded privacy audit, marks items done, adds a personal item, and sees a weighted privacy score. All data stays in this folder. No paid API key is required.

This package is local project packaging only. It does not register, submit, or pay for anything on Unstop.

## Layout

```
16-codex-student-privacy-checklist/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
```

## Requirements

- Node.js 18 or newer
- npm

## Run

From the folder that contains this README:

```bash
cd 16-codex-student-privacy-checklist
npm install
npm start
```

There is no separate build step. The server serves the frontend from `public/`.

Open:

- URL: http://127.0.0.1:3016
- Port: **3016**

To use another port:

```bash
PORT=4016 npm start
```

## Demo workflow

1. Open the page. The seeded student is Asha Mehta, with 14 checklist items.
2. Filter by category or risk.
3. Mark **Turn on two-factor login for campus email** as done. The privacy score updates.
4. Add a personal item, for example a shared lab PC login.
5. Use **Reset demo data** to restore `data/seed.json`.

Progress is saved in `data/runtime.json`, which is created on first start.

## Seeded data

`data/seed.json` holds the fictional student profile and checklist. Names and campus details are demo-only.

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/student-privacy-checklist/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.
