# Windows PowerShell 5.1. Run from a trusted local development checkout.
$ErrorActionPreference = "Stop"
foreach ($tool in @("java","docker","bun")) {
    Get-Command $tool -ErrorAction Stop | Out-Null
}
docker info --format '{{.ServerVersion}}' | Out-Null
if ($LASTEXITCODE) { throw "Start Docker Desktop first." }
Push-Location (Join-Path $PSScriptRoot "frontend")
try {
    $env:NEXT_PUBLIC_USE_MOCKS = "false"
    $env:NEXT_PUBLIC_API_BASE_URL = "/api"
    $env:SPRING_BOOT_API_URL = "http://localhost:8080"
    bun install --frozen-lockfile
    if ($LASTEXITCODE) { throw "Frontend dependency installation failed." }
    $backend = Join-Path $PSScriptRoot "backend"
    $proc = Start-Process -FilePath "powershell.exe" -WorkingDirectory $backend -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File ".\start-local.ps1"' -PassThru
    Write-Host "Waiting for Spring Boot. First startup may take several minutes."
    $ready = $false
    for ($i = 0; $i -lt 300; $i++) {
        if ($proc.HasExited) { throw "Backend stopped. Run backend\start-local.ps1 to inspect the startup error." }
        try {
            $csrf = Invoke-RestMethod -Uri "http://localhost:8080/api/csrf" -TimeoutSec 3
            if ($csrf.token) { $ready = $true; break }
        } catch { }
        Start-Sleep -Seconds 2
    }
    if (!$ready) { throw "Backend did not become ready. Inspect the backend console." }
    Write-Host "RetailFlow http://localhost:3000/login"
    Write-Host "Mailpit http://localhost:8026"
    bun run dev --port 3000
    if ($LASTEXITCODE) { throw "Next.js stopped with an error." }
} finally { Pop-Location }
