param([string]$MySqlDump = 'mysqldump.exe')

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$setting = Get-Content -LiteralPath (Join-Path $repo '.env.database.local') |
  Where-Object { $_ -match '^DATABASE_ADMIN_URL=' } | Select-Object -First 1
if (-not $setting) { throw 'DATABASE_ADMIN_URL is missing in .env.database.local.' }
$database = [uri]($setting -replace '^DATABASE_ADMIN_URL=', '').Trim().Trim('"')
$databaseName = [uri]::UnescapeDataString($database.AbsolutePath.TrimStart('/'))
if ($database.Scheme -ne 'mysql' -or $database.Host -notin @('localhost','127.0.0.1') -or $databaseName -notmatch '^[a-zA-Z0-9_]+$') {
  throw 'This backup command only supports the local MySQL database.'
}
$credentials = $database.UserInfo.Split(':', 2)
if ($credentials.Count -ne 2) { throw 'The local maintenance URL must contain credentials.' }
$backupDirectory = Join-Path $repo '.backups'
[System.IO.Directory]::CreateDirectory($backupDirectory) | Out-Null
$stamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$output = Join-Path $backupDirectory ("lovereality-$stamp.sql")
$port = if ($database.Port -gt 0) { $database.Port } else { 3306 }
try {
  $env:MYSQL_PWD = [uri]::UnescapeDataString($credentials[1])
  $databaseUser = [uri]::UnescapeDataString($credentials[0])
  & $MySqlDump --protocol=TCP "--host=$($database.Host)" "--port=$port" "--user=$databaseUser" --single-transaction --no-tablespaces --set-gtid-purged=OFF --default-character-set=utf8mb4 "--result-file=$output" $databaseName
  if ($LASTEXITCODE -ne 0) { throw 'Backup failed. Do not use the incomplete output.' }
} finally {
  Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
}
Write-Output $output
