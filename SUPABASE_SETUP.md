# Supabase Setup Guide - Step by Step

This guide will walk you through setting up Supabase for the 2easy Real Estate Dashboard.

## Table of Contents
1. [Create Supabase Account](#1-create-supabase-account)
2. [Create New Project](#2-create-new-project)
3. [Get Your Credentials](#3-get-your-credentials)
4. [Configure Environment Variables](#4-configure-environment-variables)
5. [Understand the Database Schema](#5-understand-the-database-schema)
6. [Create Database Tables](#6-create-database-tables)
7. [Set Up Row Level Security](#7-set-up-row-level-security)
8. [Create Indexes](#8-create-indexes)
9. [Seed Mock Data](#9-seed-mock-data)
10. [Test the Connection](#10-test-the-connection)

---

## 1. Create Supabase Account

### Steps:

1. **Go to Supabase**
   - Visit https://supabase.com
   - Click "Start your project"

2. **Sign Up**
   - You can sign up with:
     - GitHub account (recommended)
     - Email and password
   - Complete the verification process

3. **Verify Email**
   - Check your email for verification link
   - Click the link to verify your account

---

## 2. Create New Project

### Steps:

1. **Click "New Project"**
   - After logging in, you'll see your dashboard
   - Click the green "New Project" button

2. **Fill in Project Details**
   ```
   Organization: Create new or select existing
   Project Name: 2easy-real-estate-dashboard
   Database Password: [Generate a strong password]
   Region: Choose closest to your location
   Pricing Plan: Free (sufficient for development)
   ```

3. **Important: Save Your Database Password!**
   - Write it down somewhere safe
   - You'll need it to connect to the database
   - You can't retrieve it later if you lose it

4. **Click "Create New Project"**
   - Project creation takes 1-2 minutes
   - Wait for "Setting up project..." to complete

---

## 3. Get Your Credentials

### Steps:

1. **Go to Project Settings**
   - Click on "Settings" icon (gear) in the left sidebar
   - Click "API" from the settings menu

2. **Find Your Credentials**

   You'll see:

   **Project URL:**
   ```
   https://xxxxxxxxxxxx.supabase.co
   ```
   Copy this - you'll need it for `SUPABASE_URL`

   **Project API Keys:**

   - **anon/public key** (starts with `eyJ...`)
     - This is safe to use in your frontend
     - Copy this for `SUPABASE_ANON_KEY`

   - **service_role key** (starts with `eyJ...`)
     - ⚠️ **NEVER** expose this publicly
     - Only use in backend/server
     - Copy this for `SUPABASE_SERVICE_KEY`

3. **Save These Credentials**
   - Keep them in a secure location
   - You'll need them in the next step

---

## 4. Configure Environment Variables

### Steps:

1. **Update Frontend Environment Variables**

   Edit `frontend/.env`:
   ```bash
   VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_MAPBOX_API_KEY=your-mapbox-key-here
   VITE_API_BASE_URL=http://localhost:3001/api/v1
   ```

2. **Update Backend Environment Variables**

   Edit `backend/.env`:
   ```bash
   SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   JWT_SECRET=your-random-secret-key-change-this-123456
   PORT=3001
   NODE_ENV=development
   ```

   **Generate a JWT Secret:**
   ```bash
   # Run this command to generate a random secret
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Update Root Environment Variables**

   Edit `.env` (if needed):
   ```bash
   # Add any shared environment variables here
   ```

---

## 5. Understand the Database Schema

### Tables We'll Create:

1. **users** - Managed by Supabase Auth (auto-created)
2. **properties** - Core property information
3. **property_valuations** - Market value estimates
4. **rental_metrics** - Rental performance data
5. **market_insights** - Neighborhood and market data
6. **financial_metrics** - ROI and cash flow data
7. **property_health_scores** - Property quality scores
8. **portfolio_metrics** - Portfolio-wide metrics
9. **renovation_suggestions** - Improvement recommendations

### Entity Relationship:

```
users (Supabase Auth)
  ↓ (1:many)
properties
  ↓ (1:1)
  ├── property_valuations
  ├── rental_metrics
  ├── financial_metrics
  ├── property_health_scores
  └── renovation_suggestions

properties
  ↓ (many:1)
market_insights (grouped by postal_code)

users
  ↓ (1:1)
portfolio_metrics
```

---

## 6. Create Database Tables

You have two options for creating tables:

### Option A: Using Supabase SQL Editor (Easier)

1. **Go to SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "+ New Query"

2. **Run Each Migration**
   - I'll provide the SQL for each table below
   - Copy and paste each SQL statement
   - Click "Run" for each one
   - Check for success message

3. **Create Tables in Order:**

#### Migration 1: Properties Table

```sql
-- Create enum types
CREATE TYPE property_type AS ENUM ('apartment', 'house', 'commercial');

-- Create properties table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  address JSONB NOT NULL,
  property_type property_type NOT NULL,
  bedrooms INTEGER,
  bathrooms INTEGER,
  usable_area_sqm DECIMAL(10, 2) NOT NULL,
  construction_year INTEGER NOT NULL,
  purchase_price DECIMAL(12, 2),
  purchase_date DATE,
  is_rented BOOLEAN DEFAULT false,
  monthly_rent DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_properties_updated_at
BEFORE UPDATE ON properties
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Add comment
COMMENT ON TABLE properties IS 'Core property information';
```

#### Migration 2: Property Valuations Table

```sql
CREATE TABLE property_valuations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  estimated_value DECIMAL(12, 2) NOT NULL,
  valuation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  price_per_sqm DECIMAL(10, 2) NOT NULL,
  neighborhood_avg_price_per_sqm DECIMAL(10, 2) NOT NULL,
  appreciation_percent DECIMAL(5, 2) NOT NULL,
  data_source VARCHAR(50) DEFAULT 'mock',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE property_valuations IS 'Property valuation estimates over time';
```

#### Migration 3: Rental Metrics Table

```sql
CREATE TABLE rental_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  suggested_min_rent DECIMAL(10, 2) NOT NULL,
  suggested_avg_rent DECIMAL(10, 2) NOT NULL,
  suggested_max_rent DECIMAL(10, 2) NOT NULL,
  rental_yield_percent DECIMAL(5, 2) NOT NULL,
  occupancy_rate_percent DECIMAL(5, 2),
  avg_days_on_market INTEGER,
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE rental_metrics IS 'Rental performance and market metrics';
```

#### Migration 4: Market Insights Table

```sql
CREATE TYPE demand_level AS ENUM ('high', 'medium', 'low');

CREATE TABLE market_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  postal_code VARCHAR(20) NOT NULL,
  demand_level demand_level NOT NULL,
  rental_trend JSONB,
  competitive_properties_count INTEGER,
  neighborhood_score JSONB,
  data_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(postal_code, data_date)
);

COMMENT ON TABLE market_insights IS 'Market insights by postal code';
```

#### Migration 5: Financial Metrics Table

```sql
CREATE TABLE financial_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  monthly_cash_flow DECIMAL(10, 2) NOT NULL,
  annual_roi_percent DECIMAL(5, 2) NOT NULL,
  estimated_property_tax DECIMAL(10, 2) NOT NULL,
  estimated_insurance DECIMAL(10, 2) NOT NULL,
  estimated_maintenance DECIMAL(10, 2) NOT NULL,
  break_even_years DECIMAL(5, 2),
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE financial_metrics IS 'Financial performance metrics';
```

#### Migration 6: Property Health Scores Table

```sql
CREATE TABLE property_health_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  total_score INTEGER NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
  age_score INTEGER NOT NULL CHECK (age_score >= 0 AND age_score <= 20),
  location_score INTEGER NOT NULL CHECK (location_score >= 0 AND location_score <= 25),
  demand_score INTEGER NOT NULL CHECK (demand_score >= 0 AND demand_score <= 20),
  appreciation_score INTEGER NOT NULL CHECK (appreciation_score >= 0 AND appreciation_score <= 20),
  size_score INTEGER NOT NULL CHECK (size_score >= 0 AND size_score <= 15),
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE property_health_scores IS 'Property quality composite scores';
```

#### Migration 7: Portfolio Metrics Table

```sql
CREATE TABLE portfolio_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_portfolio_value DECIMAL(15, 2) NOT NULL,
  monthly_rental_income DECIMAL(12, 2) NOT NULL,
  avg_occupancy_rate DECIMAL(5, 2),
  total_annual_return_percent DECIMAL(5, 2),
  diversification_score INTEGER CHECK (diversification_score >= 0 AND diversification_score <= 100),
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE portfolio_metrics IS 'Portfolio-wide performance metrics';
```

#### Migration 8: Renovation Suggestions Table

```sql
CREATE TABLE renovation_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  improvement_type VARCHAR(100) NOT NULL,
  estimated_cost DECIMAL(10, 2) NOT NULL,
  estimated_value_increase DECIMAL(10, 2) NOT NULL,
  roi_percent DECIMAL(5, 2) NOT NULL,
  priority_score INTEGER CHECK (priority_score >= 0 AND priority_score <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE renovation_suggestions IS 'Property improvement recommendations';
```

#### Migration 9: Create Indexes

```sql
-- Properties indexes
CREATE INDEX idx_properties_user_id ON properties(user_id);
CREATE INDEX idx_properties_property_type ON properties(property_type);
CREATE INDEX idx_properties_is_rented ON properties(is_rented);
CREATE INDEX idx_properties_created_at ON properties(created_at DESC);

-- Property valuations indexes
CREATE INDEX idx_property_valuations_property_id ON property_valuations(property_id);
CREATE INDEX idx_property_valuations_date ON property_valuations(valuation_date DESC);

-- Rental metrics indexes
CREATE INDEX idx_rental_metrics_property_id ON rental_metrics(property_id);
CREATE INDEX idx_rental_metrics_date ON rental_metrics(calculation_date DESC);

-- Market insights indexes
CREATE INDEX idx_market_insights_postal_code ON market_insights(postal_code);
CREATE INDEX idx_market_insights_date ON market_insights(data_date DESC);

-- Financial metrics indexes
CREATE INDEX idx_financial_metrics_property_id ON financial_metrics(property_id);
CREATE INDEX idx_financial_metrics_date ON financial_metrics(calculation_date DESC);

-- Property health scores indexes
CREATE INDEX idx_health_scores_property_id ON property_health_scores(property_id);
CREATE INDEX idx_health_scores_total_score ON property_health_scores(total_score DESC);

-- Portfolio metrics indexes
CREATE INDEX idx_portfolio_metrics_user_id ON portfolio_metrics(user_id);
CREATE INDEX idx_portfolio_metrics_date ON portfolio_metrics(calculation_date DESC);

-- Renovation suggestions indexes
CREATE INDEX idx_renovation_suggestions_property_id ON renovation_suggestions(property_id);
CREATE INDEX idx_renovation_suggestions_roi ON renovation_suggestions(roi_percent DESC);
```

### Option B: Using Supabase CLI (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Create migration files (already done - see supabase/migrations/)
# Run migrations
supabase db push
```

---

## 7. Set Up Row Level Security (RLS)

This ensures users can only access their own data.

### Run this SQL:

```sql
-- Enable RLS on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE renovation_suggestions ENABLE ROW LEVEL SECURITY;

-- Properties policies
CREATE POLICY "Users can view their own properties"
  ON properties FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own properties"
  ON properties FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own properties"
  ON properties FOR DELETE
  USING (auth.uid() = user_id);

-- Property valuations policies
CREATE POLICY "Users can view valuations for their properties"
  ON property_valuations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_valuations.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert valuations for their properties"
  ON property_valuations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_valuations.property_id
      AND properties.user_id = auth.uid()
    )
  );

-- Rental metrics policies
CREATE POLICY "Users can view rental metrics for their properties"
  ON rental_metrics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = rental_metrics.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert rental metrics for their properties"
  ON rental_metrics FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = rental_metrics.property_id
      AND properties.user_id = auth.uid()
    )
  );

-- Market insights policies (readable by all authenticated users)
CREATE POLICY "Authenticated users can view market insights"
  ON market_insights FOR SELECT
  TO authenticated
  USING (true);

-- Financial metrics policies
CREATE POLICY "Users can view financial metrics for their properties"
  ON financial_metrics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = financial_metrics.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert financial metrics for their properties"
  ON financial_metrics FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = financial_metrics.property_id
      AND properties.user_id = auth.uid()
    )
  );

-- Property health scores policies
CREATE POLICY "Users can view health scores for their properties"
  ON property_health_scores FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_health_scores.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert health scores for their properties"
  ON property_health_scores FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_health_scores.property_id
      AND properties.user_id = auth.uid()
    )
  );

-- Portfolio metrics policies
CREATE POLICY "Users can view their own portfolio metrics"
  ON portfolio_metrics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own portfolio metrics"
  ON portfolio_metrics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Renovation suggestions policies
CREATE POLICY "Users can view suggestions for their properties"
  ON renovation_suggestions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = renovation_suggestions.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert suggestions for their properties"
  ON renovation_suggestions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = renovation_suggestions.property_id
      AND properties.user_id = auth.uid()
    )
  );
```

---

## 8. Create Indexes

Already included in Migration 9 above. Run that SQL to create all necessary indexes for performance.

---

## 9. Seed Mock Data

### Create a Test User First

1. **Enable Email Auth**
   - Go to Authentication → Settings
   - Enable "Email" provider
   - Disable "Confirm email" for testing (optional)

2. **Create Test User**
   - Go to Authentication → Users
   - Click "Add user" → "Create new user"
   - Email: `test@example.com`
   - Password: `TestPassword123!`
   - Click "Create user"
   - Copy the user ID (you'll need it for seeding)

### Seed Sample Data

Run this SQL (replace `USER_ID_HERE` with your test user's ID):

```sql
-- Insert sample properties
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES
(
  'USER_ID_HERE',
  '{"street": "123 Main Street", "city": "San Francisco", "postal_code": "94102", "country": "USA", "latitude": 37.7749, "longitude": -122.4194}'::jsonb,
  'apartment',
  2,
  1,
  75.5,
  2015,
  450000,
  '2020-01-15',
  true,
  2500
),
(
  'USER_ID_HERE',
  '{"street": "456 Oak Avenue", "city": "San Francisco", "postal_code": "94103", "country": "USA", "latitude": 37.7699, "longitude": -122.4127}'::jsonb,
  'apartment',
  3,
  2,
  95.0,
  2010,
  580000,
  '2019-06-20',
  false,
  NULL
),
(
  'USER_ID_HERE',
  '{"street": "789 Pine Road", "city": "Oakland", "postal_code": "94601", "country": "USA", "latitude": 37.8044, "longitude": -122.2712}'::jsonb,
  'house',
  4,
  3,
  185.0,
  2005,
  750000,
  '2018-03-10',
  true,
  3200
);

-- Insert property valuations
INSERT INTO property_valuations (property_id, estimated_value, valuation_date, price_per_sqm, neighborhood_avg_price_per_sqm, appreciation_percent)
SELECT
  id,
  purchase_price * 1.15,
  CURRENT_DATE,
  (purchase_price * 1.15) / usable_area_sqm,
  5800,
  15.0
FROM properties
WHERE user_id = 'USER_ID_HERE';

-- Insert rental metrics
INSERT INTO rental_metrics (property_id, suggested_min_rent, suggested_avg_rent, suggested_max_rent, rental_yield_percent, occupancy_rate_percent, avg_days_on_market)
SELECT
  id,
  (purchase_price * 0.004),
  (purchase_price * 0.0045),
  (purchase_price * 0.005),
  ((purchase_price * 0.0045 * 12) / (purchase_price * 1.15)) * 100,
  95.0,
  14
FROM properties
WHERE user_id = 'USER_ID_HERE';

-- Insert market insights
INSERT INTO market_insights (postal_code, demand_level, competitive_properties_count, neighborhood_score)
VALUES
('94102', 'high', 23, '{"transit": 95, "schools": 88, "amenities": 92, "safety": 85}'::jsonb),
('94103', 'high', 18, '{"transit": 90, "schools": 85, "amenities": 88, "safety": 82}'::jsonb),
('94601', 'medium', 31, '{"transit": 75, "schools": 78, "amenities": 80, "safety": 70}'::jsonb);

-- Insert financial metrics
INSERT INTO financial_metrics (property_id, monthly_cash_flow, annual_roi_percent, estimated_property_tax, estimated_insurance, estimated_maintenance)
SELECT
  id,
  COALESCE(monthly_rent, 0) - (purchase_price * 0.01 / 12) - (purchase_price * 0.003 / 12) - (purchase_price * 0.02 / 12),
  ((COALESCE(monthly_rent, 0) * 12 - purchase_price * 0.033) / purchase_price) * 100,
  purchase_price * 0.01,
  purchase_price * 0.003,
  purchase_price * 0.02
FROM properties
WHERE user_id = 'USER_ID_HERE';

-- Insert property health scores
INSERT INTO property_health_scores (property_id, total_score, age_score, location_score, demand_score, appreciation_score, size_score)
SELECT
  id,
  85,
  18,
  22,
  18,
  15,
  12
FROM properties
WHERE user_id = 'USER_ID_HERE';

-- Insert portfolio metrics
INSERT INTO portfolio_metrics (user_id, total_portfolio_value, monthly_rental_income, avg_occupancy_rate, total_annual_return_percent, diversification_score)
SELECT
  'USER_ID_HERE',
  SUM(purchase_price * 1.15),
  SUM(COALESCE(monthly_rent, 0)),
  AVG(CASE WHEN is_rented THEN 100 ELSE 0 END),
  7.5,
  65
FROM properties
WHERE user_id = 'USER_ID_HERE';

-- Insert renovation suggestions
INSERT INTO renovation_suggestions (property_id, improvement_type, estimated_cost, estimated_value_increase, roi_percent, priority_score)
SELECT
  id,
  'Kitchen Upgrade',
  15000,
  25000,
  66.67,
  85
FROM properties
WHERE user_id = 'USER_ID_HERE'
LIMIT 1;
```

---

## 10. Test the Connection

### Verify Tables Were Created

In Supabase SQL Editor, run:

```sql
-- List all tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check row counts
SELECT 'properties' as table_name, COUNT(*) as count FROM properties
UNION ALL
SELECT 'property_valuations', COUNT(*) FROM property_valuations
UNION ALL
SELECT 'rental_metrics', COUNT(*) FROM rental_metrics
UNION ALL
SELECT 'market_insights', COUNT(*) FROM market_insights
UNION ALL
SELECT 'financial_metrics', COUNT(*) FROM financial_metrics
UNION ALL
SELECT 'property_health_scores', COUNT(*) FROM property_health_scores
UNION ALL
SELECT 'portfolio_metrics', COUNT(*) FROM portfolio_metrics
UNION ALL
SELECT 'renovation_suggestions', COUNT(*) FROM renovation_suggestions;
```

### Test from Your Application

After setting up the environment variables, you can test the connection from your backend:

```bash
cd backend
node -e "
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);
supabase.from('properties').select('count').then(r => console.log('Connection successful!', r));
"
```

---

## Common Issues & Solutions

### Issue: "relation does not exist"
**Solution:** Table wasn't created. Re-run the migration SQL.

### Issue: "new row violates row-level security policy"
**Solution:** RLS policies are blocking. Check if you're authenticated or use service_role key for testing.

### Issue: "permission denied for table"
**Solution:** User doesn't have permissions. Check RLS policies.

### Issue: Can't connect from application
**Solution:**
- Verify environment variables are correct
- Check if `.env` file exists
- Restart your application after changing `.env`

---

## Next Steps

Once Supabase is set up:

1. ✅ Verify all tables are created
2. ✅ Verify RLS policies are in place
3. ✅ Verify sample data is inserted
4. ✅ Test connection from backend
5. 🔜 Start building authentication (Step 3)
6. 🔜 Build onboarding flow (Step 4)
7. 🔜 Create dashboard (Step 5)

---

## Configuration Summary

After completing this guide, you should have:

- ✅ Supabase account created
- ✅ New project created
- ✅ Database credentials obtained
- ✅ Environment variables configured
- ✅ 8 tables created with proper schema
- ✅ Row Level Security enabled
- ✅ Indexes created for performance
- ✅ Sample data seeded
- ✅ Test user created
- ✅ Connection tested

**You're now ready for Step 3: Authentication Implementation!**

---

## Quick Reference

**Supabase Dashboard:** https://app.supabase.com
**Your Project URL:** `https://xxxxxxxxxxxx.supabase.co`
**SQL Editor:** Dashboard → SQL Editor
**Table Editor:** Dashboard → Table Editor
**Authentication:** Dashboard → Authentication

**Test User:**
- Email: test@example.com
- Password: TestPassword123!

---

Need help? Check the Supabase documentation: https://supabase.com/docs
