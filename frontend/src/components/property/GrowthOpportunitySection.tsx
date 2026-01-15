import { LineChart } from '../charts/LineChart';
import { BarChart } from '../charts/BarChart';

interface Property {
  id: string;
  property_type: string;
  usable_area_sqm: number;
  construction_year: number;
  monthly_rent?: number;
  is_rented: boolean;
}

interface PropertyValuation {
  estimated_value: number;
  appreciation_percent: number;
}

interface RentalMetrics {
  suggested_avg_rent: number;
  rental_yield_percent: number;
}

interface GrowthOpportunitySectionProps {
  property: Property;
  valuation: PropertyValuation;
  rentalMetrics: RentalMetrics;
}

interface RenovationSuggestion {
  id: string;
  type: string;
  title: string;
  description: string;
  estimatedCost: number;
  estimatedValueIncrease: number;
  roi: number;
  potentialRentIncrease: number;
  priority: 'high' | 'medium' | 'low';
  timeframe: string;
  icon: string;
}

interface RentOptimization {
  id: string;
  title: string;
  description: string;
  potentialIncrease: number;
  difficulty: 'easy' | 'medium' | 'hard';
  icon: string;
}

export const GrowthOpportunitySection = ({
  property,
  valuation,
  rentalMetrics,
}: GrowthOpportunitySectionProps) => {
  // Generate renovation suggestions based on property characteristics
  const generateRenovationSuggestions = (): RenovationSuggestion[] => {
    const propertyAge = new Date().getFullYear() - property.construction_year;
    const suggestions: RenovationSuggestion[] = [];

    // Kitchen renovation (common for properties 15+ years old)
    if (propertyAge >= 15) {
      suggestions.push({
        id: '1',
        type: 'kitchen',
        title: 'Kitchen Renovation',
        description: 'Modernize kitchen with new cabinets, countertops, and appliances',
        estimatedCost: 15000 + Math.round(property.usable_area_sqm * 50),
        estimatedValueIncrease: 22500 + Math.round(property.usable_area_sqm * 75),
        roi: 75,
        potentialRentIncrease: 150,
        priority: 'high',
        timeframe: '4-6 weeks',
        icon: '🍳',
      });
    }

    // Bathroom upgrade
    if (propertyAge >= 20) {
      suggestions.push({
        id: '2',
        type: 'bathroom',
        title: 'Bathroom Upgrade',
        description: 'Replace fixtures, tiles, and improve ventilation',
        estimatedCost: 8000 + Math.round(property.usable_area_sqm * 30),
        estimatedValueIncrease: 11200 + Math.round(property.usable_area_sqm * 42),
        roi: 70,
        potentialRentIncrease: 100,
        priority: 'high',
        timeframe: '3-4 weeks',
        icon: '🚿',
      });
    }

    // Flooring update
    if (propertyAge >= 10) {
      suggestions.push({
        id: '3',
        type: 'flooring',
        title: 'Flooring Update',
        description: 'Install modern hardwood or premium laminate flooring',
        estimatedCost: 5000 + Math.round(property.usable_area_sqm * 40),
        estimatedValueIncrease: 7500 + Math.round(property.usable_area_sqm * 60),
        roi: 65,
        potentialRentIncrease: 75,
        priority: 'medium',
        timeframe: '2-3 weeks',
        icon: '🪵',
      });
    }

    // Energy efficiency
    suggestions.push({
      id: '4',
      type: 'energy',
      title: 'Energy Efficiency Improvements',
      description: 'Install double-glazed windows, improve insulation, upgrade heating',
      estimatedCost: 12000 + Math.round(property.usable_area_sqm * 60),
      estimatedValueIncrease: 16800 + Math.round(property.usable_area_sqm * 84),
      roi: 60,
      potentialRentIncrease: 80,
      priority: 'medium',
      timeframe: '4-8 weeks',
      icon: '⚡',
    });

    // Paint and cosmetic updates
    suggestions.push({
      id: '5',
      type: 'cosmetic',
      title: 'Paint & Cosmetic Refresh',
      description: 'Fresh paint, new fixtures, minor repairs throughout',
      estimatedCost: 2500 + Math.round(property.usable_area_sqm * 15),
      estimatedValueIncrease: 3750 + Math.round(property.usable_area_sqm * 22),
      roi: 55,
      potentialRentIncrease: 50,
      priority: 'low',
      timeframe: '1-2 weeks',
      icon: '🎨',
    });

    // Sort by ROI (highest first)
    return suggestions.sort((a, b) => b.roi - a.roi);
  };

  // Generate rent optimization suggestions
  const generateRentOptimizations = (): RentOptimization[] => {
    const currentRent = property.monthly_rent || rentalMetrics.suggested_avg_rent;
    const suggestions: RentOptimization[] = [];

    // Furnishing
    if (!property.is_rented || currentRent < rentalMetrics.suggested_avg_rent * 1.15) {
      suggestions.push({
        id: '1',
        title: 'Offer Furnished Option',
        description: 'Add quality furniture package to command premium rent',
        potentialIncrease: Math.round(currentRent * 0.15),
        difficulty: 'medium',
        icon: '🛋️',
      });
    }

    // Utilities included
    suggestions.push({
      id: '2',
      title: 'Include Utilities in Rent',
      description: 'Bundle internet, heating, and water for convenience',
      potentialIncrease: Math.round(currentRent * 0.08),
      difficulty: 'easy',
      icon: '💡',
    });

    // Pet-friendly
    suggestions.push({
      id: '3',
      title: 'Allow Pets with Pet Rent',
      description: 'Charge additional monthly fee for pet-friendly accommodations',
      potentialIncrease: Math.round(currentRent * 0.10),
      difficulty: 'easy',
      icon: '🐕',
    });

    // Parking space
    if (property.property_type === 'apartment') {
      suggestions.push({
        id: '4',
        title: 'Add Parking Space',
        description: 'Rent or purchase a parking spot to include with property',
        potentialIncrease: Math.round(currentRent * 0.12),
        difficulty: 'hard',
        icon: '🚗',
      });
    }

    // Smart home features
    suggestions.push({
      id: '5',
      title: 'Add Smart Home Features',
      description: 'Install smart thermostat, locks, and security camera',
      potentialIncrease: Math.round(currentRent * 0.06),
      difficulty: 'easy',
      icon: '🏠',
    });

    // Storage
    suggestions.push({
      id: '6',
      title: 'Include Storage Unit',
      description: 'Provide additional storage space in basement or garage',
      potentialIncrease: Math.round(currentRent * 0.07),
      difficulty: 'medium',
      icon: '📦',
    });

    return suggestions;
  };

  // Generate seasonal insights data
  const generateSeasonalData = () => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    // Mock seasonal patterns (spring/fall high, winter low)
    const rentalActivityPattern = [55, 60, 75, 85, 90, 85, 75, 80, 90, 85, 70, 60];
    const salesActivityPattern = [50, 55, 70, 80, 85, 75, 60, 65, 80, 75, 65, 55];

    return months.map((month, index) => ({
      month,
      rentalActivity: rentalActivityPattern[index],
      salesActivity: salesActivityPattern[index],
    }));
  };

  // Generate market opportunity alerts
  const generateOpportunityAlerts = () => {
    const alerts = [];
    const currentRent = property.monthly_rent || rentalMetrics.suggested_avg_rent;

    // Under-priced rent alert
    if (property.is_rented && property.monthly_rent && property.monthly_rent < rentalMetrics.suggested_avg_rent * 0.9) {
      const potentialIncrease = rentalMetrics.suggested_avg_rent - property.monthly_rent;
      alerts.push({
        id: '1',
        type: 'rent-increase',
        priority: 'high',
        icon: '💰',
        title: 'Rent Below Market Average',
        description: `Your current rent is ${Math.round(((rentalMetrics.suggested_avg_rent - property.monthly_rent) / rentalMetrics.suggested_avg_rent) * 100)}% below market. Consider increasing to €${rentalMetrics.suggested_avg_rent}/month.`,
        action: `+€${potentialIncrease.toLocaleString()}/month`,
        color: 'yellow',
      });
    }

    // Strong appreciation alert
    if (valuation.appreciation_percent > 10) {
      alerts.push({
        id: '2',
        type: 'refinance',
        priority: 'medium',
        icon: '📈',
        title: 'Strong Value Appreciation',
        description: `Your property value increased ${valuation.appreciation_percent.toFixed(1)}% this year. Good time to refinance or access equity.`,
        action: 'Consider refinancing',
        color: 'green',
      });
    }

    // High demand alert
    if (rentalMetrics.rental_yield_percent > 5.5) {
      alerts.push({
        id: '3',
        type: 'expansion',
        priority: 'medium',
        icon: '🎯',
        title: 'High Rental Demand in Area',
        description: 'Strong rental yields indicate high demand. Consider acquiring additional properties in this location.',
        action: 'Explore opportunities',
        color: 'blue',
      });
    }

    // Seasonal timing alert
    const currentMonth = new Date().getMonth();
    if ([2, 3, 4, 8, 9].includes(currentMonth)) { // Mar, Apr, May, Sep, Oct
      alerts.push({
        id: '4',
        type: 'timing',
        priority: 'low',
        icon: '📅',
        title: 'Peak Market Season',
        description: 'Current season shows high rental and sales activity. Optimal time to list property or find tenants.',
        action: 'Act now',
        color: 'green',
      });
    }

    // Renovation ROI alert
    const topRenovation = renovationSuggestions[0];
    if (topRenovation && topRenovation.roi > 70) {
      alerts.push({
        id: '5',
        type: 'renovation',
        priority: 'medium',
        icon: '🔧',
        title: 'High-ROI Renovation Available',
        description: `${topRenovation.title} offers ${topRenovation.roi}% ROI. Could increase property value by €${topRenovation.estimatedValueIncrease.toLocaleString()}.`,
        action: 'Review options',
        color: 'blue',
      });
    }

    return alerts;
  };

  const renovationSuggestions = generateRenovationSuggestions();
  const rentOptimizations = generateRentOptimizations();
  const seasonalData = generateSeasonalData();
  const opportunityAlerts = generateOpportunityAlerts();

  // Prepare chart data for renovation ROI comparison
  const renovationChartData = renovationSuggestions.map(r => ({
    name: r.title.replace(' Renovation', '').replace(' Update', '').replace(' Improvements', ''),
    roi: r.roi,
    cost: r.estimatedCost / 1000, // In thousands
    value: r.estimatedValueIncrease / 1000, // In thousands
  }));

  const seasonalChartLines = [
    { dataKey: 'rentalActivity', name: 'Rental Activity', color: '#3B82F6' },
    { dataKey: 'salesActivity', name: 'Sales Activity', color: '#10B981' },
  ];

  return (
    <div className="space-y-6">
      {/* Market Opportunity Alerts */}
      {opportunityAlerts.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">🚀 Market Opportunities</h3>
          <p className="text-sm text-gray-600 mb-4">
            Timely insights and recommendations based on current market conditions and your property's performance.
          </p>

          <div className="space-y-3">
            {opportunityAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 ${
                  alert.color === 'yellow'
                    ? 'bg-yellow-50 border-yellow-500'
                    : alert.color === 'green'
                    ? 'bg-green-50 border-green-500'
                    : 'bg-blue-50 border-blue-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start flex-1">
                    <span className="text-2xl mr-3">{alert.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-gray-900">{alert.title}</h4>
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded ${
                            alert.priority === 'high'
                              ? 'bg-red-100 text-red-800'
                              : alert.priority === 'medium'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {alert.priority === 'high' ? 'High Priority' : alert.priority === 'medium' ? 'Medium' : 'Info'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{alert.description}</p>
                      <button className="text-sm font-medium text-blue-600 hover:text-blue-800">
                        {alert.action} →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Renovation ROI Calculator */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">🔨 Renovation ROI Calculator</h3>
        <p className="text-sm text-gray-600 mb-6">
          Smart renovation suggestions to increase property value and rental income. Sorted by return on investment.
        </p>

        {/* ROI Comparison Chart */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">ROI Comparison</h4>
          <BarChart
            data={renovationChartData}
            bars={[{ dataKey: 'roi', name: 'ROI %', color: '#3B82F6' }]}
            xAxisKey="name"
            height={250}
          />
        </div>

        {/* Renovation Cards */}
        <div className="space-y-4">
          {renovationSuggestions.map((renovation) => (
            <div
              key={renovation.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start">
                  <span className="text-3xl mr-3">{renovation.icon}</span>
                  <div>
                    <h4 className="text-base font-semibold text-gray-900">{renovation.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{renovation.description}</p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    renovation.priority === 'high'
                      ? 'bg-red-100 text-red-800'
                      : renovation.priority === 'medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {renovation.priority === 'high' ? 'High Priority' : renovation.priority === 'medium' ? 'Medium' : 'Low Priority'}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-xs text-gray-500">Estimated Cost</p>
                  <p className="text-lg font-bold text-gray-900">€{renovation.estimatedCost.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Value Increase</p>
                  <p className="text-lg font-bold text-green-600">+€{renovation.estimatedValueIncrease.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">ROI</p>
                  <p className="text-lg font-bold text-blue-600">{renovation.roi}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Rent Increase</p>
                  <p className="text-lg font-bold text-green-600">+€{renovation.potentialRentIncrease}/mo</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-500">Timeframe: {renovation.timeframe}</span>
                <button className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  Get Quotes →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rent Optimization Suggestions */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">💡 Rent Optimization Ideas</h3>
        <p className="text-sm text-gray-600 mb-6">
          Simple ways to increase your rental income without major renovations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rentOptimizations.map((optimization) => (
            <div
              key={optimization.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start mb-3">
                <span className="text-2xl mr-3">{optimization.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-semibold text-gray-900">{optimization.title}</h4>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        optimization.difficulty === 'easy'
                          ? 'bg-green-100 text-green-800'
                          : optimization.difficulty === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {optimization.difficulty === 'easy' ? 'Easy' : optimization.difficulty === 'medium' ? 'Medium' : 'Complex'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{optimization.description}</p>
                  <p className="text-lg font-bold text-green-600">+€{optimization.potentialIncrease}/month</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-md">
          <p className="text-sm text-green-800">
            <strong>Total Potential:</strong> Implementing all suggestions could increase monthly rent by{' '}
            <span className="font-bold">
              €{rentOptimizations.reduce((sum, opt) => sum + opt.potentialIncrease, 0)}/month
            </span>
            {' '}(+{Math.round((rentOptimizations.reduce((sum, opt) => sum + opt.potentialIncrease, 0) / (property.monthly_rent || rentalMetrics.suggested_avg_rent)) * 100)}%)
          </p>
        </div>
      </div>

      {/* Best Time to Sell/Rent - Seasonal Insights */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">📅 Best Time to Sell or Rent</h3>
        <p className="text-sm text-gray-600 mb-6">
          Historical market activity patterns to help you time your listing for maximum visibility and competitive advantage.
        </p>

        <LineChart
          data={seasonalData}
          lines={seasonalChartLines}
          xAxisKey="month"
          height={300}
          yAxisLabel="Activity Level"
        />

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">🏘️ Best Months to Rent</h4>
            <p className="text-sm text-blue-800 mb-2">
              <strong>Peak Season:</strong> March - May, September - October
            </p>
            <p className="text-xs text-blue-700">
              High tenant demand and faster rental times. Properties typically rent within 2-3 weeks.
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-green-900 mb-2">🏡 Best Months to Sell</h4>
            <p className="text-sm text-green-800 mb-2">
              <strong>Peak Season:</strong> April - June, September
            </p>
            <p className="text-xs text-green-700">
              Highest buyer activity and better prices. Spring market sees 30-40% more viewings.
            </p>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <p className="text-sm text-gray-700">
            <strong>Current Month Insight:</strong>{' '}
            {(() => {
              const month = new Date().getMonth();
              const currentData = seasonalData[month];
              if (currentData.rentalActivity >= 80) {
                return `${currentData.month} shows high rental activity (${currentData.rentalActivity}/100). Excellent time to list for rent.`;
              } else if (currentData.salesActivity >= 75) {
                return `${currentData.month} shows strong sales activity (${currentData.salesActivity}/100). Good time to consider selling.`;
              } else {
                return `${currentData.month} shows moderate activity. Consider waiting for peak season (spring/fall) for optimal results.`;
              }
            })()}
          </p>
        </div>
      </div>

      {/* Action Summary */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-200">
        <h3 className="text-lg font-semibold text-purple-900 mb-4">🎯 Recommended Actions</h3>
        <p className="text-sm text-purple-800 mb-4">
          Based on current market conditions and your property's characteristics, here's your action plan:
        </p>

        <div className="space-y-3">
          <div className="bg-white rounded-md p-4">
            <div className="flex items-start">
              <span className="text-xl mr-3">1️⃣</span>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Immediate (This Month)</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  {opportunityAlerts
                    .filter((a) => a.priority === 'high')
                    .slice(0, 2)
                    .map((a) => (
                      <li key={a.id}>• {a.title}</li>
                    ))}
                  {rentOptimizations
                    .filter((r) => r.difficulty === 'easy')
                    .slice(0, 1)
                    .map((r) => (
                      <li key={r.id}>• {r.title}</li>
                    ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4">
            <div className="flex items-start">
              <span className="text-xl mr-3">2️⃣</span>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Short-term (1-3 Months)</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  {renovationSuggestions
                    .filter((r) => r.priority === 'high')
                    .slice(0, 2)
                    .map((r) => (
                      <li key={r.id}>
                        • {r.title} (ROI: {r.roi}%)
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4">
            <div className="flex items-start">
              <span className="text-xl mr-3">3️⃣</span>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Long-term (3-12 Months)</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Monitor market trends and adjust strategy quarterly</li>
                  <li>• Plan major renovations during optimal seasons</li>
                  <li>• Review and optimize rent annually based on market changes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
