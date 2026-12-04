'use client';
import { Transaction } from '@/types';
import { ALL_CATEGORIES } from '@/lib/constants';
import { formatCurrency, formatDate } from '@/lib/storage';
import { useState } from 'react';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export default function TransactionList({ transactions, onDelete }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const getCat = (id: string) => ALL_CATEGORIES.find(c => c.id === id);

  const handleDelete = (id: string) => {
    if (confirmId === id) {
      setDeletingId(id);
      setTimeout(() => {
        onDelete(id);
        setDeletingId(null);
        setConfirmId(null);
      }, 400);
    } else {
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000);
    }
  };

  if (transactions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px', animation: 'fadeIn 0.5s ease' }}>
        <div style={{ fontSize: 56, marginBottom: 16, animation: 'bounce-soft 2s ease-in-out infinite' }}>🪙</div>
        <p style={{ color: '#B0B0C0', fontSize: 15, fontWeight: 500 }}>ยังไม่มีรายการในช่วงเวลานี้</p>
        <p style={{ color: '#CCC', fontSize: 13, marginTop: 4 }}>กดปุ่ม + เพื่อเพิ่มรายการแรก ✨</p>
      </div>
    );
  }

  // Group by date
  const grouped: Record<string, Transaction[]> = {};
  transactions.forEach(t => {
    const d = formatDate(t.date);
    if (!grouped[d]) grouped[d] = [];
    grouped[d].push(t);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {Object.entries(grouped).map(([dateLabel, txs], gi) => (
        <div key={dateLabel} style={{ animation: `slideUp 0.4s ${gi * 0.05}s ease both` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#B0B0C0', marginBottom: 8, paddingLeft: 4, letterSpacing: '0.05em' }}>
            📅 {dateLabel}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {txs.map((tx, i) => {
              const cat = getCat(tx.category);
              const isDeleting = deletingId === tx.id;
              const isConfirm = confirmId === tx.id;
              return (
                <div
                  key={tx.id}
                  className="tx-item"
                  style={{
                    animation: `slideUp 0.3s ${i * 0.03}s ease both`,
                    opacity: isDeleting ? 0 : 1,
                    transform: isDeleting ? 'translateX(30px)' : undefined,
                    transition: isDeleting ? 'all 0.4s ease' : undefined,
                  }}
                >
                  {/* Icon */}
                  <div style={{
                    width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 22, flexShrink: 0,
                    background: cat ? cat.color + '20' : '#F5F5F5',
                  }}>
                    {cat?.icon || '📦'}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#2D2D2D', marginBottom: 2 }}>
                      {cat?.name || tx.category}
                    </div>
                    {tx.note && (
                      <div style={{ fontSize: 12, color: '#B0B0C0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tx.note}
                      </div>
                    )}
                  </div>

                  {/* Amount */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{
                      fontFamily: 'Mitr', fontWeight: 700, fontSize: 15,
                      color: tx.type === 'income' ? '#4CAF82' : '#FF6B9D',
                    }}>
                      {tx.type === 'income' ? '+' : '-'}฿{formatCurrency(tx.amount)}
                    </div>
                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(tx.id)}
                      style={{
                        background: isConfirm ? '#FF6B9D' : 'transparent',
                        border: 'none', cursor: 'pointer', fontSize: 11,
                        color: isConfirm ? 'white' : '#CCC',
                        padding: '2px 6px', borderRadius: 6, marginTop: 2,
                        transition: 'all 0.2s',
                      }}
                    >
                      {isConfirm ? 'ยืนยัน?' : 'ลบ'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
