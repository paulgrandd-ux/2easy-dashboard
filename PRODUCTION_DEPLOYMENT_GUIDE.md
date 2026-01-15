# Production Deployment Guide - 2easy Real Estate Dashboard

**Version**: 1.0  
**Environment**: Production  
**Last Updated**: January 2026

---

## 🎯 Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing (unit, integration, E2E)
- [ ] Code review completed
- [ ] No console.log or debug code in production
- [ ] Environment variables verified
- [ ] Dependencies updated (`npm audit` clean)
- [ ] TypeScript compilation successful
- [ ] Linting passing

### Security
- [ ] Security scan completed
- [ ] No credentials in code
- [ ] API keys rotated from development
- [ ] HTTPS enforced
- [ ] Security headers configured
- [ ] Rate limiting active
- [ ] CSRF protection enabled

### Performance
- [ ] Lighthouse score > 90
- [ ] Bundle size optimized
- [ ] Images optimized
- [ ] Code splitting implemented
- [ ] Lazy loading configured

### Infrastructure
- [ ] Database backup created
- [ ] Rollback procedure tested
- [ ] Monitoring configured
- [ ] Alerts tested
- [ ] Health checks working

---

## 🗂️ Environment Configuration

### 1. Vercel (Frontend)

#### Production Environment Variables
Log into Vercel Dashboard → Project Settings → Environment Variables:

```bash
# API Configuration
VITE_API_URL=https://api.2easy.com
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ERROR_TRACKING=true

# External Services
VITE_MAPBOX_TOKEN=your-production-mapbox-token
VITE_SENTRY_DSN=your-sentry-dsn

# Environment
VITE_NODE_ENV=production
```

#### Deployment Settings
```bash
# Build Command
npm run build

# Output Directory
dist

# Install Command
npm install

# Node Version
18.x
```

### 2. Railway (Backend)

#### Production Environment Variables
Log into Railway Dashboard → Project → Variables:

```bash
# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database (Supabase)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-production-anon-key
SUPABASE_SERVICE_KEY=your-production-service-key
DATABASE_URL=your-supabase-connection-string

# Authentication
JWT_SECRET=your-production-jwt-secret
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# Security
CORS_ORIGIN=https://2easy.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# External Services
MAPBOX_API_KEY=your-production-mapbox-key
SENTRY_DSN=your-sentry-dsn

# Email (if configured)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
SMTP_FROM=noreply@2easy.com

# Logging
LOG_LEVEL=info
```

### 3. Supabase (Database)

#### Configuration
Log into Supabase Dashboard → Project Settings:

```bash
# Connection Pooling
Connection Mode: Transaction
Pool Size: 15

# Auto-pause
Disabled (for production)

# Backup
Daily automatic backups: Enabled
Point-in-time recovery: Enabled
Retention: 7 days

# Security
Row Level Security: Enabled on all tables
SSL Mode: Required
```

---

## 🚀 Deployment Steps

### Step 1: Pre-Deployment

#### Create Backup
```bash
# Backup database (automatic with Supabase)
# Verify in Supabase Dashboard → Database → Backups

# Backup current deployments
# Vercel: Note current deployment URL
# Railway: Note current deployment version
```

#### Smoke Test on Staging
```bash
# Run full test suite on staging
npm run test:e2e -- --env=staging

# Manual smoke test
1. Login
2. Create property
3. View dashboard
4. Test critical flows
```

### Step 2: Database Migrations

#### Run Migrations (If Any)
```bash
# Connect to Supabase
# Run migrations through Supabase Dashboard → SQL Editor

# Or use Supabase CLI
supabase db push

# Verify migration
SELECT * FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 5;
```

#### Verify Data Integrity
```bash
# Check row counts
SELECT 
  'properties' as table_name, COUNT(*) as count FROM properties
UNION ALL
SELECT 'users', COUNT(*) FROM auth.users
UNION ALL
SELECT 'property_valuations', COUNT(*) FROM property_valuations;

# Check for orphaned records
SELECT COUNT(*) FROM properties 
WHERE user_id NOT IN (SELECT id FROM auth.users);
```

