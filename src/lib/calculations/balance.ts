/**
 * Calculation logic for Samiti balances
 */

export const calculateFinalBalance = (
  openingBalance: number,
  yearlyDeposit: number,
  returnedAmount: number
): number => {
  return openingBalance + yearlyDeposit - returnedAmount;
};
