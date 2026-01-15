# Git CLI Setup & Push to GitHub

**Good News**: Git is already installed! (version 2.50.1)

---

## 🔧 Step 1: Configure Git (One-Time Setup)

Run these commands in Terminal:

```bash
# Set your name (will appear in commits)
git config --global user.name "Your Name"

# Set your email (use your GitHub email)
git config --global user.email "your.email@example.com"

# Verify configuration
git config --list
```

**Example**:
```bash
git config --global user.name "John Doe"
git config --global user.email "john@example.com"
```

---

## 📦 Step 2: Prepare Your Project

### 2.1 Create .gitignore File

```bash
cd /Users/home/Documents/2easy

cat > .gitignore << 'GITIGNORE'
# Dependencies
node_modules/
.pnp
.pnp.js

# Environment variables (CRITICAL - Don't commit!)
.env
.env.local
.env.production
.env.development
*.env

# Build outputs
dist/
build/
.next/
out/

# Logs
logs/
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp

# Testing
coverage/

# Temporary
.cache/
*.tmp
GITIGNORE
```

---

## 🚀 Step 3: Push to GitHub

### 3.1 Create GitHub Repository First

1. Go to https://github.com
2. Click green "New" button (or "+" in top right)
3. Repository name: `2easy-dashboard`
4. Description: "Real estate dashboard for property management"
5. Keep it **Public** (or Private if you prefer)
6. **DO NOT** check "Initialize with README"
7. Click "Create repository"

### 3.2 Push Your Code

Copy and paste these commands **one at a time** in Terminal:

```bash
# Navigate to your project
cd /Users/home/Documents/2easy

# Initialize git repository
git init

# Add all files (respects .gitignore)
git add .

# Check what will be committed (optional)
git status

# Create first commit
git commit -m "Initial commit - 2easy Real Estate Dashboard v1.0"

# Connect to your GitHub repository
# REPLACE 'YOUR_USERNAME' with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/2easy-dashboard.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

**You'll be prompted for GitHub credentials**:
- Username: Your GitHub username
- Password: Your GitHub **Personal Access Token** (NOT your password)

---

## 🔑 Step 4: Create GitHub Personal Access Token

GitHub doesn't accept passwords anymore. You need a token:

### Create Token:
1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Note: "2easy deployment"
4. Expiration: 90 days (or "No expiration" for convenience)
5. Select scopes:
   - ✅ **repo** (all checkboxes under it)
   - ✅ **workflow**
6. Click "Generate token"
7. **COPY THE TOKEN** (you won't see it again!)
8. Save it somewhere safe (like a password manager)

### Use Token:
When git asks for password, paste your token instead.

---

## 🔄 Step 5: Verify Upload

```bash
# Check remote connection
git remote -v

# Should show:
# origin  https://github.com/YOUR_USERNAME/2easy-dashboard.git (fetch)
# origin  https://github.com/YOUR_USERNAME/2easy-dashboard.git (push)
```

**Visit**: https://github.com/YOUR_USERNAME/2easy-dashboard

You should see all your code! ✅

---

## 📝 Future Updates (After Initial Push)

When you make changes and want to push again:

```bash
cd /Users/home/Documents/2easy

# Check what changed
git status

# Add all changes
git add .

# Commit with a message
git commit -m "Describe your changes here"

# Push to GitHub
git push
```

**Examples of commit messages**:
```bash
git commit -m "Add user authentication"
git commit -m "Fix dashboard loading issue"
git commit -m "Update environment configuration"
git commit -m "Add security improvements"
```

---

## 🆘 Troubleshooting

### Problem: "Permission denied"
**Solution**: Use Personal Access Token, not password

### Problem: "fatal: not a git repository"
**Solution**: Make sure you're in the right directory:
```bash
cd /Users/home/Documents/2easy
pwd  # Should show: /Users/home/Documents/2easy
```

### Problem: "refusing to merge unrelated histories"
**Solution**: 
```bash
git pull origin main --allow-unrelated-histories
git push origin main
```

### Problem: Large files or node_modules
**Solution**: They should be ignored by .gitignore. If not:
```bash
# Remove from git but keep locally
git rm -r --cached node_modules
git rm --cached .env
git commit -m "Remove ignored files"
git push
```

### Problem: "Updates were rejected"
**Solution**:
```bash
# Pull latest changes first
git pull origin main

# Then push
git push origin main
```

---

## 🎯 Quick Reference

### First Time Setup
```bash
cd /Users/home/Documents/2easy
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/2easy-dashboard.git
git branch -M main
git push -u origin main
```

### Regular Updates
```bash
git add .
git commit -m "Your message here"
git push
```

### Check Status
```bash
git status           # See what changed
git log --oneline    # See commit history
git remote -v        # See GitHub connection
```

---

## ✅ After Pushing to GitHub

Once your code is on GitHub, you can:

1. **Deploy to Vercel**:
   - Go to vercel.com
   - Import your GitHub repository
   - Automatic deployment!

2. **Deploy to Railway**:
   - Go to railway.app
   - Deploy from GitHub repository
   - Automatic deployment!

Both services will automatically redeploy when you push new commits!

---

## 💡 Pro Tips

1. **Commit Often**: Make small, frequent commits with clear messages
2. **Pull Before Push**: If working with others, always pull first
3. **Check Status**: Use `git status` before committing
4. **Use .gitignore**: Never commit .env files or node_modules
5. **Token Security**: Keep your Personal Access Token safe

---

**You're all set!** 🚀

Git is installed, and you have the commands to push your code to GitHub.
