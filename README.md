# 💰 จดบัญชี - บันทึกรายรับรายจ่าย

แอปบันทึกรายรับรายจ่ายภาษาไทย สวยงาม น่ารัก ใช้งานง่าย

## ✨ ฟีเจอร์
- บันทึกรายรับและรายจ่ายพร้อมหมวดหมู่ (ภาษาไทย)
- ดูสรุปยอดรายเดือน
- กราฟแสดงการใช้จ่ายตามหมวดหมู่
- Export เป็น Excel ได้เลย (4 sheets: สรุป, รายการ, รายรับ, รายจ่าย)
- เก็บข้อมูลใน localStorage (ไม่ต้อง backend/database)
- Animation น่ารัก 🌸

## 🚀 วิธี Deploy

### GitHub + Vercel (แนะนำ)

```bash
# 1. สร้าง repo บน GitHub
git init
git add .
git commit -m "🚀 initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/money-tracker.git
git push -u origin main

# 2. ไป vercel.com → Import GitHub repo → Deploy ได้เลย!
```

## 🛠️ พัฒนาในเครื่อง

```bash
npm install
npm run dev
# เปิด http://localhost:3000
```

## 📁 โครงสร้างโปรเจค

```
app/
  components/
    AddModal.tsx      - ฟอร์มเพิ่มรายการ
    StatsCards.tsx    - การ์ดสรุปยอด
    TransactionList.tsx - รายการธุรกรรม
    ChartView.tsx     - กราฟแสดงผล
    MonthPicker.tsx   - เลือกเดือน
    FloatingBg.tsx    - animation พื้นหลัง
  page.tsx            - หน้าหลัก
  layout.tsx
  globals.css
lib/
  constants.ts        - หมวดหมู่ต่างๆ
  storage.ts          - จัดการ localStorage
  exportExcel.ts      - Export Excel
types/
  index.ts            - TypeScript types
```

## 📦 Technologies
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- XLSX (export Excel)
- Google Fonts (Sarabun + Mitr)
