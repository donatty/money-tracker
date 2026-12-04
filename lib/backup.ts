import { Transaction } from '@/types';
import { markBackupDone } from './storage';

const RAW_SHEET = 'ข้อมูลสำรอง';

function isTx(x: unknown): x is Transaction {
  const t = x as Transaction;
  return !!t && typeof t.id === 'string' && (t.type === 'income' || t.type === 'expense')
    && typeof t.amount === 'number' && typeof t.category === 'string' && typeof t.date === 'string';
}

function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** สำรองข้อมูลทั้งหมดเป็น Excel (มีชีตสรุป + ชีตข้อมูลสำรองสำหรับกู้คืน) */
export async function backupAllToExcel(all: Transaction[]) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  const rows = [
    ['id', 'type', 'amount', 'category', 'note', 'date', 'createdAt'],
    ...all.map(t => [t.id, t.type, t.amount, t.category, t.note, t.date, t.createdAt]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), RAW_SHEET);
  XLSX.writeFile(wb, `สำรองข้อมูลทั้งหมด_${new Date().toISOString().slice(0, 10)}.xlsx`);
  markBackupDone();
}

export function backupAllToJSON(all: Transaction[]) {
  download(new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' }),
    `สำรองข้อมูลทั้งหมด_${new Date().toISOString().slice(0, 10)}.json`);
  markBackupDone();
}

/** อ่านไฟล์ .json หรือ .xlsx ที่สำรองไว้ → รายการธุรกรรม */
export async function readBackupFile(file: File): Promise<Transaction[]> {
  if (file.name.toLowerCase().endsWith('.json')) {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
    return data.filter(isTx);
  }
  const XLSX = await import('xlsx');
  const wb = XLSX.read(await file.arrayBuffer());
  const ws = wb.Sheets[RAW_SHEET];
  if (!ws) throw new Error(`ไม่พบชีต "${RAW_SHEET}" (ใช้ไฟล์จากปุ่มสำรองข้อมูลทั้งหมด)`);
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
  return rows.map(r => ({
    id: String(r.id),
    type: r.type as Transaction['type'],
    amount: Number(r.amount),
    category: String(r.category),
    note: r.note == null ? '' : String(r.note),
    date: String(r.date),
    createdAt: String(r.createdAt ?? r.date),
  })).filter(isTx);
}

/** รวมข้อมูลเดิมกับข้อมูลที่กู้คืน (ไม่ซ้ำ id) */
export function mergeTransactions(current: Transaction[], incoming: Transaction[]) {
  const ids = new Set(current.map(t => t.id));
  const added = incoming.filter(t => !ids.has(t.id));
  return { merged: [...current, ...added], addedCount: added.length };
}
