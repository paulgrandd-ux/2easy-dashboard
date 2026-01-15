import { propertyRepository, CreatePropertyData, Property } from '../repositories/propertyRepository.js';
import { supabase } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Calculate initial metrics for a newly created property
 */
async function calculateInitialMetrics(property: Property): Promise<void> {
  try {
    // 1. Calculate property valuation
    const estimatedValue = property.purchase_price
      ? property.purchase_price * 1.15
      : property.usable_area_sqm * 6500; // Fallback estimate

    const pricePerSqm = estimatedValue / property.usable_area_sqm;

    await supabase.from('property_valuations').insert({
      property_id: property.id,
      estimated_value: estimatedValue,
      valuation_date: new Date().toISOString().split('T')[0],
      price_per_sqm: pricePerSqm,
      neighborhood_avg_price_per_sqm: 6500,
      appreciation_percent: 15.0,
      data_source: 'initial',
    });

    // 2. Calculate rental metrics
    const suggestedAvgRent = property.monthly_rent || (property.purchase_price || estimatedValue) * 0.0045;
    const suggestedMinRent = suggestedAvgRent * 0.9;
    const suggestedMaxRent = suggestedAvgRent * 1.1;
    const rentalYield = ((suggestedAvgRent * 12) / estimatedValue) * 100;

    await supabase.from('rental_metrics').insert({
      property_id: property.id,
      suggested_min_rent: suggestedMinRent,
      suggested_avg_rent: suggestedAvgRent,
      suggested_max_rent: suggestedMaxRent,
      rental_yield_percent: rentalYield,
      occupancy_rate_percent: property.is_rented ? 95.0 : null,
      avg_days_on_market: 14,
    });

    // 3. Calculate financial metrics
    const monthlyRent = property.monthly_rent || 0;
    const propertyTax = (property.purchase_price || estimatedValue) * 0.01;
    const insurance = (property.purchase_price || estimatedValue) * 0.003;
    const maintenance = (property.purchase_price || estimatedValue) * 0.02;
    const monthlyCashFlow = monthlyRent - (propertyTax / 12) - (insurance / 12) - (maintenance / 12);
    const annualROI = ((monthlyRent * 12 - (propertyTax + insurance + maintenance)) / (property.purchase_price || estimatedValue)) * 100;

    await supabase.from('financial_metrics').insert({
      property_id: property.id,
      monthly_cash_flow: monthlyCashFlow,
      annual_roi_percent: annualROI,
      estimated_property_tax: propertyTax,
      estimated_insurance: insurance,
      estimated_maintenance: maintenance,
      break_even_years: monthlyCashFlow > 0 ? ((property.purchase_price || estimatedValue) / (monthlyCashFlow * 12)) : null,
    });

    // 4. Calculate property health score
    const ageScore = calculateAgeScore(property.construction_year);
    const locationScore = 22; // Default, would be calculated from neighborhood data
    const demandScore = 18; // Default medium demand
    const appreciationScore = 15; // Based on 15% appreciation
    const sizeScore = calculateSizeScore(property.usable_area_sqm, property.property_type);
    const totalScore = ageScore + locationScore + demandScore + appreciationScore + sizeScore;

    await supabase.from('property_health_scores').insert({
      property_id: property.id,
      total_score: totalScore,
      age_score: ageScore,
      location_score: locationScore,
      demand_score: demandScore,
      appreciation_score: appreciationScore,
      size_score: sizeScore,
    });

    // 5. Ensure market insights exist for postal code
    const { data: existingInsight } = await supabase
      .from('market_insights')
      .select('id')
      .eq('postal_code', property.address.postal_code)
      .single();

    if (!existingInsight) {
      await supabase.from('market_insights').insert({
        postal_code: property.address.postal_code,
        demand_level: 'medium',
        competitive_properties_count: 20,
        neighborhood_score: {
          transit: 80,
          schools: 85,
          amenities: 82,
          safety: 78,
        },
        rental_trend: [
          { date: '2025-01', avg_rent: suggestedAvgRent * 0.95 },
          { date: '2025-07', avg_rent: suggestedAvgRent },
          { date: '2026-01', avg_rent: suggestedAvgRent * 1.05 },
        ],
      });
    }

    // 6. Update or create portfolio metrics
    await updatePortfolioMetrics(property.user_id);

  } catch (error: any) {
    console.error('Error calculating metrics:', error);
    throw new AppError('Failed to calculate property metrics', 500);
  }
}

