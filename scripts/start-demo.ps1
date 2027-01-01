# Local demo only. Creates the missing @retailflow.test accounts via the live API.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
foreach ($tool in 'docker','java','bun') { Get-Command $tool | Out-Null }
function Wait-RetailEndpoint($url) {
    for ($i=0; $i -lt 150; $i++) {
        try {
            $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
            if ($r.StatusCode -eq 200) { return }
        } catch {}
        Start-Sleep 3
    }
    throw "Timed out waiting for $url. Check the server window."
}
foreach ($entry in @('POSTGRES_URL','RETAILFLOW_REDIS_URL','RETAILFLOW_SMTP_HOST','SPRING_DATASOURCE_URL')) {
    $values = @([Environment]::GetEnvironmentVariable($entry))
    if (Test-Path backend\.env) {
        $values += Get-Content backend\.env | Where-Object { $_ -match "^\s*$entry\s*=" } | ForEach-Object { ($_ -split '=',2)[1].Trim() }
    }
    foreach ($value in $values) {
        if ($value -and $value -notmatch '^(jdbc:postgresql://|redis://)?(localhost|127\.0\.0\.1)(:\d+)?(/|$)') {
            throw "Demo requires a local $entry."
        }
    }
}
$venv = Join-Path $env:LOCALAPPDATA 'RetailFlow\tools'
$python = Join-Path $venv 'Scripts\python.exe'
if (!(Test-Path $python)) {
    if (Get-Command py -ErrorAction SilentlyContinue) { py -3 -m venv $venv }
    else { python -m venv $venv }
    if ($LASTEXITCODE) { throw 'Python 3 with venv is required.' }
}
if (!(Test-Path (Join-Path $venv 'Lib\site-packages\playwright'))) {
    & $python -m pip install 'playwright>=1.50,<2'
    if ($LASTEXITCODE) { throw 'Playwright installation failed.' }
}
function Test-RetailDocker {
    cmd.exe /c "docker info >nul 2>&1"
    return ($LASTEXITCODE -eq 0)
}
if (!(Test-RetailDocker)) {
    Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    for ($i=0; $i -lt 60 -and !(Test-RetailDocker); $i++) { Start-Sleep 3 }
    if (!(Test-RetailDocker)) { throw 'Docker Desktop did not start.' }
}
if (!(Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process powershell.exe -WorkingDirectory $PWD.Path -ArgumentList '-NoProfile -NoExit -ExecutionPolicy Bypass -File .\backend\start-local.ps1'
}
Write-Host 'Waiting for Spring Boot and Mailpit...'
Wait-RetailEndpoint 'http://localhost:8080/api/csrf'
Wait-RetailEndpoint 'http://localhost:8026/api/v1/messages'
if (!(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)) {
    Push-Location frontend
    try {
        bun install --frozen-lockfile
        if ($LASTEXITCODE) { throw 'Bun install failed.' }
        $env:NEXT_PUBLIC_USE_MOCKS='false'
        $env:NEXT_PUBLIC_API_BASE_URL='/api'
        $env:SPRING_BOOT_API_URL='http://localhost:8080'
        $env:ENABLE_SCREEN_DIRECTORY='false'
        Start-Process powershell.exe -WorkingDirectory $PWD.Path -ArgumentList '-NoProfile -NoExit -Command bun run dev --hostname 127.0.0.1'
    } finally { Pop-Location }
}
Wait-RetailEndpoint 'http://localhost:3000/login'
Wait-RetailEndpoint 'http://localhost:3000/api/csrf'
Write-Host 'Opening dedicated Chrome profiles. Leave the server windows running.'
& $python .\scripts\demo.py
if ($LASTEXITCODE) { throw 'Demo launch failed. See the error above.' }
