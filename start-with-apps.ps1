$env:WAHA_APPS_ENABLED = "true"
$env:WAHA_API_KEY = "secretarai-key"
$env:WAHA_API_KEY_PLAIN = "secretarai-key"
$env:REDIS_URL = "redis://:redis@localhost:6379"

Write-Host "Iniciando WAHA com apps habilitados..."
Write-Host "WAHA_APPS_ENABLED: $env:WAHA_APPS_ENABLED"
Write-Host "WAHA_API_KEY: $env:WAHA_API_KEY"

yarn start
