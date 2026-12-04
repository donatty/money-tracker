import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "💰 จดบัญชี - บันทึกรายรับรายจ่าย",
  description: "แอปบันทึกรายรับรายจ่ายภาษาไทย ใช้งานง่าย export Excel ได้",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#FF6B9D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
