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

-- Add table comment
COMMENT ON TABLE renovation_suggestions IS 'Property improvement recommendations with ROI estimates';

-- Add column comments
COMMENT ON COLUMN renovation_suggestions.improvement_type IS 'Type of improvement (e.g., Kitchen Upgrade, Bathroom Renovation)';
COMMENT ON COLUMN renovation_suggestions.estimated_cost IS 'Estimated cost of renovation';
COMMENT ON COLUMN renovation_suggestions.estimated_value_increase IS 'Expected increase in property value';
COMMENT ON COLUMN renovation_suggestions.roi_percent IS 'Return on investment percentage';
COMMENT ON COLUMN renovation_suggestions.priority_score IS 'Priority score for this improvement (0-100)';
