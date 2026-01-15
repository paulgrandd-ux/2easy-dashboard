# Deploy to Your Domain - Step-by-Step Guide

**Goal**: Deploy the 2easy Real Estate Dashboard to your custom domain  
**Time Required**: 1-2 hours  
**Prerequisites**: Domain name purchased, GitHub account

---

## 📋 Before You Start

### What You'll Need
- [ ] Custom domain (e.g., `yourdomain.com`)
- [ ] Access to domain DNS settings
- [ ] GitHub account (for code hosting)
- [ ] Email for account signups

### Accounts to Create (Free Tiers Available)
1. **Vercel** (Frontend hosting) - https://vercel.com/signup
2. **Railway** (Backend hosting) - https://railway.app
3. **Supabase** (Database) - https://supabase.com

---

## 🚀 Step-by-Step Deployment

### Step 1: Push Code to GitHub

#### 1.1 Create GitHub Repository
```bash
# Navigate to your project
cd /Users/home/Documents/2easy

# Initialize git (if not already done)
git init

# Create .gitignore if not exists
cat > .gitignore << 'GITIGNORE'
# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Production
dist/
build/

# Environment variables
.env
.env.local
.env.production.local
.env.development.local

# Logs
logs/
*.log
npm-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.idea/
.vscode/
*.swp
*.swo

# Temporary files
*.tmp
.cache/
GITIGNORE

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - 2easy Real Estate Dashboard"
```

#### 1.2 Push to GitHub
```bash
# Create repository on GitHub.com first, then:
git remote add origin https://github.com/YOUR_USERNAME/2easy-dashboard.git
git branch -M main
git push -u origin main
```

---

### Step 2: Set Up Supabase (Database)

#### 2.1 Create Supabase Project
1. Go to https://supabase.com
2. Click "New Project"
3. Fill in:
   - **Name**: `2easy-production`
   - **Database Password**: Generate strong password (save it!)
   - **Region**: Choose closest to your users
   - **Plan**: Start with Free tier

#### 2.2 Run Database Migrations
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
supabase db push
```

**OR manually via SQL Editor**:
1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste each migration file from `/supabase/migrations/`
3. Run them in order (001, 002, 003, etc.)

#### 2.3 Get Supabase Credentials
Go to Project Settings → API:
- **Project URL**: `https://xxxxx.supabase.co`
- **anon public key**: `eyJhbGc...` (long string)
- **service_role key**: `eyJhbGc...` (different long string)

**SAVE THESE** - you'll need them for environment variables.

#### 2.4 Configure Authentication
1. Go to Authentication → Providers
2. Enable **Email** provider
3. Enable **Google** provider (optional):
   - Get credentials from Google Cloud Console
   - Add OAuth Client ID and Secret

---

### Step 3: Deploy Backend to Railway

#### 3.1 Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub
3. Verify email

#### 3.2 Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Connect your GitHub account
4. Select `2easy-dashboard` repository
5. Choose `backend` directory (or configure root)

#### 3.3 Configure Build Settings
In Railway Dashboard:
1. Go to your service → Settings
2. Set **Root Directory**: `backend`
3. Set **Build Command**: `npm install && npm run build`
4. Set **Start Command**: `npm start`

#### 3.4 Add Environment Variables
In Railway → Variables, add:

```bash
# Server
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database (from Supabase)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_key_here

# Security
JWT_SECRET=generate_random_string_32chars_or_more
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

**Generate JWT Secret**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 3.5 Get Railway URL
1. After deployment, go to Settings → Domains
2. Copy the Railway domain (e.g., `https://backend-production-xxx.up.railway.app`)
3. **Optional**: Add custom domain (e.g., `api.yourdomain.com`)

---

### Step 4: Deploy Frontend to Vercel

#### 4.1 Create Vercel Account
1. Go to https://vercel.com/signup
2. Sign up with GitHub
3. Verify email

#### 4.2 Import Project
1. Click "Add New..." → "Project"
2. Import `2easy-dashboard` from GitHub
3. Configure settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

