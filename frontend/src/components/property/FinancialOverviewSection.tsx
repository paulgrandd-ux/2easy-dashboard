import { PieChart } from '../charts/PieChart';
import { BarChart } from '../charts/BarChart';

interface Property {
  id: string;
  property_type: string;
  is_rented: boolean;
  monthly_rent?: number;
}

interface PropertyValuation {
  estimated_value: number;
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

interface FinancialOverviewSectionProps {
  property: Property;
  financialMetrics: FinancialMetrics;
  valuation: PropertyValuation;
}

export const FinancialOverviewSection = ({
  property,
  financialMetrics,
  valuation,
}: FinancialOverviewSectionProps) => {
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

  // Calculate monthly values
  const monthlyIncome = property.monthly_rent || 0;
  const monthlyTax = financialMetrics.estimated_property_tax / 12;
  const monthlyInsurance = financialMetrics.estimated_insurance / 12;
  const monthlyMaintenance = financialMetrics.estimated_maintenance / 12;
  const totalMonthlyExpenses = monthlyTax + monthlyInsurance + monthlyMaintenance;

  // Prepare expense breakdown data for pie chart
  const expenseData = [
    {
      name: 'Property Tax',
      value: financialMetrics.estimated_property_tax,
      total: financialMetrics.estimated_property_tax + financialMetrics.estimated_insurance + financialMetrics.estimated_maintenance,
    },
    {
      name: 'Insurance',
      value: financialMetrics.estimated_insurance,
      total: financialMetrics.estimated_property_tax + financialMetrics.estimated_insurance + financialMetrics.estimated_maintenance,
    },
    {
      name: 'Maintenance',
      value: financialMetrics.estimated_maintenance,
      total: financialMetrics.estimated_property_tax + financialMetrics.estimated_insurance + financialMetrics.estimated_maintenance,
    },
  ];

  const expenseColors = ['#EF4444', '#F59E0B', '#3B82F6'];

  // Prepare waterfall chart data
  const waterfallData = [
    {
      name: 'Rental Income',
      value: monthlyIncome,
    },
    {
      name: 'Property Tax',
      value: monthlyIncome - monthlyTax,
    },
    {
      name: 'Insurance',
      value: monthlyIncome - monthlyTax - monthlyInsurance,
    },
    {
      name: 'Maintenance',
      value: monthlyIncome - monthlyTax - monthlyInsurance - monthlyMaintenance,
    },
    {
      name: 'Net Cash Flow',
      value: financialMetrics.monthly_cash_flow,
    },
  ];

  // ROI color
  const getRoiColor = (roi: number) => {
    if (roi >= 8) return 'text-green-600 bg-green-50 border-green-200';
    if (roi >= 5) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (roi >= 3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const roiColor = getRoiColor(financialMetrics.annual_roi_percent);

  // Cash flow color
  const cashFlowColor = financialMetrics.monthly_cash_flow >= 0
    ? 'text-green-600 bg-green-50 border-green-200'
    : 'text-red-600 bg-red-50 border-red-200';

  return (
    <div className="space-y-6">
      {/* Key Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Cash Flow */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium text-gray-900">Monthly Cash Flow</h3>
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>

          <div className={`inline-flex items-baseline px-4 py-2 rounded-lg border-2 ${cashFlowColor}`}>
            <p className="text-4xl font-bold">
              {formatCurrency(financialMetrics.monthly_cash_flow)}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Income:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(monthlyIncome)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Expenses:</span>
              <span className="font-semibold text-gray-900">-{formatCurrency(totalMonthlyExpenses)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
              <span className="text-gray-900">Net Cash Flow:</span>
              <span className={financialMetrics.monthly_cash_flow >= 0 ? 'text-green-600' : 'text-red-600'}>
                {formatCurrency(financialMetrics.monthly_cash_flow)}
              </span>
            </div>
          </div>

          {!property.is_rented && (
            <div className="mt-4 p-3 bg-gray-50 rounded-md">
              <p className="text-xs text-gray-600">
                <strong>Note:</strong> Property is currently vacant. Cash flow shown is potential based on market rent.
              </p>
            </div>
          )}
        </div>

        {/* Annual ROI */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium text-gray-900">Annual ROI</h3>
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
          </div>

          <div className={`inline-flex items-baseline px-4 py-2 rounded-lg border-2 ${roiColor}`}>
            <p className="text-4xl font-bold">
              {formatPercent(financialMetrics.annual_roi_percent)}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3">
              Return on investment benchmarks:
            </p>
            <div className="space-y-2">
              <div className="flex items-center text-xs">
                <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                <span className="text-gray-700">Excellent: ≥8%</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                <span className="text-gray-700">Good: 5-8%</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                <span className="text-gray-700">Fair: 3-5%</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                <span className="text-gray-700">Below Average: <3%</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-md">
            <p className="text-xs text-blue-800">
              ROI = (Annual Net Income ÷ Property Value) × 100
            </p>
          </div>
        </div>
      </div>

      {/* Expense Breakdown */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Annual Expense Breakdown</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <div>
            <PieChart
              data={expenseData}
              dataKey="value"
              nameKey="name"
              colors={expenseColors}
              height={300}
            />
          </div>

          {/* Expense Details */}
          <div className="flex flex-col justify-center">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-md border border-red-200">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-red-500 mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Property Tax</p>
                    <p className="text-xs text-gray-600">
                      {formatCurrency(monthlyTax)}/month
                    </p>
                  </div>
                </div>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(financialMetrics.estimated_property_tax)}
                </p>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-md border border-yellow-200">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-yellow-500 mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Insurance</p>
                    <p className="text-xs text-gray-600">
                      {formatCurrency(monthlyInsurance)}/month
                    </p>
                  </div>
                </div>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(financialMetrics.estimated_insurance)}
                </p>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-md border border-blue-200">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-blue-500 mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Maintenance Reserve</p>
                    <p className="text-xs text-gray-600">
                      {formatCurrency(monthlyMaintenance)}/month
                    </p>
                  </div>
                </div>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(financialMetrics.estimated_maintenance)}
                </p>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-100 rounded-md border-2 border-gray-300">
                <p className="text-base font-semibold text-gray-900">Total Annual Expenses</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(
                    financialMetrics.estimated_property_tax +
                    financialMetrics.estimated_insurance +
                    financialMetrics.estimated_maintenance
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-md">
              <p className="text-xs text-gray-600">
                <strong>Estimates based on:</strong> Property value ({formatCurrency(valuation.estimated_value)}),
                location, and property type. Actual costs may vary.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cash Flow Waterfall */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Cash Flow Breakdown</h3>
        <p className="text-sm text-gray-600 mb-4">
          See how rental income flows through expenses to net cash flow
        </p>

        <BarChart
          data={waterfallData}
          bars={[{ dataKey: 'value', name: 'Amount', color: '#3B82F6' }]}
          xAxisKey="name"
          height={300}
          yAxisLabel="Monthly Amount (USD)"
        />

        <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="p-3 bg-green-50 rounded-md text-center">
            <p className="text-xs text-gray-600">Income</p>
            <p className="text-lg font-semibold text-green-600">{formatCurrency(monthlyIncome)}</p>
          </div>
          <div className="p-3 bg-red-50 rounded-md text-center">
            <p className="text-xs text-gray-600">Tax</p>
            <p className="text-sm font-semibold text-red-600">-{formatCurrency(monthlyTax)}</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-md text-center">
            <p className="text-xs text-gray-600">Insurance</p>
            <p className="text-sm font-semibold text-yellow-600">-{formatCurrency(monthlyInsurance)}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-md text-center">
            <p className="text-xs text-gray-600">Maintenance</p>
            <p className="text-sm font-semibold text-blue-600">-{formatCurrency(monthlyMaintenance)}</p>
          </div>
          <div className={`p-3 rounded-md text-center ${financialMetrics.monthly_cash_flow >= 0 ? 'bg-green-100 border-2 border-green-500' : 'bg-red-100 border-2 border-red-500'}`}>
            <p className="text-xs text-gray-600">Net</p>
            <p className={`text-lg font-bold ${financialMetrics.monthly_cash_flow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(financialMetrics.monthly_cash_flow)}
            </p>
          </div>
        </div>
      </div>

      {/* Break-even Analysis */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Break-even Analysis</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Break-even Timeline */}
          <div>
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 mb-2">Years to Break Even</p>
              <div className="inline-flex items-baseline">
                <span className="text-5xl font-bold text-blue-600">
                  {financialMetrics.break_even_years.toFixed(1)}
                </span>
                <span className="ml-2 text-2xl text-gray-500">years</span>
              </div>
            </div>

            {/* Progress visualization */}
            <div className="mt-6">
              <div className="flex justify-between text-xs text-gray-600 mb-2">
                <span>Start</span>
                <span>Break Even</span>
                <span>20 Years</span>
              </div>
              <div className="relative w-full bg-gray-200 rounded-full h-4">
                <div
                  className="absolute bg-blue-600 h-4 rounded-full"
                  style={{
                    width: `${Math.min((financialMetrics.break_even_years / 20) * 100, 100)}%`,
                  }}
                ></div>
                <div
                  className="absolute top-0 h-4 w-1 bg-green-500"
                  style={{
                    left: `${Math.min((financialMetrics.break_even_years / 20) * 100, 100)}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Property Value:</span>
                <span className="font-semibold text-gray-900">{formatCurrency(valuation.estimated_value)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Annual Net Income:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(financialMetrics.monthly_cash_flow * 12)}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-900 font-medium">Break-even Point:</span>
                <span className="font-bold text-blue-600">
                  {financialMetrics.break_even_years.toFixed(1)} years
                </span>
              </div>
            </div>
          </div>

          {/* Break-even Explanation */}
          <div className="flex flex-col justify-center">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">What is Break-even?</h4>
                <p className="text-xs text-blue-800">
                  Break-even is when your cumulative rental income equals your initial investment.
                  After this point, all income is profit (minus ongoing expenses).
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-sm font-semibold text-green-900 mb-2">After Break-even</h4>
                <p className="text-xs text-green-800 mb-2">
                  Once you reach break-even, you'll earn approximately:
                </p>
                <ul className="text-xs text-green-800 space-y-1">
                  <li>• {formatCurrency(financialMetrics.monthly_cash_flow)}/month</li>
                  <li>• {formatCurrency(financialMetrics.monthly_cash_flow * 12)}/year</li>
                  <li>• {formatCurrency(financialMetrics.monthly_cash_flow * 12 * 10)} over 10 years</li>
                </ul>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Assumptions</h4>
                <ul className="text-xs text-gray-700 space-y-1">
                  <li>• Consistent rental income</li>
                  <li>• No major repairs or renovations</li>
                  <li>• Expenses remain stable</li>
                  <li>• Property appreciation not included</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">💡 Financial Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-blue-800 mb-2">Strengths</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {financialMetrics.monthly_cash_flow > 0 && (
                <li>✓ Positive monthly cash flow</li>
              )}
              {financialMetrics.annual_roi_percent >= 5 && (
                <li>✓ Strong ROI ({formatPercent(financialMetrics.annual_roi_percent)})</li>
              )}
              {financialMetrics.break_even_years <= 15 && (
                <li>✓ Reasonable break-even timeline</li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-800 mb-2">Considerations</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {financialMetrics.monthly_cash_flow <= 0 && (
                <li>• Consider increasing rent or reducing expenses</li>
              )}
              {financialMetrics.annual_roi_percent < 5 && (
                <li>• ROI below market average - explore improvements</li>
              )}
              {!property.is_rented && (
                <li>• Property currently vacant - find tenant to realize income</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
