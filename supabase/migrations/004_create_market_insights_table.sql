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

-- Add table comment
COMMENT ON TABLE market_insights IS 'Market insights and neighborhood data by postal code';

-- Add column comments
COMMENT ON COLUMN market_insights.demand_level IS 'Rental demand level in the area (high/medium/low)';
COMMENT ON COLUMN market_insights.rental_trend IS 'JSONB array of historical rental prices: [{date, avg_rent}]';
COMMENT ON COLUMN market_insights.competitive_properties_count IS 'Number of similar properties for rent nearby';
COMMENT ON COLUMN market_insights.neighborhood_score IS 'JSONB with scores for transit, schools, amenities, safety (0-100 each)';
