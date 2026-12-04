'use client';
import { useState } from 'react';
import { Transaction, TransactionType } from '@/types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';
import { generateId } from '@/lib/storage';

interface Props {
  onClose: () => void;
  onAdd: (t: Transaction) => void;
  defaultType?: TransactionType;
}

export default function AddModal({ onClose, onAdd, defaultType = 'expense' }: Props) {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const cats = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) e.amount = 'กรุณาใส่จำนวนเงินที่ถูกต้อง';
    if (!category) e.category = 'กรุณาเลือกหมวดหมู่';
    if (!date) e.date = 'กรุณาเลือกวันที่';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSaving(true);
    setTimeout(() => {
      const tx: Transaction = {
        id: generateId(),
        type,
        amount: Number(amount),
        category,
        note,
        date: new Date(date).toISOString(),
        createdAt: new Date().toISOString(),
      };
      setShowConfetti(true);
      setTimeout(() => {
        onAdd(tx);
        onClose();
      }, 600);
    }, 200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Confetti */}
        {showConfetti && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 0, overflow: 'visible', zIndex: 10 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: `${Math.random() * 100}%`,
                top: 0,
                width: 8,
                height: 8,
                borderRadius: 2,
                background: ['#FF6B9D','#4CC9F0','#FFD93D','#4CAF82','#C77DFF'][i % 5],
                animation: `confetti-fall 0.8s ease forwards`,
                animationDelay: `${i * 0.05}s`,
              }} />
            ))}
          </div>
        )}

        <div style={{ padding: '24px 24px 32px' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'Mitr', fontSize: 20, fontWeight: 600, color: '#2D2D2D' }}>
              ✨ เพิ่มรายการ
            </h2>
            <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: '#F5F5F5', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
          </div>

          {/* Type Toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
            <button
              onClick={() => { setType('expense'); setCategory(''); }}
              style={{
                padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontFamily: 'Sarabun', fontWeight: 600, fontSize: 15, transition: 'all 0.2s',
                background: type === 'expense' ? 'linear-gradient(135deg,#FF6B9D,#FF8E53)' : '#F5F5F5',
                color: type === 'expense' ? 'white' : '#999',
                boxShadow: type === 'expense' ? '0 4px 15px rgba(255,107,157,0.35)' : 'none',
                transform: type === 'expense' ? 'scale(1.02)' : 'scale(1)',
              }}
            >💸 รายจ่าย</button>
            <button
              onClick={() => { setType('income'); setCategory(''); }}
              style={{
                padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontFamily: 'Sarabun', fontWeight: 600, fontSize: 15, transition: 'all 0.2s',
                background: type === 'income' ? 'linear-gradient(135deg,#4CAF82,#00BCD4)' : '#F5F5F5',
                color: type === 'income' ? 'white' : '#999',
                boxShadow: type === 'income' ? '0 4px 15px rgba(76,175,130,0.35)' : 'none',
                transform: type === 'income' ? 'scale(1.02)' : 'scale(1)',
              }}
            >💰 รายรับ</button>
          </div>

          {/* Amount */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: 14, color: '#5A5A70' }}>จำนวนเงิน (บาท)</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: 16 }}>฿</span>
              <input
                className="input-cute"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={e => { setAmount(e.target.value); setErrors({}); }}
                style={{ paddingLeft: 32, fontSize: 20, fontWeight: 700 }}
              />
            </div>
            {errors.amount && <p style={{ color: '#FF6B9D', fontSize: 12, marginTop: 4 }}>⚠️ {errors.amount}</p>}
          </div>

          {/* Category */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 10, fontWeight: 600, fontSize: 14, color: '#5A5A70' }}>หมวดหมู่</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {cats.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setCategory(cat.id); setErrors({}); }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                    borderRadius: 999, border: '2px solid', cursor: 'pointer', fontSize: 13, fontFamily: 'Sarabun', fontWeight: 500,
                    transition: 'all 0.2s',
                    borderColor: category === cat.id ? cat.color : '#EEE',
                    background: category === cat.id ? cat.color + '22' : '#F8F8F8',
                    color: category === cat.id ? cat.color : '#888',
                    transform: category === cat.id ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: category === cat.id ? `0 4px 12px ${cat.color}33` : 'none',
                  }}
                >
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>
            {errors.category && <p style={{ color: '#FF6B9D', fontSize: 12, marginTop: 4 }}>⚠️ {errors.category}</p>}
          </div>

          {/* Date */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: 14, color: '#5A5A70' }}>วันที่</label>
            <input className="input-cute" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          {/* Note */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: 14, color: '#5A5A70' }}>หมายเหตุ (ไม่บังคับ)</label>
            <input className="input-cute" type="text" placeholder="เช่น ค่าข้าวเที่ยง, ค่าน้ำมัน..." value={note} onChange={e => setNote(e.target.value)} />
          </div>

          {/* Submit */}
          <button
            className={`btn-primary ${type === 'income' ? 'btn-success' : ''}`}
            onClick={handleSubmit}
            disabled={saving}
            style={{ width: '100%', fontSize: 16, padding: '14px', opacity: saving ? 0.8 : 1 }}
          >
            {saving ? '⏳ กำลังบันทึก...' : type === 'income' ? '✅ บันทึกรายรับ' : '✅ บันทึกรายจ่าย'}
          </button>
        </div>
      </div>
    </div>
  );
}
