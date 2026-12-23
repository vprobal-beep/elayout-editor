# eLayout Editor prototype

React, TypeScript and Vite source for the current editor preview.

## Run locally

Install Node.js 20 or newer, then run:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run `npm run build`; it creates `dist/`.

## Upload to GitHub

Create an empty GitHub repository. On its **Add file → Upload files** screen, upload the **contents of this folder** (including `src`, `index.html`, `package.json`, and `package-lock.json`), then commit. Do not upload the ZIP as a single file. GitHub's web uploader may require you to drag the folder or select its files; check that `src/main.tsx` is visible in the repository afterward.

Alternatively, from this folder:

```bash
git init
git add .
git commit -m "Add eLayout Editor prototype"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## Publish through Cloudflare Pages

1. In Cloudflare, open **Workers & Pages → Create application → Pages → Import an existing Git repository** and connect GitHub.
2. Select the repository and production branch `main`.
3. Use **React (Vite)** if a preset is requested, **Build command:** `npm run build`, **Build output directory:** `dist`, and leave the root directory at the repository root.
4. Save and deploy. Cloudflare will provide a `*.pages.dev` URL and redeploy when you push changes to `main`.

This is a frontend prototype. Its sample content and interactions are held in the browser, without a production backend or shared persistence.
