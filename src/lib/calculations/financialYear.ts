/**
 * Financial Year Engine
 */

export interface MonthInfo {
  name: string;
  year: number;
  monthIndex: number; // 1-12
}

export const generateFinancialYearMonths = (startYear: number): MonthInfo[] => {
  const months = [
    { name: 'April', index: 4 },
    { name: 'May', index: 5 },
    { name: 'June', index: 6 },
    { name: 'July', index: 7 },
    { name: 'August', index: 8 },
    { name: 'September', index: 9 },
    { name: 'October', index: 10 },
    { name: 'November', index: 11 },
    { name: 'December', index: 12 },
    { name: 'January', index: 1 },
    { name: 'February', index: 2 },
    { name: 'March', index: 3 },
  ];

  return months.map((m) => ({
    name: m.name,
    monthIndex: m.index,
    year: m.index >= 4 ? startYear : startYear + 1,
  }));
};

export const getFinancialYearLabel = (startYear: number): string => {
  return `${startYear}-${startYear + 1}`;
};
