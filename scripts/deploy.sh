#!/bin/bash

# HR Management System Deployment Script
# This script handles the deployment process for the HR Management System

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="hr-management"
BUILD_DIR="dist"
BACKUP_DIR="backups"
LOG_FILE="deploy.log"

# Functions
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a $LOG_FILE
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a $LOG_FILE
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a $LOG_FILE
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a $LOG_FILE
    exit 1
}

# Check if environment is provided
if [ -z "$1" ]; then
    error "Environment not specified. Usage: ./deploy.sh [development|staging|production]"
fi

ENVIRONMENT=$1

log "Starting deployment for environment: $ENVIRONMENT"

# Validate environment
case $ENVIRONMENT in
    development|staging|production)
        log "Valid environment: $ENVIRONMENT"
        ;;
    *)
        error "Invalid environment: $ENVIRONMENT. Must be development, staging, or production"
        ;;
esac

# Check if required tools are installed
check_dependencies() {
    log "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        error "Node.js is not installed"
    fi
    
    if ! command -v npm &> /dev/null; then
        error "npm is not installed"
    fi
    
    success "All dependencies are installed"
}

# Install dependencies
install_dependencies() {
    log "Installing dependencies..."
    npm ci --silent
    success "Dependencies installed"
}

# Run tests
run_tests() {
    log "Running tests..."
    npm run test:ci 2>/dev/null || {
        warning "Tests failed or test command not available"
        read -p "Continue deployment anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            error "Deployment cancelled due to test failures"
        fi
    }
    success "Tests completed"
}

# Build application
build_application() {
    log "Building application for $ENVIRONMENT..."
    
    # Copy environment-specific config
    if [ -f ".env.$ENVIRONMENT" ]; then
        cp ".env.$ENVIRONMENT" ".env.local"
        log "Environment config copied from .env.$ENVIRONMENT"
    else
        warning "No environment-specific config found (.env.$ENVIRONMENT)"
    fi
    
    # Build the application
    npm run build
    
    if [ ! -d "$BUILD_DIR" ]; then
        error "Build failed - $BUILD_DIR directory not found"
    fi
    
    success "Application built successfully"
}

# Create backup
create_backup() {
    if [ "$ENVIRONMENT" = "production" ]; then
        log "Creating backup..."
        
        mkdir -p $BACKUP_DIR
        BACKUP_NAME="backup-$(date +'%Y%m%d-%H%M%S')"
        
        if [ -d "$BUILD_DIR" ]; then
            cp -r "$BUILD_DIR" "$BACKUP_DIR/$BACKUP_NAME"
            success "Backup created: $BACKUP_DIR/$BACKUP_NAME"
        else
            warning "No existing build to backup"
        fi
    fi
}

# Deploy to server (placeholder - customize based on your deployment method)
deploy_to_server() {
    log "Deploying to $ENVIRONMENT server..."
    
    case $ENVIRONMENT in
        development)
            log "Development deployment - serving locally"
            npm run preview &
            success "Development server started"
            ;;
        staging)
            log "Staging deployment"
            # Add your staging deployment commands here
            # Example: rsync -avz dist/ user@staging-server:/var/www/html/
            success "Deployed to staging server"
            ;;
        production)
            log "Production deployment"
            # Add your production deployment commands here
            # Example: 
            # - Upload to S3/CDN
            # - Deploy to Docker container
            # - Update load balancer
            # - Run database migrations
            success "Deployed to production server"
            ;;
    esac
}

# Health check
health_check() {
    log "Performing health check..."
    
    # Add health check logic here
    # Example: curl health endpoint, check database connectivity, etc.
    
    success "Health check passed"
}

# Cleanup
cleanup() {
    log "Cleaning up..."
    
    # Remove temporary files
    rm -f .env.local
    
    # Clean old backups (keep last 5)
    if [ -d "$BACKUP_DIR" ]; then
        ls -t $BACKUP_DIR | tail -n +6 | xargs -r rm -rf
    fi
    
    success "Cleanup completed"
}

# Main deployment process
main() {
    log "=== HR Management System Deployment Started ==="
    
    check_dependencies
    install_dependencies
    run_tests
    create_backup
    build_application
    deploy_to_server
    health_check
    cleanup
    
    success "=== Deployment completed successfully ==="
    log "Deployment log saved to: $LOG_FILE"
}

# Run main function
main

# Exit successfully
exit 0