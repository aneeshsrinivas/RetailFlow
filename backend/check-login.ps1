param([string]$Email = 'admin@retailflow.test')
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8080/api'
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
function Send-RetailFlowRequest([string]$Path, [hashtable]$Payload) {
    $csrf = Invoke-RestMethod -Uri "$base/csrf" -WebSession $session
    Invoke-RestMethod -Uri "$base/$Path" -Method Post -ContentType 'application/json' -Body ($Payload | ConvertTo-Json -Compress) -Headers @{'X-XSRF-TOKEN'=$csrf.token} -WebSession $session
}
Send-RetailFlowRequest 'auth/code' @{email=$Email} | Out-Null
$otp = Read-Host 'Enter the six digits from http://localhost:8026'
Send-RetailFlowRequest 'auth/verify' @{email=$Email; code=$otp} | Out-Null
try {
    $user = Invoke-RestMethod -Uri "$base/auth/session" -WebSession $session
    if ($user.role -ne 'ADMIN') { throw 'Expected administrator account.' }
    $stores = @(Invoke-RestMethod -Uri "$base/admin/stores" -WebSession $session | ForEach-Object { $_ })
    Write-Host "Signed in as $($user.email). Store count $($stores.Count)"
} finally {
    Send-RetailFlowRequest 'auth/sign-out' @{} | Out-Null
}
