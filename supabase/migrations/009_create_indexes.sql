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
