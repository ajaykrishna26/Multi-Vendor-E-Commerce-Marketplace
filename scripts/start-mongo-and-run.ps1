param(
    [int]$TimeoutSeconds = 60
)

$ErrorActionPreference = 'Stop'

Write-Host "Checking for Docker..." -ForegroundColor Cyan
try {
    docker --version | Out-Null
} catch {
    Write-Error "Docker is not installed or not in PATH. Please install Docker Desktop and try again."
    exit 1
}

Write-Host "Starting MongoDB via docker-compose..." -ForegroundColor Cyan
docker compose up -d mongo

Write-Host "Waiting for MongoDB to accept connections on localhost:27017..." -ForegroundColor Cyan
$start = Get-Date
while (-not (Test-NetConnection -ComputerName localhost -Port 27017).TcpTestSucceeded) {
    if (((Get-Date) - $start).TotalSeconds -gt $TimeoutSeconds) {
        Write-Error "Timed out waiting for MongoDB to become ready."
        exit 1
    }
    Start-Sleep -Seconds 1
}

Write-Host "MongoDB is ready. Running DB seed..." -ForegroundColor Green
npm --prefix backend run seed

Write-Host "Starting backend + frontend dev servers..." -ForegroundColor Green
npm run dev
