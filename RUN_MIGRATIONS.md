# Running Database Migrations - Step by Step

## Quick Links
- **Your Supabase Dashboard**: https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd
- **SQL Editor**: https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd/sql/new

## Instructions

Follow these steps to create all database tables:

### Step 1: Open SQL Editor
1. Click the link above or go to your Supabase dashboard
2. Click **"SQL Editor"** in the left sidebar
3. Click **"+ New Query"** button

### Step 2: Run Each Migration (in order)

Copy and paste each migration file content into the SQL Editor and click **"Run"**.

---

## Migration 1: Properties Table

**File**: `supabase/migrations/001_create_properties_table.sql`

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

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for properties
CREATE TRIGGER update_properties_updated_at
BEFORE UPDATE ON properties
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Add table comment
COMMENT ON TABLE properties IS 'Core property information including address, type, size, and basic details';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 2: Property Valuations Table

**File**: `supabase/migrations/002_create_valuations_table.sql`

```sql
-- Create property valuations table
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

COMMENT ON TABLE property_valuations IS 'Property valuation estimates and market value tracking over time';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 3: Rental Metrics Table

**File**: `supabase/migrations/003_create_rental_metrics_table.sql`

```sql
-- Create rental metrics table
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

COMMENT ON TABLE rental_metrics IS 'Rental performance and market rental rates';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 4: Market Insights Table

**File**: `supabase/migrations/004_create_market_insights_table.sql`

```sql
-- Create demand level enum
CREATE TYPE demand_level AS ENUM ('high', 'medium', 'low');

-- Create market insights table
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

COMMENT ON TABLE market_insights IS 'Market insights and neighborhood data by postal code';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 5: Financial Metrics Table

**File**: `supabase/migrations/005_create_financial_metrics_table.sql`

```sql
-- Create financial metrics table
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

COMMENT ON TABLE financial_metrics IS 'Financial performance metrics including cash flow, ROI, and expenses';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 6: Property Health Scores Table

**File**: `supabase/migrations/006_create_health_scores_table.sql`

```sql
-- Create property health scores table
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

COMMENT ON TABLE property_health_scores IS 'Property quality composite scores based on multiple factors';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 7: Portfolio Metrics Table

**File**: `supabase/migrations/007_create_portfolio_metrics_table.sql`

```sql
-- Create portfolio metrics table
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

COMMENT ON TABLE portfolio_metrics IS 'Portfolio-wide performance metrics aggregated across all properties';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 8: Renovation Suggestions Table

**File**: `supabase/migrations/008_create_renovation_suggestions_table.sql`

```sql
-- Create renovation suggestions table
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

COMMENT ON TABLE renovation_suggestions IS 'Property improvement recommendations with ROI estimates';
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 9: Create Indexes

**File**: `supabase/migrations/009_create_indexes.sql`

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

-- Composite indexes for common queries
CREATE INDEX idx_properties_user_type ON properties(user_id, property_type);
CREATE INDEX idx_properties_user_rented ON properties(user_id, is_rented);
```

✅ **Expected result**: "Success. No rows returned"

---

## Migration 10: Row Level Security Policies

**File**: `supabase/migrations/010_setup_rls_policies.sql`

```sql
-- Enable Row Level Security on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE renovation_suggestions ENABLE ROW LEVEL SECURITY;

-- PROPERTIES POLICIES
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

-- PROPERTY VALUATIONS POLICIES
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

-- RENTAL METRICS POLICIES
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

-- MARKET INSIGHTS POLICIES (readable by all authenticated users)
CREATE POLICY "Authenticated users can view market insights"
  ON market_insights FOR SELECT
  TO authenticated
  USING (true);

-- FINANCIAL METRICS POLICIES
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

-- PROPERTY HEALTH SCORES POLICIES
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

-- PORTFOLIO METRICS POLICIES
CREATE POLICY "Users can view their own portfolio metrics"
  ON portfolio_metrics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own portfolio metrics"
  ON portfolio_metrics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RENOVATION SUGGESTIONS POLICIES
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

✅ **Expected result**: "Success. No rows returned"

---

## Step 3: Verify Tables Were Created

Run this query to list all tables:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

✅ **Expected result**: You should see 8 tables:
- financial_metrics
- market_insights
- portfolio_metrics
- properties
- property_health_scores
- property_valuations
- renovation_suggestions
- rental_metrics

---

## Step 4: Test Connection

Now test the connection from your terminal:

```bash
cd /Users/home/Documents/2easy
export PATH="/opt/homebrew/bin:$PATH"
node test-supabase.js
```

You should see:
```
✅ Connection successful!
✅ Properties table exists!
✅ Service key is valid!
```

---

## Next Steps

After migrations are complete:

1. **Create a test user**:
   - Go to Authentication → Users
   - Add user: test@example.com / TestPassword123!
   - Copy the user ID

2. **Run seed data**:
   - Open `supabase/seed/001_seed_mock_data.sql`
   - Replace `YOUR_USER_ID_HERE` with your test user ID
   - Run the seed script in SQL Editor

3. **Verify data**:
   - Go to Table Editor → properties
   - You should see 5 sample properties

---

## Troubleshooting

### Error: "type already exists"
This means you've already run that migration. Skip to the next one.

### Error: "relation already exists"
The table already exists. Skip to the next migration.

### Error: "permission denied"
Make sure you're logged into the correct Supabase project.

---

**Need help?** Check `SUPABASE_SETUP.md` for detailed instructions.