/**
 * Calculate age score (0-20 points)
 */
function calculateAgeScore(constructionYear: number): number {
  const age = new Date().getFullYear() - constructionYear;

  if (age < 5) return 20;
  if (age < 15) return 18;
  if (age < 30) return 15;
  if (age < 50) return 12;
  return 8;
}

/**
 * Calculate size score (0-15 points)
 */
function calculateSizeScore(areaSqm: number, propertyType: string): number {
  if (propertyType === 'apartment') {
    if (areaSqm >= 50 && areaSqm <= 100) return 15;
    if (areaSqm >= 40 && areaSqm <= 120) return 12;
    return 8;
  } else if (propertyType === 'house') {
    if (areaSqm >= 120 && areaSqm <= 250) return 15;
    if (areaSqm >= 100 && areaSqm <= 300) return 12;
    return 8;
  }
  return 10; // Commercial default
}

/**
 * Update portfolio metrics for a user
 */
async function updatePortfolioMetrics(userId: string): Promise<void> {
  // Get all properties for user
  const { data: properties } = await supabase
    .from('properties')
    .select('id, purchase_price, monthly_rent, is_rented, usable_area_sqm')
    .eq('user_id', userId);

  if (!properties || properties.length === 0) return;

  // Get valuations
  const propertyIds = properties.map(p => p.id);
  const { data: valuations } = await supabase
    .from('property_valuations')
    .select('property_id, estimated_value')
    .in('property_id', propertyIds);

  const totalValue = valuations?.reduce((sum, v) => sum + v.estimated_value, 0) || 0;
  const totalRent = properties.reduce((sum, p) => sum + (p.monthly_rent || 0), 0);
  const rentedCount = properties.filter(p => p.is_rented).length;
  const avgOccupancy = (rentedCount / properties.length) * 100;

  // Calculate diversification score (simplified)
  const uniqueTypes = new Set(properties.map(p => p.property_type)).size;
  const diversificationScore = Math.min(100, (uniqueTypes / 3) * 40 + 60);

  // Delete old portfolio metrics
  await supabase
    .from('portfolio_metrics')
    .delete()
    .eq('user_id', userId);

  // Insert new metrics
  await supabase.from('portfolio_metrics').insert({
    user_id: userId,
    total_portfolio_value: totalValue,
    monthly_rental_income: totalRent,
    avg_occupancy_rate: avgOccupancy,
    total_annual_return_percent: 4.5,
    diversification_score: diversificationScore,
  });
}

export const propertyService = {
  /**
   * Create a new property with all calculated metrics
   */
  async createProperty(data: CreatePropertyData): Promise<Property> {
    // Create the property
    const property = await propertyRepository.create(data);

    // Calculate and store all metrics
    await calculateInitialMetrics(property);

    return property;
  },

  /**
   * Get property by ID
   */
  async getPropertyById(id: string, userId: string): Promise<Property> {
    const property = await propertyRepository.findById(id);

    if (!property) {
      throw new AppError('Property not found', 404);
    }

    // Verify ownership
    if (property.user_id !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    return property;
  },

  /**
   * Get all properties for a user
   */
  async getUserProperties(userId: string): Promise<Property[]> {
    return propertyRepository.findByUserId(userId);
  },

  /**
   * Update property
   */
  async updateProperty(id: string, userId: string, data: Partial<CreatePropertyData>): Promise<Property> {
    const property = await propertyRepository.findById(id);

    if (!property) {
      throw new AppError('Property not found', 404);
    }

    // Verify ownership
    if (property.user_id !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    return propertyRepository.update(id, data);
  },

  /**
   * Delete property
   */
  async deleteProperty(id: string, userId: string): Promise<void> {
    const property = await propertyRepository.findById(id);

    if (!property) {
      throw new AppError('Property not found', 404);
    }

    // Verify ownership
    if (property.user_id !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    await propertyRepository.delete(id);

    // Update portfolio metrics
    await updatePortfolioMetrics(userId);
  },

  /**
   * Check if user has any properties
   */
  async hasProperties(userId: string): Promise<boolean> {
    const count = await propertyRepository.countByUserId(userId);
    return count > 0;
  },
};
