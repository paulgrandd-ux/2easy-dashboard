import { describe, it, expect } from 'vitest';
import {
  calculateROI,
  calculateRentalYield,
  calculateCashFlow,
  calculateBreakEven,
  calculateAppreciation,
  formatCurrency,
  formatPercentage,
} from '../calculations';

describe('calculateROI', () => {
  it('calculates positive ROI correctly', () => {
    const result = calculateROI(100000, 120000);
    expect(result).toBe(20);
  });

  it('calculates negative ROI correctly', () => {
    const result = calculateROI(100000, 90000);
    expect(result).toBe(-10);
  });

  it('handles zero investment', () => {
    const result = calculateROI(0, 10000);
    expect(result).toBe(0);
  });

  it('calculates zero ROI when values are equal', () => {
    const result = calculateROI(100000, 100000);
    expect(result).toBe(0);
  });

  it('handles decimal values', () => {
    const result = calculateROI(100000, 105500);
    expect(result).toBe(5.5);
  });
});

describe('calculateRentalYield', () => {
  it('calculates rental yield correctly', () => {
    const result = calculateRentalYield(1500, 300000);
    expect(result).toBeCloseTo(6, 1);
  });

  it('handles zero property value', () => {
    const result = calculateRentalYield(1500, 0);
    expect(result).toBe(0);
  });

  it('handles zero rent', () => {
    const result = calculateRentalYield(0, 300000);
    expect(result).toBe(0);
  });

  it('calculates high yield properties', () => {
    const result = calculateRentalYield(2000, 240000);
    expect(result).toBe(10);
  });

  it('calculates low yield properties', () => {
    const result = calculateRentalYield(500, 300000);
    expect(result).toBe(2);
  });
});

describe('calculateCashFlow', () => {
  it('calculates positive cash flow', () => {
    const result = calculateCashFlow(2000, 1200);
    expect(result).toBe(800);
  });

  it('calculates negative cash flow', () => {
    const result = calculateCashFlow(1000, 1500);
    expect(result).toBe(-500);
  });

  it('handles zero income', () => {
    const result = calculateCashFlow(0, 1000);
    expect(result).toBe(-1000);
  });

  it('handles zero expenses', () => {
    const result = calculateCashFlow(2000, 0);
    expect(result).toBe(2000);
  });

  it('handles break-even scenario', () => {
    const result = calculateCashFlow(1500, 1500);
    expect(result).toBe(0);
  });
});

describe('calculateBreakEven', () => {
  it('calculates break-even period correctly', () => {
    const result = calculateBreakEven(300000, 30000);
    expect(result).toBe(10);
  });

  it('handles zero annual income', () => {
    const result = calculateBreakEven(300000, 0);
    expect(result).toBe(Infinity);
  });

  it('handles negative annual income', () => {
    const result = calculateBreakEven(300000, -5000);
    expect(result).toBe(Infinity);
  });

  it('calculates short break-even period', () => {
    const result = calculateBreakEven(100000, 50000);
    expect(result).toBe(2);
  });

  it('handles decimal years', () => {
    const result = calculateBreakEven(100000, 33333);
    expect(result).toBeCloseTo(3, 1);
  });
});

describe('calculateAppreciation', () => {
  it('calculates positive appreciation', () => {
    const result = calculateAppreciation(300000, 360000);
    expect(result).toBe(20);
  });

  it('calculates negative appreciation (depreciation)', () => {
    const result = calculateAppreciation(300000, 270000);
    expect(result).toBe(-10);
  });

  it('handles zero purchase price', () => {
    const result = calculateAppreciation(0, 360000);
    expect(result).toBe(0);
  });

  it('handles no change in value', () => {
    const result = calculateAppreciation(300000, 300000);
    expect(result).toBe(0);
  });

  it('calculates high appreciation', () => {
    const result = calculateAppreciation(100000, 200000);
    expect(result).toBe(100);
  });
});

describe('formatCurrency', () => {
  it('formats euro currency by default', () => {
    const result = formatCurrency(1500);
    expect(result).toBe('€1.500');
  });

  it('formats with custom currency symbol', () => {
    const result = formatCurrency(1500, '$');
    expect(result).toBe('$1,500');
  });

  it('formats large numbers with thousands separator', () => {
    const result = formatCurrency(1500000);
    expect(result).toMatch(/€1[.,]500[.,]000/);
  });

  it('formats zero correctly', () => {
    const result = formatCurrency(0);
    expect(result).toBe('€0');
  });

  it('formats negative values', () => {
    const result = formatCurrency(-500);
    expect(result).toMatch(/€-500/);
  });

  it('removes decimal places', () => {
    const result = formatCurrency(1234.56);
    expect(result).toMatch(/€1[.,]235/); // Rounds to nearest integer
  });
});

describe('formatPercentage', () => {
  it('formats percentage with 1 decimal by default', () => {
    const result = formatPercentage(5.67);
    expect(result).toBe('5.7%');
  });

  it('formats with custom decimal places', () => {
    const result = formatPercentage(5.6789, 2);
    expect(result).toBe('5.68%');
  });

  it('formats zero percentage', () => {
    const result = formatPercentage(0);
    expect(result).toBe('0.0%');
  });

  it('formats negative percentage', () => {
    const result = formatPercentage(-3.45);
    expect(result).toBe('-3.5%');
  });

  it('formats whole numbers', () => {
    const result = formatPercentage(10);
    expect(result).toBe('10.0%');
  });

  it('rounds correctly', () => {
    const result = formatPercentage(5.66, 1);
    expect(result).toBe('5.7%');
  });
});
