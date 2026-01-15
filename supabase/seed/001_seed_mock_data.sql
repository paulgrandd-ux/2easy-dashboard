-- ============================================
-- SEED MOCK DATA FOR TESTING
-- ============================================
--
-- INSTRUCTIONS:
-- 1. First create a test user in Supabase Authentication
-- 2. Copy the user ID
-- 3. Replace 'YOUR_USER_ID_HERE' below with the actual user ID
-- 4. Run this script
--
-- ============================================

-- Replace this with your actual test user ID
-- You can create a test user in Supabase Dashboard: Authentication > Users > Add user
-- Example: CREATE USER with email: test@example.com, password: TestPassword123!

DO $$
DECLARE
  test_user_id UUID := 'YOUR_USER_ID_HERE'::UUID; -- REPLACE THIS
  prop1_id UUID;
  prop2_id UUID;
  prop3_id UUID;
  prop4_id UUID;
  prop5_id UUID;
BEGIN

-- ============================================
-- INSERT SAMPLE PROPERTIES
-- ============================================

-- Property 1: Modern apartment in San Francisco
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES (
  test_user_id,
  '{"street": "123 Main Street", "city": "San Francisco", "postal_code": "94102", "country": "USA", "latitude": 37.7749, "longitude": -122.4194}'::jsonb,
  'apartment',
  2,
  1,
  75.5,
  2015,
  450000,
  '2020-01-15',
  true,
  2500
) RETURNING id INTO prop1_id;

-- Property 2: Spacious apartment in SF
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES (
  test_user_id,
  '{"street": "456 Oak Avenue", "city": "San Francisco", "postal_code": "94103", "country": "USA", "latitude": 37.7699, "longitude": -122.4127}'::jsonb,
  'apartment',
  3,
  2,
  95.0,
  2010,
  580000,
  '2019-06-20',
  false,
  NULL
) RETURNING id INTO prop2_id;

-- Property 3: Family house in Oakland
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES (
  test_user_id,
  '{"street": "789 Pine Road", "city": "Oakland", "postal_code": "94601", "country": "USA", "latitude": 37.8044, "longitude": -122.2712}'::jsonb,
  'house',
  4,
  3,
  185.0,
  2005,
  750000,
  '2018-03-10',
  true,
  3200
) RETURNING id INTO prop3_id;

-- Property 4: Condo in downtown SF
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES (
  test_user_id,
  '{"street": "321 Market Street", "city": "San Francisco", "postal_code": "94102", "country": "USA", "latitude": 37.7948, "longitude": -122.4068}'::jsonb,
  'apartment',
  1,
  1,
  55.0,
  2018,
  380000,
  '2021-05-10',
  true,
  2200
) RETURNING id INTO prop4_id;

-- Property 5: Suburban house in Berkeley
INSERT INTO properties (user_id, address, property_type, bedrooms, bathrooms, usable_area_sqm, construction_year, purchase_price, purchase_date, is_rented, monthly_rent)
VALUES (
  test_user_id,
  '{"street": "555 University Ave", "city": "Berkeley", "postal_code": "94704", "country": "USA", "latitude": 37.8715, "longitude": -122.2730}'::jsonb,
  'house',
  3,
  2,
  140.0,
  2012,
  680000,
  '2020-09-15',
  false,
  NULL
) RETURNING id INTO prop5_id;

-- ============================================
-- INSERT PROPERTY VALUATIONS
-- ============================================

-- Current valuations (15% appreciation from purchase)
INSERT INTO property_valuations (property_id, estimated_value, valuation_date, price_per_sqm, neighborhood_avg_price_per_sqm, appreciation_percent)
VALUES
  (prop1_id, 517500, CURRENT_DATE, 6854.30, 6500, 15.0),
  (prop2_id, 667000, CURRENT_DATE, 7021.05, 6800, 15.0),
  (prop3_id, 862500, CURRENT_DATE, 4662.16, 4200, 15.0),
  (prop4_id, 437000, CURRENT_DATE, 7945.45, 7200, 15.0),
  (prop5_id, 782000, CURRENT_DATE, 5585.71, 5200, 15.0);

-- Historical valuations (6 months ago - 8% appreciation)
INSERT INTO property_valuations (property_id, estimated_value, valuation_date, price_per_sqm, neighborhood_avg_price_per_sqm, appreciation_percent)
VALUES
  (prop1_id, 486000, CURRENT_DATE - INTERVAL '6 months', 6437.09, 6200, 8.0),
  (prop2_id, 626400, CURRENT_DATE - INTERVAL '6 months', 6593.68, 6400, 8.0),
  (prop3_id, 810000, CURRENT_DATE - INTERVAL '6 months', 4378.38, 4000, 8.0),
  (prop4_id, 410400, CURRENT_DATE - INTERVAL '6 months', 7461.82, 6800, 8.0),
  (prop5_id, 734400, CURRENT_DATE - INTERVAL '6 months', 5245.71, 4900, 8.0);

-- ============================================
-- INSERT RENTAL METRICS
-- ============================================

INSERT INTO rental_metrics (property_id, suggested_min_rent, suggested_avg_rent, suggested_max_rent, rental_yield_percent, occupancy_rate_percent, avg_days_on_market)
VALUES
  (prop1_id, 2200, 2500, 2800, 5.80, 95.0, 12),
  (prop2_id, 2800, 3200, 3600, 5.75, NULL, 15),
  (prop3_id, 2900, 3200, 3500, 4.45, 92.0, 20),
  (prop4_id, 1900, 2200, 2500, 6.04, 98.0, 8),
  (prop5_id, 2700, 3000, 3300, 4.60, NULL, 18);

