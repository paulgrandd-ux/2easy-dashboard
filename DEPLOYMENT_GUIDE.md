# Deployment Guide - 2easy Real Estate Dashboard

## Overview

This guide covers deploying the 2easy Real Estate Dashboard to production using:
- **Frontend**: Vercel
- **Backend**: Railway
- **Database**: Supabase (already hosted)
- **CI/CD**: GitHub Actions

## Prerequisites

Before deploying, ensure you have:
- GitHub repository set up
- Vercel account
- Railway account
- Supabase project configured
- Domain names (optional but recommended)

## Environment Variables

### Frontend Environment Variables

Create `.env` in `/frontend` with:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# API Configuration
VITE_API_URL=https://api.your-domain.com

# Optional: Analytics
VITE_GA_TRACKING_ID=UA-XXXXXXXXX-X
```

### Backend Environment Variables

Create `.env` in `/backend` with:

```bash
# Server Configuration
NODE_ENV=production
PORT=8080

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
SUPABASE_ANON_KEY=your-anon-key

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# CORS Configuration
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000

# Optional: External APIs
MAPBOX_API_KEY=your-mapbox-key
OPENAI_API_KEY=your-openai-key
```

## Supabase Setup

### 1. Database Migrations

Run migrations in Supabase SQL Editor:

```bash
# From local machine with Supabase CLI
npx supabase db push

# Or manually execute migration files in order:
# supabase/migrations/001_create_properties_table.sql
# supabase/migrations/002_create_valuations_table.sql
# ... etc
```

### 2. Row Level Security (RLS)

Ensure RLS policies are enabled:

```sql
-- Enable RLS on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_metrics ENABLE ROW LEVEL SECURITY;
-- ... for all tables

-- Create policies
CREATE POLICY "Users can view their own properties"
  ON properties FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ... more policies
```

### 3. Authentication Configuration

In Supabase Dashboard > Authentication:
- Enable email authentication
- Configure Google OAuth (if using)
- Set site URL and redirect URLs
- Configure email templates

## Frontend Deployment (Vercel)

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy from frontend directory
cd frontend
vercel

# Set environment variables
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
vercel env add VITE_API_URL production

# Deploy to production
vercel --prod
```

### Option 2: Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure project:
   - Framework Preset: Vite
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add environment variables in Settings > Environment Variables
5. Deploy

### Custom Domain Setup

1. Go to Vercel project > Settings > Domains
2. Add your custom domain (e.g., app.your-domain.com)
3. Update DNS records:
   - Add CNAME record: `app` → `cname.vercel-dns.com`
4. Wait for DNS propagation and SSL certificate

### Build Configuration

The `vercel.json` file is configured with:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

## Backend Deployment (Railway)

### Option 1: Railway CLI

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd backend
railway init

# Add environment variables
railway variables set NODE_ENV=production
railway variables set PORT=8080
railway variables set SUPABASE_URL=...
# ... add all environment variables

# Deploy
railway up
```

### Option 2: Railway Dashboard

1. Go to https://railway.app/new
2. Connect your GitHub repository
3. Create new service:
   - Select backend service
   - Root Directory: `backend`
   - Build Command: `npm run build`
   - Start Command: `npm start`
4. Add environment variables in Variables tab
5. Deploy

### Railway Configuration

The service will automatically:
- Detect Node.js application
- Install dependencies
- Build TypeScript code
- Start the server on Railway-provided PORT

### Custom Domain Setup

1. In Railway dashboard, go to service Settings
2. Add custom domain (e.g., api.your-domain.com)
3. Update DNS records:
   - Add CNAME record: `api` → provided Railway URL
4. Wait for SSL certificate provisioning

## GitHub Secrets Configuration

For CI/CD to work, add these secrets in GitHub repository:

**Settings > Secrets and variables > Actions > New repository secret**

### Required Secrets

```
# Vercel Deployment
VERCEL_TOKEN=your-vercel-token
VERCEL_ORG_ID=your-org-id
VERCEL_PROJECT_ID=your-project-id

# Railway Deployment
RAILWAY_TOKEN=your-railway-token

# Supabase (for CI tests)
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key

# Codecov (optional)
CODECOV_TOKEN=your-codecov-token

# Snyk Security Scanning
SNYK_TOKEN=your-snyk-token

# Slack Notifications (optional)
SLACK_WEBHOOK=your-slack-webhook-url

