-- Enable Row Level Security on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE renovation_suggestions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROPERTIES POLICIES
-- ============================================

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

-- ============================================
-- PROPERTY VALUATIONS POLICIES
-- ============================================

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

-- ============================================
-- RENTAL METRICS POLICIES
-- ============================================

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

-- ============================================
-- MARKET INSIGHTS POLICIES
-- ============================================

-- Market insights are readable by all authenticated users
-- (shared data across users in the same postal code)
CREATE POLICY "Authenticated users can view market insights"
  ON market_insights FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- FINANCIAL METRICS POLICIES
-- ============================================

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

-- ============================================
-- PROPERTY HEALTH SCORES POLICIES
-- ============================================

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

-- ============================================
-- PORTFOLIO METRICS POLICIES
-- ============================================

CREATE POLICY "Users can view their own portfolio metrics"
  ON portfolio_metrics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own portfolio metrics"
  ON portfolio_metrics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- RENOVATION SUGGESTIONS POLICIES
-- ============================================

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

-- Add comments explaining RLS setup
COMMENT ON TABLE properties IS 'RLS enabled: Users can only access their own properties';
COMMENT ON TABLE property_valuations IS 'RLS enabled: Users can only access valuations for their properties';
COMMENT ON TABLE rental_metrics IS 'RLS enabled: Users can only access metrics for their properties';
COMMENT ON TABLE market_insights IS 'RLS enabled: Readable by all authenticated users (shared data)';
COMMENT ON TABLE financial_metrics IS 'RLS enabled: Users can only access metrics for their properties';
COMMENT ON TABLE property_health_scores IS 'RLS enabled: Users can only access scores for their properties';
COMMENT ON TABLE portfolio_metrics IS 'RLS enabled: Users can only access their own portfolio metrics';
COMMENT ON TABLE renovation_suggestions IS 'RLS enabled: Users can only access suggestions for their properties';
