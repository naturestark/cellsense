# CellSense — Free Static Deployment Guide (GitHub Pages)

CellSense is a 100% static frontend application requiring zero backend servers, databases, or paid API keys.

## Why GitHub Pages Works Out of the Box
1. `vite.config.ts` sets `base: './'` so all JS, CSS, and SVG assets resolve cleanly on both `https://<user>.github.io/<repo>/` and custom domains.
2. `src/hooks/useNavigation.ts` uses URL hash routing (`#dashboard`, `#dataset-explorer`, etc.), ensuring browser refreshes never produce 404 errors on static hosts.
3. `.github/workflows/deploy-gh-pages.yml` automatically runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and publishes `dist/` on every push to `main`.

## Step-by-Step GitHub Publication
1. Create a public GitHub repository (e.g., `cellsense`).
2. Push this project folder to the `main` branch (`git init`, `git add .`, `git commit -m "Initial CellSense v1.0 release"`, `git push -u origin main`).
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Wait for the **Deploy CellSense to GitHub Pages** workflow to succeed; GitHub will publish the live URL under the `deploy` job.
