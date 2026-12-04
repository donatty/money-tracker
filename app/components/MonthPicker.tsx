'use client';

interface Props {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}

const MONTHS = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

export default function MonthPicker({ year, month, onChange }: Props) {
  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();

  const prev = () => {
    if (month === 0) onChange(year - 1, 11);
    else onChange(year, month - 1);
  };
  const next = () => {
    if (month === 11) onChange(year + 1, 0);
    else onChange(year, month + 1);
  };

  const thaiYear = year + 543;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', marginBottom: 20 }}>
      <button onClick={prev} style={{
        width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer', fontSize: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.2s',
      }}>‹</button>

      <div style={{ textAlign: 'center', minWidth: 120 }}>
        <div style={{ fontFamily: 'Mitr', fontWeight: 600, fontSize: 18, color: '#2D2D2D' }}>
          {MONTHS[month]} {thaiYear}
        </div>
        {isCurrentMonth && (
          <div style={{ fontSize: 11, color: '#FF6B9D', fontWeight: 500, marginTop: 2 }}>📅 เดือนปัจจุบัน</div>
        )}
      </div>

      <button onClick={next} style={{
        width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer', fontSize: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.2s',
      }}>›</button>

      {!isCurrentMonth && (
        <button onClick={() => onChange(now.getFullYear(), now.getMonth())} style={{
          padding: '6px 12px', borderRadius: 20, border: 'none', background: '#FFE0EE',
          color: '#FF6B9D', fontFamily: 'Sarabun', fontSize: 12, fontWeight: 600, cursor: 'pointer',
        }}>กลับปัจจุบัน</button>
      )}
    </div>
  );
}
