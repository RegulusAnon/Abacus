# Changelog

## 0.2.1 — 2026-12-30

Corrections:

- `±` pressed twice no longer drops the operator (`8 × 5 ± ± =` gave 3, now 40).
- `±`, `√` and `|x|` act on the last number or parenthesis, not the whole expression, and
  `√` and `|x|` update the display at once. `5 ± x²` is 25.
- Changing the base converts the number (255 becomes FF) instead of rereading its digits.
- Results keep 15 digits, and full precision between operations.
- `=` repeats the last operation, open parentheses close on their own, and `π 2` and
  `(2) 3` multiply.
- HEX accepts `A`–`F` from the keyboard, BIN accepts every bit of the word size, and an
  operator can replace AND, OR or XOR.
- `Enter` activates a focused button. Settings keep the focus inside.
- Damaged saved history no longer stops the app from starting.
- 12 months are 1 year in the converter, and an empty value is not read as 0.

Improvements:

- Added MS, and CE in programmer mode. `Delete` clears the entry and `,` types the decimal.
- Numbers use the language's separators, and errors are translated.
- Completed the 13 partial translations, rewrote Azerbaijani, Turkmen, Mongolian and
  Armenian, and split Chinese into Simplified and Traditional.
- The module button no longer covers keys on narrow screens, and every keypad fits the
  430 × 700 native window.
- The keypad logic moved to `calculator.js`, which has no DOM access, with tests that press
  keys; `tests-ui/` presses them in a real browser. GitHub Actions runs both.
- `scripts/build-pages.py` also copies the app to the Tauri frontend.
- The checksum of `release/README.txt` is valid again.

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
