param(
  [string]$OutDir = "d:\SanPham\backups"
)
$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$ts = Get-Date -Format "yyyyMMdd_HHmmss"
$sqlFile = Join-Path $OutDir "miraikobo_$ts.sql"
Write-Host "Backing up PostgreSQL 17 from container miraikobo-db -> $sqlFile"
docker exec miraikobo-db pg_dump -U miraikobo -d miraikobo --clean --if-exists | Out-File -FilePath $sqlFile -Encoding utf8
if ($LASTEXITCODE -ne 0) { throw "pg_dump failed" }
$size = (Get-Item $sqlFile).Length
Write-Host "Backup complete: $sqlFile ($size bytes)"
