import { LineChart } from '../charts/LineChart';
import { BarChart } from '../charts/BarChart';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
    country: string;
  };
  usable_area_sqm: number;
  construction_year: number;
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

interface ValuationSectionProps {
  property: Property;
  valuation: PropertyValuation;
}

export const ValuationSection = ({ property, valuation }: ValuationSectionProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  // Generate mock historical data (last 12 months)
  const generateHistoricalData = () => {
    const data = [];
    const currentValue = valuation.estimated_value;
    const monthlyChange = valuation.appreciation_percent / 12;

    for (let i = 11; i >= 0; i--) {
      const monthsAgo = i;
      const date = new Date();
      date.setMonth(date.getMonth() - monthsAgo);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      // Calculate value at that month
      const valueAtMonth = currentValue * (1 - (monthsAgo * monthlyChange / 100));
      const neighborhoodValue = valueAtMonth * (valuation.neighborhood_avg_price_per_sqm / valuation.price_per_sqm);

      data.push({
        month: monthName,
        propertyValue: Math.round(valueAtMonth),
        neighborhoodAvg: Math.round(neighborhoodValue),
      });
    }

    return data;
  };

  // Generate mock comparable properties
  const generateComparables = () => {
    const userPricePerSqm = valuation.price_per_sqm;

    return [
      {
        name: 'Your Property',
        pricePerSqm: userPricePerSqm,
        age: new Date().getFullYear() - property.construction_year,
        size: property.usable_area_sqm,
      },
      {
        name: 'Similar Property 1',
        pricePerSqm: userPricePerSqm * 0.95,
        age: new Date().getFullYear() - property.construction_year + 2,
        size: property.usable_area_sqm * 0.9,
      },
      {
        name: 'Similar Property 2',
        pricePerSqm: userPricePerSqm * 1.08,
        age: new Date().getFullYear() - property.construction_year - 3,
        size: property.usable_area_sqm * 1.1,
      },
      {
        name: 'Similar Property 3',
        pricePerSqm: userPricePerSqm * 0.98,
        age: new Date().getFullYear() - property.construction_year + 1,
        size: property.usable_area_sqm * 0.95,
      },
      {
        name: 'Neighborhood Avg',
        pricePerSqm: valuation.neighborhood_avg_price_per_sqm,
        age: new Date().getFullYear() - property.construction_year,
        size: property.usable_area_sqm,
      },
    ];
  };

  const historicalData = generateHistoricalData();
  const comparables = generateComparables();

  const trendIndicator = valuation.appreciation_percent >= 0 ? '↑' : '↓';
  const trendColor = valuation.appreciation_percent >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      {/* Main Valuation Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Property Valuation</h3>
          <span className="text-xs text-gray-500">
            Last updated: {new Date(valuation.valuation_date).toLocaleDateString()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Estimated Market Value */}
          <div className="col-span-1">
            <p className="text-sm text-gray-500">Estimated Market Value</p>
            <div className="flex items-baseline mt-2">
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(valuation.estimated_value)}
              </p>
              <span className={`ml-2 text-lg font-semibold ${trendColor}`}>
                {trendIndicator} {formatPercent(valuation.appreciation_percent)}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {formatCurrency(valuation.price_per_sqm)}/m²
            </p>
          </div>

          {/* Comparison to Neighborhood */}
          <div className="col-span-1">
            <p className="text-sm text-gray-500">Neighborhood Average</p>
            <p className="text-2xl font-semibold text-gray-900 mt-2">
              {formatCurrency(valuation.neighborhood_avg_price_per_sqm)}/m²
            </p>
            <div className="mt-2">
              {valuation.price_per_sqm > valuation.neighborhood_avg_price_per_sqm ? (
                <div className="flex items-center text-sm text-green-600">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                  </svg>
                  Above average by{' '}
                  {formatPercent(
                    ((valuation.price_per_sqm - valuation.neighborhood_avg_price_per_sqm) /
                      valuation.neighborhood_avg_price_per_sqm) *
                      100
                  )}
                </div>
              ) : (
                <div className="flex items-center text-sm text-yellow-600">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Below average by{' '}
                  {formatPercent(
                    ((valuation.price_per_sqm - valuation.neighborhood_avg_price_per_sqm) /
                      valuation.neighborhood_avg_price_per_sqm) *
                      100
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Valuation Methodology */}
          <div className="col-span-1">
            <p className="text-sm text-gray-500">Valuation Method</p>
            <div className="mt-2 space-y-2">
              <div className="flex items-center text-sm text-gray-700">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Comparable sales
              </div>
              <div className="flex items-center text-sm text-gray-700">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Market trends
              </div>
              <div className="flex items-center text-sm text-gray-700">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Property features
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-blue-700">
                This valuation is based on recent comparable sales in your area, current market conditions,
                and property characteristics. Market values can fluctuate based on economic conditions and local demand.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Value Appreciation Chart */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900">Value Appreciation Trend</h3>
          <p className="text-sm text-gray-500">Historical property value over the last 12 months</p>
        </div>
        <LineChart
          data={historicalData}
          lines={[
            { dataKey: 'propertyValue', name: 'Your Property', color: '#3B82F6' },
            { dataKey: 'neighborhoodAvg', name: 'Neighborhood Average', color: '#9CA3AF' },
          ]}
          xAxisKey="month"
          height={300}
        />
      </div>

      {/* Comparative Analysis */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900">Comparative Property Analysis</h3>
          <p className="text-sm text-gray-500">
            How your property compares to similar properties in the area
          </p>
        </div>
        <BarChart
          data={comparables}
          bars={[{ dataKey: 'pricePerSqm', name: 'Price per m²', color: '#3B82F6' }]}
          xAxisKey="name"
          height={300}
          yAxisLabel="Price per m² (USD)"
        />
        <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
          {comparables.map((comp, index) => (
            <div
              key={index}
              className={`p-3 rounded-md ${
                comp.name === 'Your Property' ? 'bg-blue-50 border-2 border-blue-500' : 'bg-gray-50'
              }`}
            >
              <p className="text-xs font-medium text-gray-900">{comp.name}</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {formatCurrency(comp.pricePerSqm)}/m²
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {comp.age} years old • {comp.size.toFixed(0)} m²
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
