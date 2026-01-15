import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { BarChart } from '../components/charts/BarChart';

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
  is_rented: boolean;
  monthly_rent?: number;
  created_at: string;
}

interface PropertyWithMetrics extends Property {
  estimated_value: number;
  rental_yield_percent: number;
  monthly_cash_flow: number;
  health_score: number;
}

type SortField = 'address' | 'value' | 'yield' | 'cash_flow' | 'health_score' | 'date_added';
type SortDirection = 'asc' | 'desc';
type FilterType = 'all' | 'apartment' | 'house' | 'commercial';
type FilterStatus = 'all' | 'rented' | 'vacant';

export const PortfolioPage = () => {
  const { session } = useAuthStore();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<PropertyWithMetrics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters and sorting
  const [sortField, setSortField] = useState<SortField>('value');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      // Fetch all properties
      const response = await fetch('http://localhost:3001/api/v1/properties', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch properties');
      }

      // Fetch metrics for each property
      const propertiesWithMetrics = await Promise.all(
        (result.data || []).map(async (property: Property) => {
          try {
            const metricsResponse = await fetch(
              `http://localhost:3001/api/v1/dashboard/property/${property.id}/metrics`,
              {
                headers: {
                  'Authorization': `Bearer ${session.access_token}`,
                },
              }
            );

            const metricsResult = await metricsResponse.json();

            if (metricsResponse.ok && metricsResult.data) {
              const { valuation, rental, financial, health } = metricsResult.data;
              return {
                ...property,
                estimated_value: valuation?.estimated_value || 0,
                rental_yield_percent: rental?.rental_yield_percent || 0,
                monthly_cash_flow: financial?.monthly_cash_flow || 0,
                health_score: health?.total_score || 0,
              };
            }

            return {
              ...property,
              estimated_value: 0,
              rental_yield_percent: 0,
              monthly_cash_flow: 0,
              health_score: 0,
            };
          } catch (err) {
            console.error(`Error fetching metrics for property ${property.id}:`, err);
            return {
              ...property,
              estimated_value: 0,
              rental_yield_percent: 0,
              monthly_cash_flow: 0,
              health_score: 0,
            };
          }
        })
      );

      setProperties(propertiesWithMetrics);
    } catch (err: any) {
      console.error('Error fetching portfolio data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate portfolio summary
  const portfolioSummary = {
    totalValue: properties.reduce((sum, p) => sum + p.estimated_value, 0),
    totalMonthlyIncome: properties.reduce((sum, p) => sum + (p.monthly_rent || 0), 0),
    totalCashFlow: properties.reduce((sum, p) => sum + p.monthly_cash_flow, 0),
    avgYield: properties.length > 0
      ? properties.reduce((sum, p) => sum + p.rental_yield_percent, 0) / properties.length
      : 0,
    avgHealthScore: properties.length > 0
      ? properties.reduce((sum, p) => sum + p.health_score, 0) / properties.length
      : 0,
    propertyCount: properties.length,
    rentedCount: properties.filter(p => p.is_rented).length,
    vacantCount: properties.filter(p => !p.is_rented).length,
  };

  // Filter properties
  const filteredProperties = properties.filter(property => {
    if (filterType !== 'all' && property.property_type !== filterType) {
      return false;
    }
    if (filterStatus === 'rented' && !property.is_rented) {
      return false;
    }
    if (filterStatus === 'vacant' && property.is_rented) {
      return false;
    }
    return true;
  });

  // Sort properties
  const sortedProperties = [...filteredProperties].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortField) {
      case 'address':
        aValue = a.address.street;
        bValue = b.address.street;
        break;
      case 'value':
        aValue = a.estimated_value;
        bValue = b.estimated_value;
        break;
      case 'yield':
        aValue = a.rental_yield_percent;
        bValue = b.rental_yield_percent;
        break;
      case 'cash_flow':
        aValue = a.monthly_cash_flow;
        bValue = b.monthly_cash_flow;
        break;
      case 'health_score':
        aValue = a.health_score;
        bValue = b.health_score;
        break;
      case 'date_added':
        aValue = new Date(a.created_at).getTime();
        bValue = new Date(b.created_at).getTime();
        break;
      default:
        aValue = 0;
        bValue = 0;
    }

    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Prepare chart data for performance comparison
  const chartData = sortedProperties.slice(0, 10).map(property => ({
    name: property.address.street.substring(0, 20) + '...',
    value: property.estimated_value,
    yield: property.rental_yield_percent,
    cashFlow: property.monthly_cash_flow,
  }));

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading portfolio...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Portfolio Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and analyze all your properties in one place
          </p>
        </div>

        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(portfolioSummary.totalValue)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Across {portfolioSummary.propertyCount} properties
            </p>
          </div>

          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Income</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(portfolioSummary.totalMonthlyIncome)}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Net cash flow: {formatCurrency(portfolioSummary.totalCashFlow)}
            </p>
          </div>

          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg ROI</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatPercent(portfolioSummary.avgYield)}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Health score: {portfolioSummary.avgHealthScore.toFixed(0)}/100
            </p>
          </div>

          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Occupancy</p>
                <p className="text-2xl font-bold text-gray-900">
                  {portfolioSummary.propertyCount > 0
                    ? formatPercent((portfolioSummary.rentedCount / portfolioSummary.propertyCount) * 100)
                    : '0%'}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {portfolioSummary.rentedCount} rented, {portfolioSummary.vacantCount} vacant
            </p>
          </div>
        </div>

        {/* Filters and View Controls */}
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as FilterType)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">All Types</option>
                <option value="apartment">Apartments</option>
                <option value="house">Houses</option>
                <option value="commercial">Commercial</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="rented">Rented</option>
                <option value="vacant">Vacant</option>
              </select>

              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="value">Sort by Value</option>
                <option value="yield">Sort by ROI</option>
                <option value="cash_flow">Sort by Cash Flow</option>
                <option value="health_score">Sort by Health Score</option>
                <option value="address">Sort by Address</option>
                <option value="date_added">Sort by Date Added</option>
              </select>

              <button
                onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
              >
                {sortDirection === 'asc' ? '↑ Asc' : '↓ Desc'}
              </button>
            </div>

            {/* View Mode */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-md text-sm ${
                  viewMode === 'grid'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded-md text-sm ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                List
              </button>
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-3">
            Showing {sortedProperties.length} of {properties.length} properties
          </p>
        </div>

        {/* Properties Grid/List */}
        {sortedProperties.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No properties found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Adjust your filters or add a new property to get started.
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProperties.map((property) => (
              <div
                key={property.id}
                className="bg-white shadow rounded-lg hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/property/${property.id}`)}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">
                      {property.property_type === 'apartment' && '🏢'}
                      {property.property_type === 'house' && '🏠'}
                      {property.property_type === 'commercial' && '🏪'}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        property.is_rented
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {property.is_rented ? 'Rented' : 'Vacant'}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {property.address.street}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {property.address.city}, {property.address.postal_code}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Value:</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(property.estimated_value)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">ROI:</span>
                      <span className="font-semibold text-gray-900">
                        {formatPercent(property.rental_yield_percent)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Cash Flow:</span>
                      <span
                        className={`font-semibold ${
                          property.monthly_cash_flow >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(property.monthly_cash_flow)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Health:</span>
                      <span className="font-semibold text-gray-900">
                        {property.health_score}/100
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          property.health_score >= 80
                            ? 'bg-green-500'
                            : property.health_score >= 60
                            ? 'bg-blue-500'
                            : property.health_score >= 40
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${property.health_score}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    ROI
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Cash Flow
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Health
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedProperties.map((property) => (
                  <tr
                    key={property.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/property/${property.id}`)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {property.address.street}
                      </div>
                      <div className="text-sm text-gray-500">
                        {property.address.city}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">
                        {property.property_type}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {formatCurrency(property.estimated_value)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {formatPercent(property.rental_yield_percent)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div
                        className={`text-sm font-semibold ${
                          property.monthly_cash_flow >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(property.monthly_cash_flow)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {property.health_score}/100
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          property.is_rented
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {property.is_rented ? 'Rented' : 'Vacant'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Performance Chart */}
        {chartData.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Property Value Comparison (Top 10)
            </h3>
            <BarChart
              data={chartData}
              bars={[{ dataKey: 'value', name: 'Property Value', color: '#3B82F6' }]}
              xAxisKey="name"
              height={300}
              yAxisLabel="Value (USD)"
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
