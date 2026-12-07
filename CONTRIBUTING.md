# Contributing to CellSense

Thank you for your interest in contributing to **CellSense**, an open educational research prototype bridging Applied Chemistry and Information Technology.

## Core Engineering & Scientific Principles

1. **Zero-Cost Client-Side Operation:** Keep all web analytics browser-native. Do not introduce paid APIs, cloud backends, or proprietary runtime dependencies.
2. **Scientific Integrity:** Never fabricate dataset measurements, accuracy scores, or synthetic research findings. Clearly label measured, calculated, predicted, and simulated values.
3. **Leakage-Free Machine Learning:** All battery ML features must preserve chronological or battery-wise holdout splits—never randomly shuffle cycles of the same cell across train and test sets.
4. **Non-Destructive Data Handling:** Validation and anomaly detection must flag issues without silently mutating or deleting original uploaded rows.
5. **TypeScript Strict Mode:** Keep `tsc --noEmit` clean with zero `any` casts or `@ts-ignore` directives.

## Development Workflow

1. Fork the repository and create a descriptive feature branch (`git checkout -b fix/ups-edge-case`).
2. Install dependencies: `npm install`
3. Verify strict types and tests before opening a pull request:
   ```bash
   npm run typecheck
   npm test
   npm run build
   python3 -m unittest discover -s python/tests -v
   ```
4. Document any formula or methodology changes in `docs/SCIENTIFIC_VALIDATION.md` and `docs/research/SCIENTIFIC_METHODOLOGY.md`.
5. Do **not** commit private datasets, third-party `.mat` archives, or `.env` files.
