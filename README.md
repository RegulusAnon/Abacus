# Abacus 0.2.1

Abacus is a desktop-style calculator that runs entirely in the browser: standard,
scientific and programmer modes, history, memory and 12 themes, including white
marble Olympus and black marble Hades. No build step, no server, no dependencies,
no account, no telemetry.

**Powered by Pantheon Corp**

## GitHub Pages

The web app is also published at https://regulusanon.github.io/Abacus/ (Abacus 0.2.1).
Open it directly in a browser; no install or launcher is needed. The same site includes a
[Readmes](https://regulusanon.github.io/Abacus/readmes/) section with documentation in
English, Portuguese (Brazil), Español, Français and Русский.

## Repository layout

- `calculator-pro/` — web app: `index.html`, `styles.css`, `app.js`, engines,
  `launcher.py`, tests and the project README.
- `calculator-tauri/` — native Tauri 2 desktop build (Rust + WebView2) with the same
  frontend, copied from `calculator-pro/`.
- `tests-ui/` — browser tests that press the keys and read the display.
- `Abacus.spec` — PyInstaller specification for the Windows launcher.
- `release/` — Windows artifacts and checksums. They are still the 0.2.0 build,
  without the 0.2.1 corrections, until a new release is published.

## Run the packaged version

1. Extract `release/Abacus-0.2.0-win64.zip` anywhere on Windows 10/11.
2. Double-click `Abacus.exe`.
3. The app opens in your default browser.

The exe is a launcher: on first run (and whenever the bundled version changes) it
copies the app to `%LOCALAPPDATA%\Abacus` and opens `file:///.../index.html`. It
then exits; the app stays on disk and keeps working without the exe.

Requirements: Windows 10/11 (64-bit) and a modern browser.

If Windows shows a SmartScreen prompt: More info → Run anyway. If the file came from
the internet, you can also right-click → Properties → Unblock.

## Run the web version

Open `calculator-pro/index.html` in a browser (double-click works). Or serve the
folder:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000/calculator-pro/`.

## Run the native Tauri build

The release includes `release/Abacus-tauri-0.2.0-win64.zip`, containing
`Abacus-tauri-0.2.0.exe`, `WebView2Loader.dll` and `abacus_lib.dll`. Extract them
into the same folder and run the exe; it opens a native Tauri window using WebView2.
To build it:

```
cd calculator-tauri/src-tauri
cargo build --release
```

Output: `src-tauri/target/release/abacus.exe`. Requirements: Windows 10/11 with
WebView2 (included in Windows 11) and a Rust toolchain. The exe is not code-signed,
so SmartScreen may warn.

## Features

- **Standard** — `+ - × ÷`, percent with Windows semantics, `±`, backspace, CE/C,
  memory keys (MC, MR, M+, M-, MS), and repeating `=`.
- **Scientific** — parentheses, exponent, `sin`/`cos`/`tan` in DEG/RAD/GRAD,
  `log`, `ln`, square root, `x²`, `1/x`, `|x|`, factorial, `π`, `asin`, `acos`,
  `atan`, percent and backspace.
- **Programmer** — HEX/DEC/OCT/BIN input, 8/16/32/64-bit word size, bitwise
  `and`/`or`/`xor`/`not`, left/right shifts, and truncating division. Changing the base
  converts the number.
- **Date, resolution and measurements** — days between dates, screen aspect and PPI,
  and unit conversion in 12 categories.
- **Languages** — 18, with each language's number separators.
- **History** — the last 100 calculations, saved in the browser; click an entry to
  restore it, or clear the panel.
- **Theme** — 12 themes: light, dark, Olympus, Hades, Nimbus, Aegean, Verde, Rosa,
  Dourado, Cobre, Ametista and Slate. Olympus and Hades use CSS marble veins and
  flecks; the choice is remembered between visits.
- **Keyboard** — digits, `.`, `+ - * /`, `^`, `%`, `(`, `)`, `!`, `Enter`/`=`,
  `Backspace`, `Delete` (CE), `Esc`, and `A`–`F` in HEX. `,` also types the decimal point.
- **Responsive** — works from 320 px wide up to desktop sizes.
- **Icon** — the three-stick abacus in `favicon.svg`, used by the browser tab and
  the module rail.

## Behavior notes

- 200 + 10% = 220; 200 - 10% = 180; a standalone 50% = 0.5.
- 2 + 3 × 4 = 14; parentheses override precedence.
- Programmer division truncates toward zero, and results are masked to the word size
  (255 + 1 in 8-bit mode is 0). Values are shown unsigned: -5 in 8 bits is 251.
- `±`, `√`, `|x|` and `x²` act on the last number or parenthesis: `5 ± x²` is 25.
- A second `=` repeats the last operation; open parentheses close on their own.
- 15 digits per number entry, kept exactly in the result.
- History lives in `localStorage` under `abacus.history.v1`, per browser/profile.
  The old `calculator-pro.*` keys are read once and migrated.
- Everything is local: no network requests.

## Rebuild from source

Requires Python 3.14 with PyInstaller and Node.js for the web tests.

```
cd calculator-pro
node --test
cd ../tests-ui
npm install
npx playwright install chromium
npm test
cd ..
python3 scripts/build-pages.py
python3 -m PyInstaller Abacus.spec --noconfirm --clean --distpath dist --workpath build-abacus
```

Output: `dist/Abacus.exe`. For the native build, see the Tauri section above.

`calculator-pro/` is the only source of the app: `scripts/build-pages.py` copies it to
`docs/` and to the Tauri frontend. The unit tests cover the engines, the keypad logic,
conversions, translations and themes; the browser tests use the real page.

## Known limitations

- No financial functions or free expression editing (backspace and CE only).
- Programmer mode has no memory keys.
- History is per browser/profile; clearing site data clears it.
- The exe is not code-signed and there is no auto-update, so SmartScreen or antivirus may warn.
- In a very short browser window the keypad needs scrolling.