"use client";

import { useState } from "react";
import { useCart } from "@/components/Cart";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice, instagramDmUrl, lineOrderUrl, orderMessage } from "@/lib/shop";
import { SHOP } from "@/lib/config";

export default function CartPage() {
  const { items, remove } = useCart();
  const [copied, setCopied] = useState("");
  const msg = orderMessage(items, SHOP.name);

  async function copyThen(url?: string) {
    try {
      await navigator.clipboard.writeText(msg);
      setCopied("คัดลอกรายการแล้ว วางในแชทได้เลย");
    } catch {
      setCopied("คัดลอกไม่สำเร็จ เลือกข้อความด้านล่างแล้วคัดลอกเอง");
    }
    if (url) window.open(url, "_blank", "noopener");
  }

  return (
    <main className="wrap" style={{ padding: "32px 24px 64px", maxWidth: 820 }}>
      <h1 className="display" style={{ fontSize: 34, marginBottom: 20 }}>
        ตะกร้าสินค้า
      </h1>
      {items.length === 0 ? (
        <p className="empty">
          ยังไม่มีสินค้าในตะกร้า{" "}
          <a href="/#shop" style={{ textDecoration: "underline" }}>
            เลือกดูสินค้า
          </a>
        </p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((it) => (
              <li key={it.id}>
                <div className="thumb">
                  <ProductImage src={it.image} alt="" seed={it.id} sizes="72px" />
                </div>
                <div>
                  {it.brand && <div style={{ fontSize: 13, color: "var(--pink-ink)", fontWeight: 600 }}>{it.brand}</div>}
                  <a href={`/p/${it.id}`} style={{ fontWeight: 600 }}>
                    {it.name}
                  </a>
                  <div className="mute">{formatPrice(it.price)}</div>
                </div>
                <button type="button" className="btn ghost sm" onClick={() => remove(it.id)}>
                  เอาออก
                </button>
              </li>
            ))}
          </ul>
          <h2 style={{ fontSize: 18, margin: "28px 0 10px" }}>ข้อความที่จะส่งให้ร้าน</h2>
          <p className="msg" data-testid="order-message">
            {msg}
          </p>
          <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
            <a className="btn line" href={lineOrderUrl(msg, SHOP.lineOaId)} style={{ minHeight: 54 }}>
              ส่งรายการทาง LINE
            </a>
            <button type="button" className="btn ghost" onClick={() => copyThen(instagramDmUrl(SHOP.instagram))}>
              คัดลอกรายการ แล้วเปิดแชท Instagram
            </button>
            <button type="button" className="btn ghost" onClick={() => copyThen()}>
              คัดลอกรายการอย่างเดียว
            </button>
            <p role="status" className="mute" style={{ margin: 0, minHeight: 24 }}>
              {copied}
            </p>
          </div>
          <p className="mute" style={{ fontSize: 14 }}>
            ร้านจะตอบกลับเพื่อยืนยันว่าของยังอยู่ พร้อมแจ้งค่าส่งและเลขบัญชี ยังไม่ต้องโอนจนกว่าร้านจะยืนยัน
          </p>
        </>
      )}
    </main>
  );
}
