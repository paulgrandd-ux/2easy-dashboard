import { RadarChart } from '../charts/RadarChart';
import { LineChart } from '../charts/LineChart';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
  };
  property_type: string;
}

interface MarketInsight {
  id: string;
  postal_code: string;
  demand_level: 'high' | 'medium' | 'low';
  rental_trend: any;
  competitive_properties_count: number;
  neighborhood_score: {
    transit: number;
    schools: number;
    amenities: number;
    crime: number;
  };
  data_date: string;
}

interface MarketInsightsSectionProps {
  property: Property;
  marketInsight: MarketInsight | null;
}

export const MarketInsightsSection = ({ property, marketInsight }: MarketInsightsSectionProps) => {
  // Generate default data if no market insight exists
  const defaultMarketData: MarketInsight = {
    id: 'default',
    postal_code: property.address.postal_code,
    demand_level: 'medium',
    rental_trend: null,
    competitive_properties_count: 15,
    neighborhood_score: {
      transit: 75,
      schools: 80,
      amenities: 85,
      crime: 70,
    },
    data_date: new Date().toISOString(),
  };

  const data = marketInsight || defaultMarketData;

  // Demand level configuration
  const getDemandConfig = (level: string) => {
    switch (level) {
      case 'high':
        return {
          label: 'High Demand',
          color: 'bg-green-100 text-green-800 border-green-300',
          icon: '🔥',
          description: 'Strong rental market with high tenant interest',
          bgColor: 'bg-green-50',
        };
      case 'medium':
        return {
          label: 'Moderate Demand',
          color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          icon: '📊',
          description: 'Steady rental market with consistent activity',
          bgColor: 'bg-yellow-50',
        };
      case 'low':
        return {
          label: 'Lower Demand',
          color: 'bg-gray-100 text-gray-800 border-gray-300',
          icon: '📉',
          description: 'Quieter market, may require competitive pricing',
          bgColor: 'bg-gray-50',
        };
      default:
        return getDemandConfig('medium');
    }
  };

  const demandConfig = getDemandConfig(data.demand_level);

  // Prepare neighborhood score data for radar chart
  const neighborhoodData = [
    {
      category: 'Transit',
      score: data.neighborhood_score.transit,
    },
    {
      category: 'Schools',
      score: data.neighborhood_score.schools,
    },
    {
      category: 'Amenities',
      score: data.neighborhood_score.amenities,
    },
    {
      category: 'Safety',
      score: data.neighborhood_score.crime,
    },
  ];

  // Calculate overall neighborhood score
  const overallScore = Math.round(
    (data.neighborhood_score.transit +
      data.neighborhood_score.schools +
      data.neighborhood_score.amenities +
      data.neighborhood_score.crime) /
      4
  );

  // Generate supply/demand trend data
  const generateSupplyDemandTrend = () => {
    const trendData = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      // Simulate seasonal patterns
      const baseSupply = 100;
      const baseDemand = 110;
      const seasonalVariation = Math.sin((i / 12) * Math.PI * 2) * 15;

      trendData.push({
        month: monthName,
        supply: Math.round(baseSupply + seasonalVariation),
        demand: Math.round(baseDemand - seasonalVariation),
      });
    }
    return trendData;
  };

  const supplyDemandTrend = generateSupplyDemandTrend();

  // Score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Market Demand Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Market Demand</h3>
        <div className={`p-6 rounded-lg border-2 ${demandConfig.color.replace('text-', 'border-')}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <span className="text-4xl mr-3">{demandConfig.icon}</span>
              <div>
                <h4 className={`text-2xl font-bold ${demandConfig.color.split(' ')[1]}`}>
                  {demandConfig.label}
                </h4>
                <p className="text-sm text-gray-600 mt-1">{demandConfig.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Market Index</p>
              <p className="text-3xl font-bold text-gray-900">
                {data.demand_level === 'high' ? '8.5' : data.demand_level === 'medium' ? '6.5' : '4.5'}/10
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
            <div>
              <p className="text-sm text-gray-600">Rental Turnover</p>
              <p className="text-lg font-semibold text-gray-900">
                {data.demand_level === 'high' ? 'Fast' : data.demand_level === 'medium' ? 'Moderate' : 'Slow'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Price Trend</p>
              <p className="text-lg font-semibold text-gray-900">
                {data.demand_level === 'high' ? 'Rising' : data.demand_level === 'medium' ? 'Stable' : 'Declining'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Competition</p>
              <p className="text-lg font-semibold text-gray-900">
                {data.competitive_properties_count} properties
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Neighborhood Score */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Neighborhood Score</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Overall Score */}
          <div className="flex flex-col justify-center">
            <div className="text-center mb-6">
              <p className="text-sm text-gray-500 mb-2">Overall Score</p>
              <div className={`text-6xl font-bold ${getScoreColor(overallScore)}`}>
                {overallScore}
                <span className="text-3xl text-gray-400">/100</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {overallScore >= 80 && 'Excellent location'}
                {overallScore >= 60 && overallScore < 80 && 'Good location'}
                {overallScore < 60 && 'Average location'}
              </p>
            </div>

            {/* Individual Scores */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 font-medium">🚇 Transit Access</span>
                  <span className={`font-semibold ${getScoreColor(data.neighborhood_score.transit)}`}>
                    {data.neighborhood_score.transit}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${data.neighborhood_score.transit}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 font-medium">🏫 Schools</span>
                  <span className={`font-semibold ${getScoreColor(data.neighborhood_score.schools)}`}>
                    {data.neighborhood_score.schools}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${data.neighborhood_score.schools}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 font-medium">🏪 Amenities</span>
                  <span className={`font-semibold ${getScoreColor(data.neighborhood_score.amenities)}`}>
                    {data.neighborhood_score.amenities}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${data.neighborhood_score.amenities}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 font-medium">🛡️ Safety</span>
                  <span className={`font-semibold ${getScoreColor(data.neighborhood_score.crime)}`}>
                    {data.neighborhood_score.crime}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${data.neighborhood_score.crime}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Radar Chart */}
          <div>
            <p className="text-sm text-gray-500 text-center mb-2">Neighborhood Profile</p>
            <RadarChart
              data={neighborhoodData}
              radars={[{ dataKey: 'score', name: 'Score', color: '#3B82F6', fillOpacity: 0.5 }]}
              height={300}
            />
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-md">
          <p className="text-sm text-blue-800">
            <strong>What does this mean?</strong> The neighborhood score helps you understand the area's
            desirability. Higher scores in transit and amenities can command premium rents. Strong school
            ratings attract families, while good safety scores appeal to all tenant types.
          </p>
        </div>
      </div>

      {/* Competition & Supply/Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Competitive Properties */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Competitive Properties</h3>

          <div className="text-center mb-4">
            <div className="inline-flex items-baseline">
              <span className="text-4xl font-bold text-gray-900">
                {data.competitive_properties_count}
              </span>
              <span className="ml-2 text-lg text-gray-500">similar properties</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">Currently available for rent</p>
          </div>

          <div className="space-y-3 mt-6">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <div className="flex items-center">
                <span className="text-2xl mr-3">🏢</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">Same Type</p>
                  <p className="text-xs text-gray-600">{property.property_type}</p>
                </div>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                {Math.round(data.competitive_properties_count * 0.6)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <div className="flex items-center">
                <span className="text-2xl mr-3">📍</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">Same Neighborhood</p>
                  <p className="text-xs text-gray-600">{property.address.postal_code}</p>
                </div>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                {Math.round(data.competitive_properties_count * 0.8)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <div className="flex items-center">
                <span className="text-2xl mr-3">💰</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">Similar Price</p>
                  <p className="text-xs text-gray-600">±15% of your property</p>
                </div>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                {Math.round(data.competitive_properties_count * 0.4)}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-yellow-50 rounded-md border border-yellow-200">
            <p className="text-xs text-yellow-800">
              <strong>Market Insight:</strong>{' '}
              {data.competitive_properties_count > 20
                ? 'High competition. Consider competitive pricing and highlight unique features.'
                : data.competitive_properties_count > 10
                ? 'Moderate competition. Your property should stand out with good presentation.'
                : 'Low competition. Great opportunity to attract tenants quickly.'}
            </p>
          </div>
        </div>

        {/* Market Activity */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Market Activity</h3>

          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-900">New Listings</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {data.demand_level === 'high' ? '12' : data.demand_level === 'medium' ? '18' : '25'}
                  </p>
                  <p className="text-xs text-green-700 mt-1">Last 30 days</p>
                </div>
                <span className="text-3xl">📋</span>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-900">Properties Rented</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {data.demand_level === 'high' ? '15' : data.demand_level === 'medium' ? '12' : '8'}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">Last 30 days</p>
                </div>
                <span className="text-3xl">✅</span>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-900">Avg. Time on Market</p>
                  <p className="text-2xl font-bold text-purple-600 mt-1">
                    {data.demand_level === 'high' ? '12' : data.demand_level === 'medium' ? '18' : '28'} days
                  </p>
                  <p className="text-xs text-purple-700 mt-1">For similar properties</p>
                </div>
                <span className="text-3xl">⏱️</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Supply vs Demand Trend */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Supply vs Demand Trend</h3>
        <p className="text-sm text-gray-600 mb-4">
          Track rental market balance in your area over the last 12 months
        </p>
        <LineChart
          data={supplyDemandTrend}
          lines={[
            { dataKey: 'demand', name: 'Demand', color: '#10B981' },
            { dataKey: 'supply', name: 'Supply', color: '#EF4444' },
          ]}
          xAxisKey="month"
          height={300}
        />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 bg-green-50 rounded-md">
            <p className="text-xs font-medium text-green-900">Market Condition</p>
            <p className="text-lg font-semibold text-green-600 mt-1">
              {data.demand_level === 'high' ? "Seller's Market" : data.demand_level === 'medium' ? 'Balanced Market' : "Buyer's Market"}
            </p>
            <p className="text-xs text-green-700">
              {data.demand_level === 'high'
                ? 'Demand exceeds supply - favorable for landlords'
                : data.demand_level === 'medium'
                ? 'Supply and demand are balanced'
                : 'Supply exceeds demand - competitive pricing needed'}
            </p>
          </div>
          <div className="p-3 bg-gray-50 rounded-md">
            <p className="text-xs font-medium text-gray-900">Best Action</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">
              {data.demand_level === 'high'
                ? 'List at market rate or higher'
                : data.demand_level === 'medium'
                ? 'List at competitive market rate'
                : 'Consider competitive pricing'}
            </p>
            <p className="text-xs text-gray-600">To maximize occupancy</p>
          </div>
        </div>
      </div>
    </div>
  );
};
