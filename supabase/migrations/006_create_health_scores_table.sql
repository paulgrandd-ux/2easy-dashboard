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

-- Add table comment
COMMENT ON TABLE property_health_scores IS 'Composite property quality scores based on multiple factors';

-- Add column comments
COMMENT ON COLUMN property_health_scores.total_score IS 'Total composite score (0-100)';
COMMENT ON COLUMN property_health_scores.age_score IS 'Score based on building age (0-20 points)';
COMMENT ON COLUMN property_health_scores.location_score IS 'Score based on location desirability (0-25 points)';
COMMENT ON COLUMN property_health_scores.demand_score IS 'Score based on rental demand (0-20 points)';
COMMENT ON COLUMN property_health_scores.appreciation_score IS 'Score based on value appreciation trend (0-20 points)';
COMMENT ON COLUMN property_health_scores.size_score IS 'Score based on size vs market preference (0-15 points)';