#### 4.3 Add Environment Variables
In Vercel → Settings → Environment Variables:

```bash
# API Configuration
VITE_API_URL=https://your-railway-url.up.railway.app
# OR if using custom domain: https://api.yourdomain.com

# Supabase
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Optional: External Services
VITE_MAPBOX_TOKEN=your_mapbox_token_if_using_maps
VITE_SENTRY_DSN=your_sentry_dsn_if_using_error_tracking

# Environment
VITE_NODE_ENV=production
```

**Important**: Mark all variables as available in **Production** environment.

#### 4.4 Deploy
1. Click "Deploy"
2. Wait 2-3 minutes for build
3. Get your Vercel URL (e.g., `https://2easy-dashboard-xxx.vercel.app`)

---

### Step 5: Configure Custom Domain

#### 5.1 Frontend Domain (yourdomain.com)

**In Vercel**:
1. Go to Project → Settings → Domains
2. Add domain: `yourdomain.com`
3. Add domain: `www.yourdomain.com` (optional)
4. Vercel will show DNS records needed

**In Your Domain Provider (e.g., GoDaddy, Namecheap)**:
1. Go to DNS settings
2. Add A record:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21 (Vercel IP)
   TTL: 3600
   ```
3. Add CNAME record (for www):
   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   TTL: 3600
   ```

**Wait 5-60 minutes** for DNS propagation.

#### 5.2 Backend Domain (api.yourdomain.com) - Optional

**In Railway**:
1. Go to Settings → Domains
2. Click "Custom Domain"
3. Enter `api.yourdomain.com`
4. Railway will show CNAME record

**In Your Domain Provider**:
1. Add CNAME record:
   ```
   Type: CNAME
   Name: api
   Value: your-backend.up.railway.app
   TTL: 3600
   ```

**Wait 5-60 minutes** for DNS propagation.

---

### Step 6: Update CORS Configuration

Once you have your custom domains, update backend CORS:

#### In Railway Dashboard:
1. Go to Variables
2. Update `CORS_ORIGIN`:
   ```
   CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
   ```
3. Save and redeploy

#### In Vercel Dashboard:
1. Go to Environment Variables
2. Update `VITE_API_URL` to your custom backend domain:
   ```
   VITE_API_URL=https://api.yourdomain.com
   ```
3. Redeploy from Deployments tab

---

### Step 7: Test Your Deployment

#### 7.1 Health Checks
```bash
# Test backend
curl https://api.yourdomain.com/health
# Expected: {"status":"ok","timestamp":"...","uptime":...}

# Test frontend
curl -I https://yourdomain.com
# Expected: HTTP/2 200
```

#### 7.2 Manual Testing
1. **Open**: https://yourdomain.com
2. **Sign Up**: Create new account
3. **Login**: Verify authentication works
4. **Add Property**: Complete onboarding
5. **View Dashboard**: Check all sections load
6. **Check Browser Console**: No errors

#### 7.3 Check SSL Certificate
1. Visit https://yourdomain.com
2. Click padlock icon in browser
3. Verify certificate is valid
4. Should show "Connection is secure"

---

### Step 8: Configure Monitoring (Optional but Recommended)

#### 8.1 Set Up Sentry (Error Tracking)
1. Go to https://sentry.io
2. Create account and project
3. Get DSN (looks like: `https://xxx@xxx.ingest.sentry.io/xxx`)
4. Add to environment variables:
   - Vercel: `VITE_SENTRY_DSN=your_dsn`
   - Railway: `SENTRY_DSN=your_dsn`
5. Redeploy both services

#### 8.2 Set Up UptimeRobot (Uptime Monitoring)
1. Go to https://uptimerobot.com
2. Create free account
3. Add monitor:
   - **Type**: HTTPS
   - **URL**: https://yourdomain.com
   - **Interval**: 5 minutes
4. Add alert contacts (email, SMS)

---

## 🔍 Troubleshooting

### Frontend Not Loading
**Problem**: White screen or "Failed to fetch"

