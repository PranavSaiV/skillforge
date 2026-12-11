param(
    [string]$BaseUrl = "http://localhost:8080/api"
)

$ErrorActionPreference = "Stop"

$stamp = Get-Date -Format "yyyyMMddHHmmss"
$instructorEmail = "instructor.$stamp@skillforge.local"
$studentEmail = "student.$stamp@skillforge.local"
$password = "Pass1234"

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Url,
        [object]$Body = $null,
        [hashtable]$Headers = @{}
    )

    if ($null -ne $Body) {
        $json = $Body | ConvertTo-Json -Depth 10
        return Invoke-RestMethod -Method $Method -Uri $Url -Headers $Headers -ContentType "application/json" -Body $json
    }

    return Invoke-RestMethod -Method $Method -Uri $Url -Headers $Headers
}

function Register-User {
    param(
        [string]$Name,
        [string]$Email,
        [string]$Role
    )

    $payload = @{
        name = $Name
        email = $Email
        password = $password
        role = $Role
    }

    try {
        [void](Invoke-Api -Method "POST" -Url "$BaseUrl/auth/register" -Body $payload)
    }
    catch {
        throw "Registration failed for ${Email}: $($_.Exception.Message)"
    }
}

function Login-User {
    param(
        [string]$Email
    )

    $payload = @{
        email = $Email
        password = $password
    }

    $response = Invoke-Api -Method "POST" -Url "$BaseUrl/auth/login" -Body $payload
    if ([string]::IsNullOrWhiteSpace($response.accessToken) -and [string]::IsNullOrWhiteSpace($response.token)) {
        throw "Login response did not include a token for $Email"
    }

    if (-not [string]::IsNullOrWhiteSpace($response.accessToken)) {
        return $response.accessToken
    }

    return $response.token
}

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [hashtable]$Headers
    )

    try {
        [void](Invoke-Api -Method "GET" -Url $Url -Headers $Headers)
        return [PSCustomObject]@{ Name = $Name; Status = "PASS"; Detail = "200 OK" }
    }
    catch {
        return [PSCustomObject]@{ Name = $Name; Status = "FAIL"; Detail = $_.Exception.Message }
    }
}

Write-Host "Creating smoke-test users..."
Register-User -Name "Smoke Instructor" -Email $instructorEmail -Role "INSTRUCTOR"
Register-User -Name "Smoke Student" -Email $studentEmail -Role "STUDENT"

Write-Host "Logging in users..."
$instructorToken = Login-User -Email $instructorEmail
$studentToken = Login-User -Email $studentEmail

$instructorHeaders = @{ Authorization = "Bearer $instructorToken" }
$studentHeaders = @{ Authorization = "Bearer $studentToken" }

$tests = @(
    @{ Name = "Instructor analytics"; Url = "$BaseUrl/instructor/analytics"; Headers = $instructorHeaders },
    @{ Name = "Instructor topic analytics"; Url = "$BaseUrl/instructor/analytics/topics"; Headers = $instructorHeaders },
    @{ Name = "All student progress"; Url = "$BaseUrl/instructor/students/progress"; Headers = $instructorHeaders },
    @{ Name = "Students needing attention"; Url = "$BaseUrl/instructor/students/needing-attention"; Headers = $instructorHeaders },
    @{ Name = "Top performers"; Url = "$BaseUrl/instructor/students/top-performers"; Headers = $instructorHeaders },

    @{ Name = "Student analytics"; Url = "$BaseUrl/student/analytics"; Headers = $studentHeaders },
    @{ Name = "Student performance"; Url = "$BaseUrl/student/performance"; Headers = $studentHeaders },
    @{ Name = "Topic performance"; Url = "$BaseUrl/student/performance/topics"; Headers = $studentHeaders },
    @{ Name = "Weak topics"; Url = "$BaseUrl/student/weak-topics"; Headers = $studentHeaders },
    @{ Name = "Strong topics"; Url = "$BaseUrl/student/strong-topics"; Headers = $studentHeaders },
    @{ Name = "Next lesson"; Url = "$BaseUrl/student/next-lesson"; Headers = $studentHeaders },
    @{ Name = "Learning path"; Url = "$BaseUrl/student/learning-path"; Headers = $studentHeaders },
    @{ Name = "Adaptive difficulty"; Url = "$BaseUrl/student/adaptive-difficulty"; Headers = $studentHeaders },
    @{ Name = "Student attempts"; Url = "$BaseUrl/student/attempts"; Headers = $studentHeaders },
    @{ Name = "Student materials"; Url = "$BaseUrl/student/materials"; Headers = $studentHeaders },
    @{ Name = "Student quizzes"; Url = "$BaseUrl/student/quizzes"; Headers = $studentHeaders }
)

$results = foreach ($test in $tests) {
    Test-Endpoint -Name $test.Name -Url $test.Url -Headers $test.Headers
}

$results | Format-Table -AutoSize

$failed = $results | Where-Object { $_.Status.Trim().ToUpper() -ne "PASS" }
if ($failed.Count -gt 0) {
    Write-Host "Smoke test FAILED: $($failed.Count) endpoint(s) failed." -ForegroundColor Red
    exit 1
}

Write-Host "Smoke test PASSED: all endpoints returned success." -ForegroundColor Green
exit 0
