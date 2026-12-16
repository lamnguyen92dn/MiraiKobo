param(
  [Parameter(Mandatory=$true)][string]$SqlFile
)
$ErrorActionPreference = "Stop"
if (-not (Test-Path $SqlFile)) { throw "Backup file not found: $SqlFile" }
Write-Host "Restoring PostgreSQL 17 into container miraikobo-db from $SqlFile"
Get-Content -Raw -Encoding utf8 $SqlFile | docker exec -i miraikobo-db psql -U miraikobo -d miraikobo -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw "psql restore failed" }
Write-Host "Restore complete."
