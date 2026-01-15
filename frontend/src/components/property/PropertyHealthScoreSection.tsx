interface Property {
  id: string;
  property_type: string;
  construction_year: number;
  usable_area_sqm: number;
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

interface PropertyHealthScoreSectionProps {
  property: Property;
  healthScore: HealthScore;
}

export const PropertyHealthScoreSection = ({
  property,
  healthScore,
}: PropertyHealthScoreSectionProps) => {
  // Get score color and label
  const getScoreConfig = (score: number) => {
    if (score >= 80) {
      return {
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-500',
        label: 'Excellent',
        description: 'Outstanding property condition',
        emoji: '🌟',
      };
    } else if (score >= 70) {
      return {
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-500',
        label: 'Very Good',
        description: 'Strong property performance',
        emoji: '✨',
      };
    } else if (score >= 60) {
      return {
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-500',
        label: 'Good',
        description: 'Solid property overall',
        emoji: '👍',
      };
    } else if (score >= 50) {
      return {
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-500',
        label: 'Fair',
        description: 'Room for improvement',
        emoji: '⚠️',
      };
    } else {
      return {
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-500',
        label: 'Needs Attention',
        description: 'Consider improvements',
        emoji: '🔧',
      };
    }
  };

  const scoreConfig = getScoreConfig(healthScore.total_score);

  // Component score details
  const components = [
    {
      name: 'Building Age',
      score: healthScore.age_score,
      maxScore: 20,
      icon: '🏗️',
      description: 'Newer buildings score higher',
      detail: `Built in ${property.construction_year} (${new Date().getFullYear() - property.construction_year} years old)`,
    },
    {
      name: 'Location Quality',
      score: healthScore.location_score,
      maxScore: 25,
      icon: '📍',
      description: 'Transit, amenities, and safety',
      detail: 'Based on neighborhood analysis',
    },
    {
      name: 'Rental Demand',
      score: healthScore.demand_score,
      maxScore: 20,
      icon: '📈',
      description: 'Market interest in similar properties',
      detail: 'Current market conditions',
    },
    {
      name: 'Value Appreciation',
      score: healthScore.appreciation_score,
      maxScore: 20,
      icon: '💰',
      description: 'Property value growth trend',
      detail: 'Recent valuation changes',
    },
    {
      name: 'Size & Layout',
      score: healthScore.size_score,
      maxScore: 15,
      icon: '📐',
      description: 'Market preference for size',
      detail: `${property.usable_area_sqm}m² ${property.property_type}`,
    },
  ];

  // Calculate percentage for each component
  const componentsWithPercentage = components.map((comp) => ({
    ...comp,
    percentage: (comp.score / comp.maxScore) * 100,
  }));

  // Get recommendations based on low scores
  const getRecommendations = () => {
    const recommendations = [];

    if (healthScore.age_score < 12) {
      recommendations.push({
        icon: '🏗️',
        title: 'Consider Renovations',
        description: 'Modernizing older properties can significantly improve their market appeal and value.',
        priority: 'high',
      });
    }

    if (healthScore.location_score < 15) {
      recommendations.push({
        icon: '🚗',
        title: 'Highlight Location Benefits',
        description: 'Emphasize nearby amenities, transit access, or community features in listings.',
        priority: 'medium',
      });
    }

    if (healthScore.demand_score < 12) {
      recommendations.push({
        icon: '💡',
        title: 'Competitive Pricing',
        description: 'Consider adjusting rent to match current market demand and attract more tenants.',
        priority: 'high',
      });
    }

    if (healthScore.appreciation_score < 12) {
      recommendations.push({
        icon: '📊',
        title: 'Value-Add Improvements',
        description: 'Invest in upgrades that boost property value: kitchen, bathrooms, or energy efficiency.',
        priority: 'medium',
      });
    }

    if (healthScore.size_score < 10) {
      recommendations.push({
        icon: '🎯',
        title: 'Target Right Tenants',
        description: 'Market to demographics that prefer this property size and layout.',
        priority: 'low',
      });
    }

    // If no specific recommendations, add general one
    if (recommendations.length === 0) {
      recommendations.push({
        icon: '✅',
        title: 'Maintain Excellence',
        description: 'Your property is performing well. Continue regular maintenance and market monitoring.',
        priority: 'low',
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      {/* Overall Health Score Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Property Health Score</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Circular Gauge */}
          <div className="flex flex-col items-center justify-center">
            <div className={`relative w-64 h-64 rounded-full border-8 ${scoreConfig.borderColor} ${scoreConfig.bgColor} flex items-center justify-center`}>
              <div className="text-center">
                <div className="text-6xl font-bold mb-2">{scoreConfig.emoji}</div>
                <div className={`text-5xl font-bold ${scoreConfig.color}`}>
                  {healthScore.total_score}
                </div>
                <div className="text-gray-400 text-xl">/100</div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className={`text-2xl font-bold ${scoreConfig.color}`}>{scoreConfig.label}</p>
              <p className="text-sm text-gray-600 mt-1">{scoreConfig.description}</p>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="flex flex-col justify-center">
            <p className="text-sm text-gray-600 mb-4">
              Your property's health score is calculated from five key factors:
            </p>
            <div className="space-y-3">
              {componentsWithPercentage.map((comp, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center">
                      <span className="text-xl mr-2">{comp.icon}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{comp.name}</p>
                        <p className="text-xs text-gray-500">{comp.detail}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        {comp.score}/{comp.maxScore}
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        comp.percentage >= 80
                          ? 'bg-green-500'
                          : comp.percentage >= 60
                          ? 'bg-blue-500'
                          : comp.percentage >= 40
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${comp.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-md">
              <p className="text-xs text-gray-600">
                <strong>How it's calculated:</strong> Each factor contributes to your total score.
                Higher scores indicate better property condition, location, and market performance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Score Components Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {components.map((comp, index) => (
          <div key={index} className="bg-white shadow rounded-lg p-5">
            <div className="flex items-start justify-between mb-3">
              <span className="text-3xl">{comp.icon}</span>
              <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                (comp.score / comp.maxScore) * 100 >= 80
                  ? 'bg-green-100 text-green-800'
                  : (comp.score / comp.maxScore) * 100 >= 60
                  ? 'bg-blue-100 text-blue-800'
                  : (comp.score / comp.maxScore) * 100 >= 40
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {comp.score}/{comp.maxScore}
              </div>
            </div>
            <h4 className="text-base font-semibold text-gray-900 mb-1">{comp.name}</h4>
            <p className="text-xs text-gray-600 mb-2">{comp.description}</p>
            <p className="text-xs text-gray-500 italic">{comp.detail}</p>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recommendations</h3>
        <p className="text-sm text-gray-600 mb-4">
          Based on your property's health score, here are suggestions to improve performance:
        </p>

        <div className="space-y-3">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                rec.priority === 'high'
                  ? 'bg-red-50 border-red-500'
                  : rec.priority === 'medium'
                  ? 'bg-yellow-50 border-yellow-500'
                  : 'bg-blue-50 border-blue-500'
              }`}
            >
              <div className="flex items-start">
                <span className="text-2xl mr-3">{rec.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-gray-900">{rec.title}</h4>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        rec.priority === 'high'
                          ? 'bg-red-100 text-red-800'
                          : rec.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {rec.priority === 'high' ? 'High Priority' : rec.priority === 'medium' ? 'Medium' : 'Low Priority'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1">{rec.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Health Score Trends (placeholder) */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
        <h3 className="text-lg font-semibold text-green-900 mb-2">📈 Improve Your Score</h3>
        <p className="text-sm text-green-800 mb-4">
          Focus on the lowest-scoring factors to make the biggest impact on your overall property health.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Potential Score</p>
            <p className="text-2xl font-bold text-green-600">
              {Math.min(healthScore.total_score + 15, 100)}
            </p>
            <p className="text-xs text-gray-600">With improvements</p>
          </div>
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Weakest Factor</p>
            <p className="text-sm font-semibold text-gray-900">
              {components.reduce((min, comp) =>
                (comp.score / comp.maxScore) < (min.score / min.maxScore) ? comp : min
              ).name}
            </p>
            <p className="text-xs text-gray-600">Focus area</p>
          </div>
          <div className="bg-white rounded-md p-3">
            <p className="text-xs text-gray-600">Strongest Factor</p>
            <p className="text-sm font-semibold text-gray-900">
              {components.reduce((max, comp) =>
                (comp.score / comp.maxScore) > (max.score / max.maxScore) ? comp : max
              ).name}
            </p>
            <p className="text-xs text-gray-600">Keep it up!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
