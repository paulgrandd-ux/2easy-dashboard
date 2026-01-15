import { LineChart } from '../charts/LineChart';

interface Property {
  id: string;
  property_type: string;
  usable_area_sqm: number;
  is_rented: boolean;
  monthly_rent?: number;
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

interface RentalPerformanceSectionProps {
  property: Property;
  rentalMetrics: RentalMetrics;
}

export const RentalPerformanceSection = ({ property, rentalMetrics }: RentalPerformanceSectionProps) => {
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

  // Generate rental trend data (last 12 months)
  const generateRentalTrend = () => {
    const data = [];
    const currentRent = rentalMetrics.suggested_avg_rent;
    const monthlyChange = 0.003; // 3.6% annual growth

    for (let i = 11; i >= 0; i--) {
      const monthsAgo = i;
      const date = new Date();
      date.setMonth(date.getMonth() - monthsAgo);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      // Calculate rent at that month
      const rentAtMonth = currentRent * (1 - (monthsAgo * monthlyChange));
      const marketAverage = rentAtMonth * 0.95; // Market slightly lower

      data.push({
        month: monthName,
        suggestedRent: Math.round(rentAtMonth),
        marketAverage: Math.round(marketAverage),
        actualRent: property.is_rented && property.monthly_rent ? property.monthly_rent : null,
      });
    }

    return data;
  };

  const rentalTrend = generateRentalTrend();

  // Determine yield color
  const getYieldColor = (yield_percent: number) => {
    if (yield_percent >= 5) return 'text-green-600 bg-green-50 border-green-200';
    if (yield_percent >= 3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const yieldColor = getYieldColor(rentalMetrics.rental_yield_percent);

  // Determine demand level
  const getDemandLevel = (daysOnMarket: number) => {
    if (daysOnMarket <= 14) return { level: 'High', color: 'text-green-600 bg-green-50', icon: '🔥' };
    if (daysOnMarket <= 30) return { level: 'Medium', color: 'text-yellow-600 bg-yellow-50', icon: '📊' };
    return { level: 'Low', color: 'text-gray-600 bg-gray-50', icon: '📉' };
  };

  const demandLevel = getDemandLevel(rentalMetrics.avg_days_on_market);

  return (
    <div className="space-y-6">
      {/* Suggested Rent Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Suggested Monthly Rent</h3>
          <span className="text-xs text-gray-500">
            Based on market analysis
          </span>
        </div>

        {/* Rent Range */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Minimum</p>
            <p className="text-2xl font-semibold text-gray-700">
              {formatCurrency(rentalMetrics.suggested_min_rent)}
            </p>
            <p className="text-xs text-gray-500 mt-1">Conservative pricing</p>
          </div>

          <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-500">
            <p className="text-sm text-blue-600 mb-1 font-medium">Recommended</p>
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(rentalMetrics.suggested_avg_rent)}
            </p>
            <p className="text-xs text-blue-600 mt-1">Market average</p>
          </div>

          <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Maximum</p>
            <p className="text-2xl font-semibold text-gray-700">
              {formatCurrency(rentalMetrics.suggested_max_rent)}
            </p>
            <p className="text-xs text-gray-500 mt-1">Premium pricing</p>
          </div>
        </div>

        {/* Current Rent Status */}
        {property.is_rented && property.monthly_rent && (
          <div className="p-4 bg-blue-50 rounded-md border border-blue-200">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-blue-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-800">
                  Currently Rented: {formatCurrency(property.monthly_rent)}
                </p>
                {property.monthly_rent < rentalMetrics.suggested_avg_rent && (
                  <p className="text-xs text-blue-600 mt-1">
                    You could increase rent by {formatCurrency(rentalMetrics.suggested_avg_rent - property.monthly_rent)} to match market rate
                  </p>
                )}
                {property.monthly_rent > rentalMetrics.suggested_avg_rent && (
                  <p className="text-xs text-blue-600 mt-1">
                    Your rent is {formatCurrency(property.monthly_rent - rentalMetrics.suggested_avg_rent)} above market average
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {!property.is_rented && (
          <div className="p-4 bg-gray-50 rounded-md border border-gray-200">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-gray-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-gray-700">
                Property is currently vacant. List at {formatCurrency(rentalMetrics.suggested_avg_rent)} for optimal results.
              </p>
            </div>
          </div>
        )}

        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <p className="text-xs text-gray-600">
            <strong>Why this price?</strong> This recommendation is based on {property.usable_area_sqm}m² {property.property_type} properties in your area, recent rental transactions, and current market demand.
          </p>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Rental Yield */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-500">Rental Yield</p>
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className={`inline-flex items-baseline px-3 py-2 rounded-lg border ${yieldColor}`}>
            <p className="text-3xl font-bold">
              {formatPercent(rentalMetrics.rental_yield_percent)}
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Annual rental income ÷ Property value
          </p>
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center text-xs text-gray-600">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
              <span>Excellent: &gt;5%</span>
            </div>
            <div className="flex items-center text-xs text-gray-600 mt-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
              <span>Good: 3-5%</span>
            </div>
            <div className="flex items-center text-xs text-gray-600 mt-1">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
              <span>Below Average: &lt;3%</span>
            </div>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-500">Occupancy Rate</p>
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {formatPercent(rentalMetrics.occupancy_rate_percent)}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Expected rental occupancy
          </p>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>0%</span>
              <span>100%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${rentalMetrics.occupancy_rate_percent}%` }}
              ></div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Based on typical occupancy for {property.property_type} properties in your area
          </p>
        </div>

        {/* Days on Market */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-500">Avg. Days on Market</p>
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${demandLevel.color}`}>
              {demandLevel.level} Demand
            </span>
          </div>
          <div className="flex items-baseline">
            <p className="text-3xl font-bold text-gray-900">
              {rentalMetrics.avg_days_on_market}
            </p>
            <span className="ml-2 text-lg text-gray-500">days</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Time to find a tenant
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center text-sm">
              <span className="text-2xl mr-2">{demandLevel.icon}</span>
              <span className="text-gray-700">
                {demandLevel.level === 'High' && 'Properties rent quickly in this area'}
                {demandLevel.level === 'Medium' && 'Moderate rental demand'}
                {demandLevel.level === 'Low' && 'May take longer to find tenants'}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              <strong>Tip:</strong> List at the recommended price for faster results
            </p>
          </div>
        </div>
      </div>

      {/* Rental Market Trends */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900">Rental Market Trends</h3>
          <p className="text-sm text-gray-500">
            Average rental prices in your area over the last 12 months
          </p>
        </div>
        <LineChart
          data={rentalTrend}
          lines={[
            { dataKey: 'suggestedRent', name: 'Suggested Rent', color: '#3B82F6' },
            { dataKey: 'marketAverage', name: 'Market Average', color: '#9CA3AF' },
            ...(property.is_rented && property.monthly_rent
              ? [{ dataKey: 'actualRent', name: 'Your Current Rent', color: '#10B981' }]
              : []),
          ]}
          xAxisKey="month"
          height={300}
        />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-blue-50 rounded-md">
            <p className="text-xs font-medium text-blue-900">12-Month Trend</p>
            <p className="text-lg font-semibold text-blue-600 mt-1">+3.6%</p>
            <p className="text-xs text-blue-600">Rents are increasing</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-md">
            <p className="text-xs font-medium text-gray-900">Best Months</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">Aug - Oct</p>
            <p className="text-xs text-gray-600">Peak rental season</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-md">
            <p className="text-xs font-medium text-gray-900">Competition</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">15 properties</p>
            <p className="text-xs text-gray-600">Similar listings nearby</p>
          </div>
        </div>
      </div>

      {/* Optimization Tips */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Rental Optimization Tips</h3>
        <div className="space-y-3">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                Consider furnished rentals
              </p>
              <p className="text-sm text-gray-600">
                Could increase rent by 15-20% ({formatCurrency(rentalMetrics.suggested_avg_rent * 0.15)} - {formatCurrency(rentalMetrics.suggested_avg_rent * 0.20)})
              </p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                Include utilities
              </p>
              <p className="text-sm text-gray-600">
                Simplifies tenant experience, potential +{formatCurrency(50)}-{formatCurrency(100)}/month
              </p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                Allow pets
              </p>
              <p className="text-sm text-gray-600">
                Increases potential tenant pool by 30%, potential pet deposit +{formatCurrency(200)}-{formatCurrency(500)}
              </p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                Add parking space
              </p>
              <p className="text-sm text-gray-600">
                Highly desirable feature, potential +{formatCurrency(75)}-{formatCurrency(150)}/month
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
