param([switch]$SkipFrontend)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $configPath = Join-Path $PSScriptRoot '.env'
    if (-not (Test-Path -LiteralPath $configPath)) { throw 'Missing .env file in project directory.' }
    # Simple KEY=value format, no quotes, no inline comments. Never execute file contents.
    foreach ($line in Get-Content -LiteralPath $configPath -Encoding UTF8) {
        if ([string]::IsNullOrWhiteSpace($line) -or $line.TrimStart().StartsWith('#')) { continue }
        $pair = $line -split '=', 2
        if ($pair.Count -ne 2 -or $pair[0].Trim() -notmatch '^[A-Z][A-Z0-9_]*$') { throw 'Invalid KEY=value entry in .env.' }
        [Environment]::SetEnvironmentVariable($pair[0].Trim(), $pair[1], 'Process')
    }
    foreach ($key in @('DB_URL','DB_USERNAME','DB_PASSWORD','JWT_SECRET','OTP_SECRET','SMTP_USERNAME','SMTP_PASSWORD')) {
        $value = [Environment]::GetEnvironmentVariable($key, 'Process')
        if ([string]::IsNullOrWhiteSpace($value)) { throw "Please fill $key in .env, then run again." }
    }
    if ($env:SMTP_HOST -eq 'smtp.gmail.com') {
        $env:SMTP_USERNAME = $env:SMTP_USERNAME.Trim()
        $env:SMTP_PASSWORD = $env:SMTP_PASSWORD -replace '\s', ''
        if ($env:SMTP_USERNAME -notmatch '^[^@\s]+@gmail\.com$') { throw 'SMTP_USERNAME must be your Gmail address.' }
        if ($env:SMTP_PASSWORD.Length -ne 16) { throw 'SMTP_PASSWORD must be the 16-character Gmail App Password (not your normal password).' }
        $env:MAIL_FROM = $env:SMTP_USERNAME
        $env:SMTP_AUTH = 'true'
        $env:SMTP_STARTTLS = 'true'
        $env:SMTP_STARTTLS_REQUIRED = 'true'
    }
    # Local profile enables safe seed data and Gmail registration for development only.
    $env:SPRING_PROFILES_ACTIVE = 'local'
    $env:SERVER_ADDRESS = '127.0.0.1'
    $env:SMTP_TEST_CONNECTION = 'true'
    $port = 8080
    if ($env:SERVER_PORT) { $port = [int]$env:SERVER_PORT }
    $probe = [System.Net.Sockets.TcpClient]::new()
    try {
        $connection = $probe.ConnectAsync('127.0.0.1', $port)
        try { $connected = $connection.Wait(1000) -and $probe.Connected } catch { $connected = $false }
        if ($connected) {
            throw "Port $port is already in use. Stop the old backend with Ctrl+C in its terminal, then run .\run.ps1 again."
        }
    } finally { $probe.Dispose() }
    if (-not $SkipFrontend) {
        if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'Node.js 22.12+ or 24 is required to build the frontend. Use -SkipFrontend for API only.' }
        if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'frontend/node_modules'))) {
            & npm.cmd --prefix frontend ci --ignore-scripts
            if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency installation failed.' }
        }
        & npm.cmd --prefix frontend run build
        if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
    }
    Write-Host 'Starting backend: checking database and SMTP, then seeding missing school/campus/roles.'
    Write-Host "UniPass: http://localhost:$port/"
    Write-Host "Swagger: http://localhost:$port/docs/index.html (profile: local)"
    Write-Host 'If SMTP authentication fails, check Gmail address and App Password in .env.'
    & .\mvnw.cmd -Pweb spring-boot:run '-Dspring-boot.run.profiles=local'
    if ($LASTEXITCODE -ne 0) { throw "Spring Boot exited with code $LASTEXITCODE." }
} finally { Pop-Location }