### Step 3: Deploy Backend

#### Deploy to Railway
```bash
# Option 1: Push to main branch (auto-deploy)
git checkout main
git pull origin main
git merge develop
git push origin main

# Option 2: Manual deploy via Railway CLI
railway up

# Option 3: Deploy via Railway Dashboard
# Railway Dashboard → Deployments → Deploy Latest
```

#### Verify Backend Deployment
```bash
# Check health endpoint
curl https://api.2easy.com/health

# Expected response:
# {"status":"ok","timestamp":"2026-01-15T10:30:00Z","uptime":12345}

# Check database connection
curl https://api.2easy.com/health/db

# Expected response:
# {"status":"ok","database":"connected","timestamp":"..."}

# Check logs
railway logs

# Look for:
# ✓ Server started on port 3000
# ✓ Database connected
# ✓ No error messages
```

### Step 4: Deploy Frontend

#### Deploy to Vercel
```bash
# Option 1: Push to main branch (auto-deploy)
git push origin main

# Option 2: Manual deploy via Vercel CLI
cd frontend
vercel --prod

# Option 3: Deploy via Vercel Dashboard
# Vercel Dashboard → Deployments → Promote to Production
```

#### Verify Frontend Deployment
```bash
# Check deployment
curl -I https://2easy.com

# Expected:
# HTTP/2 200

# Verify in browser
# 1. Open https://2easy.com
# 2. Check console for errors
# 3. Verify API calls working
# 4. Test login flow
```

### Step 5: Post-Deployment Verification

#### Smoke Test Production
```bash
# Manual testing checklist:
1. [ ] Homepage loads
2. [ ] Login works
3. [ ] Dashboard displays
4. [ ] Can create property
5. [ ] Charts render
6. [ ] No console errors
7. [ ] Mobile responsive
8. [ ] SSL certificate valid
```

#### Automated Verification
```bash
# Run E2E tests against production
npm run test:e2e -- --env=production

# Check monitoring
# 1. Sentry: No new errors
# 2. Vercel Analytics: Deployment successful
# 3. UptimeRobot: All monitors green
# 4. Railway: Deployment healthy
```

#### Performance Check
```bash
# Run Lighthouse audit
lighthouse https://2easy.com --only-categories=performance,accessibility,best-practices,seo

# Expected scores:
# Performance: > 90
# Accessibility: > 90
# Best Practices: > 90
# SEO: > 90
```

---

## 🔄 Rollback Procedure

### When to Rollback
- Critical bugs in production
- High error rate (> 10%)
- Service degradation
- Data corruption risk
- Security vulnerability

### Rollback Steps

#### 1. Rollback Frontend (Vercel)
```bash
# Via Vercel Dashboard
1. Go to Vercel Dashboard → Deployments
2. Find previous stable deployment
3. Click "Promote to Production"
4. Verify rollback successful

# Via Vercel CLI
vercel promote [previous-deployment-url]
```

#### 2. Rollback Backend (Railway)
```bash
# Via Railway Dashboard
1. Go to Railway Dashboard → Deployments
2. Find previous stable deployment
3. Click "Rollback to this deployment"
4. Verify rollback successful

# Via Railway CLI
railway rollback [deployment-id]
```

#### 3. Rollback Database Migration (If Needed)
```bash
# CAUTION: Only if migration caused issues
# and rollback migration exists

# Run rollback migration
# Supabase Dashboard → SQL Editor
# Run the down migration SQL

# OR revert to backup
# Supabase Dashboard → Database → Backups
# Click "Restore" on desired backup
```

#### 4. Verify Rollback
```bash
# Check all services
curl https://2easy.com
curl https://api.2easy.com/health

# Monitor error rates
# Sentry Dashboard → check error rate

# Check user impact
# Verify users can login and use app
```

---

## 🔍 Post-Deployment Monitoring

### First 30 Minutes
Monitor closely for:
- Error rate spikes
- Performance degradation
- Failed deployments
- User complaints

