param([switch]$WithHistory, [switch]$VerifyRestore)
$ErrorActionPreference = "Stop"
$project = if ($WithHistory) { "retailflow-history" } else { "retailflow-backend" }
Push-Location $PSScriptRoot
try {
    $db = $null
    $file = "retailflow-$([guid]::NewGuid()).dump"
    $dest = Join-Path $HOME $file
    docker compose -p $project exec -T -e "RF_FILE=$file" postgres sh -ec 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f "/tmp/$RF_FILE" && pg_restore -l "/tmp/$RF_FILE" >/dev/null'
    if ($LASTEXITCODE) { throw "Database export or archive check failed" }
    docker compose -p $project cp "postgres:/tmp/$file" "$dest"
    if ($LASTEXITCODE) { throw "Could not copy archive" }
    if ($VerifyRestore) {
        $db = "rf_verify_" + [guid]::NewGuid().ToString("N")
        docker compose -p $project exec -T -e "RF_DB=$db" -e "RF_FILE=$file" postgres sh -ec 'createdb -U $POSTGRES_USER $RF_DB && pg_restore --exit-on-error --no-owner -U $POSTGRES_USER -d $RF_DB /tmp/$RF_FILE'
        if ($LASTEXITCODE) { throw "Restore verification failed. Archive retained at $dest" }
        Write-Host "Temporary restore succeeded."
    }
    Write-Host "Database backup saved to $dest. Protect this file as private."
} finally {
    if ($VerifyRestore -and $db) {
        docker compose -p $project exec -T -e "RF_DB=$db" postgres sh -ec 'dropdb --if-exists -U $POSTGRES_USER $RF_DB'
        if ($LASTEXITCODE) { Write-Warning "Check temporary database $db" }
    }
    if ($file) { docker compose -p $project exec -T postgres rm -f "/tmp/$file" }
    Pop-Location
}
