$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    if (!(Test-Path .env)) {
        $bytes = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
        $secret = [BitConverter]::ToString($bytes).Replace("-", "")
        $content = (Get-Content .env.example -Raw).Replace("RETAILFLOW_OTP_SECRET=", "RETAILFLOW_OTP_SECRET=$secret")
        [IO.File]::WriteAllText((Join-Path $PSScriptRoot ".env"), $content)
    }
    if (!(Select-String -Path .env -Pattern '^RETAILFLOW_OTP_SECRET=.{32,}$' -Quiet) -and !$env:RETAILFLOW_OTP_SECRET) {
        throw "Set a random RETAILFLOW_OTP_SECRET in backend/.env first. Existing file left unchanged."
    }
    $env:RETAILFLOW_SMTP_HOST = "localhost"
    $env:RETAILFLOW_SMTP_PORT = "1026"
    $env:RETAILFLOW_INBOX_PORT = "8026"
    $env:RETAILFLOW_SECURE_COOKIE = "false"
    docker compose up -d --wait
    if ($LASTEXITCODE) { throw "Check Docker Desktop and docker compose ps." }
    Write-Host "Local inbox http://localhost:8026"
    & .\mvnw.cmd spring-boot:run
    if ($LASTEXITCODE) { throw "Backend startup failed. Inspect Maven output above." }
} finally { Pop-Location }
