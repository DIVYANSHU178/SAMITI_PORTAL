import { describe, it, expect } from 'vitest';
import { calculateBonusPrevious, calculateBonusCurrent, calculateTotalBonus } from './bonus';
import { calculateInterest, calculateRemainingLoan } from './loan';
import { calculateFinalBalance } from './balance';

describe('Financial Calculation Engine', () => {
  describe('Bonus Calculations', () => {
    it('should calculate 12% previous bonus correctly', () => {
      expect(calculateBonusPrevious(10000)).toBe(1200);
    });

    it('should calculate 6% current bonus correctly', () => {
      expect(calculateBonusCurrent(2000)).toBe(120);
    });

    it('should calculate total bonus correctly', () => {
      expect(calculateTotalBonus(1200, 120)).toBe(1320);
    });
  });

  describe('Loan Calculations', () => {
    it('should calculate interest correctly', () => {
      expect(calculateInterest(1000, 1.5)).toBe(15);
    });

    it('should calculate remaining loan correctly', () => {
      expect(calculateRemainingLoan(1000, 500, 300)).toBe(1200);
    });
  });

  describe('Balance Calculations', () => {
    it('should calculate final balance correctly', () => {
      expect(calculateFinalBalance(34600, 2400, 0)).toBe(37000);
      expect(calculateFinalBalance(1000, 500, 200)).toBe(1300);
    });
  });
});
