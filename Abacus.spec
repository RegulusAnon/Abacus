# -*- mode: python ; coding: utf-8 -*-

# Only the files the page loads; tests and the launcher source stay out of the exe.
APP_FILES = [
    'index.html', 'styles.css', 'favicon.svg', 'app.js', 'calculator.js', 'engine.js',
    'programmer.js', 'modules.js', 'conversions.js', 'i18n.js',
]


a = Analysis(
    ['calculator-pro/launcher.py'],
    pathex=[],
    binaries=[],
    datas=[('calculator-pro/' + name, 'calculator-pro') for name in APP_FILES],
    hiddenimports=[],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name='Abacus',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)