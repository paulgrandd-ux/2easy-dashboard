import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';

interface QuickStats {
  total_portfolio_value: number;
  monthly_rental_income: number;
  property_count: number;
  avg_occupancy_rate: number;
  total_annual_return_percent: number;
}

export const QuickStatsBar = () => {
  const { session } = useAuthStore();
  const [stats, setStats] = useState<QuickStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      if (!session?.access_token) return;

      const response = await fetch('http://localhost:3001/api/v1/dashboard/quick-stats', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching quick stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse flex space-x-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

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

  return (
    <div className="bg-white shadow">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {/* Total Portfolio Value */}
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-2">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Portfolio Value</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">
                {formatCurrency(stats.total_portfolio_value)}
              </dd>
            </div>
          </div>

          {/* Monthly Rental Income */}
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-2">
              <dt className="text-sm font-medium text-gray-500 truncate">Monthly Income</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">
                {formatCurrency(stats.monthly_rental_income)}
              </dd>
            </div>
          </div>

          {/* Number of Properties */}
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-2">
              <dt className="text-sm font-medium text-gray-500 truncate">Properties</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">{stats.property_count}</dd>
            </div>
          </div>

          {/* Avg Occupancy Rate */}
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-2">
              <dt className="text-sm font-medium text-gray-500 truncate">Avg Occupancy</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">
                {formatPercent(stats.avg_occupancy_rate)}
              </dd>
            </div>
          </div>

          {/* Total Annual Return */}
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-2">
              <dt className="text-sm font-medium text-gray-500 truncate">Annual Return</dt>
              <dd className="mt-1 text-2xl font-semibold text-green-600">
                {formatPercent(stats.total_annual_return_percent)}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
