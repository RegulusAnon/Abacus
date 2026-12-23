$exe = Join-Path $PSScriptRoot "src-tauri/target/release/abacus.exe"
if (-not (Test-Path $exe)) {
  Write-Output "EXE_NOT_FOUND"
  exit 2
}

$p = Get-Process -Name abacus -ErrorAction SilentlyContinue | Select-Object -First 1
if ($p) {
  Write-Output ("ALREADY_RUNNING PID=" + $p.Id + " TITLE=" + $p.MainWindowTitle)
} else {
  $p = Start-Process -FilePath $exe -PassThru
  Start-Sleep -Seconds 7
  Write-Output ("LAUNCHED PID=" + $p.Id + " ALIVE=" + (-not $p.HasExited) + " TITLE=" + $p.MainWindowTitle + " MEM_MB=" + [math]::Round($p.WorkingSet64 / 1MB, 1))
}

(New-Object -ComObject WScript.Shell).AppActivate("Abacus") | Out-Null