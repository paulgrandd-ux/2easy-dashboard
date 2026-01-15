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

-- Add table comment
COMMENT ON TABLE property_valuations IS 'Property valuation estimates and market value tracking over time';

-- Add column comments
COMMENT ON COLUMN property_valuations.estimated_value IS 'Estimated current market value';
COMMENT ON COLUMN property_valuations.price_per_sqm IS 'Price per square meter for this property';
COMMENT ON COLUMN property_valuations.neighborhood_avg_price_per_sqm IS 'Average price per square meter in the neighborhood';
COMMENT ON COLUMN property_valuations.appreciation_percent IS 'Year-over-year appreciation percentage';
COMMENT ON COLUMN property_valuations.data_source IS 'Source of valuation data (mock, zillow, etc.)';
