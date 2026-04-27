param(
    [string]$Server = 'fatih@100.77.114.31',
    [string]$RemoteDir = '/home/fatih/watchmatch-20260416',
    [string]$desktop-appPort = '8088',
    [string]$BackendPort = '3001',
    [string]$DbPort = '15432',
    [string]$DbUser = 'postgres',
    [string]$DbPass = 'letswatch_password',
    [string]$DbName = 'letswatch',
    [string]$JwtSecret = 'change_this_to_a_strong_random_secret',
    [string]$CorsOrigin = 'http://100.77.114.31:8088'
)

$ErrorActionPreference = 'Stop'

foreach ($tool in @('ssh', 'scp', 'tar')) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Required tool '$tool' was not found in PATH."
    }
}

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$archivePath = Join-Path $repoRoot 'watchmatch-src.tgz'

Write-Host 'Packaging source archive...'
Remove-Item $archivePath -ErrorAction SilentlyContinue
& tar -czf $archivePath --exclude=watchmatch-src.tgz --exclude=desktop-app/node_modules --exclude=backend/node_modules --exclude=.git --exclude=dist --exclude=.cache --exclude=tmp_server_v2 --exclude=node_modules .

Write-Host 'Uploading archive to server...'
& scp $archivePath "$Server:$RemoteDir/watchmatch-src.tgz"

$remoteCommand = @"
set -e
cd '$RemoteDir'
tar -xzf watchmatch-src.tgz
docker build -t watchmatch-20260416_backend ./backend
docker build -t watchmatch-20260416_desktop-app ./desktop-app

docker rm -f watchmatch20260416_backend watchmatch20260416_desktop-app watchmatch20260416_db >/dev/null 2>&1 || true
docker network inspect watchmatch-20260416_default >/dev/null 2>&1 || docker network create watchmatch-20260416_default
docker volume inspect watchmatch-20260416_watchmatch20260416_db_data >/dev/null 2>&1 || docker volume create watchmatch-20260416_watchmatch20260416_db_data

docker run -d \
  --name watchmatch20260416_db \
  --network watchmatch-20260416_default \
  --network-alias db \
  --restart unless-stopped \
  -p ${DbPort}:5432 \
  -e POSTGRES_USER=${DbUser} \
  -e POSTGRES_PASSWORD=${DbPass} \
  -e POSTGRES_DB=${DbName} \
  -v watchmatch-20260416_watchmatch20260416_db_data:/var/lib/postgresql/data \
  postgres:15-alpine

until docker exec watchmatch20260416_db pg_isready -U ${DbUser} >/dev/null 2>&1; do
  sleep 2
done

docker run -d \
  --name watchmatch20260416_backend \
  --restart unless-stopped \
  --network watchmatch-20260416_default \
  -p ${BackendPort}:3000 \
  -e PORT=3000 \
  -e DB_HOST=db \
  -e DB_PORT=5432 \
  -e DB_USER=${DbUser} \
  -e DB_PASS=${DbPass} \
  -e DB_NAME=${DbName} \
  -e JWT_SECRET=${JwtSecret} \
  -e CORS_ORIGIN=${CorsOrigin} \
  -e NODE_ENV=production \
  watchmatch-20260416_backend

docker run -d \
  --name watchmatch20260416_desktop-app \
  --restart unless-stopped \
  -p ${desktop-appPort}:80 \
  watchmatch-20260416_desktop-app

curl -fsS http://127.0.0.1:${BackendPort}/health
echo
curl -fsS http://127.0.0.1:${desktop-appPort} >/dev/null
echo 'Deployment complete.'
"@

Write-Host 'Deploying on remote server...'
& ssh $Server $remoteCommand
