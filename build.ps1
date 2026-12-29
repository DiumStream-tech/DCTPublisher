param([switch]$Package)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$appOutput = 'src/App/bin/Release/net10.0'

Write-Host 'Restoring DCTPublisher...'
dotnet restore DCTPublisher.sln
if ($LASTEXITCODE -ne 0) { throw 'dotnet restore failed.' }

Write-Host 'Building DCTPublisher...'
dotnet build DCTPublisher.sln -c Release --no-restore
if ($LASTEXITCODE -ne 0) { throw 'dotnet build failed.' }

foreach ($file in 'DCTPublisher.exe', 'steam_api64.dll') {
    if (-not (Test-Path -LiteralPath "$appOutput/$file")) { throw "$appOutput/$file is missing." }
}

if ($Package) {
    New-Item -ItemType Directory -Force -Path dist | Out-Null
    $archive = 'dist/DCTPublisher-windows-x64.zip'
    Compress-Archive -Path "$appOutput/*" -DestinationPath $archive -Force
    Write-Host "Package created: $archive"
}

Write-Host 'Build completed successfully.'
