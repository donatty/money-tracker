import { Transaction } from '@/types';
import { STORAGE_KEY } from './constants';

const BACKUP_META_KEY = 'money_tracker_last_backup';
const CORRUPT_KEY = 'money_tracker_corrupt_copy';

export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    // อ่านไม่ได้ → เก็บสำเนาไว้ ไม่ให้ถูกเขียนทับเงียบ ๆ
    try { if (raw) localStorage.setItem(CORRUPT_KEY, raw); } catch {}
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch {
    return false; // เต็ม / private mode / ถูกบล็อก
  }
}

/** ขอให้เบราว์เซอร์ "ห้ามลบอัตโนมัติ" เมื่อพื้นที่เหลือน้อย */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export function getLastBackup(): string | null {
  try { return localStorage.getItem(BACKUP_META_KEY); } catch { return null; }
}
export function markBackupDone(): void {
  try { localStorage.setItem(BACKUP_META_KEY, new Date().toISOString()); } catch {}
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getMonthTransactions(transactions: Transaction[], year: number, month: number): Transaction[] {
  return transactions.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}
