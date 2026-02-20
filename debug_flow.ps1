$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:8080/api"

# 1. Unique User
$rand = Get-Random
$email = "user$rand@cirt.com"
$password = "pass123"
$name = "Test User $rand"

Write-Host "--- DEBUG FLOW STARTED ---"
Write-Host "Target User: $email / $password"

# 2. Register
$regBody = @{
    name = $name
    email = $email
    password = $password
} | ConvertTo-Json

Write-Host "`n1. POST /auth/register..."
try {
    $regResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $regBody -ContentType "application/json"
    Write-Host "   Success: $regResponse"
} catch {
    Write-Error "   Register Failed: $_"
}

# 3. Login
$authHeaderVal = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("$($email):$($password)"))
Write-Host "`n2. POST /auth/login..."
try {
    $role = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Headers @{ Authorization = $authHeaderVal }
    Write-Host "   Login Success. Role: $role"
} catch {
    Write-Error "   Login Failed: $_"
}

# 4. Submit Report (Multipart is hard in pure PS Invoke-RestMethod without newer versions, simulating json payload if controller allowed it, but controller uses RequestParts)
# The controller expects: @RequestPart("report") String reportJson
# We will use curl.exe for reliability with multipart
Write-Host "`n3. POST /reports (Create)..."

$reportJson = @{
    title = "Missing Report Test $rand"
    description = "Where did I go?"
    category = "ROAD"
    latitude = 12.34
    longitude = 56.78
    address = "123 Lost St"
    area = "Void"
} | ConvertTo-Json -Compress
$reportJsonEscaped = $reportJson.Replace('"', '\"')

# Using curl for multipart
$curlCmd = "curl -s -X POST $baseUrl/reports -H ""Authorization: $authHeaderVal"" -F ""report=$reportJsonEscaped"""
$curlOutput = cmd /c $curlCmd
Write-Host "   Response: $curlOutput"


# 5. Get My Reports
Write-Host "`n4. GET /reports/my..."
try {
    $myReports = Invoke-RestMethod -Uri "$baseUrl/reports/my" -Method Get -Headers @{ Authorization = $authHeaderVal }
    $count = $myReports.Count
    Write-Host "   Found $count reports."
    if ($count -gt 0) {
        Write-Host "   Report 1 Title: $($myReports[0].title)"
        Write-Host "   Report 1 Check: $($myReports[0].uploadedBy) vs $email"
    } else {
        Write-Warning "   NO REPORTS FOUND!"
    }
} catch {
    Write-Error "   Get My Reports Failed: $_"
}
