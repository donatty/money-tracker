'use client';
import { useEffect, useState } from 'react';

const EMOJIS = ['💰','🪙','💸','✨','🌸','⭐','💎','🍀','🌟','💫'];

interface FloatItem { id: number; emoji: string; left: number; duration: number; delay: number; size: number; }

export default function FloatingBg() {
  const [items, setItems] = useState<FloatItem[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      emoji: EMOJIS[i % EMOJIS.length],
      left: Math.random() * 100,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * 15,
      size: 16 + Math.random() * 20,
    }));
    setItems(generated);
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {items.map(item => (
        <div key={item.id} style={{
          position: 'absolute',
          left: `${item.left}%`,
          bottom: '-50px',
          fontSize: item.size,
          opacity: 0.06,
          animation: `floatUp ${item.duration}s ${item.delay}s linear infinite`,
        }}>
          {item.emoji}
        </div>
      ))}
    </div>
  );
}
