export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  COMMERCIAL = 'commercial',
}

export enum DemandLevel {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export interface Address {
  street: string
  city: string
  postal_code: string
  country: string
  latitude?: number
  longitude?: number
}

export interface Property {
  id: string
  user_id: string
  address: Address
  property_type: PropertyType
  bedrooms?: number
  bathrooms?: number
  usable_area_sqm: number
  construction_year: number
  purchase_price?: number
  purchase_date?: string
  is_rented: boolean
  monthly_rent?: number
  created_at: string
  updated_at: string
}

export interface PropertyValuation {
  id: string
  property_id: string
  estimated_value: number
  valuation_date: string
  price_per_sqm: number
  neighborhood_avg_price_per_sqm: number
  appreciation_percent: number
  data_source: string
}

export interface RentalMetrics {
  id: string
  property_id: string
  suggested_min_rent: number
  suggested_avg_rent: number
  suggested_max_rent: number
  rental_yield_percent: number
  occupancy_rate_percent: number
  avg_days_on_market: number
  calculation_date: string
}

export interface NeighborhoodScore {
  transit: number // 0-100
  schools: number // 0-100
  amenities: number // 0-100
  safety: number // 0-100
}

export interface MarketInsights {
  id: string
  postal_code: string
  demand_level: DemandLevel
  rental_trend: Array<{ date: string; avg_rent: number }>
  competitive_properties_count: number
  neighborhood_score: NeighborhoodScore
  data_date: string
}

export interface FinancialMetrics {
  id: string
  property_id: string
  monthly_cash_flow: number
  annual_roi_percent: number
  estimated_property_tax: number
  estimated_insurance: number
  estimated_maintenance: number
  break_even_years: number
  calculation_date: string
}

export interface PropertyHealthScore {
  id: string
  property_id: string
  total_score: number // 0-100
  age_score: number
  location_score: number
  demand_score: number
  appreciation_score: number
  size_score: number
  calculation_date: string
}

export interface RenovationSuggestion {
  id: string
  property_id: string
  improvement_type: string
  estimated_cost: number
  estimated_value_increase: number
  roi_percent: number
  priority_score: number
}

export interface PortfolioMetrics {
  id: string
  user_id: string
  total_portfolio_value: number
  monthly_rental_income: number
  avg_occupancy_rate: number
  total_annual_return_percent: number
  diversification_score: number
  calculation_date: string
}
