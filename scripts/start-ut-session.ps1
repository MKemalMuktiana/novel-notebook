param(
    [string]$ParticipantCode = "P01",
    [switch]$KeepData
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $repoRoot "backend"
$frontendDir = Join-Path $repoRoot "frontend"

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$sessionDataDir = Join-Path $backendDir "data\ut-runs"
New-Item -ItemType Directory -Force -Path $sessionDataDir | Out-Null

$tempDataFile = Join-Path $sessionDataDir "$ParticipantCode-$timestamp.json"
'{"novels":[]}' | Set-Content -Path $tempDataFile -Encoding UTF8

$utWorkspaceFile = Join-Path $backendDir "data\ut-workspace.json"

Write-Host "=== Sesi Usability Testing: $ParticipantCode ==="
Write-Host "DATA_FILE bersih   : $tempDataFile"
Write-Host "UT_DATA_FILE       : $utWorkspaceFile"
Write-Host "URL Peserta        : http://localhost:5173/"
Write-Host "URL Fasilitator UT : http://localhost:5173/ut"
Write-Host "Tekan Ctrl+C untuk mengakhiri sesi."
Write-Host ""

$env:DATA_FILE = $tempDataFile
$env:UT_DATA_FILE = $utWorkspaceFile

$backendProc = Start-Process -FilePath "go" -ArgumentList "run","." -WorkingDirectory $backendDir -PassThru -NoNewWindow
$frontendProc = Start-Process -FilePath "npm" -ArgumentList "run","dev" -WorkingDirectory $frontendDir -PassThru -NoNewWindow

try {
    Wait-Process -Id $backendProc.Id, $frontendProc.Id
} finally {
    if ($backendProc -and !$backendProc.HasExited) {
        Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($frontendProc -and !$frontendProc.HasExited) {
        Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if (-not $KeepData -and (Test-Path $tempDataFile)) {
        Remove-Item $tempDataFile -Force -ErrorAction SilentlyContinue
        Write-Host "Data uji peserta sementara ($tempDataFile) telah dihapus sesuai etika privasi sesi."
    }
}
