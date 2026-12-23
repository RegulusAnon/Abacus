param(
  [string]$Exe = "",
  [string]$Shot = ""
)

$project = "C:/Users/Regulus/Hephaestus-Projects/calculator-tauri"
if (-not $Shot) { $Shot = Join-Path $PSScriptRoot "tauri-frame.png" }
if (-not $Exe) {
  $candidate = Join-Path $project "src-tauri/target/release/abacus.exe"
  if (Test-Path $candidate) { $Exe = $candidate }
  else {
    $candidate = Join-Path $project "src-tauri/target/release/Abacus.exe"
    if (Test-Path $candidate) { $Exe = $candidate }
  }
}
if (-not (Test-Path $Exe)) { Write-Output "EXE_NOT_FOUND"; exit 2 }

Add-Type -Path (Join-Path $PSScriptRoot "test-release.cs") -ReferencedAssemblies "System.Drawing.dll"

$p = Start-Process -FilePath $Exe -PassThru
Start-Sleep -Seconds 8
$alive = $p.HasExited -eq $false
$title = ""
if ($alive) { $title = $p.MainWindowTitle }
$handle = if ($alive) { $p.MainWindowHandle } else { [IntPtr]::Zero }
$captured = $false
if ($handle -ne [IntPtr]::Zero) {
  $captured = [WinShot]::Capture($handle, $Shot)
}
$memoryMB = if ($alive) { [math]::Round($p.WorkingSet64 / 1MB, 1) } else { 0 }
Write-Output ("EXE=" + $Exe)
Write-Output ("ALIVE=" + $alive + " PID=" + $p.Id + " TITLE=" + $title + " HANDLE=" + $handle + " CAPTURED=" + $captured + " MEM_MB=" + $memoryMB)
if ($alive) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 1
Write-Output ("SHOT_EXISTS=" + (Test-Path $Shot))