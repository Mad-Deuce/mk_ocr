
$ErrorActionPreference = "Stop"

Write-Host "Starting Electron Windows build..."

pnpm run build:win

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "Build completed successfully!"
