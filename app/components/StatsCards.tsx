'use client';
import { Transaction } from '@/types';
import { formatCurrency } from '@/lib/storage';
import { useEffect, useState } from 'react';

interface Props {
  transactions: Transaction[];
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const duration = 800;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{formatCurrency(display)}</>;
}

export default function StatsCards({ transactions }: Props) {
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
      {/* Income */}
      <div style={{
        borderRadius: 20, padding: '16px 14px', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #4CAF82, #00BCD4)',
        boxShadow: '0 6px 20px rgba(76,175,130,0.35)',
        animation: 'slideDown 0.5s ease forwards',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ fontSize: 20, marginBottom: 4 }}>💚</div>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: 500, marginBottom: 2 }}>รายรับ</div>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: 'Mitr' }}>
          <AnimatedNumber value={income} />
        </div>
      </div>

      {/* Expense */}
      <div style={{
        borderRadius: 20, padding: '16px 14px', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #FF6B9D, #FF8E53)',
        boxShadow: '0 6px 20px rgba(255,107,157,0.35)',
        animation: 'slideDown 0.5s 0.1s ease both',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ fontSize: 20, marginBottom: 4 }}>❤️</div>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: 500, marginBottom: 2 }}>รายจ่าย</div>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: 'Mitr' }}>
          <AnimatedNumber value={expense} />
        </div>
      </div>

      {/* Balance */}
      <div style={{
        borderRadius: 20, padding: '16px 14px', position: 'relative', overflow: 'hidden',
        background: balance >= 0
          ? 'linear-gradient(135deg, #C77DFF, #7B2FF7)'
          : 'linear-gradient(135deg, #FF6B6B, #FF4444)',
        boxShadow: balance >= 0
          ? '0 6px 20px rgba(199,125,255,0.35)'
          : '0 6px 20px rgba(255,107,107,0.35)',
        animation: 'slideDown 0.5s 0.2s ease both',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ fontSize: 20, marginBottom: 4 }}>{balance >= 0 ? '✨' : '😅'}</div>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: 500, marginBottom: 2 }}>คงเหลือ</div>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: 'Mitr' }}>
          <AnimatedNumber value={Math.abs(balance)} />
        </div>
      </div>
    </div>
  );
}
