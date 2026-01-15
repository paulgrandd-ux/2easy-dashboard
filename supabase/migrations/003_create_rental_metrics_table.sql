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

-- Add table comment
COMMENT ON TABLE rental_metrics IS 'Rental performance metrics and market rental rates';

-- Add column comments
COMMENT ON COLUMN rental_metrics.suggested_min_rent IS 'Minimum suggested monthly rent';
COMMENT ON COLUMN rental_metrics.suggested_avg_rent IS 'Average/recommended monthly rent';
COMMENT ON COLUMN rental_metrics.suggested_max_rent IS 'Maximum suggested monthly rent';
COMMENT ON COLUMN rental_metrics.rental_yield_percent IS 'Annual rental yield as percentage of property value';
COMMENT ON COLUMN rental_metrics.occupancy_rate_percent IS 'Historical occupancy rate percentage';
COMMENT ON COLUMN rental_metrics.avg_days_on_market IS 'Average days to find tenant in this area';
