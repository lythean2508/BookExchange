[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$TargetUrl,
    [Parameter(Mandatory)][string]$TargetUser,
    [string]$SourceUrl = 'jdbc:mysql://bookexchange-mysql-bookexchange.i.aivencloud.com:27420/defaultdb?sslMode=REQUIRED&connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true',
    [string]$SourceUser = 'avnadmin',
    [switch]$InitializeSchema
)

$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $jar = Resolve-Path -LiteralPath 'target/bookexchange-0.0.1-SNAPSHOT.jar' -ErrorAction SilentlyContinue
    if (-not $jar) { throw 'Build the project with .\mvnw.cmd -DskipTests package first.' }
    $driverDir = New-Item -ItemType Directory -Path 'target/migration-jdbc' -Force
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($jar.Path)
    try {
        $drivers = @($archive.Entries | Where-Object {
            $_.FullName -match '^BOOT-INF/lib/(mysql-connector-j-|postgresql-)[0-9][^/]*\.jar$'
        })
        if ($drivers.Count -ne 2) { throw 'Rebuild the latest BookExchange JAR with both JDBC drivers.' }
        $driverPaths = foreach ($driver in $drivers) {
            $path = Join-Path $driverDir.FullName $driver.Name
            [IO.Compression.ZipFileExtensions]::ExtractToFile($driver, $path, $true)
            $path
        }
    } finally {
        $archive.Dispose()
    }
    $classpath = $driverPaths -join [IO.Path]::PathSeparator
    $copyArgs = @($SourceUrl, $SourceUser, $TargetUrl, $TargetUser)
    if ($InitializeSchema) { $copyArgs += 'database/supabase-schema.sql' }
    & java -cp $classpath 'scripts/CopyBookExchangeDatabase.java' @copyArgs
    if ($LASTEXITCODE -ne 0) { throw 'Copy failed. Check the migration output above.' }
} finally {
    Pop-Location
}
