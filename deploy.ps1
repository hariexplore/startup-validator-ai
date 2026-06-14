Write-Host "Deploying Startup Validator AI..." -ForegroundColor Cyan

if (-not (Test-Path ".env")) {
    Write-Host ".env file not found. Copy .env.example and fill in your API keys." -ForegroundColor Red
    exit 1
}

docker compose down --remove-orphans
docker compose build --no-cache
docker compose up -d

Write-Host ""
Write-Host "Startup Validator AI deployed!" -ForegroundColor Green
Write-Host "URL: https://n8n.srv1622413.hstgr.cloud/startup/" -ForegroundColor Yellow
Write-Host ""
docker compose ps
