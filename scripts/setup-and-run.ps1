# Setup and run backend + frontend (Windows PowerShell)
# Usage: Open PowerShell as Administrator and run: ./scripts/setup-and-run.ps1

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition

Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
Set-Location (Join-Path $root 'backend')
npm install

Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
Set-Location (Join-Path $root 'backend/frontend')
npm install

Write-Host "Starting both dev servers..." -ForegroundColor Green
Set-Location (Join-Path $root 'backend')
# Use the dev:all script which runs concurrently (backend + frontend)
npm run dev:all
