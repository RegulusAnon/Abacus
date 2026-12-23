$ErrorActionPreference = 'Stop'

$proc = Get-Process abacus -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $proc) {
  Write-Output 'NO_APP_RUNNING'
  exit 1
}

Add-Type -Path (Join-Path $PSScriptRoot 'test-release.cs') -ReferencedAssemblies 'System.Drawing.dll'

$out = Join-Path $PSScriptRoot 'tauri-frame.png'
$ok = [WinShot]::Capture($proc.MainWindowHandle, $out)
if (-not $ok) {
  Write-Output 'CAPTURE_FAILED'
  exit 1
}

$bytes = (Get-Item -LiteralPath $out).Length
Write-Output ("captured pid={0} bytes={1}" -f $proc.Id, $bytes)