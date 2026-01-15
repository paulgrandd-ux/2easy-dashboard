#!/bin/bash

# 2easy Real Estate Dashboard - Deployment Commands
# Copy and paste these commands in order

echo "🚀 2easy Dashboard Deployment Script"
echo "======================================"
echo ""

# ============================================
# STEP 1: Push to GitHub
# ============================================
echo "📦 STEP 1: Push to GitHub"
echo "Run these commands in your project directory:"
echo ""
cat << 'GITHUB'
cd /Users/home/Documents/2easy

# Create .gitignore
cat > .gitignore << 'GITIGNORE'
node_modules/
.env
.env.local
.env.production.local
dist/
build/
logs/
*.log
.DS_Store
.cache/
GITIGNORE

# Initialize git and commit
git init
git add .
git commit -m "Initial commit - 2easy Real Estate Dashboard"

# Push to GitHub (create repo first on github.com)
git remote add origin https://github.com/YOUR_USERNAME/2easy-dashboard.git
git branch -M main
git push -u origin main
GITHUB

echo ""
read -p "✅ Press Enter after pushing to GitHub..."

# ============================================
# STEP 2: Generate JWT Secret
# ============================================
echo ""
echo "🔐 STEP 2: Generate JWT Secret"
echo "Copy this generated secret for Railway:"
echo ""
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
echo ""
read -p "✅ Copy the JWT_SECRET above, press Enter to continue..."

# ============================================
# STEP 3: Supabase Migration Commands
# ============================================
echo ""
echo "🗄️ STEP 3: Supabase Setup"
echo "After creating Supabase project, run these commands:"
echo ""
cat << 'SUPABASE'
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project (get project ref from Supabase dashboard)
supabase link --project-ref YOUR_PROJECT_REF

# Push all migrations
supabase db push

# OR run each migration manually in Supabase SQL Editor:
# - Copy content of supabase/migrations/001_*.sql
# - Paste in SQL Editor and run
# - Repeat for all migration files (001-011)
SUPABASE

echo ""
read -p "✅ Press Enter after running Supabase migrations..."

# ============================================
# STEP 4: Test Deployment
# ============================================
echo ""
echo "🧪 STEP 4: Test Your Deployment"
echo "After deploying to Vercel and Railway, run these tests:"
echo ""
cat << 'TESTING'
# Replace with your actual URLs

# Test backend health
curl https://backend-xxx.up.railway.app/health
# Expected: {"status":"ok","timestamp":"..."}

# Test backend database connection
curl https://backend-xxx.up.railway.app/health/db
# Expected: {"status":"ok","database":"connected"}

# Test frontend
curl -I https://yourdomain.com
# Expected: HTTP/2 200

# Check DNS propagation
dig yourdomain.com
# Should show A record pointing to Vercel IP

# Test SSL
curl -I https://yourdomain.com | grep -i "strict-transport"
# Should show HSTS header
TESTING

echo ""
echo "✅ Deployment script complete!"
echo ""
echo "Next steps:"
echo "1. Create accounts on Vercel, Railway, Supabase"
echo "2. Deploy using the guides in DEPLOY_YOUR_DOMAIN_GUIDE.md"
echo "3. Run the test commands above to verify"
echo ""
echo "Good luck! 🚀"
