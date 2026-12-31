$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    $file = "retailflow-$([guid]::NewGuid()).dump"
    $dest = Join-Path $HOME $file
    docker compose exec -T -e "RF_FILE=$file" postgres sh -ec 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f "/tmp/$RF_FILE" && pg_restore -l "/tmp/$RF_FILE" >/dev/null'
    if ($LASTEXITCODE) { throw "Database export or archive check failed" }
    docker compose cp "postgres:/tmp/$file" "$dest"
    if ($LASTEXITCODE) { throw "Could not copy archive" }
    Write-Host "Database backup saved to $dest. Protect this file as private."
} finally {
    if ($file) { docker compose exec -T postgres rm -f "/tmp/$file" }
    Pop-Location
}
