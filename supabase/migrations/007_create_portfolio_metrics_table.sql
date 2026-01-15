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

-- Add table comment
COMMENT ON TABLE portfolio_metrics IS 'Portfolio-wide performance metrics aggregated across all properties';

-- Add column comments
COMMENT ON COLUMN portfolio_metrics.total_portfolio_value IS 'Sum of all property values';
COMMENT ON COLUMN portfolio_metrics.monthly_rental_income IS 'Total monthly rental income from all properties';
COMMENT ON COLUMN portfolio_metrics.avg_occupancy_rate IS 'Average occupancy rate across portfolio';
COMMENT ON COLUMN portfolio_metrics.total_annual_return_percent IS 'Portfolio-wide annual return percentage';
COMMENT ON COLUMN portfolio_metrics.diversification_score IS 'Portfolio diversification score (0-100)';
