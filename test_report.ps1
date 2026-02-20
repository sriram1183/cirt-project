$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:8080/api"
$username = "testuser" + (Get-Random)
$password = "password123"

Write-Host "1. Registering user..."
$registerBody = @{
    username = $username
    password = $password
    role = "USER"
    name = "Test User"
} | ConvertTo-Json

try {
    Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host "   Registration successful."
} catch {
    Write-Host "   Registration failed: $_"
    # Proceeding anyway as user might exist
}

Write-Host "2. Logging in..."
$authHeader = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("$($username):$($password)"))

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Headers @{ Authorization = $authHeader }
    Write-Host "   Login successful. Role: $($loginResponse.role)"
} catch {
    Write-Error "Login failed: $_"
}

Write-Host "3. Submitting Report..."

# Construct Multipart Form Data manually (PowerShell sends multipart tricky)
# We will use a simpler approach if possible, or fallback to curl.exe if available.
# Using curl.exe is often easier for multipart data in simple scripts.

$reportJson = @{
    title = "Test Report"
    description = "Test Description"
    category = "ROAD"
    latitude = 17.5
    longitude = 78.5
    address = "Test Address"
    area = "Test Area"
} | ConvertTo-Json -Compress

# Escape quotes for command line
$reportJsonEscaped = $reportJson.Replace('"', '\"')

$curlCommand = "curl -v -X POST $baseUrl/reports " +
               "-H ""Authorization: $authHeader"" " +
               "-F ""report=$reportJson"" " 

Write-Host "Executing: $curlCommand"
# Execute curl
cmd /c $curlCommand
