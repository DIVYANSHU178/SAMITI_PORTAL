/**
 * Calculation logic for Samiti bonuses
 */

export const calculateBonusPrevious = (openingBalance: number): number => {
  return openingBalance * 0.12;
};

export const calculateBonusCurrent = (yearlyDeposit: number): number => {
  return yearlyDeposit * 0.06;
};

export const calculateTotalBonus = (bonusPrevious: number, bonusCurrent: number): number => {
  return bonusPrevious + bonusCurrent;
};
