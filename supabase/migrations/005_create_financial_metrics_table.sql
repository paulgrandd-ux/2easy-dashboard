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

-- Add table comment
COMMENT ON TABLE financial_metrics IS 'Financial performance metrics including cash flow, ROI, and expenses';

-- Add column comments
COMMENT ON COLUMN financial_metrics.monthly_cash_flow IS 'Net monthly cash flow (income - expenses)';
COMMENT ON COLUMN financial_metrics.annual_roi_percent IS 'Annual return on investment percentage';
COMMENT ON COLUMN financial_metrics.estimated_property_tax IS 'Annual property tax estimate';
COMMENT ON COLUMN financial_metrics.estimated_insurance IS 'Annual insurance cost estimate';
COMMENT ON COLUMN financial_metrics.estimated_maintenance IS 'Annual maintenance reserve estimate';
COMMENT ON COLUMN financial_metrics.break_even_years IS 'Years to recover initial investment';