**Solutions**:
1. Check Vercel deployment logs for build errors
2. Verify `VITE_API_URL` points to correct backend
3. Check browser console for errors
4. Verify environment variables are set for Production

### API Errors (CORS)
**Problem**: "CORS policy blocked" errors

**Solutions**:
1. Verify `CORS_ORIGIN` in Railway includes your domain
2. Ensure domain includes protocol (https://)
3. Check for typos in domain names
4. Redeploy backend after changing CORS

### Database Connection Errors
**Problem**: "Database unavailable" or 401 errors

**Solutions**:
1. Verify Supabase credentials are correct
2. Check Supabase project is active (not paused)
3. Verify RLS policies allow authenticated access
4. Check Supabase dashboard for connection count

### Domain Not Resolving
**Problem**: Domain doesn't load after DNS setup

**Solutions**:
1. Wait longer (DNS can take up to 24 hours)
2. Check DNS records with: `dig yourdomain.com`
3. Clear browser cache and try incognito mode
4. Verify DNS records match Vercel/Railway requirements
5. Check domain registrar for pending changes

### SSL Certificate Issues
**Problem**: "Not secure" warning

**Solutions**:
1. Wait for Vercel/Railway to provision certificate (can take 30 min)
2. Verify domain DNS is correctly configured
3. Check domain verification in Vercel/Railway
4. Try accessing with www prefix

---

## ✅ Post-Deployment Checklist

### Verify Everything Works
- [ ] Frontend loads at https://yourdomain.com
- [ ] SSL certificate is valid (green padlock)
- [ ] Can create new account
- [ ] Can login with email
- [ ] Can add property
- [ ] Dashboard displays correctly
- [ ] All charts render
- [ ] No console errors
- [ ] Mobile responsive works
- [ ] API calls succeed

### Security Checks
- [ ] HTTPS enforced (http:// redirects to https://)
- [ ] Environment variables not exposed in frontend
- [ ] CORS properly configured
- [ ] Rate limiting active
- [ ] Authentication required for protected routes
- [ ] No sensitive data in browser console

### Performance Checks
- [ ] Lighthouse score > 90 (run in Chrome DevTools)
- [ ] Page loads in < 3 seconds
- [ ] Images load quickly
- [ ] No layout shifts
- [ ] Smooth navigation

---

## 📊 Quick Reference

### Important URLs
```
Frontend:     https://yourdomain.com
Backend API:  https://api.yourdomain.com (or Railway URL)
Database:     Supabase Dashboard
Monitoring:   Vercel Analytics, Railway Metrics
```

### Environment Variables Summary
```
FRONTEND (Vercel):
- VITE_API_URL
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- VITE_SENTRY_DSN (optional)

BACKEND (Railway):
- NODE_ENV=production
- SUPABASE_URL
- SUPABASE_ANON_KEY
- SUPABASE_SERVICE_KEY
- JWT_SECRET
- CORS_ORIGIN
- SENTRY_DSN (optional)
```

### Common Commands
```bash
# Redeploy frontend
cd frontend && vercel --prod

# Redeploy backend
railway up

# Check frontend logs
vercel logs

# Check backend logs
railway logs

# Test API
curl https://api.yourdomain.com/health
```

---

## 🆘 Need Help?

### Check Logs
- **Vercel**: Dashboard → Deployments → View Function Logs
- **Railway**: Dashboard → Deployments → View Logs
- **Supabase**: Dashboard → Logs

### Support Resources
- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Supabase Docs**: https://supabase.com/docs

### Common Issues Documentation
See `PRODUCTION_DEPLOYMENT_GUIDE.md` for detailed troubleshooting.

---

## 🎉 Success!

Once all checklist items are complete, your 2easy Real Estate Dashboard is live on your custom domain!

**Next Steps**:
1. Share with beta users
2. Set up monitoring alerts
3. Create first properties
4. Collect feedback
5. Iterate and improve

---

**Deployment Time**: ~1-2 hours  
**Estimated Cost**: $0/month (free tiers) to $20/month (paid plans)  
**Maintenance**: Monitor weekly, update monthly

Good luck with your launch! 🚀
