
$ErrorActionPreference = "Stop"

Write-Host "Starting build..."

npm run build:portable

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "Build completed successfully!"
