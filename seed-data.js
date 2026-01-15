#!/usr/bin/env node

/**
 * Seed Mock Data Script
 * Usage: node seed-data.js <user-id>
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, 'backend/.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: SUPABASE_URL or SUPABASE_SERVICE_KEY not set');
  process.exit(1);
}

// Get user ID from command line
const userId = process.argv[2];

if (!userId) {
  console.log('\n❌ Error: Please provide a user ID\n');
  console.log('Usage: node seed-data.js <user-id>');
  console.log('\nSteps to get user ID:');
  console.log('1. Go to: https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd/auth/users');
  console.log('2. Create a test user (test@example.com)');
  console.log('3. Copy the UUID from the user list');
  console.log('4. Run: node seed-data.js <paste-user-id-here>\n');
  process.exit(1);
}

// Validate UUID format
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (!uuidRegex.test(userId)) {
  console.error('❌ Error: Invalid UUID format');
  console.error('   Expected format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

console.log('\n🌱 Seeding Mock Data...\n');
console.log('User ID:', userId);
console.log('');

async function seedData() {
  try {
    // Insert 5 sample properties
    console.log('📦 Inserting properties...');

    const properties = [
      {
        user_id: userId,
        address: {
          street: "123 Main Street",
          city: "San Francisco",
          postal_code: "94102",
          country: "USA",
          latitude: 37.7749,
          longitude: -122.4194
        },
        property_type: 'apartment',
        bedrooms: 2,
        bathrooms: 1,
        usable_area_sqm: 75.5,
        construction_year: 2015,
        purchase_price: 450000,
        purchase_date: '2020-01-15',
        is_rented: true,
        monthly_rent: 2500
      },
      {
        user_id: userId,
        address: {
          street: "456 Oak Avenue",
          city: "San Francisco",
          postal_code: "94103",
          country: "USA",
          latitude: 37.7699,
          longitude: -122.4127
        },
        property_type: 'apartment',
        bedrooms: 3,
        bathrooms: 2,
        usable_area_sqm: 95.0,
        construction_year: 2010,
        purchase_price: 580000,
        purchase_date: '2019-06-20',
        is_rented: false,
        monthly_rent: null
      },
      {
        user_id: userId,
        address: {
          street: "789 Pine Road",
          city: "Oakland",
          postal_code: "94601",
          country: "USA",
          latitude: 37.8044,
          longitude: -122.2712
        },
        property_type: 'house',
        bedrooms: 4,
        bathrooms: 3,
        usable_area_sqm: 185.0,
        construction_year: 2005,
        purchase_price: 750000,
        purchase_date: '2018-03-10',
        is_rented: true,
        monthly_rent: 3200
      },
      {
        user_id: userId,
        address: {
          street: "321 Market Street",
          city: "San Francisco",
          postal_code: "94102",
          country: "USA",
          latitude: 37.7948,
          longitude: -122.4068
        },
        property_type: 'apartment',
        bedrooms: 1,
        bathrooms: 1,
        usable_area_sqm: 55.0,
        construction_year: 2018,
        purchase_price: 380000,
        purchase_date: '2021-05-10',
        is_rented: true,
        monthly_rent: 2200
      },
      {
        user_id: userId,
        address: {
          street: "555 University Ave",
          city: "Berkeley",
          postal_code: "94704",
          country: "USA",
          latitude: 37.8715,
          longitude: -122.2730
        },
        property_type: 'house',
        bedrooms: 3,
        bathrooms: 2,
        usable_area_sqm: 140.0,
        construction_year: 2012,
        purchase_price: 680000,
        purchase_date: '2020-09-15',
        is_rented: false,
        monthly_rent: null
      }
    ];

    const { data: insertedProperties, error: propError } = await supabase
      .from('properties')
      .insert(properties)
      .select();

    if (propError) throw propError;
    console.log(`   ✅ Created ${insertedProperties.length} properties`);

    // Insert property valuations
    console.log('📦 Inserting property valuations...');
    const valuations = insertedProperties.map(prop => ({
      property_id: prop.id,
      estimated_value: prop.purchase_price * 1.15,
      valuation_date: new Date().toISOString().split('T')[0],
      price_per_sqm: (prop.purchase_price * 1.15) / prop.usable_area_sqm,
      neighborhood_avg_price_per_sqm: 6500,
      appreciation_percent: 15.0,
      data_source: 'mock'
    }));

    const { data: insertedValuations, error: valError } = await supabase
      .from('property_valuations')
      .insert(valuations);

    if (valError) throw valError;
    console.log(`   ✅ Created ${valuations.length} valuations`);

    // Insert rental metrics
    console.log('📦 Inserting rental metrics...');
    const rentalMetrics = insertedProperties.map(prop => ({
      property_id: prop.id,
      suggested_min_rent: prop.purchase_price * 0.004,
      suggested_avg_rent: prop.purchase_price * 0.0045,
      suggested_max_rent: prop.purchase_price * 0.005,
      rental_yield_percent: ((prop.purchase_price * 0.0045 * 12) / (prop.purchase_price * 1.15)) * 100,
      occupancy_rate_percent: prop.is_rented ? 95.0 : null,
      avg_days_on_market: 14
    }));

    const { error: rentalError } = await supabase
      .from('rental_metrics')
      .insert(rentalMetrics);

    if (rentalError) throw rentalError;
    console.log(`   ✅ Created ${rentalMetrics.length} rental metrics`);

    // Insert market insights
    console.log('📦 Inserting market insights...');
    const marketInsights = [
      {
        postal_code: '94102',
        demand_level: 'high',
        competitive_properties_count: 23,
        neighborhood_score: {
          transit: 95,
          schools: 88,
          amenities: 92,
          safety: 85
        },
        rental_trend: [
          { date: '2025-01', avg_rent: 2400 },
          { date: '2025-07', avg_rent: 2500 },
          { date: '2026-01', avg_rent: 2600 }
        ]
      },
      {
        postal_code: '94103',
        demand_level: 'high',
        competitive_properties_count: 18,
        neighborhood_score: {
          transit: 90,
          schools: 85,
          amenities: 88,
          safety: 82
        },
        rental_trend: [
          { date: '2025-01', avg_rent: 3000 },
          { date: '2025-07', avg_rent: 3100 },
          { date: '2026-01', avg_rent: 3200 }
        ]
      },
      {
        postal_code: '94601',
        demand_level: 'medium',
        competitive_properties_count: 31,
        neighborhood_score: {
          transit: 75,
          schools: 78,
          amenities: 80,
          safety: 70
        },
        rental_trend: [
          { date: '2025-01', avg_rent: 2800 },
          { date: '2025-07', avg_rent: 2950 },
          { date: '2026-01', avg_rent: 3100 }
        ]
      },
      {
        postal_code: '94704',
        demand_level: 'medium',
        competitive_properties_count: 27,
        neighborhood_score: {
          transit: 80,
          schools: 92,
          amenities: 85,
          safety: 75
        },
        rental_trend: [
          { date: '2025-01', avg_rent: 2700 },
          { date: '2025-07', avg_rent: 2850 },
          { date: '2026-01', avg_rent: 3000 }
        ]
      }
    ];

    const { error: marketError } = await supabase
      .from('market_insights')
      .insert(marketInsights);

    if (marketError) throw marketError;
    console.log(`   ✅ Created ${marketInsights.length} market insights`);

    // Insert financial metrics
    console.log('📦 Inserting financial metrics...');
    const financialMetrics = insertedProperties.map(prop => {
      const monthlyRent = prop.monthly_rent || 0;
      const propertyTax = prop.purchase_price * 0.01;
      const insurance = prop.purchase_price * 0.003;
      const maintenance = prop.purchase_price * 0.02;
      const monthlyCashFlow = monthlyRent - (propertyTax / 12) - (insurance / 12) - (maintenance / 12);

      return {
        property_id: prop.id,
        monthly_cash_flow: monthlyCashFlow,
        annual_roi_percent: ((monthlyRent * 12 - (propertyTax + insurance + maintenance)) / prop.purchase_price) * 100,
        estimated_property_tax: propertyTax,
        estimated_insurance: insurance,
        estimated_maintenance: maintenance,
        break_even_years: monthlyCashFlow > 0 ? (prop.purchase_price / (monthlyCashFlow * 12)) : null
      };
    });

    const { error: financialError } = await supabase
      .from('financial_metrics')
      .insert(financialMetrics);

    if (financialError) throw financialError;
    console.log(`   ✅ Created ${financialMetrics.length} financial metrics`);

    // Insert property health scores
    console.log('📦 Inserting property health scores...');
    const healthScores = insertedProperties.map(prop => ({
      property_id: prop.id,
      total_score: 85,
      age_score: 18,
      location_score: 22,
      demand_score: 18,
      appreciation_score: 15,
      size_score: 12
    }));

    const { error: healthError } = await supabase
      .from('property_health_scores')
      .insert(healthScores);

    if (healthError) throw healthError;
    console.log(`   ✅ Created ${healthScores.length} health scores`);

    // Insert portfolio metrics
    console.log('📦 Inserting portfolio metrics...');
    const totalValue = insertedProperties.reduce((sum, p) => sum + (p.purchase_price * 1.15), 0);
    const totalRent = insertedProperties.reduce((sum, p) => sum + (p.monthly_rent || 0), 0);

    const portfolioMetrics = {
      user_id: userId,
      total_portfolio_value: totalValue,
      monthly_rental_income: totalRent,
      avg_occupancy_rate: (insertedProperties.filter(p => p.is_rented).length / insertedProperties.length) * 100,
      total_annual_return_percent: 4.5,
      diversification_score: 72
    };

    const { error: portfolioError } = await supabase
      .from('portfolio_metrics')
      .insert([portfolioMetrics]);

    if (portfolioError) throw portfolioError;
    console.log(`   ✅ Created portfolio metrics`);

    // Insert renovation suggestions
    console.log('📦 Inserting renovation suggestions...');
    const suggestions = [
      {
        property_id: insertedProperties[1].id, // Vacant apartment
        improvement_type: 'Kitchen Upgrade',
        estimated_cost: 18000,
        estimated_value_increase: 30000,
        roi_percent: 66.67,
        priority_score: 85
      },
      {
        property_id: insertedProperties[2].id, // House
        improvement_type: 'Energy Efficiency Upgrade',
        estimated_cost: 15000,
        estimated_value_increase: 22000,
        roi_percent: 46.67,
        priority_score: 70
      }
    ];

    const { error: suggestionsError } = await supabase
      .from('renovation_suggestions')
      .insert(suggestions);

    if (suggestionsError) throw suggestionsError;
    console.log(`   ✅ Created ${suggestions.length} renovation suggestions`);

    console.log('\n' + '='.repeat(60));
    console.log('✅ MOCK DATA SEEDED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📊 Summary:');
    console.log(`   Properties: ${insertedProperties.length}`);
    console.log(`   Valuations: ${valuations.length}`);
    console.log(`   Rental Metrics: ${rentalMetrics.length}`);
    console.log(`   Market Insights: ${marketInsights.length}`);
    console.log(`   Financial Metrics: ${financialMetrics.length}`);
    console.log(`   Health Scores: ${healthScores.length}`);
    console.log(`   Portfolio Metrics: 1`);
    console.log(`   Renovation Suggestions: ${suggestions.length}`);
    console.log('\n✅ Ready to start building the application!\n');

  } catch (error) {
    console.error('\n❌ Error seeding data:', error.message);
    console.error('Details:', error);
    process.exit(1);
  }
}

seedData();
