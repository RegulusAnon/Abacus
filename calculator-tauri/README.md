# Abacus (Tauri)

Native desktop build of Abacus: Tauri 2 on Rust, using the Windows WebView2
runtime in one real OS window. No bundled Chromium, no Node runtime at execution time.

The interface is the same frontend as the web app (`frontend/`), and the calculation
engines are unchanged. `frontend/` is a copy: change `calculator-pro/` and run
`python3 scripts/build-pages.py` from the repository root.

## Run

Release package:

    release/Abacus-tauri-0.2.0-win64.zip   (still 0.2.0, without the 0.2.1 corrections)

It contains `Abacus-tauri-0.2.0.exe`, `WebView2Loader.dll` and `abacus_lib.dll`.
Keep them in the same folder and run the exe. A local build is also available:

    src-tauri/target/release/abacus.exe

It opens a single native window (about 430x700, minimum 320x520, resizable, centered)
titled Abacus. Everything is local: no network calls, no account, no telemetry. History,
theme and language live in the webview's localStorage, with migration from the old
`calculator-pro.*` keys.

Requirements: Windows 10/11 with WebView2 (included in Windows 11). The exe is not
code-signed, so SmartScreen may warn on first run.

## Build

Toolchain used for this build: Rust stable `x86_64-pc-windows-gnu` 1.100.1 with
MinGW-w64 GCC 16.2.0 (UCRT). An MSVC toolchain also works if you prefer.

    # from calculator-tauri
    export PATH="$HOME/mingw64/bin:$HOME/.cargo/bin:$PATH"
    cd src-tauri
    cargo build --release

Output: `src-tauri/target/release/abacus.exe`.

For an installer or bundled artifacts, install the Tauri CLI and run
`npx tauri build --release` (NSIS target is configured).

Release profile: LTO, `opt-level = "s"`, `panic = "abort"`, `strip = true`.

## Icons

The app mark is the three-stick abacus in `frontend/favicon.svg`. The bundle icons
under `src-tauri/icons/` are rasterized from that SVG at 32, 48, 128, 256 and 512 px
plus `icon.ico` for the Windows shell.

## Verify the build

    powershell -File test-release.ps1

The script starts the exe, waits, reports the process id, window title, memory usage,
captures the window with PrintWindow, and closes it. A non-blank capture containing the
keypad colors proves the frontend and its JavaScript loaded inside the webview.

## Structure

    frontend/            the app (index.html, styles.css, app.js, engines, favicon)
    src-tauri/           Rust: Cargo.toml, build.rs, src/lib.rs, src/main.rs,
                         tauri.conf.json, capabilities/, icons/
    test-release.ps1     launch/window/screenshot check

## Known limits

- No auto-update and no code signing.
- Interaction inside the webview is not driven by UI automation; verification covers
  window creation, memory, rendered pixels, and the frontend's own test suite.
- Requires WebView2; on fresh Windows images without it, install the Evergreen runtime.