# Lighthouse CI (optional)
LHCI_GITHUB_APP_TOKEN=your-lighthouse-token
```

### How to Get Tokens

**Vercel Token**:
1. Go to https://vercel.com/account/tokens
2. Create new token
3. Copy token value

**Vercel Org ID & Project ID**:
```bash
# Run in frontend directory
vercel link
# This creates .vercel/project.json with IDs
```

**Railway Token**:
1. Go to https://railway.app/account/tokens
2. Create new token
3. Copy token value

**Snyk Token**:
1. Go to https://app.snyk.io/account
2. Copy your auth token

## Deployment Workflow

### Staging Deployment (develop branch)

1. Create and push to `develop` branch:
```bash
git checkout -b develop
git push origin develop
```

2. GitHub Actions automatically:
   - Runs linting and type checks
   - Runs all tests
   - Runs E2E tests
   - Performs security audit
   - Builds frontend and backend
   - Deploys to staging environment
   - Runs Lighthouse CI audit
   - Runs smoke tests

3. Access staging:
   - Frontend: https://staging.your-domain.com
   - Backend: https://api-staging.your-domain.com

### Production Deployment (main branch)

1. Merge `develop` into `main`:
```bash
git checkout main
git merge develop
git push origin main
```

2. GitHub Actions automatically:
   - Runs all tests and checks
   - Builds production artifacts
   - Deploys to production environment
   - Runs smoke tests
   - Sends Slack notification

3. Access production:
   - Frontend: https://your-domain.com
   - Backend: https://api.your-domain.com

### Manual Deployment

If needed, deploy manually:

```bash
# Frontend
cd frontend
vercel --prod

# Backend
cd backend
railway up --service backend-production
```

## Post-Deployment Checklist

### Frontend Checks

- [ ] Application loads without errors
- [ ] Authentication works (signup, login, logout)
- [ ] All routes are accessible
- [ ] API calls succeed
- [ ] Charts render correctly
- [ ] Mobile responsive layout works
- [ ] Performance score >90 (Lighthouse)
- [ ] No console errors

### Backend Checks

- [ ] Health endpoint responds: `curl https://api.your-domain.com/health`
- [ ] API endpoints respond correctly
- [ ] Authentication middleware works
- [ ] Database connections succeed
- [ ] CORS configured correctly
- [ ] Rate limiting works
- [ ] Error handling works
- [ ] Logging captures errors

### Database Checks

- [ ] Migrations applied successfully
- [ ] RLS policies active
- [ ] Indexes created
- [ ] Sample data exists (if seeded)
- [ ] Backup schedule configured
- [ ] Connection pooling configured

## Monitoring & Logging

### Vercel Analytics

1. Enable Web Analytics in Vercel dashboard
2. Monitor:
   - Page views
   - Unique visitors
   - Top pages
   - Referrers
   - Real user metrics (Core Web Vitals)

### Railway Logging

1. View logs in Railway dashboard
2. Set up log drains (optional):
   - Datadog
   - Logtail
   - Papertrail

### Error Tracking

**Option 1: Sentry**

1. Install Sentry:
```bash
npm install @sentry/react @sentry/node
```

2. Configure frontend:
```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

3. Configure backend:
```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV,
});
```

**Option 2: LogRocket**

For session replay and debugging:
```bash
npm install logrocket
```

### Uptime Monitoring

Use one of:
- UptimeRobot (free)
- Pingdom
- StatusCake
- Better Uptime

Configure:
- Frontend: https://your-domain.com
- Backend: https://api.your-domain.com/health
- Check interval: 5 minutes
- Alert via email/Slack when down

### Performance Monitoring

**Lighthouse CI** (automated in GitHub Actions):
- Performance score
- Accessibility score
- Best practices score
- SEO score

**Web Vitals**:
- Largest Contentful Paint (LCP) < 2.5s
- First Input Delay (FID) < 100ms
- Cumulative Layout Shift (CLS) < 0.1

## Backup & Recovery

### Database Backups

Supabase automatically backs up:
- Daily backups retained for 7 days (Free tier)
- Point-in-time recovery available (Pro tier)

**Manual Backup**:
```bash
# Using Supabase CLI
npx supabase db dump -f backup.sql

# Or using pg_dump
pg_dump -h db.your-project.supabase.co -U postgres -d postgres > backup.sql
```

### Application Backup

- Code: GitHub repository (version controlled)
- Configuration: Environment variables documented
- Assets: Stored in version control

### Recovery Process

1. **Database Recovery**:
   - Go to Supabase Dashboard > Database > Backups
   - Select backup date
   - Click "Restore"

2. **Application Recovery**:
   - Revert to previous commit: `git revert HEAD`
   - Or rollback deployment in Vercel/Railway dashboard

## Scaling Considerations

### Frontend Scaling

Vercel automatically handles:
- Global CDN distribution
- Serverless functions scaling
- Automatic caching
- Edge network optimization

**Upgrade when**:
- Traffic > 100GB/month
- Need custom edge configuration
- Require dedicated support

### Backend Scaling

Railway scaling options:
1. **Vertical Scaling** (increase resources):
   - Upgrade service plan
   - Increase CPU/RAM allocation

2. **Horizontal Scaling** (multiple instances):
   - Enable auto-scaling
   - Configure replica count

**Monitor**:
- CPU usage < 70%
- Memory usage < 80%
- Response times < 500ms

### Database Scaling

Supabase scaling:
1. **Connection Pooling**: Already enabled by default
2. **Read Replicas**: For read-heavy workloads
3. **Vertical Scaling**: Upgrade to larger instance
4. **Optimization**:
   - Add indexes on frequently queried columns
   - Optimize slow queries
   - Use materialized views for complex aggregations

## Security Checklist

- [ ] HTTPS enabled everywhere
- [ ] Environment variables secured (never committed)
- [ ] RLS policies active on all tables
- [ ] CORS configured (only allowed origins)
- [ ] Rate limiting active
- [ ] SQL injection protection (parameterized queries)
- [ ] XSS protection (React escaping + CSP headers)
- [ ] JWT tokens with proper expiration
- [ ] Secrets rotation schedule defined
- [ ] Dependency vulnerabilities checked (npm audit)
- [ ] Security headers configured (see vercel.json)
- [ ] DDoS protection (via Vercel/Railway)

## Troubleshooting

### Frontend Issues

**Build Fails**:
```bash
# Check build locally
cd frontend
npm run build

