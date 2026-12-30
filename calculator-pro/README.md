# Abacus

A desktop-style calculator that runs entirely in the browser, in the spirit of the
Windows calculator. Standard, scientific and programmer modes, history, memory and 12 themes,
including marble Olympus and Hades, with no build step, server or dependencies.

**Powered by Pantheon Corp**

## Features

- **Standard** — `+ - × ÷`, percent with Windows semantics, `±`, backspace, CE/C,
  memory keys (MC, MR, M+, M-, MS), and repeating `=`.
- **Scientific** — parentheses, exponent, `sin`/`cos`/`tan` with DEG/RAD/GRAD,
  `log`, `ln`, square root, `x²`, `1/x`, `|x|`, factorial, `π`, `asin`, `acos`, `atan`,
  percent and backspace.
- **Programmer** — HEX/DEC/OCT/BIN input, 8/16/32/64-bit word size, bitwise
  `and`/`or`/`xor`/`not`, left/right shifts, and truncating division. Changing the base converts
  the number.
- **Date, resolution and measurements** — days between dates, screen aspect and PPI, and
  unit conversion in 12 categories.
- **History** — the last 100 calculations, saved in the browser; click an entry to
  restore it, or clear the panel.
- **Theme** — 12 themes: light, dark, Olympus, Hades, Nimbus, Aegean, Verde,
  Rosa, Dourado, Cobre, Ametista and Slate. The new themes use CSS marble
  veins and flecks; the choice is remembered between visits.
- **Keyboard** — digits, `.`, `+ - * /`, `^`, `%`, `(`, `)`, `!`, `Enter`/`=`,
  `Backspace`, `Delete` (CE), `Esc`, and `A`–`F` in HEX. `,` also types the decimal point.
- **Responsive** — works from 320 px wide up to desktop sizes.
- **Icon** — the app mark is the three-stick abacus in `favicon.svg`, used by the
  browser tab and the module rail.

## Run it

Open `index.html` in a browser (double-click works). Or serve the folder:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000/calculator-pro/`.

## Behavior notes

- Percent follows Windows: `200 + 10%` is 220, `200 - 10%` is 180, and a standalone
  `50%` is 0.5.
- Precedence is standard math (`2 + 3 × 4` is 14); parentheses override it.
- Programmer division truncates toward zero, and results are masked to the selected
  word size, so `255 + 1` in 8-bit mode is `0`. Values are shown unsigned.
- `±`, `√`, `|x|` and `x²` act on the last number or parenthesis.
- Each number entry is capped at 15 digits, kept exactly in the result.
- History, theme and language live in `localStorage` under `abacus.history.v1`,
  `abacus.theme` and `abacus.language`, and are per browser.
- The previous `calculator-pro.*` keys are read once and migrated to the new keys,
  so an existing install keeps its history and preferences.
- Everything is local: no network requests, no accounts, no telemetry.

## Packaged build

`Abacus-0.2.1.exe` on the [releases page](https://github.com/RegulusAnon/Abacus/releases/latest) (or `dist/Abacus.exe`
after rebuilding) is a PyInstaller
one-file launcher: it copies this folder to %LOCALAPPDATA%\Abacus and opens
index.html in the default browser, then exits.

The source readme at the project root documents the build command and the five
localised readmes.

## Tests

From this folder:

```
node --test
```

The suite covers precedence, parentheses, right-associativity, unary minus after an
exponent, percent rewriting, error cases, factorial, the programmer engine's bases,
bitwise operations, shifts, masking and errors, plus the 12-theme selector, CSS
tokens, marble pattern, app naming and storage migration. `calculator.test.js` presses
keys on the keypad logic, and `../tests-ui/` presses them on the real page.

## Files

```
index.html            app shell and layout
styles.css            layout, themes, responsive rules
app.js                page controller: builds the pads, handles events, draws
calculator.js         keypad logic, memory and history, with no DOM access
engine.js             scientific parser and evaluator
programmer.js         base conversion and BigInt bitwise engine
favicon.svg           abacus app mark
package.json          test script
test/engine.test.js   engine unit tests
test/programmer.test.js programmer unit tests
test/themes.test.js   theme selector, tokens and marble pattern
```

## Known limits

- No financial functions or free expression editing (backspace and CE only).
- Programmer mode has no memory keys.
- History is per browser and per profile; clearing site data clears it.