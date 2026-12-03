import { Suspense } from "react";
import { Shop } from "@/components/Shop";
import { getCatalog } from "@/lib/catalog";
import { SHOP } from "@/lib/config";

// Rebuild the page at most once a minute, so new products appear without a redeploy.
export const revalidate = 60;

export default async function Home() {
  const catalog = await getCatalog();
  const blurb: Record<string, string> = {
    brand: "Christian Dior, Givenchy, Celine และอื่น ๆ",
    japan: "ลายดอกไม้ ลายน่ารัก ผ้าฝ้ายเนื้อนุ่ม",
    ceramic: "ถ้วย จาน และของแต่งบ้าน",
  };
  return (
    <main>
      <section className="wrap hero">
        <div style={{ flex: "1 1 420px" }}>
          <p style={{ margin: "0 0 14px", color: "var(--pink-ink)", fontWeight: 600 }}>ร้านเล็ก ๆ ของคนชอบของน่ารัก</p>
          <h1>
            ผ้าเช็ดหน้าวินเทจ
            <br />
            และเซรามิกญี่ปุ่น
            <br />
            ที่คัดมาทีละชิ้น
          </h1>
          <p className="lead">ผ้าเช็ดหน้าแบรนด์เนมและลายญี่ปุ่นของใหม่ ไม่เคยใช้งาน (ไม่มีกล่อง) กับถ้วยชามเซรามิกสำหรับแต่งบ้าน มีชิ้นเดียว หมดแล้วหมดเลย</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a className="btn" href="#shop">
              ดูสินค้าทั้งหมด
            </a>
            <a className="btn ghost" href="#how">
              วิธีสั่งซื้อ
            </a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="pat-0" style={{ left: "6%", top: "8%", width: "58%", height: "70%", transform: "rotate(-6deg)" }} />
          <div className="pat-4" style={{ right: "4%", top: "2%", width: "50%", height: "56%", transform: "rotate(5deg)" }}>
            <div className="pat-1" style={{ width: "100%", height: "100%" }} />
          </div>
          <div className="pat-3" style={{ right: "14%", bottom: "2%", width: 170, height: 170, borderRadius: "50%" }} />
        </div>
      </section>

      <section className="wrap cats" aria-label="หมวดสินค้า">
        {catalog.categories.map((c, i) => (
          <a key={c.id} href={`/?cat=${c.id}#shop`} className="cat-card">
            <div className={`pat-${[0, 1, 3, 2, 4][i % 5]}`} />
            <div style={{ padding: "18px 20px" }}>
              <b>{c.name}</b>
              {blurb[c.id] && (
                <p className="mute" style={{ margin: "4px 0 0", fontSize: 15 }}>
                  {blurb[c.id]}
                </p>
              )}
            </div>
          </a>
        ))}
      </section>

      <section id="shop" className="shop" style={{ scrollMarginTop: 80 }}>
        <div className="wrap">
          <Suspense fallback={<p className="empty">กำลังโหลดสินค้า…</p>}>
            <Shop catalog={catalog} />
          </Suspense>
        </div>
      </section>

      <section id="how" className="wrap" style={{ padding: "64px 24px", scrollMarginTop: 80 }}>
        <h2 className="display" style={{ fontSize: 34, textAlign: "center", marginBottom: 28 }}>
          สั่งซื้อง่าย ๆ 3 ขั้นตอน
        </h2>
        <div className="steps">
          <div className="step">
            <span>1</span>
            <h3 style={{ margin: "16px 0 6px", fontSize: 19 }}>หยิบใส่ตะกร้า แล้วกดส่งรายการ</h3>
            <p className="mute" style={{ margin: 0 }}>
              ระบบสรุปรายการให้ แล้วส่งต่อไปที่ LINE หรือ Instagram ของร้าน
            </p>
          </div>
          <div className="step">
            <span>2</span>
            <h3 style={{ margin: "16px 0 6px", fontSize: 19 }}>ร้านยืนยันของและยอดโอน</h3>
            <p className="mute" style={{ margin: 0 }}>
              เช็กว่าของยังอยู่ แจ้งค่าส่ง แล้วโอนชำระผ่านบัญชีร้าน
            </p>
          </div>
          <div className="step">
            <span>3</span>
            <h3 style={{ margin: "16px 0 6px", fontSize: 19 }}>แพ็กอย่างดี ส่งพร้อมเลขพัสดุ</h3>
            <p className="mute" style={{ margin: 0 }}>
              ห่อกันกระแทกทุกชิ้น เซรามิกแพ็กสองชั้น
            </p>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ marginBottom: 64 }}>
        <div className="about">
          <div style={{ flex: "1 1 420px" }}>
            <h2 className="display" style={{ fontSize: 30, marginBottom: 12 }}>
              ของเล็ก ๆ ที่ตั้งใจเลือก
            </h2>
            <p style={{ margin: 0, lineHeight: 1.8, color: "#e6e2e8", fontSize: 17 }}>
              {SHOP.name} เริ่มจากความชอบผ้าเช็ดหน้าลายสวยและถ้วยชามญี่ปุ่น ทุกชิ้นเป็นของใหม่ คัดสภาพเองและถ่ายรูปจากของจริง บอกตำหนิตรง ๆ ถ้ามี
            </p>
          </div>
          <a className="btn ghost" href={`https://www.instagram.com/${SHOP.instagram}`}>
            ติดตามใน Instagram
          </a>
        </div>
      </section>
    </main>
  );
}
