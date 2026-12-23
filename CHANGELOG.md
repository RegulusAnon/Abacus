# Changelog

## Unreleased

- Added the GitHub Pages deployment: the web app runs directly in the browser at
  https://regulusanon.github.io/Abacus/ and includes a Readmes section with the
  documentation in English, Português (Brasil), Español, Français and Русский.
- Added `scripts/build-pages.py`, which rebuilds the Pages site from `calculator-pro/`
  and the root READMEs. The site is published from the `/docs` folder; the root URL
  serves the web app and `/readmes/` serves the README hub.

## 0.2.0 — 2026-12-23

- Rebranded Calculator Pro as Abacus across the web app, PyInstaller launcher and
  Tauri desktop build.
- Added 12 themes, including white marble Olympus and black marble Hades, with
  persisted selection and migration from the old `calculator-pro.*` storage keys.
- Rebuilt the native Tauri 2 app with the Abacus name, icon and release test.
- Rebuilt the PyInstaller `Abacus.exe` launcher and the `Abacus-0.2.0-win64.zip` package.
- Added naming, storage-key and migration tests; the suite is at 77 passing tests.
- Added multilingual READMEs, this changelog and release checksums.