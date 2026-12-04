'use client';
import { Transaction } from '@/types';
import { ALL_CATEGORIES } from '@/lib/constants';
import { formatCurrency } from '@/lib/storage';
import { useState } from 'react';

interface Props { transactions: Transaction[]; }

export default function ChartView({ transactions }: Props) {
  const [view, setView] = useState<'expense' | 'income'>('expense');

  const filtered = transactions.filter(t => t.type === view);
  const total = filtered.reduce((s, t) => s + t.amount, 0);

  const catData = ALL_CATEGORIES
    .filter(c => c.type === view)
    .map(cat => ({
      ...cat,
      amount: filtered.filter(t => t.category === cat.id).reduce((s, t) => s + t.amount, 0),
    }))
    .filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const maxAmount = catData[0]?.amount || 1;

  if (catData.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '32px', color: '#C0C0D0' }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>📊</div>
        <p style={{ fontSize: 14 }}>ยังไม่มีข้อมูลในช่วงนี้</p>
      </div>
    );
  }

  return (
    <div>
      {/* Toggle */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
        {(['expense', 'income'] as const).map(t => (
          <button key={t} onClick={() => setView(t)} style={{
            padding: '10px', borderRadius: 12, border: 'none', cursor: 'pointer', fontFamily: 'Sarabun', fontWeight: 600, fontSize: 14, transition: 'all 0.2s',
            background: view === t ? (t === 'expense' ? 'linear-gradient(135deg,#FF6B9D,#FF8E53)' : 'linear-gradient(135deg,#4CAF82,#00BCD4)') : '#F0F0F5',
            color: view === t ? 'white' : '#999',
            boxShadow: view === t ? '0 4px 15px rgba(0,0,0,0.15)' : 'none',
          }}>
            {t === 'expense' ? '❤️ รายจ่าย' : '💚 รายรับ'}
          </button>
        ))}
      </div>

      {/* Bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {catData.map((cat, i) => {
          const pct = (cat.amount / maxAmount) * 100;
          const totalPct = total > 0 ? ((cat.amount / total) * 100).toFixed(0) : 0;
          return (
            <div key={cat.id} style={{ animation: `slideUp 0.3s ${i * 0.05}s ease both` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#5A5A70' }}>
                  {cat.icon} {cat.name}
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>
                  ฿{formatCurrency(cat.amount)} <span style={{ fontSize: 11, fontWeight: 400, color: '#B0B0C0' }}>({totalPct}%)</span>
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: '#F0EEF8', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 999, background: cat.color,
                  width: `${pct}%`,
                  transition: 'width 1s cubic-bezier(0.34,1.56,0.64,1)',
                  boxShadow: `0 0 8px ${cat.color}66`,
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Total */}
      <div style={{
        marginTop: 20, padding: '14px 16px', borderRadius: 14,
        background: view === 'expense' ? 'rgba(255,107,157,0.08)' : 'rgba(76,175,130,0.08)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontWeight: 600, color: '#5A5A70', fontSize: 14 }}>รวมทั้งหมด</span>
        <span style={{
          fontFamily: 'Mitr', fontWeight: 700, fontSize: 16,
          color: view === 'expense' ? '#FF6B9D' : '#4CAF82',
        }}>฿{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
