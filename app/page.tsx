'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { Transaction } from '@/types';
import { getTransactions, saveTransactions, getMonthTransactions, requestPersistentStorage, getLastBackup } from '@/lib/storage';
import { backupAllToExcel, backupAllToJSON, readBackupFile, mergeTransactions } from '@/lib/backup';
import { exportToExcel } from '@/lib/exportExcel';
import AddModal from './components/AddModal';
import StatsCards from './components/StatsCards';
import TransactionList from './components/TransactionList';
import ChartView from './components/ChartView';
import MonthPicker from './components/MonthPicker';
import FloatingBg from './components/FloatingBg';

type Tab = 'list' | 'chart';

export default function Home() {
  const now = new Date();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [showAdd, setShowAdd] = useState(false);
  const [tab, setTab] = useState<Tab>('list');
  const [exporting, setExporting] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTransactions(getTransactions());
    setLastBackup(getLastBackup());
    requestPersistentStorage();
    setLoaded(true);
  }, []);

  const persist = (list: Transaction[]) => {
    setTransactions(list);
    setSaveFailed(!saveTransactions(list));
  };

  const daysSinceBackup = lastBackup
    ? Math.floor((Date.now() - new Date(lastBackup).getTime()) / 86400000)
    : null;
  const needBackup = transactions.length > 0 && (daysSinceBackup === null || daysSinceBackup >= 7);

  const doBackup = async (kind: 'xlsx' | 'json') => {
    if (kind === 'xlsx') await backupAllToExcel(transactions);
    else backupAllToJSON(transactions);
    setLastBackup(getLastBackup());
    setMsg('✅ สำรองข้อมูลแล้ว เก็บไฟล์ไว้ใน Drive/LINE Keep ด้วยนะ');
    setTimeout(() => setMsg(''), 4000);
  };

  const doRestore = async (file: File) => {
    try {
      const incoming = await readBackupFile(file);
      const { merged, addedCount } = mergeTransactions(transactions, incoming);
      persist(merged);
      setMsg(`✅ กู้คืนแล้ว เพิ่ม ${addedCount} รายการ`);
    } catch (e) {
      setMsg(`⚠️ ${e instanceof Error ? e.message : 'กู้คืนไม่สำเร็จ'}`);
    }
    setTimeout(() => setMsg(''), 5000);
  };

  const monthTx = useMemo(
    () => getMonthTransactions(transactions, year, month)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions, year, month]
  );

  const handleAdd = (tx: Transaction) => {
    persist([tx, ...transactions]);
  };

  const handleDelete = (id: string) => {
    persist(transactions.filter(t => t.id !== id));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
      await exportToExcel(monthTx, `รายรับรายจ่าย_${MONTHS[month]}_${year + 543}.xlsx`);
    } finally {
      setTimeout(() => setExporting(false), 1000);
    }
  };

  if (!loaded) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 48, animation: 'bounce-soft 1s ease-in-out infinite' }}>🪙</div>
        <p style={{ color: '#C0C0D0', fontFamily: 'Mitr', fontSize: 16 }}>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <>
      <FloatingBg />

      <div style={{ minHeight: '100vh', paddingBottom: 100, position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <header style={{
          background: 'rgba(255,248,240,0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          position: 'sticky', top: 0, zIndex: 50,
          borderBottom: '1px solid rgba(255,107,157,0.1)',
          padding: '16px 20px 12px',
        }}>
          <div style={{ maxWidth: 480, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontFamily: 'Mitr', fontWeight: 700, fontSize: 22, lineHeight: 1.1 }}>
                <span className="gradient-text-pink">💰 จดบัญชี</span>
              </h1>
              <p style={{ fontSize: 12, color: '#B0B0C0', marginTop: 2 }}>บันทึกรายรับรายจ่ายอย่างง่าย ✨</p>
            </div>
            <button
              onClick={handleExport}
              disabled={exporting || monthTx.length === 0}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                borderRadius: 12, border: 'none', cursor: monthTx.length === 0 ? 'not-allowed' : 'pointer',
                background: 'linear-gradient(135deg,#4CAF82,#00BCD4)',
                color: 'white', fontFamily: 'Sarabun', fontWeight: 600, fontSize: 13,
                boxShadow: '0 4px 12px rgba(76,175,130,0.3)',
                opacity: monthTx.length === 0 ? 0.5 : 1,
                transition: 'all 0.2s',
              }}
            >
              {exporting ? '⏳' : '📥'} Export Excel
            </button>
          </div>
        </header>

        {/* Main */}
        <main style={{ maxWidth: 480, margin: '0 auto', padding: '20px 16px' }}>
          {saveFailed && (
            <div style={{ background: '#FFE0E0', color: '#C0392B', padding: '10px 14px', borderRadius: 14, fontSize: 13, marginBottom: 12 }}>
              ⚠️ เบราว์เซอร์บันทึกข้อมูลไม่ได้ (อาจเป็นโหมดไม่ระบุตัวตน/พื้นที่เต็ม) กรุณาสำรองข้อมูลทันที
            </div>
          )}
          {needBackup && (
            <div style={{ background: '#FFF4D6', color: '#8A6100', padding: '10px 14px', borderRadius: 14, fontSize: 13, marginBottom: 12 }}>
              💾 {daysSinceBackup === null ? 'ยังไม่เคยสำรองข้อมูล' : `ไม่ได้สำรองมา ${daysSinceBackup} วัน`} — ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้เท่านั้น แนะนำให้สำรองไว้
            </div>
          )}
          {msg && (
            <div style={{ background: '#E6F7EE', color: '#2E7D52', padding: '10px 14px', borderRadius: 14, fontSize: 13, marginBottom: 12 }}>{msg}</div>
          )}

          <MonthPicker year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m); }} />

          <StatsCards transactions={monthTx} />

          {/* Tab */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8,
            marginBottom: 20, background: '#F0EEF8', borderRadius: 16, padding: 4,
          }}>
            {(['list', 'chart'] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: '10px', borderRadius: 12, border: 'none', cursor: 'pointer',
                fontFamily: 'Sarabun', fontWeight: 600, fontSize: 14, transition: 'all 0.25s',
                background: tab === t ? 'white' : 'transparent',
                color: tab === t ? '#2D2D2D' : '#A0A0B0',
                boxShadow: tab === t ? '0 2px 10px rgba(0,0,0,0.08)' : 'none',
              }}>
                {t === 'list' ? '📋 รายการ' : '📊 สรุป'}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="card" style={{ padding: '20px 16px', minHeight: 200 }}>
            {tab === 'list'
              ? <TransactionList transactions={monthTx} onDelete={handleDelete} />
              : <ChartView transactions={monthTx} />
            }
          </div>
          {/* Backup */}
          <div style={{ marginTop: 20, padding: 16, borderRadius: 20, background: 'white', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
            <div style={{ fontFamily: 'Mitr', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>💾 สำรอง / กู้คืนข้อมูล</div>
            <p style={{ fontSize: 12, color: '#B0B0C0', marginBottom: 12 }}>
              {lastBackup ? `สำรองล่าสุด ${new Date(lastBackup).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'ยังไม่เคยสำรอง'} · ทั้งหมด {transactions.length} รายการ
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {[
                { label: '📥 Excel', fn: () => doBackup('xlsx') },
                { label: '📄 JSON', fn: () => doBackup('json') },
                { label: '📤 กู้คืน', fn: () => fileRef.current?.click() },
              ].map(b => (
                <button key={b.label} onClick={b.fn} disabled={b.label !== '📤 กู้คืน' && transactions.length === 0}
                  style={{ padding: '10px 4px', borderRadius: 12, border: 'none', cursor: 'pointer', background: '#F0EEF8', color: '#5A5A70', fontFamily: 'Sarabun', fontWeight: 600, fontSize: 13 }}>
                  {b.label}
                </button>
              ))}
            </div>
            <input ref={fileRef} type="file" accept=".json,.xlsx" style={{ display: 'none' }}
              onChange={e => { const f = e.target.files?.[0]; if (f) doRestore(f); e.target.value = ''; }} />
          </div>
        </main>
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowAdd(true)}
        style={{
          position: 'fixed', bottom: 28, right: 24, width: 60, height: 60,
          borderRadius: '50%', border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg,#FF6B9D,#FF8E53)',
          color: 'white', fontSize: 28, fontWeight: 300, lineHeight: 1,
          boxShadow: '0 8px 24px rgba(255,107,157,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
          zIndex: 50,
          animation: 'pop 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1) rotate(45deg)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 32px rgba(255,107,157,0.6)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1) rotate(0deg)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 24px rgba(255,107,157,0.5)';
        }}
      >
        +
      </button>

      {showAdd && (
        <AddModal
          onClose={() => setShowAdd(false)}
          onAdd={handleAdd}
        />
      )}
    </>
  );
}
