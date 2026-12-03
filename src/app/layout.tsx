import type { Metadata, Viewport } from "next";
import "@fontsource/mali/600.css";
import "@fontsource/mali/700.css";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/600.css";
import "./globals.css";
import { CartProvider } from "@/components/Cart";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "petitethings.th — ผ้าเช็ดหน้าวินเทจและเซรามิกญี่ปุ่น", template: "%s · petitethings.th" },
  description: "ผ้าเช็ดหน้าแบรนด์เนมและลายญี่ปุ่นของใหม่ ไม่มีกล่อง กับเซรามิกญี่ปุ่น คัดทีละชิ้น ส่งทั่วไทย สั่งซื้อผ่าน LINE หรือ Instagram",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
