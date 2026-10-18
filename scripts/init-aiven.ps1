param([System.Security.SecureString]$DatabasePassword)
$ErrorActionPreference = 'Stop'
$mysqlClient = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
if (-not (Test-Path -LiteralPath $mysqlClient)) {
    throw 'Khong tim thay mysql.exe. Can chi duong dan MySQL client da cai.'
}
$projectRoot = Split-Path -Parent $PSScriptRoot
$schemaFile = (Join-Path $projectRoot 'database/aiven-init.sql').Replace('\','/')
$seedFile = (Join-Path $projectRoot 'database/aiven-seed.sql').Replace('\','/')
foreach ($file in @($schemaFile, $seedFile)) {
    if (-not (Test-Path -LiteralPath $file)) { throw "Thieu file: $file" }
}
$connectionArgs = @(
    '--host=bookexchange-mysql-bookexchange.i.aivencloud.com',
    '--port=27420', '--user=avnadmin', '--database=defaultdb',
    '--ssl-mode=REQUIRED', '--connect-timeout=20',
    '--default-character-set=utf8mb4', '--batch', '--skip-force'
)
# Mat khau chi ton tai trong bo nho/moi truong tien trinh, khong ghi ra file hay log.
$secret = if ($null -ne $DatabasePassword) { $DatabasePassword.Copy() } else {
    Read-Host 'Dan Password MySQL Aiven (khong hien ky tu)' -AsSecureString
}
$previousPassword = $env:MYSQL_PWD
$secretPointer = [IntPtr]::Zero
try {
    $secretPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    $env:MYSQL_PWD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($secretPointer)
    $count = & $mysqlClient @connectionArgs --batch --skip-column-names '--execute=SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE();'
    if ($LASTEXITCODE -ne 0) { throw 'Ket noi Aiven that bai. Chua nhap du lieu.' }
    if ([int]$count -ne 0) { throw 'defaultdb da co bang. Dung lai de tranh nhap trung; khong xoa du lieu.' }
    # Truyen SQL qua stdin o che do batch: dung ngay khi gap loi.
    # Khong dung SOURCE hay pipeline PowerShell (co the lam sai ma hoa tieng Viet).
    $importInfo = New-Object System.Diagnostics.ProcessStartInfo
    $importInfo.FileName = $mysqlClient
    $importInfo.Arguments = $connectionArgs -join ' '
    $importInfo.UseShellExecute = $false
    $importInfo.RedirectStandardInput = $true
    $importInfo.StandardInputEncoding = New-Object System.Text.UTF8Encoding($false)
    $importProcess = New-Object System.Diagnostics.Process
    $importProcess.StartInfo = $importInfo
    try {
        [void]$importProcess.Start()
        try {
            $importProcess.StandardInput.WriteLine([IO.File]::ReadAllText($schemaFile, [Text.Encoding]::UTF8))
            $importProcess.StandardInput.WriteLine([IO.File]::ReadAllText($seedFile, [Text.Encoding]::UTF8))
        } finally {
            $importProcess.StandardInput.Close()
        }
        $importProcess.WaitForExit()
        if ($importProcess.ExitCode -ne 0) { throw 'Nhap SQL that bai. Co the da tao mot so bang; can kiem tra truoc khi chay lai.' }
    } finally {
        $importProcess.Dispose()
    }
    Write-Host 'Da nhap schema va du lieu danh muc vao Aiven.' -ForegroundColor Green
} finally {
    $env:MYSQL_PWD = $previousPassword
    if ($secretPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($secretPointer)
    }
    $secret.Dispose()
}
