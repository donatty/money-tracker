import { Transaction } from '@/types';
import { ALL_CATEGORIES } from './constants';
import { formatDate } from './storage';

export async function exportToExcel(transactions: Transaction[], filename?: string) {
  const XLSX = await import('xlsx');

  const getCategoryName = (id: string) => {
    const cat = ALL_CATEGORIES.find(c => c.id === id);
    return cat ? `${cat.icon} ${cat.name}` : id;
  };

  // Summary sheet
  const incomes = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);

  const summaryData = [
    ['💰 สรุปรายรับรายจ่าย', ''],
    ['', ''],
    ['รายการ', 'จำนวนเงิน (บาท)'],
    ['รายรับทั้งหมด', totalIncome],
    ['รายจ่ายทั้งหมด', totalExpense],
    ['คงเหลือ', totalIncome - totalExpense],
    ['', ''],
    ['จำนวนรายการทั้งหมด', transactions.length],
    ['รายรับ', incomes.length],
    ['รายจ่าย', expenses.length],
  ];

  // Transactions sheet
  const txData = [
    ['วันที่', 'ประเภท', 'หมวดหมู่', 'หมายเหตุ', 'จำนวนเงิน (บาท)'],
    ...transactions.map(t => [
      formatDate(t.date),
      t.type === 'income' ? '💚 รายรับ' : '❤️ รายจ่าย',
      getCategoryName(t.category),
      t.note || '-',
      t.amount,
    ]),
  ];

  // Income breakdown
  const incomeCatMap: Record<string, number> = {};
  incomes.forEach(t => {
    incomeCatMap[t.category] = (incomeCatMap[t.category] || 0) + t.amount;
  });
  const incomeBreakdown = [
    ['หมวดหมู่รายรับ', 'จำนวนเงิน (บาท)', 'เปอร์เซ็นต์'],
    ...Object.entries(incomeCatMap).map(([cat, amt]) => [
      getCategoryName(cat),
      amt,
      totalIncome > 0 ? `${((amt / totalIncome) * 100).toFixed(1)}%` : '0%',
    ]),
  ];

  // Expense breakdown
  const expenseCatMap: Record<string, number> = {};
  expenses.forEach(t => {
    expenseCatMap[t.category] = (expenseCatMap[t.category] || 0) + t.amount;
  });
  const expenseBreakdown = [
    ['หมวดหมู่รายจ่าย', 'จำนวนเงิน (บาท)', 'เปอร์เซ็นต์'],
    ...Object.entries(expenseCatMap).map(([cat, amt]) => [
      getCategoryName(cat),
      amt,
      totalExpense > 0 ? `${((amt / totalExpense) * 100).toFixed(1)}%` : '0%',
    ]),
  ];

  const wb = XLSX.utils.book_new();

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'สรุป');

  const wsTx = XLSX.utils.aoa_to_sheet(txData);
  wsTx['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 20 }, { wch: 30 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsTx, 'รายการทั้งหมด');

  const wsIncome = XLSX.utils.aoa_to_sheet(incomeBreakdown);
  wsIncome['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsIncome, 'รายรับตามหมวดหมู่');

  const wsExpense = XLSX.utils.aoa_to_sheet(expenseBreakdown);
  wsExpense['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsExpense, 'รายจ่ายตามหมวดหมู่');

  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, filename || `รายรับรายจ่าย_${date}.xlsx`);
}
