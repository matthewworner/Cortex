#!/bin/bash

# Production Deployment Script for The Cortex
# This script handles building, testing, and deploying the application

set -e  # Exit on any error

echo "🚀 Starting Production Deployment for The Cortex"
echo "================================================"

# Check Node.js version
echo "📋 Checking Node.js version..."
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current: $(node --version)"
    exit 1
fi
echo "✅ Node.js $(node --version) detected"

# Check npm version
echo "📋 Checking npm version..."
echo "✅ npm $(npm --version) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm ci
echo "✅ Dependencies installed"

# Run tests
echo "🧪 Running test suite..."
npm test
echo "✅ All tests passed"

# Run linting
echo "🔍 Running linter..."
npm run lint
echo "✅ Code quality checks passed"

# Build application
echo "🔨 Building application..."
npm run build
echo "✅ Build completed successfully"

# Performance testing
echo "⚡ Running performance tests..."
node scripts/performance-test.js
echo "✅ Performance tests completed"

# Security audit
echo "🔒 Running security audit..."
npm audit --audit-level moderate
echo "✅ Security audit completed"

# Create deployment package
echo "📦 Creating deployment package..."
DEPLOY_DIR="deploy-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DEPLOY_DIR"

# Copy necessary files
cp -r .next "$DEPLOY_DIR/"
cp -r public "$DEPLOY_DIR/"
cp package.json "$DEPLOY_DIR/"
cp package-lock.json "$DEPLOY_DIR/"
cp next.config.ts "$DEPLOY_DIR/"
cp -r scripts "$DEPLOY_DIR/"

# Create production .env template
cat > "$DEPLOY_DIR/.env.local.example" << EOF
# Production Environment Variables
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_api_key
ICLOUD_EMAIL=your_icloud_email
ICLOUD_APP_PASSWORD=your_app_specific_password
EOF

echo "📦 Deployment package created: $DEPLOY_DIR"

# Deployment instructions
cat << EOF

🎉 Deployment Preparation Complete!

Next Steps:
1. Configure production environment variables in $DEPLOY_DIR/.env.local
2. Set up production Supabase project
3. Configure domain and SSL certificates
4. Deploy to hosting platform (Vercel, Netlify, or VPS)
5. Run database migrations if needed
6. Test production deployment

Production Checklist:
✅ Code built successfully
✅ Tests passing
✅ Performance optimized
✅ Security audited
✅ Dependencies verified
✅ Deployment package ready

🚀 Ready for production launch!

EOF