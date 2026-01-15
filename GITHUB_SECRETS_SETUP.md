# GitHub Secrets Setup Guide

This guide explains how to configure GitHub secrets for the CI/CD pipeline.

## Required Secrets

Navigate to your GitHub repository:
**Settings > Secrets and variables > Actions > New repository secret**

### 1. Vercel Deployment Secrets

#### VERCEL_TOKEN
Your Vercel authentication token.

**How to get it:**
1. Go to https://vercel.com/account/tokens
2. Click "Create Token"
3. Name it "GitHub Actions CI/CD"
4. Copy the token value
5. Add to GitHub secrets as `VERCEL_TOKEN`

#### VERCEL_ORG_ID
Your Vercel organization/team ID.

**How to get it:**
1. Run in your frontend directory:
   ```bash
   cd frontend
   npm install -g vercel
   vercel login
   vercel link
   ```
2. This creates `.vercel/project.json`
3. Open the file and copy the `orgId` value
4. Add to GitHub secrets as `VERCEL_ORG_ID`

#### VERCEL_PROJECT_ID
Your Vercel project ID.

**How to get it:**
1. Same as above - from `.vercel/project.json`
2. Copy the `projectId` value
3. Add to GitHub secrets as `VERCEL_PROJECT_ID`

**Note:** Add `.vercel` to your `.gitignore` to avoid committing project config.

### 2. Railway Deployment Secret

#### RAILWAY_TOKEN
Your Railway API token.

**How to get it:**
1. Go to https://railway.app/account/tokens
2. Click "Create Token"
3. Name it "GitHub Actions"
4. Copy the token value
5. Add to GitHub secrets as `RAILWAY_TOKEN`

### 3. Supabase Secrets (for CI tests)

#### VITE_SUPABASE_URL
Your Supabase project URL.

**How to get it:**
1. Go to your Supabase project dashboard
2. Click Settings > API
3. Copy the "Project URL"
4. Add to GitHub secrets as `VITE_SUPABASE_URL`

#### VITE_SUPABASE_ANON_KEY
Your Supabase anonymous key.

**How to get it:**
1. Same location: Settings > API
2. Copy the "anon public" key
3. Add to GitHub secrets as `VITE_SUPABASE_ANON_KEY`

### 4. Code Coverage (Optional but Recommended)

#### CODECOV_TOKEN
Token for uploading test coverage to Codecov.

**How to get it:**
1. Go to https://codecov.io
2. Sign in with GitHub
3. Add your repository
4. Copy the upload token
5. Add to GitHub secrets as `CODECOV_TOKEN`

**Why use it:** Track test coverage over time, enforce coverage requirements in PRs.

### 5. Security Scanning (Optional but Recommended)

#### SNYK_TOKEN
Token for security vulnerability scanning.

**How to get it:**
1. Go to https://app.snyk.io
2. Sign up/login
3. Go to Account Settings
4. Copy your Auth Token
5. Add to GitHub secrets as `SNYK_TOKEN`

**Why use it:** Automatically scan for security vulnerabilities in dependencies.

### 6. Slack Notifications (Optional)

#### SLACK_WEBHOOK
Webhook URL for deployment notifications.

**How to get it:**
1. Go to https://api.slack.com/apps
2. Create new app or select existing
3. Enable Incoming Webhooks
4. Create webhook for your channel
5. Copy the webhook URL
6. Add to GitHub secrets as `SLACK_WEBHOOK`

**Why use it:** Get notified in Slack when deployments succeed or fail.

### 7. Lighthouse CI (Optional)

#### LHCI_GITHUB_APP_TOKEN
Token for Lighthouse CI GitHub App.

**How to get it:**
1. Install Lighthouse CI GitHub App: https://github.com/apps/lighthouse-ci
2. Configure for your repository
3. Copy the app token from settings
4. Add to GitHub secrets as `LHCI_GITHUB_APP_TOKEN`

**Why use it:** Automated performance audits with historical tracking.

## Secrets Checklist

### Minimum Required (for deployment to work)
- [x] VERCEL_TOKEN
- [x] VERCEL_ORG_ID
- [x] VERCEL_PROJECT_ID
- [x] RAILWAY_TOKEN
- [x] VITE_SUPABASE_URL
- [x] VITE_SUPABASE_ANON_KEY

### Recommended (for full CI/CD features)
- [ ] CODECOV_TOKEN
- [ ] SNYK_TOKEN
- [ ] SLACK_WEBHOOK
- [ ] LHCI_GITHUB_APP_TOKEN

