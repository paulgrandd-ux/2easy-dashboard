import { RadarChart } from '../charts/RadarChart';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
  };
  property_type: string;
  bedrooms?: number;
  usable_area_sqm: number;
  construction_year: number;
}

interface PropertyValuation {
  estimated_value: number;
  price_per_sqm: number;
  neighborhood_avg_price_per_sqm: number;
}

interface RentalMetrics {
  suggested_avg_rent: number;
  rental_yield_percent: number;
  occupancy_rate_percent: number;
  avg_days_on_market: number;
}

interface ComparisonSectionProps {
  property: Property;
  valuation: PropertyValuation;
  rentalMetrics: RentalMetrics;
}

export const ComparisonSection = ({
  property,
  valuation,
  rentalMetrics,
}: ComparisonSectionProps) => {
  // Calculate market comparison metrics
  const rentPerSqm = rentalMetrics.suggested_avg_rent / property.usable_area_sqm;
  const marketAvgRentPerSqm = rentPerSqm * 0.95; // Mock: assume market is slightly lower

  const comparisonData = [
    {
      metric: 'Price per m²',
      yourProperty: `€${valuation.price_per_sqm.toLocaleString()}`,
      marketAverage: `€${valuation.neighborhood_avg_price_per_sqm.toLocaleString()}`,
      difference: valuation.price_per_sqm - valuation.neighborhood_avg_price_per_sqm,
      differencePercent: ((valuation.price_per_sqm - valuation.neighborhood_avg_price_per_sqm) / valuation.neighborhood_avg_price_per_sqm) * 100,
    },
    {
      metric: 'Monthly Rent per m²',
      yourProperty: `€${rentPerSqm.toFixed(2)}`,
      marketAverage: `€${marketAvgRentPerSqm.toFixed(2)}`,
      difference: rentPerSqm - marketAvgRentPerSqm,
      differencePercent: ((rentPerSqm - marketAvgRentPerSqm) / marketAvgRentPerSqm) * 100,
    },
    {
      metric: 'Rental Yield',
      yourProperty: `${rentalMetrics.rental_yield_percent.toFixed(2)}%`,
      marketAverage: `${(rentalMetrics.rental_yield_percent * 0.93).toFixed(2)}%`,
      difference: rentalMetrics.rental_yield_percent - (rentalMetrics.rental_yield_percent * 0.93),
      differencePercent: 7,
    },
    {
      metric: 'Days on Market',
      yourProperty: `${rentalMetrics.avg_days_on_market} days`,
      marketAverage: `${Math.round(rentalMetrics.avg_days_on_market * 1.1)} days`,
      difference: rentalMetrics.avg_days_on_market - Math.round(rentalMetrics.avg_days_on_market * 1.1),
      differencePercent: -10,
    },
    {
      metric: 'Occupancy Rate',
      yourProperty: `${rentalMetrics.occupancy_rate_percent.toFixed(1)}%`,
      marketAverage: `${(rentalMetrics.occupancy_rate_percent * 0.96).toFixed(1)}%`,
      difference: rentalMetrics.occupancy_rate_percent - (rentalMetrics.occupancy_rate_percent * 0.96),
      differencePercent: 4,
    },
  ];

  // Radar chart data for multi-dimensional comparison
  const radarData = [
    {
      category: 'Value',
      yourProperty: Math.min(100, (valuation.price_per_sqm / valuation.neighborhood_avg_price_per_sqm) * 100),
      marketAverage: 100,
    },
    {
      category: 'Rent',
      yourProperty: Math.min(100, (rentPerSqm / marketAvgRentPerSqm) * 100),
      marketAverage: 100,
    },
    {
      category: 'Yield',
      yourProperty: Math.min(100, rentalMetrics.rental_yield_percent * 15),
      marketAverage: Math.min(100, (rentalMetrics.rental_yield_percent * 0.93) * 15),
    },
    {
      category: 'Occupancy',
      yourProperty: rentalMetrics.occupancy_rate_percent,
      marketAverage: rentalMetrics.occupancy_rate_percent * 0.96,
    },
    {
      category: 'Location',
      yourProperty: 85, // Mock score
      marketAverage: 80,
    },
  ];

  const radarConfig = [
    { dataKey: 'yourProperty', name: 'Your Property', color: '#3B82F6' },
    { dataKey: 'marketAverage', name: 'Market Average', color: '#9CA3AF' },
  ];

  // Generate similar properties (mock data)
  const generateSimilarProperties = () => {
    const baseValue = valuation.estimated_value;
    const baseRent = rentalMetrics.suggested_avg_rent;

    return [
      {
        id: '1',
        address: `Similar ${property.property_type} in ${property.address.city}`,
        bedrooms: property.bedrooms,
        area: property.usable_area_sqm + Math.round((Math.random() - 0.5) * 20),
        value: baseValue + Math.round((Math.random() - 0.5) * baseValue * 0.2),
        rent: baseRent + Math.round((Math.random() - 0.5) * baseRent * 0.15),
        features: ['Renovated', 'Balcony'],
      },
      {
        id: '2',
        address: `Comparable ${property.property_type} nearby`,
        bedrooms: property.bedrooms,
        area: property.usable_area_sqm + Math.round((Math.random() - 0.5) * 15),
        value: baseValue + Math.round((Math.random() - 0.5) * baseValue * 0.25),
        rent: baseRent + Math.round((Math.random() - 0.5) * baseRent * 0.2),
        features: ['Garden', 'Parking'],
      },
      {
        id: '3',
        address: `${property.property_type} in ${property.address.postal_code}`,
        bedrooms: property.bedrooms,
        area: property.usable_area_sqm + Math.round((Math.random() - 0.5) * 25),
        value: baseValue + Math.round((Math.random() - 0.5) * baseValue * 0.18),
        rent: baseRent + Math.round((Math.random() - 0.5) * baseRent * 0.12),
        features: ['Recently built', 'Elevator'],
      },
    ];
  };

  const similarProperties = generateSimilarProperties();

  return (
    <div className="space-y-6">
      {/* Comparison Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          Property vs. Market Comparison
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Your Property
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Market Average
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Difference
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comparisonData.map((row, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {row.metric}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {row.yourProperty}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {row.marketAverage}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          row.differencePercent > 0
                            ? 'bg-green-100 text-green-800'
                            : row.differencePercent < 0
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {row.differencePercent > 0 ? '↑' : row.differencePercent < 0 ? '↓' : '='}{' '}
                        {Math.abs(row.differencePercent).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-md">
          <p className="text-sm text-blue-800">
            <strong>Insight:</strong> Your property performs{' '}
            {comparisonData.filter((d) => d.differencePercent > 0).length >= 3 ? 'above' : 'at or below'}{' '}
            market average in most metrics. Consider leveraging strengths and improving weaker areas.
          </p>
        </div>
      </div>

      {/* Radar Chart Visualization */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          Multi-Dimensional Performance
        </h3>

        <p className="text-sm text-gray-600 mb-6">
          This radar chart visualizes how your property compares across multiple dimensions.
          Larger area indicates better performance relative to market average.
        </p>

        <div className="flex justify-center">
          <RadarChart data={radarData} radars={radarConfig} height={400} />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-700">Your Property</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
            <span className="text-sm text-gray-700">Market Average</span>
          </div>
        </div>
      </div>

      {/* Similar Properties */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          Similar Properties Analysis
        </h3>

        <p className="text-sm text-gray-600 mb-6">
          Comparable properties in your area with similar characteristics. Use these to benchmark your pricing and features.
        </p>

        <div className="space-y-4">
          {similarProperties.map((comp) => {
            const valueDiff = ((comp.value - valuation.estimated_value) / valuation.estimated_value) * 100;
            const rentDiff = ((comp.rent - rentalMetrics.suggested_avg_rent) / rentalMetrics.suggested_avg_rent) * 100;

            return (
              <div key={comp.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-base font-semibold text-gray-900">{comp.address}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {comp.bedrooms ? `${comp.bedrooms} bed · ` : ''}{comp.area}m² · Built {property.construction_year}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">€{comp.value.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">€{comp.rent}/month</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500">Value vs. Yours</p>
                    <p className={`text-sm font-medium ${
                      valueDiff > 0 ? 'text-red-600' : valueDiff < 0 ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {valueDiff > 0 ? '+' : ''}{valueDiff.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Rent vs. Yours</p>
                    <p className={`text-sm font-medium ${
                      rentDiff > 0 ? 'text-red-600' : rentDiff < 0 ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {rentDiff > 0 ? '+' : ''}{rentDiff.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {comp.features.map((feature, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-yellow-50 rounded-md">
          <p className="text-sm text-yellow-800">
            <strong>Tip:</strong> Properties with similar features but higher rents may indicate opportunities
            to increase your rental price or add value-adding amenities.
          </p>
        </div>
      </div>

      {/* Key Takeaways */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">📊 Key Takeaways</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-md p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Strengths</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {comparisonData
                .filter((d) => d.differencePercent > 0)
                .slice(0, 2)
                .map((d, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    {d.metric} is {d.differencePercent.toFixed(1)}% above market
                  </li>
                ))}
            </ul>
          </div>
          <div className="bg-white rounded-md p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Opportunities</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {comparisonData
                .filter((d) => d.differencePercent < 0)
                .slice(0, 2)
                .map((d, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-blue-500 mr-2">→</span>
                    Improve {d.metric} ({Math.abs(d.differencePercent).toFixed(1)}% below market)
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
