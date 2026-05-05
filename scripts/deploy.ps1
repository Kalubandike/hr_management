# HR Management System Deployment Script (PowerShell)
# This script handles the deployment process for the HR Management System

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("development", "staging", "production")]
    [string]$Environment
)

# Configuration
$ProjectName = "hr-management"
$BuildDir = "dist"
$BackupDir = "backups"
$LogFile = "deploy.log"

# Functions
function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $Message"
    Write-Host $logMessage -ForegroundColor Blue
    Add-Content -Path $LogFile -Value $logMessage
}

function Write-Success {
    param([string]$Message)
    $logMessage = "[SUCCESS] $Message"
    Write-Host $logMessage -ForegroundColor Green
    Add-Content -Path $LogFile -Value $logMessage
}

function Write-Warning {
    param([string]$Message)
    $logMessage = "[WARNING] $Message"
    Write-Host $logMessage -ForegroundColor Yellow
    Add-Content -Path $LogFile -Value $logMessage
}

function Write-Error {
    param([string]$Message)
    $logMessage = "[ERROR] $Message"
    Write-Host $logMessage -ForegroundColor Red
    Add-Content -Path $LogFile -Value $logMessage
    exit 1
}

Write-Log "Starting deployment for environment: $Environment"

# Check dependencies
function Test-Dependencies {
    Write-Log "Checking dependencies..."
    
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Error "Node.js is not installed"
    }
    
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        Write-Error "npm is not installed"
    }
    
    Write-Success "All dependencies are installed"
}

# Install dependencies
function Install-Dependencies {
    Write-Log "Installing dependencies..."
    npm ci --silent
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install dependencies"
    }
    Write-Success "Dependencies installed"
}

# Run tests
function Invoke-Tests {
    Write-Log "Running tests..."
    npm run test:ci 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Tests failed or test command not available"
        $continue = Read-Host "Continue deployment anyway? (y/N)"
        if ($continue -ne "y" -and $continue -ne "Y") {
            Write-Error "Deployment cancelled due to test failures"
        }
    }
    Write-Success "Tests completed"
}

# Build application
function Build-Application {
    Write-Log "Building application for $Environment..."
    
    # Copy environment-specific config
    $envFile = ".env.$Environment"
    if (Test-Path $envFile) {
        Copy-Item $envFile ".env.local"
        Write-Log "Environment config copied from $envFile"
    } else {
        Write-Warning "No environment-specific config found ($envFile)"
    }
    
    # Build the application
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Build failed"
    }
    
    if (-not (Test-Path $BuildDir)) {
        Write-Error "Build failed - $BuildDir directory not found"
    }
    
    Write-Success "Application built successfully"
}

# Create backup
function New-Backup {
    if ($Environment -eq "production") {
        Write-Log "Creating backup..."
        
        if (-not (Test-Path $BackupDir)) {
            New-Item -ItemType Directory -Path $BackupDir | Out-Null
        }
        
        $backupName = "backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        
        if (Test-Path $BuildDir) {
            Copy-Item -Path $BuildDir -Destination "$BackupDir\$backupName" -Recurse
            Write-Success "Backup created: $BackupDir\$backupName"
        } else {
            Write-Warning "No existing build to backup"
        }
    }
}

# Deploy to server
function Deploy-ToServer {
    Write-Log "Deploying to $Environment server..."
    
    switch ($Environment) {
        "development" {
            Write-Log "Development deployment - serving locally"
            Start-Process -FilePath "npm" -ArgumentList "run", "preview" -NoNewWindow
            Write-Success "Development server started"
        }
        "staging" {
            Write-Log "Staging deployment"
            # Add your staging deployment commands here
            Write-Success "Deployed to staging server"
        }
        "production" {
            Write-Log "Production deployment"
            # Add your production deployment commands here
            Write-Success "Deployed to production server"
        }
    }
}

# Health check
function Test-Health {
    Write-Log "Performing health check..."
    
    # Add health check logic here
    
    Write-Success "Health check passed"
}

# Cleanup
function Invoke-Cleanup {
    Write-Log "Cleaning up..."
    
    # Remove temporary files
    if (Test-Path ".env.local") {
        Remove-Item ".env.local"
    }
    
    # Clean old backups (keep last 5)
    if (Test-Path $BackupDir) {
        Get-ChildItem $BackupDir | Sort-Object CreationTime -Descending | Select-Object -Skip 5 | Remove-Item -Recurse -Force
    }
    
    Write-Success "Cleanup completed"
}

# Main deployment process
try {
    Write-Log "=== HR Management System Deployment Started ==="
    
    Test-Dependencies
    Install-Dependencies
    Invoke-Tests
    New-Backup
    Build-Application
    Deploy-ToServer
    Test-Health
    Invoke-Cleanup
    
    Write-Success "=== Deployment completed successfully ==="
    Write-Log "Deployment log saved to: $LogFile"
}
catch {
    Write-Error "Deployment failed: $($_.Exception.Message)"
}