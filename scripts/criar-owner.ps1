$ErrorActionPreference = 'Stop'
$env:LOVEREALITY_OWNER_NAME = Read-Host 'Nome do owner'
$env:LOVEREALITY_OWNER_EMAIL = Read-Host 'Email do owner'
$ownerPassword = Read-Host 'Palavra-passe (pelo menos 12 carateres)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($ownerPassword)
try {
  $env:LOVEREALITY_OWNER_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  npm.cmd run auth:create-owner
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  $ownerPassword.Dispose()
  Remove-Item Env:LOVEREALITY_OWNER_PASSWORD,Env:LOVEREALITY_OWNER_EMAIL,Env:LOVEREALITY_OWNER_NAME -ErrorAction SilentlyContinue
}
