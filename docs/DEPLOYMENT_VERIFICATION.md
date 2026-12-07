# CellSense — Deployment Verification & GitHub Pages Guide (Task 012)

> **Deployment Status:** **Prepared & Audited — Not Yet Deployed Live.** This sandbox environment has no GitHub credentials or outbound network access, so CellSense has not been pushed to a live URL. Do not treat the app as live until you complete the publishing steps below and verify your live GitHub Pages URL.

## 1. Static Configuration Audit

| Configuration Item | Checked File | Status | Findings |
| :--- | :--- | :---: | :--- |
| **Vite Base Path** | `vite.config.ts` | **PASS** | `base: './'` enables zero-config relative asset loading under any GitHub Pages subpath (`https://<user>.github.io/<repo>/`). |
| **Case-Sensitive Filenames** | All 122 TS/TSX files | **PASS** | 0 case-sensitive import mismatches (safe for Linux CI & GitHub Pages). |
| **Client-Side Routing & Refresh** | `src/hooks/useNavigation.ts`, `src/App.tsx` | **PASS** | Uses React in-memory / hash-safe state routing rather than History API subpaths, avoiding 404 errors on browser refresh under GitHub Pages. |
| **GitHub Actions Workflow** | `.github/workflows/deploy-gh-pages.yml` | **FIXED & PASS** | Updated in Task 012 to run `npm ci` when `package-lock.json` exists and fall back to `npm install` otherwise, preventing first-push failure. Runs `typecheck`, `test`, `build`, and `deploy-pages@v4`. |
| **Zero Paid / External Dependencies** | `package.json`, `src/` | **PASS** | 100% static client-side bundle; zero backend servers or paid APIs required. |

## 2. Step-by-Step GitHub Pages Publishing Instructions

1. Extract the repository and run a local verification pass:
   ```bash
   npm install
   npm run typecheck
   npm test
   npm run build
   ```
2. Commit `package-lock.json` along with the repository to a new public GitHub repository on the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial release: CellSense v1.4"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Wait for the **Deploy CellSense to GitHub Pages** workflow in the **Actions** tab to turn green.
5. Open your live URL (`https://<your-username>.github.io/<your-repo>/`), refresh the page, test CSV upload, and verify the Data Centre Simulator works cleanly.
