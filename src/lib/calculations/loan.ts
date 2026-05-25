/**
 * Calculation logic for Samiti loans
 */

export const calculateInterest = (loanAmount: number, rate: number): number => {
  return (loanAmount * rate) / 100;
};

export const calculateRemainingLoan = (
  openingLoan: number,
  taken: number,
  returned: number
): number => {
  return openingLoan + taken - returned;
};
