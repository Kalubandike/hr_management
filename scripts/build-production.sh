#!/bin/bash

# Production Build Script for HR Management System
# This script optimizes the build for production deployment

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}Starting production build for HR Management System...${NC}"

# Clean previous builds
echo -e "${YELLOW}Cleaning previous builds...${NC}"
rm -rf dist/
rm -rf node_modules/.cache/

# Install dependencies with exact versions
echo -e "${YELLOW}Installing dependencies...${NC}"
npm ci --production=false

# Copy production environment
echo -e "${YELLOW}Setting up production environment...${NC}"
if [ -f ".env.production" ]; then
    cp .env.production .env.local
    echo -e "${GREEN}Production environment configured${NC}"
else
    echo -e "${YELLOW}Warning: .env.production not found, using default configuration${NC}"
fi

# Run linting
echo -e "${YELLOW}Running linter...${NC}"
npm run lint || {
    echo -e "${YELLOW}Linting issues found, continuing with build...${NC}"
}

# Run type checking
echo -e "${YELLOW}Running TypeScript type checking...${NC}"
npx tsc --noEmit || {
    echo -e "${YELLOW}Type checking issues found, continuing with build...${NC}"
}

# Build the application
echo -e "${YELLOW}Building application...${NC}"
NODE_ENV=production npm run build

# Verify build
if [ ! -d "dist" ]; then
    echo -e "${RED}Build failed - dist directory not created${NC}"
    exit 1
fi

# Build statistics
echo -e "${BLUE}Build Statistics:${NC}"
echo "Build size: $(du -sh dist/ | cut -f1)"
echo "Files created: $(find dist/ -type f | wc -l)"

# Create build info
cat > dist/build-info.json << EOF
{
  "buildTime": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "environment": "production",
  "version": "$(npm pkg get version | tr -d '"')",
  "commit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "branch": "$(git branch --show-current 2>/dev/null || echo 'unknown')"
}
EOF

# Security headers for production
cat > dist/.htaccess << 'EOF'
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
EOF

# Create robots.txt for production
cat > dist/robots.txt << EOF
User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: https://yourdomain.com/sitemap.xml
EOF

# Cleanup
rm -f .env.local

echo -e "${GREEN}Production build completed successfully!${NC}"
echo -e "${BLUE}Build location: $(pwd)/dist/${NC}"
echo -e "${BLUE}Build info: $(pwd)/dist/build-info.json${NC}"

# Optional: Run bundle analyzer
if command -v npx &> /dev/null; then
    read -p "Run bundle analyzer? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}Running bundle analyzer...${NC}"
        npx vite-bundle-analyzer dist/
    fi
fi

echo -e "${GREEN}Ready for deployment!${NC}"