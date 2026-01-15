# Next Steps - Ready to Test Supabase Connection

## ✅ What's Been Done

1. **Environment variables configured** with your Supabase credentials:
   - URL corrected: `https://dbstmwwwhazbzpralwbd.supabase.co`
   - Anon key: `sb_publishable_FOdzQBFiEw46NHa8PffNTQ_fhS7ZOkU`
   - Service key: `sb_secret_UUSuIgMckcHSsmhnYjuzhQ_MfdTfI8w`
   - Random JWT secret generated

2. **Test script created**: `test-supabase.js` - ready to run

3. **All migration files ready** in `supabase/migrations/` (10 files)

4. **Seed data ready** in `supabase/seed/001_seed_mock_data.sql`

## 🔧 What You Need to Do

### Step 1: Install Node.js (REQUIRED)

```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Verify installation
node --version  # Should show v18+ or v20+
npm --version   # Should show v9+ or v10+
```

### Step 2: Install Project Dependencies

```bash
# From project root
cd /Users/home/Documents/2easy

# Install backend dependencies (needed for testing)
cd backend
npm install

# This will install all packages including @supabase/supabase-js
```

### Step 3: Run Supabase Migrations

**Option A: Using Supabase Dashboard (Easier)**

1. Go to https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd
2. Click "SQL Editor" in left sidebar
3. Click "+ New Query"
4. Open each migration file in `supabase/migrations/` and run them in order:
   - `001_create_properties_table.sql`
   - `002_create_valuations_table.sql`
   - `003_create_rental_metrics_table.sql`
   - `004_create_market_insights_table.sql`
   - `005_create_financial_metrics_table.sql`
   - `006_create_health_scores_table.sql`
   - `007_create_portfolio_metrics_table.sql`
   - `008_create_renovation_suggestions_table.sql`
   - `009_create_indexes.sql`
   - `010_setup_rls_policies.sql`

**Option B: Using Supabase CLI**

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref dbstmwwwhazbzpralwbd

# Push migrations
cd /Users/home/Documents/2easy
supabase db push
```

### Step 4: Test the Connection

```bash
# From project root
cd /Users/home/Documents/2easy

# Run the test script
node test-supabase.js
```

**Expected Output:**
```
🔍 Testing Supabase Connection...

URL: https://dbstmwwwhazbzpralwbd.supabase.co
Key: sb_secret_UUSuIgMc...

Test 1: Testing basic connection...
✅ Connection successful!
✅ Properties table exists!

Test 2: Testing service key permissions...
✅ Service key is valid!

Test 3: Checking database tables...
============================================================
✅ SUPABASE CONNECTION TEST COMPLETE
============================================================
```

### Step 5: Create Test User & Seed Data

1. **Create test user in Supabase Dashboard:**
   - Go to Authentication → Users
   - Click "Add user" → "Create new user"
   - Email: `test@example.com`
   - Password: `TestPassword123!`
   - Click "Create user"
   - **Copy the user ID** (you'll need it)

2. **Edit the seed file:**
   - Open `supabase/seed/001_seed_mock_data.sql`
   - Find line 18: `test_user_id UUID := 'YOUR_USER_ID_HERE'::UUID;`
   - Replace `YOUR_USER_ID_HERE` with the actual user ID you copied
   - Example: `test_user_id UUID := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::UUID;`

3. **Run the seed script in Supabase SQL Editor:**
   - Copy the entire contents of `001_seed_mock_data.sql`
   - Paste into SQL Editor
   - Click "Run"
   - You should see: "Mock data seeded successfully!"

## ✅ Verification Checklist

After completing all steps, verify:

```bash
# 1. Node.js installed
node --version
npm --version

# 2. Dependencies installed
ls backend/node_modules/@supabase

# 3. Connection test passes
node test-supabase.js

# 4. Check data in Supabase Dashboard
# Go to: Table Editor → properties
# You should see 5 sample properties
```

## 📊 What You'll Have After Setup

- ✅ 8 database tables created
- ✅ Row Level Security enabled
- ✅ 5 sample properties with complete data
- ✅ Test user account
- ✅ All metrics populated (valuations, rental, financial, etc.)
- ✅ Ready to start building the dashboard!

## 🚀 After Successful Setup

Once everything is working:

1. **Update project status**:
   ```bash
   # Mark Supabase configuration as complete
   # Move to Step 3: Authentication Implementation
   ```

2. **Start development servers** (once all npm dependencies are installed):
   ```bash
   # Terminal 1 - Frontend
   cd frontend
   npm install
   npm run dev

   # Terminal 2 - Backend
   cd backend
   npm install
   npm run dev
   ```

3. **View the app**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - Health check: http://localhost:3001/health

## 📚 Documentation Reference

- **Detailed Supabase setup**: `SUPABASE_SETUP.md`
- **Project overview**: `README.md`
- **Quick reference**: `QUICK_START.md`
- **Full implementation plan**: `.claude/plans/elegant-drifting-hanrahan.md`

## ⚠️ Important Security Notes

1. **Never commit `.env` files** to git (they're in `.gitignore`)
2. **Never share your service key** publicly
3. **Regenerate keys** if accidentally exposed
4. **Use strong JWT secret** in production

## 🆘 Troubleshooting

### Connection fails with "Invalid API key"
- Check that your keys are correct in `backend/.env`
- Make sure there are no extra spaces or quotes

### "relation does not exist" errors
- You haven't run the migrations yet
- Follow Step 3 above to create tables

### "permission denied" errors
- RLS policies are working correctly
- Make sure you're using the service_role key for backend
- Frontend should use anon key

## 📞 Need Help?

Check these files:
- `SUPABASE_SETUP.md` - Comprehensive Supabase guide
- `SETUP_GUIDE.md` - General setup guide
- `PROJECT_STATUS.md` - Current implementation status

---

**Current Status**: Ready to test Supabase connection (pending Node.js installation)

**Next Phase**: Step 3 - Authentication Implementation