# Check for TypeScript errors
npm run type-check

# Check for missing dependencies
npm install
```

**Blank Page After Deployment**:
- Check browser console for errors
- Verify environment variables are set
- Check API URL is correct
- Verify routing configuration

**API Calls Failing**:
- Check CORS configuration
- Verify API_URL environment variable
- Check network tab for failed requests
- Verify backend is running

### Backend Issues

**Server Not Starting**:
```bash
# Check logs in Railway dashboard
# Verify environment variables
# Check PORT is set correctly
# Verify all dependencies installed
```

**Database Connection Fails**:
- Verify SUPABASE_URL is correct
- Check SUPABASE_SERVICE_KEY is valid
- Test connection from local: `psql -h db.your-project.supabase.co`
- Check Supabase project is active

**High Response Times**:
- Check database query performance
- Add indexes on slow queries
- Enable query caching
- Optimize heavy computations
- Consider read replicas

### CI/CD Issues

**GitHub Actions Failing**:
- Check workflow logs
- Verify all secrets are configured
- Test builds locally
- Check test failures

**Deployment Failing**:
- Verify deployment tokens valid
- Check build succeeds locally
- Verify environment variables
- Check service health endpoints

## Rollback Procedures

### Frontend Rollback

**In Vercel Dashboard**:
1. Go to Deployments tab
2. Find previous working deployment
3. Click "..." menu
4. Select "Promote to Production"

**Via CLI**:
```bash
vercel rollback
```

### Backend Rollback

**In Railway Dashboard**:
1. Go to Deployments tab
2. Find previous working deployment
3. Click "Rollback to this version"

**Via Git**:
```bash
git revert HEAD
git push origin main
# CI/CD will automatically redeploy
```

### Database Rollback

```bash
# Restore from backup
# In Supabase Dashboard > Database > Backups
# Or run migration rollback
npx supabase migration rollback
```

## Cost Estimates

### Free Tier (Getting Started)

- **Vercel**: Free for hobby projects
- **Railway**: $5 credit/month, ~$5-10/month after
- **Supabase**: Free up to 500MB database, 2GB bandwidth
- **Total**: ~$5-10/month

### Production Tier (Recommended)

- **Vercel Pro**: $20/month
- **Railway**: ~$20-50/month (depending on usage)
- **Supabase Pro**: $25/month
- **Monitoring** (Sentry/LogRocket): ~$25/month
- **Total**: ~$90-120/month

### Enterprise Tier

- **Vercel Enterprise**: Custom pricing
- **Railway**: Custom pricing
- **Supabase Team/Enterprise**: Custom pricing
- **Total**: $500+/month

## Support Resources

- **Vercel Documentation**: https://vercel.com/docs
- **Railway Documentation**: https://docs.railway.app
- **Supabase Documentation**: https://supabase.com/docs
- **GitHub Actions**: https://docs.github.com/en/actions
- **Project Issues**: GitHub repository issues

## Maintenance Schedule

### Daily
- Monitor error rates
- Check application uptime
- Review logs for critical errors

### Weekly
- Review performance metrics
- Check dependency vulnerabilities
- Update documentation if needed

### Monthly
- Update dependencies (patch versions)
- Review and rotate secrets
- Backup verification
- Performance optimization review

### Quarterly
- Major dependency updates
- Security audit
- Disaster recovery drill
- Cost optimization review

## Next Steps After Deployment

1. Set up monitoring alerts
2. Configure custom domain
3. Enable SSL/HTTPS
4. Set up error tracking
5. Configure analytics
6. Create status page
7. Document runbooks
8. Train team on deployment process
9. Schedule maintenance windows
10. Plan scaling strategy

---

**Deployment Checklist Complete**: Once all items are checked, your application is production-ready!
