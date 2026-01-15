# Quick Deploy Checklist - Your Domain

**Goal**: Get 2easy Dashboard live in 1-2 hours  
**Domain**: yourdomain.com

---

## ✅ Step-by-Step Checklist

### 📦 Preparation (10 minutes)
- [ ] **1.1** Domain purchased (e.g., GoDaddy, Namecheap)
- [ ] **1.2** GitHub account created
- [ ] **1.3** Code pushed to GitHub repository
- [ ] **1.4** Strong passwords ready for new accounts

---

### 🗄️ Database Setup - Supabase (20 minutes)
- [ ] **2.1** Create account at https://supabase.com
- [ ] **2.2** Create new project "2easy-production"
- [ ] **2.3** Save database password securely
- [ ] **2.4** Run migrations (SQL Editor or Supabase CLI)
- [ ] **2.5** Copy credentials:
  ```
  Project URL: https://xxxxx.supabase.co
  anon key: eyJhbGc...
  service_role key: eyJhbGc...
  ```
- [ ] **2.6** Enable Email authentication (Settings → Auth)

**✅ Test**: Visit Supabase dashboard, see empty tables

---

### 🖥️ Backend Deployment - Railway (20 minutes)
- [ ] **3.1** Create account at https://railway.app (use GitHub)
- [ ] **3.2** New Project → Deploy from GitHub → Select your repo
- [ ] **3.3** Configure:
  - Root Directory: `backend`
  - Build Command: `npm install && npm run build`
  - Start Command: `npm start`
- [ ] **3.4** Add environment variables:
  ```bash
  NODE_ENV=production
  PORT=3000
  SUPABASE_URL=https://xxxxx.supabase.co
  SUPABASE_ANON_KEY=your_anon_key
  SUPABASE_SERVICE_KEY=your_service_key
  JWT_SECRET=<generate 32+ character random string>
  CORS_ORIGIN=https://yourdomain.com
  LOG_LEVEL=info
  ```
- [ ] **3.5** Deploy and wait for build
- [ ] **3.6** Copy Railway URL: `https://backend-xxx.up.railway.app`

**✅ Test**: Visit `https://backend-xxx.up.railway.app/health`  
**Expected**: `{"status":"ok",...}`

---

### 🌐 Frontend Deployment - Vercel (20 minutes)
- [ ] **4.1** Create account at https://vercel.com (use GitHub)
- [ ] **4.2** Import Project → Select your GitHub repo
- [ ] **4.3** Configure:
  - Framework: Vite
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
- [ ] **4.4** Add environment variables:
  ```bash
  VITE_API_URL=https://backend-xxx.up.railway.app
  VITE_SUPABASE_URL=https://xxxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=your_anon_key
  VITE_NODE_ENV=production
  ```
- [ ] **4.5** Deploy and wait for build
- [ ] **4.6** Copy Vercel URL: `https://2easy-xxx.vercel.app`

**✅ Test**: Visit Vercel URL, see homepage load

---

### 🌍 Custom Domain Setup (20 minutes)
- [ ] **5.1** In Vercel → Settings → Domains
- [ ] **5.2** Add your domain: `yourdomain.com`
- [ ] **5.3** Copy DNS records shown by Vercel
- [ ] **5.4** Go to your domain provider's DNS settings
- [ ] **5.5** Add A record:
  ```
  Type: A
  Name: @ (or leave blank)
  Value: 76.76.21.21
  TTL: 3600
  ```
- [ ] **5.6** Add CNAME for www (optional):
  ```
  Type: CNAME
  Name: www
  Value: cname.vercel-dns.com
  TTL: 3600
  ```
- [ ] **5.7** Wait 10-60 minutes for DNS propagation
- [ ] **5.8** Check status in Vercel → Domains

**✅ Test**: Visit `https://yourdomain.com` (after DNS propagates)

---

### 🔄 Update CORS for Custom Domain (5 minutes)
- [ ] **6.1** In Railway → Variables → Edit `CORS_ORIGIN`
- [ ] **6.2** Set to: `https://yourdomain.com`
- [ ] **6.3** In Vercel → Environment Variables → Edit `VITE_API_URL`
- [ ] **6.4** Keep as Railway URL OR set custom backend domain
- [ ] **6.5** Redeploy both services (if changed)

**✅ Test**: Sign up on your domain, verify it works

---

### ✅ Final Testing (10 minutes)
- [ ] **7.1** Open `https://yourdomain.com`
- [ ] **7.2** Check SSL (green padlock)
- [ ] **7.3** Create account
- [ ] **7.4** Login
- [ ] **7.5** Add a property
- [ ] **7.6** View dashboard
- [ ] **7.7** Check all charts load
- [ ] **7.8** Open browser console → no errors
- [ ] **7.9** Test on mobile device
- [ ] **7.10** Run Lighthouse audit (Chrome DevTools)

**✅ Success Criteria**:
- ✅ Frontend loads with HTTPS
- ✅ Can create account and login
- ✅ Dashboard displays property data
- ✅ No console errors
- ✅ Lighthouse score > 80

---

## 🎯 Summary

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | https://yourdomain.com | User interface |
| **Backend** | Railway URL | API server |
| **Database** | Supabase | PostgreSQL database |

### Environment Variables Created
- **Vercel**: 4 variables (API URL, Supabase config)
- **Railway**: 8 variables (Node, database, security)
- **Supabase**: Auth providers enabled

### Total Time: ~1-2 hours
### Total Cost: $0/month (free tiers)

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| White screen | Check Vercel logs, verify VITE_API_URL |
| CORS errors | Update CORS_ORIGIN in Railway |
| Can't login | Check Supabase credentials |
| Domain not loading | Wait for DNS (up to 24h), check DNS records |
| API errors | Check Railway logs, verify env variables |

---

## 📞 Need Help?

**Check logs**:
- Vercel: Dashboard → Deployments → Logs
- Railway: Dashboard → View Logs  
- Supabase: Dashboard → Logs

**Test commands**:
```bash
# Test backend
curl https://backend-xxx.up.railway.app/health

# Test frontend
curl -I https://yourdomain.com

# Check DNS
dig yourdomain.com
```

---

## 🎉 Deployment Complete!

When all checkboxes are checked, your 2easy Real Estate Dashboard is live!

**Next steps**:
1. ✅ Share with friends/beta users
2. ✅ Set up monitoring (Sentry, UptimeRobot)
3. ✅ Create your first properties
4. ✅ Collect feedback
5. ✅ Iterate and improve

**Congratulations! Your app is live!** 🚀