### First 24 Hours
- Review error logs hourly
- Check performance metrics
- Monitor user feedback
- Track key metrics (signups, logins)

### First Week
- Daily review of metrics
- Collect user feedback
- Fix any non-critical issues
- Plan hotfixes if needed

---

## 🚨 Emergency Procedures

### Production Down
1. **Immediate**: Check monitoring dashboards
2. **Quick Fix**: Rollback if recent deployment
3. **Communication**: Update status page
4. **Investigation**: Check logs and errors
5. **Resolution**: Fix and redeploy
6. **Post-Mortem**: Document incident

### High Error Rate
1. **Assess**: Determine scope and impact
2. **Investigate**: Check Sentry for error patterns
3. **Fix or Rollback**: Decide based on severity
4. **Monitor**: Watch error rate after fix
5. **Document**: Create incident report

### Database Issues
1. **Don't Panic**: Don't make hasty changes
2. **Read-Only**: Consider making DB read-only if risk of corruption
3. **Contact Support**: Escalate to Supabase if needed
4. **Restore**: From backup if necessary
5. **Investigate**: Root cause analysis

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Security scan clean
- [ ] Performance benchmarks met
- [ ] Database backup created
- [ ] Team notified of deployment
- [ ] Rollback procedure reviewed

### Deployment
- [ ] Database migrations run successfully
- [ ] Backend deployed and verified
- [ ] Frontend deployed and verified
- [ ] Health checks passing
- [ ] No errors in logs
- [ ] Monitoring active

### Post-Deployment
- [ ] Smoke tests passed
- [ ] Performance acceptable
- [ ] No error rate spike
- [ ] User flows working
- [ ] Team notified of success
- [ ] Deployment documented

---

## 📊 Deployment Metrics

Track these metrics for each deployment:

### Deployment Health
- Deployment frequency
- Deployment duration
- Deployment success rate
- Time to rollback (if needed)

### Quality Metrics
- Bug escape rate
- Post-deployment error rate
- Performance regression rate
- Rollback rate

### Business Impact
- User complaints
- Support tickets
- Feature adoption
- User satisfaction

---

## 🎓 Best Practices

### Do's
✅ Deploy during low-traffic hours
✅ Deploy incrementally (feature flags)
✅ Have someone review deployment
✅ Monitor closely after deployment
✅ Document all changes
✅ Communicate with team
✅ Have rollback plan ready

### Don'ts
❌ Deploy on Fridays (unless necessary)
❌ Deploy multiple changes at once
❌ Skip testing on staging
❌ Ignore monitoring alerts
❌ Deploy without backup
❌ Deploy when on-call not available
❌ Make database changes without rollback plan

---

## 📅 Deployment Schedule

### Regular Deployments
- **Tuesday/Wednesday**: Preferred deployment days
- **10 AM - 2 PM**: Preferred deployment window
- **Friday**: Avoid unless critical hotfix
- **Weekends**: Emergency only

### Release Cadence
- **Hotfixes**: As needed
- **Minor releases**: Weekly (Tuesday)
- **Major releases**: Bi-weekly
- **Database changes**: Monthly (with maintenance window)

---

## 🔐 Security Considerations

### Secrets Management
- Never commit secrets to git
- Rotate all secrets before production
- Use different secrets for staging/production
- Store secrets in environment variables
- Audit secret access regularly

### Access Control
- Limit production access
- Use 2FA for all production access
- Audit all production changes
- Log all administrative actions
- Review access quarterly

---

## 📞 Support Contacts

### Internal
- **On-Call Engineer**: +1-XXX-XXX-XXXX
- **DevOps Lead**: email@2easy.com
- **CTO**: email@2easy.com

### External
- **Vercel Support**: support@vercel.com
- **Railway Support**: help@railway.app
- **Supabase Support**: support@supabase.io

---

**Status**: Ready for Production Deployment  
**Approved By**: [Name]  
**Date**: [Date]

---

**Remember**: Measure twice, deploy once. When in doubt, don't deploy!
