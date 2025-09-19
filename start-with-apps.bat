@echo off
set WAHA_APPS_ENABLED=true
set WAHA_API_KEY=secretarai-key
set WAHA_API_KEY_PLAIN=secretarai-key
set REDIS_URL=redis://:redis@localhost:6379

echo Iniciando WAHA com apps habilitados...
echo WAHA_APPS_ENABLED=%WAHA_APPS_ENABLED%
echo WAHA_API_KEY=%WAHA_API_KEY%

yarn start