## Verifying Secrets

After adding secrets, verify they're configured:

1. Go to repository Settings > Secrets and variables > Actions
2. You should see all secrets listed (values are hidden)
3. Trigger a workflow to test:
   ```bash
   git commit --allow-empty -m "Test CI/CD"
   git push origin develop
   ```
4. Check Actions tab to see if workflow runs successfully

## Security Best Practices

### DO:
- ✅ Rotate tokens every 90 days
- ✅ Use separate tokens for staging and production
- ✅ Limit token permissions to minimum required
- ✅ Monitor token usage in Vercel/Railway dashboards
- ✅ Revoke tokens immediately if compromised

### DON'T:
- ❌ Never commit secrets to repository
- ❌ Never share secrets in plain text
- ❌ Never use production secrets in development
- ❌ Never log secrets in CI/CD output
- ❌ Never store secrets in code comments

## Updating Secrets

To update a secret:

1. Go to Settings > Secrets and variables > Actions
2. Click on the secret name
3. Click "Update secret"
4. Enter new value
5. Click "Update secret"

**Note:** Updated secrets take effect immediately in new workflow runs.

## Environment-Specific Secrets

For different environments (staging vs production), you can use:

**Option 1: Branch-based secrets** (current approach)
- Use same secrets, CI/CD detects branch
- Staging deploys on `develop` branch
- Production deploys on `main` branch

**Option 2: Environment secrets**
1. Go to Settings > Environments
2. Create environments: `staging`, `production`
3. Add environment-specific secrets
4. Update workflow to use environments

Example workflow change:
```yaml
deploy-production:
  environment: production
  steps:
    - uses: actions/checkout@v4
    # Secrets from 'production' environment
```

## Troubleshooting

### Secret not found error
**Error:** `Secret VERCEL_TOKEN not found`

**Solution:**
1. Verify secret is added in Settings > Secrets
2. Check secret name matches exactly (case-sensitive)
3. Ensure workflow has access to secrets
4. For organization repos, check repository access settings

### Invalid token error
**Error:** `Invalid token` or `Authentication failed`

**Solution:**
1. Verify token hasn't expired
2. Regenerate token in Vercel/Railway
3. Update GitHub secret with new token
4. Check token has correct permissions

### Secrets not updating
**Error:** Old secret value still being used

**Solution:**
1. Clear GitHub Actions cache:
   - Go to Actions tab
   - Click on workflow
   - Click "..." > "Delete workflow cache"
2. Re-run workflow

### Branch protection conflicts
**Error:** Can't deploy due to branch protection

**Solution:**
1. Go to Settings > Branches
2. Edit branch protection rule for `main`
3. Add GitHub Actions bot to bypass list
4. Or require pull request reviews only

## Getting Help

If you encounter issues:

1. **Check workflow logs:**
   - Go to Actions tab
   - Click on failed workflow
   - Expand failed step
   - Look for specific error messages

2. **Common issues:**
   - Secret name typo (case-sensitive)
   - Token expired or revoked
   - Insufficient permissions
   - Service API changes

3. **Resources:**
   - GitHub Actions docs: https://docs.github.com/en/actions
   - Vercel CLI docs: https://vercel.com/docs/cli
   - Railway docs: https://docs.railway.app

4. **Support:**
   - GitHub Discussions: Post in repository discussions
   - Vercel Support: https://vercel.com/support
   - Railway Discord: https://discord.gg/railway

## Quick Reference

| Secret | Purpose | Where to get | Required |
|--------|---------|--------------|----------|
| VERCEL_TOKEN | Deploy to Vercel | vercel.com/account/tokens | Yes |
| VERCEL_ORG_ID | Vercel org ID | `vercel link` output | Yes |
| VERCEL_PROJECT_ID | Vercel project ID | `vercel link` output | Yes |
| RAILWAY_TOKEN | Deploy to Railway | railway.app/account/tokens | Yes |
| VITE_SUPABASE_URL | Supabase project URL | Supabase dashboard | Yes |
| VITE_SUPABASE_ANON_KEY | Supabase anon key | Supabase dashboard | Yes |
| CODECOV_TOKEN | Code coverage | codecov.io | No |
| SNYK_TOKEN | Security scanning | snyk.io | No |
| SLACK_WEBHOOK | Slack notifications | Slack API | No |
| LHCI_GITHUB_APP_TOKEN | Lighthouse CI | GitHub Apps | No |

---

**Setup Time:** ~15-30 minutes for all secrets
**Minimum Setup:** ~5 minutes for required secrets only
