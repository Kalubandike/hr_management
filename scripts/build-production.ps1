# Production Build Script for HR Management System (PowerShell)
# This script optimizes the build for production deployment

Write-Host "Starting production build for HR Management System..." -ForegroundColor Blue

# Clean previous builds
Write-Host "Cleaning previous builds..." -ForegroundColor Yellow
if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" }
if (Test-Path "node_modules\.cache") { Remove-Item -Recurse -Force "node_modules\.cache" }

# Install dependencies with exact versions
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm ci --production=false
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Copy production environment
Write-Host "Setting up production environment..." -ForegroundColor Yellow
if (Test-Path ".env.production") {
    Copy-Item ".env.production" ".env.local"
    Write-Host "Production environment configured" -ForegroundColor Green
} else {
    Write-Host "Warning: .env.production not found, using default configuration" -ForegroundColor Yellow
}

# Run linting
Write-Host "Running linter..." -ForegroundColor Yellow
npm run lint
if ($LASTEXITCODE -ne 0) {
    Write-Host "Linting issues found, continuing with build..." -ForegroundColor Yellow
}

# Run type checking
Write-Host "Running TypeScript type checking..." -ForegroundColor Yellow
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) {
    Write-Host "Type checking issues found, continuing with build..." -ForegroundColor Yellow
}

# Build the application
Write-Host "Building application..." -ForegroundColor Yellow
$env:NODE_ENV = "production"
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed" -ForegroundColor Red
    exit 1
}

# Verify build
if (-not (Test-Path "dist")) {
    Write-Host "Build failed - dist directory not created" -ForegroundColor Red
    exit 1
}

# Build statistics
Write-Host "Build Statistics:" -ForegroundColor Blue
$buildSize = (Get-ChildItem -Recurse "dist" | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "Build size: $([math]::Round($buildSize, 2)) MB"
$fileCount = (Get-ChildItem -Recurse "dist" -File | Measure-Object).Count
Write-Host "Files created: $fileCount"

# Create build info
$buildInfo = @{
    buildTime = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    environment = "production"
    version = (Get-Content "package.json" | ConvertFrom-Json).version
    commit = try { git rev-parse HEAD } catch { "unknown" }
    branch = try { git branch --show-current } catch { "unknown" }
} | ConvertTo-Json

Set-Content -Path "dist\build-info.json" -Value $buildInfo

# Security headers for production
$htaccess = @"
# Security Headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; media-src 'self'; object-src 'none'; child-src 'none'; worker-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self';"

# Cache Control
<filesMatch "\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
</filesMatch>

<filesMatch "\.(html|htm)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
</filesMatch>

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Fallback for SPA routing
RewriteEngine On
RewriteRule ^(?!.*\.).*$ /index.html [L]
"@

Set-Content -Path "dist\.htaccess" -Value $htaccess

# Create robots.txt for production
$robotsTxt = @"
User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: https://yourdomain.com/sitemap.xml
"@

Set-Content -Path "dist\robots.txt" -Value $robotsTxt

# Cleanup
if (Test-Path ".env.local") {
    Remove-Item ".env.local"
}

Write-Host "Production build completed successfully!" -ForegroundColor Green
Write-Host "Build location: $(Get-Location)\dist\" -ForegroundColor Blue
Write-Host "Build info: $(Get-Location)\dist\build-info.json" -ForegroundColor Blue

# Optional: Run bundle analyzer
$runAnalyzer = Read-Host "Run bundle analyzer? (y/N)"
if ($runAnalyzer -eq "y" -or $runAnalyzer -eq "Y") {
    Write-Host "Running bundle analyzer..." -ForegroundColor Yellow
    npx vite-bundle-analyzer dist/
}

Write-Host "Ready for deployment!" -ForegroundColor Green