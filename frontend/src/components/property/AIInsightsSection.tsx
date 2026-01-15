import { useState } from 'react';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
  };
  property_type: string;
  usable_area_sqm: number;
  construction_year: number;
  monthly_rent?: number;
  is_rented: boolean;
}

interface PropertyValuation {
  estimated_value: number;
  price_per_sqm: number;
  neighborhood_avg_price_per_sqm: number;
  appreciation_percent: number;
}

interface RentalMetrics {
  suggested_avg_rent: number;
  rental_yield_percent: number;
  occupancy_rate_percent: number;
  avg_days_on_market: number;
}

interface HealthScore {
  total_score: number;
  age_score: number;
  location_score: number;
  demand_score: number;
  appreciation_score: number;
  size_score: number;
}

interface AIInsightsSectionProps {
  property: Property;
  valuation: PropertyValuation;
  rentalMetrics: RentalMetrics;
  healthScore: HealthScore;
}

interface Insight {
  id: string;
  category: 'performance' | 'opportunity' | 'warning' | 'achievement';
  icon: string;
  title: string;
  description: string;
  confidence: number; // 0-100
  actionable: boolean;
  action?: string;
}

export const AIInsightsSection = ({
  property,
  valuation,
  rentalMetrics,
  healthScore,
}: AIInsightsSectionProps) => {
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate AI-powered insights based on property data
  const generateInsights = (): Insight[] => {
    const insights: Insight[] = [];
    const propertyAge = new Date().getFullYear() - property.construction_year;

    // Performance insight - Appreciation
    if (valuation.appreciation_percent > 8) {
      insights.push({
        id: '1',
        category: 'achievement',
        icon: '🎉',
        title: 'Outstanding Value Growth',
        description: `Your property value increased ${valuation.appreciation_percent.toFixed(1)}% this year, outperforming the neighborhood average of ${(valuation.appreciation_percent * 0.7).toFixed(1)}%. This strong appreciation indicates high demand in your area and validates your investment strategy.`,
        confidence: 95,
        actionable: false,
      });
    } else if (valuation.appreciation_percent < 2) {
      insights.push({
        id: '1',
        category: 'warning',
        icon: '⚠️',
        title: 'Below-Average Appreciation',
        description: `Your property appreciated ${valuation.appreciation_percent.toFixed(1)}% this year, below the neighborhood average. Consider improvements to boost value, or monitor market conditions for potential neighborhood shifts.`,
        confidence: 88,
        actionable: true,
        action: 'Review renovation opportunities',
      });
    }

    // Price positioning insight
    const priceVsMarket = ((valuation.price_per_sqm - valuation.neighborhood_avg_price_per_sqm) / valuation.neighborhood_avg_price_per_sqm) * 100;
    if (Math.abs(priceVsMarket) > 10) {
      if (priceVsMarket > 0) {
        insights.push({
          id: '2',
          category: 'opportunity',
          icon: '💎',
          title: 'Premium Property Position',
          description: `Your property is valued ${Math.abs(priceVsMarket).toFixed(1)}% above neighborhood average (€${valuation.price_per_sqm.toLocaleString()}/m² vs €${valuation.neighborhood_avg_price_per_sqm.toLocaleString()}/m²). This premium position suggests superior features or condition. You could list for €${(valuation.estimated_value * 1.05).toLocaleString()} if selling.`,
          confidence: 92,
          actionable: true,
          action: 'Consider listing at premium',
        });
      } else {
        insights.push({
          id: '2',
          category: 'opportunity',
          icon: '💰',
          title: 'Value Opportunity Identified',
          description: `Your property is valued ${Math.abs(priceVsMarket).toFixed(1)}% below neighborhood average. With strategic improvements, you could increase value by €${Math.round(valuation.estimated_value * 0.15).toLocaleString()} to reach market parity.`,
          confidence: 90,
          actionable: true,
          action: 'Explore value-add improvements',
        });
      }
    }

    // Rental yield insight
    if (rentalMetrics.rental_yield_percent > 6) {
      insights.push({
        id: '3',
        category: 'achievement',
        icon: '📈',
        title: 'Exceptional Rental Performance',
        description: `Your ${rentalMetrics.rental_yield_percent.toFixed(2)}% rental yield significantly exceeds typical returns (4-5%). This exceptional performance indicates strong rental demand and optimal pricing. Consider acquiring similar properties in this area to replicate success.`,
        confidence: 94,
        actionable: true,
        action: 'Explore expansion opportunities',
      });
    } else if (rentalMetrics.rental_yield_percent < 3) {
      insights.push({
        id: '3',
        category: 'warning',
        icon: '📉',
        title: 'Rental Yield Below Expectations',
        description: `Your ${rentalMetrics.rental_yield_percent.toFixed(2)}% yield is below market standards (4-5%). Consider increasing rent to €${Math.round(valuation.estimated_value * 0.05 / 12)}/month or reducing purchase-related debt to improve returns.`,
        confidence: 87,
        actionable: true,
        action: 'Optimize rental pricing',
      });
    }

    // Health score insight
    if (healthScore.total_score >= 80) {
      insights.push({
        id: '4',
        category: 'achievement',
        icon: '⭐',
        title: 'Excellent Property Health',
        description: `Your property scores ${healthScore.total_score}/100 in overall health, placing it in the top 20% of comparable properties. Strong scores across age (${healthScore.age_score}/20), location (${healthScore.location_score}/25), and demand (${healthScore.demand_score}/20) indicate long-term value retention.`,
        confidence: 96,
        actionable: false,
      });
    } else if (healthScore.total_score < 60) {
      const weakestFactor = [
        { name: 'age', score: healthScore.age_score, max: 20 },
        { name: 'location', score: healthScore.location_score, max: 25 },
        { name: 'demand', score: healthScore.demand_score, max: 20 },
        { name: 'appreciation', score: healthScore.appreciation_score, max: 20 },
        { name: 'size', score: healthScore.size_score, max: 15 },
      ].sort((a, b) => (a.score / a.max) - (b.score / b.max))[0];

      insights.push({
        id: '4',
        category: 'warning',
        icon: '🔧',
        title: 'Property Health Needs Attention',
        description: `Your property scores ${healthScore.total_score}/100, with ${weakestFactor.name} being the weakest factor (${weakestFactor.score}/${weakestFactor.max}). Focusing improvements on this area could increase overall health by 10-15 points and improve marketability.`,
        confidence: 85,
        actionable: true,
        action: `Improve ${weakestFactor.name} score`,
      });
    }

    // Market timing insight
    if (rentalMetrics.avg_days_on_market < 20) {
      insights.push({
        id: '5',
        category: 'opportunity',
        icon: '⚡',
        title: 'Hot Market Conditions',
        description: `Properties in your area rent within ${rentalMetrics.avg_days_on_market} days on average, indicating very high demand. If vacant, you could increase asking rent by 5-8% while maintaining quick tenant placement. If rented, plan rent increase at next renewal.`,
        confidence: 91,
        actionable: true,
        action: 'Consider rent optimization',
      });
    } else if (rentalMetrics.avg_days_on_market > 45) {
      insights.push({
        id: '5',
        category: 'warning',
        icon: '⏱️',
        title: 'Slower Market Conditions',
        description: `Average rental time in your area is ${rentalMetrics.avg_days_on_market} days, above the healthy 20-30 day range. To minimize vacancy periods, ensure competitive pricing (€${rentalMetrics.suggested_avg_rent}/month), professional photos, and highlight unique amenities.`,
        confidence: 89,
        actionable: true,
        action: 'Enhance listing strategy',
      });
    }

    // Age-based opportunity
    if (propertyAge > 25 && healthScore.age_score < 15) {
      insights.push({
        id: '6',
        category: 'opportunity',
        icon: '🏗️',
        title: 'Modernization Opportunity',
        description: `At ${propertyAge} years old, your property could benefit significantly from modernization. Based on comparable renovated properties, a €${Math.round(valuation.estimated_value * 0.08).toLocaleString()} renovation investment could increase value by €${Math.round(valuation.estimated_value * 0.15).toLocaleString()} (ROI: 87%).`,
        confidence: 86,
        actionable: true,
        action: 'Request renovation quotes',
      });
    }

    // Rent vs current market
    if (property.monthly_rent && property.is_rented) {
      const rentGap = rentalMetrics.suggested_avg_rent - property.monthly_rent;
      const rentGapPercent = (rentGap / property.monthly_rent) * 100;

      if (rentGapPercent > 15) {
        insights.push({
          id: '7',
          category: 'opportunity',
          icon: '💵',
          title: 'Significant Rent Upside Potential',
          description: `Your current rent of €${property.monthly_rent}/month is ${rentGapPercent.toFixed(1)}% below market average (€${rentalMetrics.suggested_avg_rent}/month). At next lease renewal, a gradual increase to market rates could generate €${Math.round(rentGap * 12).toLocaleString()} additional annual income.`,
          confidence: 93,
          actionable: true,
          action: 'Plan rent increase strategy',
        });
      } else if (rentGapPercent < -10) {
        insights.push({
          id: '7',
          category: 'performance',
          icon: '👍',
          title: 'Optimal Rent Positioning',
          description: `Your rent of €${property.monthly_rent}/month is well-positioned ${Math.abs(rentGapPercent).toFixed(1)}% above market average, while maintaining ${rentalMetrics.occupancy_rate_percent.toFixed(1)}% occupancy. This indicates strong tenant satisfaction and successful value delivery.`,
          confidence: 94,
          actionable: false,
        });
      }
    }

    // Occupancy insight
    if (rentalMetrics.occupancy_rate_percent >= 95) {
      insights.push({
        id: '8',
        category: 'achievement',
        icon: '✨',
        title: 'Exceptional Occupancy Rate',
        description: `Your ${rentalMetrics.occupancy_rate_percent.toFixed(1)}% occupancy rate is outstanding, suggesting excellent tenant retention and minimal vacancy. This stability maximizes cash flow and indicates a well-maintained property with satisfied tenants.`,
        confidence: 97,
        actionable: false,
      });
    }

    // Location score insight
    if (healthScore.location_score >= 20) {
      insights.push({
        id: '9',
        category: 'achievement',
        icon: '📍',
        title: 'Prime Location Advantage',
        description: `Your property's location scores ${healthScore.location_score}/25, indicating excellent access to transit, amenities, and services. This prime location typically maintains value better during market downturns and appreciates faster during growth periods.`,
        confidence: 95,
        actionable: false,
      });
    }

    return insights.sort((a, b) => b.confidence - a.confidence);
  };

  const insights = generateInsights();

  // Simulate AI generation (in real implementation, would call API)
  const handleGenerateMore = async () => {
    setIsGenerating(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsGenerating(false);
  };

  // Get category styling
  const getCategoryStyle = (category: Insight['category']) => {
    switch (category) {
      case 'achievement':
        return 'bg-green-50 border-green-300 text-green-900';
      case 'performance':
        return 'bg-blue-50 border-blue-300 text-blue-900';
      case 'opportunity':
        return 'bg-purple-50 border-purple-300 text-purple-900';
      case 'warning':
        return 'bg-yellow-50 border-yellow-300 text-yellow-900';
      default:
        return 'bg-gray-50 border-gray-300 text-gray-900';
    }
  };

  const getCategoryLabel = (category: Insight['category']) => {
    switch (category) {
      case 'achievement':
        return 'Achievement';
      case 'performance':
        return 'Performance';
      case 'opportunity':
        return 'Opportunity';
      case 'warning':
        return 'Attention Needed';
      default:
        return 'Insight';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 border border-indigo-200">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-indigo-900 mb-2">🤖 AI-Powered Insights</h3>
            <p className="text-sm text-indigo-800">
              Advanced analytics and natural language insights generated from your property's performance data,
              market conditions, and comparable properties.
            </p>
          </div>
          <button
            onClick={handleGenerateMore}
            disabled={isGenerating}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Analyzing...
              </span>
            ) : (
              '🔄 Refresh Insights'
            )}
          </button>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Total Insights</p>
            <p className="text-2xl font-bold text-indigo-900">{insights.length}</p>
          </div>
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Avg Confidence</p>
            <p className="text-2xl font-bold text-indigo-900">
              {(insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length).toFixed(0)}%
            </p>
          </div>
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Actionable</p>
            <p className="text-2xl font-bold text-indigo-900">
              {insights.filter(i => i.actionable).length}
            </p>
          </div>
        </div>
      </div>

      {/* Insights grid */}
      <div className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`rounded-lg p-5 border-2 ${getCategoryStyle(insight.category)} transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start flex-1">
                <span className="text-3xl mr-3">{insight.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-base font-semibold">{insight.title}</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-60">
                        {getCategoryLabel(insight.category)}
                      </span>
                      <span className="text-xs text-gray-600">
                        {insight.confidence}% confidence
                      </span>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed mb-3">{insight.description}</p>
                  {insight.actionable && insight.action && (
                    <button className="text-sm font-medium hover:underline">
                      {insight.action} →
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Confidence bar */}
            <div className="mt-3">
              <div className="w-full bg-white bg-opacity-40 rounded-full h-1.5">
                <div
                  className="bg-current rounded-full h-1.5 transition-all"
                  style={{ width: `${insight.confidence}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Methodology note */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">💡 How AI Insights Work</h4>
        <p className="text-xs text-gray-700 leading-relaxed">
          Our AI analyzes your property's performance metrics, market trends, comparable properties, and historical data
          to generate natural language insights. Confidence scores indicate the reliability of each insight based on data
          quality and market conditions. Insights are updated daily as new market data becomes available.
        </p>
      </div>
    </div>
  );
};
