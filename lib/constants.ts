import { Category } from '@/types';

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', name: 'อาหาร', icon: '🍜', type: 'expense', color: '#FF6B6B' },
  { id: 'transport', name: 'เดินทาง', icon: '🚗', type: 'expense', color: '#4ECDC4' },
  { id: 'shopping', name: 'ช้อปปิ้ง', icon: '🛍️', type: 'expense', color: '#FFE66D' },
  { id: 'health', name: 'สุขภาพ', icon: '💊', type: 'expense', color: '#A8E6CF' },
  { id: 'entertainment', name: 'บันเทิง', icon: '🎮', type: 'expense', color: '#FF8B94' },
  { id: 'utilities', name: 'ค่าสาธารณูปโภค', icon: '💡', type: 'expense', color: '#C3A6FF' },
  { id: 'education', name: 'การศึกษา', icon: '📚', type: 'expense', color: '#FFD93D' },
  { id: 'other_expense', name: 'อื่นๆ', icon: '📦', type: 'expense', color: '#6BCB77' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'เงินเดือน', icon: '💼', type: 'income', color: '#4CAF50' },
  { id: 'freelance', name: 'ฟรีแลนซ์', icon: '💻', type: 'income', color: '#2196F3' },
  { id: 'bonus', name: 'โบนัส', icon: '🎁', type: 'income', color: '#FF9800' },
  { id: 'investment', name: 'การลงทุน', icon: '📈', type: 'income', color: '#9C27B0' },
  { id: 'other_income', name: 'อื่นๆ', icon: '💰', type: 'income', color: '#00BCD4' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const STORAGE_KEY = 'money_tracker_data';