-- ============================================
-- INSERT MARKET INSIGHTS
-- ============================================

INSERT INTO market_insights (postal_code, demand_level, competitive_properties_count, neighborhood_score, rental_trend)
VALUES
  ('94102', 'high', 23, '{"transit": 95, "schools": 88, "amenities": 92, "safety": 85}'::jsonb,
   '[{"date": "2025-01", "avg_rent": 2400}, {"date": "2025-07", "avg_rent": 2500}, {"date": "2026-01", "avg_rent": 2600}]'::jsonb),
  ('94103', 'high', 18, '{"transit": 90, "schools": 85, "amenities": 88, "safety": 82}'::jsonb,
   '[{"date": "2025-01", "avg_rent": 3000}, {"date": "2025-07", "avg_rent": 3100}, {"date": "2026-01", "avg_rent": 3200}]'::jsonb),
  ('94601', 'medium', 31, '{"transit": 75, "schools": 78, "amenities": 80, "safety": 70}'::jsonb,
   '[{"date": "2025-01", "avg_rent": 2800}, {"date": "2025-07", "avg_rent": 2950}, {"date": "2026-01", "avg_rent": 3100}]'::jsonb),
  ('94704', 'medium', 27, '{"transit": 80, "schools": 92, "amenities": 85, "safety": 75}'::jsonb,
   '[{"date": "2025-01", "avg_rent": 2700}, {"date": "2025-07", "avg_rent": 2850}, {"date": "2026-01", "avg_rent": 3000}]'::jsonb);

-- ============================================
-- INSERT FINANCIAL METRICS
-- ============================================

INSERT INTO financial_metrics (property_id, monthly_cash_flow, annual_roi_percent, estimated_property_tax, estimated_insurance, estimated_maintenance)
VALUES
  -- Property 1: Rented, positive cash flow
  (prop1_id, 650.00, 4.5, 4500.00, 1350.00, 9000.00),
  -- Property 2: Vacant, negative cash flow
  (prop2_id, -1200.00, 0.0, 5800.00, 1740.00, 11600.00),
  -- Property 3: Rented, positive cash flow
  (prop3_id, 800.00, 3.8, 7500.00, 2250.00, 15000.00),
  -- Property 4: Rented, positive cash flow
  (prop4_id, 750.00, 5.2, 3800.00, 1140.00, 7600.00),
  -- Property 5: Vacant, negative cash flow
  (prop5_id, -1100.00, 0.0, 6800.00, 2040.00, 13600.00);

-- ============================================
-- INSERT PROPERTY HEALTH SCORES
-- ============================================

INSERT INTO property_health_scores (property_id, total_score, age_score, location_score, demand_score, appreciation_score, size_score)
VALUES
  (prop1_id, 88, 18, 23, 20, 15, 12),  -- Modern, great location
  (prop2_id, 82, 15, 22, 20, 15, 10),  -- Good overall
  (prop3_id, 75, 12, 19, 15, 15, 14),  -- Older but spacious
  (prop4_id, 90, 20, 24, 20, 15, 11),  -- Newest, best location
  (prop5_id, 79, 16, 20, 15, 15, 13);  -- Good neighborhood

-- ============================================
-- INSERT PORTFOLIO METRICS
-- ============================================

-- Calculate and insert portfolio metrics
INSERT INTO portfolio_metrics (user_id, total_portfolio_value, monthly_rental_income, avg_occupancy_rate, total_annual_return_percent, diversification_score)
VALUES (
  test_user_id,
  3266000.00,  -- Sum of all property values
  7900.00,     -- Sum of rents (only rented properties)
  61.67,       -- 3 out of 5 rented = 60%
  4.5,         -- Average ROI
  72           -- Good diversification (3 locations, 2 types)
);

-- ============================================
-- INSERT RENOVATION SUGGESTIONS
-- ============================================

-- Suggestions for property 2 (vacant apartment)
INSERT INTO renovation_suggestions (property_id, improvement_type, estimated_cost, estimated_value_increase, roi_percent, priority_score)
VALUES
  (prop2_id, 'Kitchen Upgrade', 18000.00, 30000.00, 66.67, 85),
  (prop2_id, 'Bathroom Renovation', 12000.00, 18000.00, 50.00, 75);

-- Suggestions for property 3 (older house)
INSERT INTO renovation_suggestions (property_id, improvement_type, estimated_cost, estimated_value_increase, roi_percent, priority_score)
VALUES
  (prop3_id, 'Energy Efficiency Upgrade', 15000.00, 22000.00, 46.67, 70),
  (prop3_id, 'Landscaping', 8000.00, 12000.00, 50.00, 60);

-- Suggestions for property 5 (vacant house)
INSERT INTO renovation_suggestions (property_id, improvement_type, estimated_cost, estimated_value_increase, roi_percent, priority_score)
VALUES
  (prop5_id, 'Fresh Paint & Flooring', 10000.00, 15000.00, 50.00, 80),
  (prop5_id, 'Smart Home Features', 5000.00, 8000.00, 60.00, 65);

RAISE NOTICE 'Mock data seeded successfully!';
RAISE NOTICE 'Properties created: 5';
RAISE NOTICE 'Property valuations: 10 (current + historical)';
RAISE NOTICE 'Test user ID: %', test_user_id;

END $$;
