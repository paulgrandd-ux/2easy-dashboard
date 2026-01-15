import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ValuationSection } from '../components/property/ValuationSection';
import { RentalPerformanceSection } from '../components/property/RentalPerformanceSection';
import { MarketInsightsSection } from '../components/property/MarketInsightsSection';
import { FinancialOverviewSection } from '../components/property/FinancialOverviewSection';
import { PropertyHealthScoreSection } from '../components/property/PropertyHealthScoreSection';
import { ComparisonSection } from '../components/property/ComparisonSection';
import { GrowthOpportunitySection } from '../components/property/GrowthOpportunitySection';
import { AIInsightsSection } from '../components/property/AIInsightsSection';
import { ExportReportButton } from '../components/property/ExportReportButton';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
    country: string;
  };
  property_type: string;
  bedrooms?: number;
  bathrooms?: number;
  usable_area_sqm: number;
  construction_year: number;
  purchase_price?: number;
  purchase_date?: string;
  is_rented: boolean;
  monthly_rent?: number;
  created_at: string;
}

interface PropertyValuation {
  id: string;
  property_id: string;
  estimated_value: number;
  valuation_date: string;
  price_per_sqm: number;
  neighborhood_avg_price_per_sqm: number;
  appreciation_percent: number;
  data_source: string;
  created_at: string;
}

interface RentalMetrics {
  id: string;
  property_id: string;
  suggested_min_rent: number;
  suggested_avg_rent: number;
  suggested_max_rent: number;
  rental_yield_percent: number;
  occupancy_rate_percent: number;
  avg_days_on_market: number;
  calculation_date: string;
}

interface FinancialMetrics {
  id: string;
  property_id: string;
  monthly_cash_flow: number;
  annual_roi_percent: number;
  estimated_property_tax: number;
  estimated_insurance: number;
  estimated_maintenance: number;
  break_even_years: number;
  calculation_date: string;
}

interface HealthScore {
  id: string;
  property_id: string;
  total_score: number;
  age_score: number;
  location_score: number;
  demand_score: number;
  appreciation_score: number;
  size_score: number;
  calculation_date: string;
}

interface PropertyWithMetrics {
  property: Property;
  metrics: {
    valuation: PropertyValuation | null;
    rental: RentalMetrics | null;
    financial: FinancialMetrics | null;
    health: HealthScore | null;
    market: any | null;
  };
}

export const PropertyDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session } = useAuthStore();
  const [data, setData] = useState<PropertyWithMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPropertyData();
  }, [id]);

  const fetchPropertyData = async () => {
    try {
      if (!session?.access_token || !id) {
        throw new Error('Not authenticated or missing property ID');
      }

      const response = await fetch(`http://localhost:3001/api/v1/dashboard/property/${id}/full`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch property data');
      }

      setData(result.data);
    } catch (err: any) {
      console.error('Error fetching property data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading property details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error || 'Property not found'}</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800"
          >
            ← Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const { property, metrics } = data;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm text-blue-600 hover:text-blue-800 mb-2"
            >
              ← Back to Dashboard
            </button>
            <h2 className="text-2xl font-bold text-gray-900">
              {property.address.street}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {property.address.city}, {property.address.postal_code}
            </p>
          </div>
          <div className="flex space-x-2">
            <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              Edit Property
            </button>
            <ExportReportButton
              propertyId={property.id}
              propertyAddress={`${property.address.street}, ${property.address.city}`}
            />
          </div>
        </div>

        {/* Property Basic Info Card */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Property Type</p>
              <p className="mt-1 text-lg font-semibold text-gray-900 capitalize">
                {property.property_type}
              </p>
            </div>
            {property.bedrooms && (
              <div>
                <p className="text-sm text-gray-500">Bedrooms</p>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {property.bedrooms}
                </p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500">Size</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {property.usable_area_sqm} m²
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Built</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {property.construction_year}
              </p>
            </div>
          </div>
        </div>

        {/* Valuation Section */}
        {metrics.valuation && (
          <ValuationSection
            property={property}
            valuation={metrics.valuation}
          />
        )}

        {/* Rental Performance Section */}
        {metrics.rental && (
          <RentalPerformanceSection
            property={property}
            rentalMetrics={metrics.rental}
          />
        )}

        {/* Market Insights Section */}
        <MarketInsightsSection
          property={property}
          marketInsight={metrics.market}
        />

        {/* Financial Overview Section */}
        {metrics.financial && metrics.valuation && (
          <FinancialOverviewSection
            property={property}
            financialMetrics={metrics.financial}
            valuation={metrics.valuation}
          />
        )}

        {/* Property Health Score Section */}
        {metrics.health && (
          <PropertyHealthScoreSection
            property={property}
            healthScore={metrics.health}
          />
        )}

        {/* Comparison & Benchmarking Section */}
        {metrics.valuation && metrics.rental && (
          <ComparisonSection
            property={property}
            valuation={metrics.valuation}
            rentalMetrics={metrics.rental}
          />
        )}

        {/* Growth & Opportunity Section */}
        {metrics.valuation && metrics.rental && (
          <GrowthOpportunitySection
            property={property}
            valuation={metrics.valuation}
            rentalMetrics={metrics.rental}
          />
        )}

        {/* AI Insights Section */}
        {metrics.valuation && metrics.rental && metrics.health && (
          <AIInsightsSection
            property={property}
            valuation={metrics.valuation}
            rentalMetrics={metrics.rental}
            healthScore={metrics.health}
          />
        )}
      </div>
    </DashboardLayout>
  );
};
