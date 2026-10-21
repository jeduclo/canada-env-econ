# One-time setup on Windows. Run from the project folder in PowerShell:
#   powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
$ErrorActionPreference = "Stop"

function Need($cmd, $wingetId) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
    Write-Host "Installing $wingetId ..." -ForegroundColor Cyan
    winget install --id $wingetId -e --accept-source-agreements --accept-package-agreements
    Write-Host "Close and reopen PowerShell, then run this script again." -ForegroundColor Yellow
    exit 1
  }
}

Need node "OpenJS.NodeJS.LTS"
Need git "Git.Git"
Need py "Python.Python.3.12"

Write-Host "Node $(node -v), npm $(npm -v)" -ForegroundColor Green
npm install

Write-Host "Creating Python environment for the data pipeline ..." -ForegroundColor Cyan
py -3 -m venv data-pipeline\.venv
data-pipeline\.venv\Scripts\python.exe -m pip install --upgrade pip
data-pipeline\.venv\Scripts\python.exe -m pip install -r data-pipeline\requirements.txt

Write-Host "Downloading Our World in Data files and rebuilding data ..." -ForegroundColor Cyan
data-pipeline\.venv\Scripts\python.exe data-pipeline\fetch_owid.py
data-pipeline\.venv\Scripts\python.exe data-pipeline\build.py

Write-Host "`nAll set. Start the site with:  npm run dev   then open http://localhost:3000" -ForegroundColor Green
