/**
 * Financial calculation utilities
 */

/**
 * Calculate Return on Investment (ROI)
 * @param investment - Initial investment amount
 * @param currentValue - Current value
 * @returns ROI as percentage
 */
export const calculateROI = (investment: number, currentValue: number): number => {
  if (investment === 0) return 0;
  return ((currentValue - investment) / investment) * 100;
};

/**
 * Calculate rental yield
 * @param monthlyRent - Monthly rental income
 * @param propertyValue - Property value
 * @returns Annual rental yield as percentage
 */
export const calculateRentalYield = (monthlyRent: number, propertyValue: number): number => {
  if (propertyValue === 0) return 0;
  const annualRent = monthlyRent * 12;
  return (annualRent / propertyValue) * 100;
};

/**
 * Calculate monthly cash flow
 * @param monthlyIncome - Monthly rental income
 * @param monthlyExpenses - Monthly expenses (tax, insurance, maintenance)
 * @returns Monthly cash flow (positive or negative)
 */
export const calculateCashFlow = (monthlyIncome: number, monthlyExpenses: number): number => {
  return monthlyIncome - monthlyExpenses;
};

/**
 * Calculate break-even period in years
 * @param investment - Initial investment
 * @param annualNetIncome - Annual net income after expenses
 * @returns Years to break even
 */
export const calculateBreakEven = (investment: number, annualNetIncome: number): number => {
  if (annualNetIncome <= 0) return Infinity;
  return investment / annualNetIncome;
};

/**
 * Calculate property appreciation
 * @param purchasePrice - Original purchase price
 * @param currentValue - Current estimated value
 * @returns Appreciation as percentage
 */
export const calculateAppreciation = (purchasePrice: number, currentValue: number): number => {
  if (purchasePrice === 0) return 0;
  return ((currentValue - purchasePrice) / purchasePrice) * 100;
};

/**
 * Format currency value
 * @param value - Numeric value
 * @param currency - Currency symbol (default: €)
 * @returns Formatted currency string
 */
export const formatCurrency = (value: number, currency: string = '€'): string => {
  return `${currency}${value.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

/**
 * Format percentage value
 * @param value - Numeric value
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted percentage string
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};
