import { CartLink } from "./Cart";
import { isSupabaseConfigured } from "@/lib/supabase";
import { SHOP } from "@/lib/config";

export function StoreHeader() {
  return (
    <>
      {!isSupabaseConfigured && <div className="demo">โหมดสาธิต: แสดงสินค้าตัวอย่าง ยังไม่ได้เชื่อมฐานข้อมูลร้านจริง</div>}
      <div className="topbar">ผ้าเช็ดหน้าและเซรามิกญี่ปุ่น คัดทีละชิ้น · ส่งทั่วไทย · สั่งซื้อผ่าน LINE หรือ Instagram</div>
      <header className="site-head">
        <div className="wrap">
          <a href="/" className="logo">
            petite<span>things</span>
            <small>.th</small>
          </a>
          <nav className="site-nav" aria-label="เมนูหลัก">
            <a href="/?cat=brand#shop">ผ้าเช็ดหน้าแบรนด์เนม</a>
            <a href="/?cat=japan#shop">ผ้าเช็ดหน้าญี่ปุ่น</a>
            <a href="/?cat=ceramic#shop">เซรามิก</a>
            <a href="/#how">วิธีสั่งซื้อ</a>
          </nav>
          <CartLink />
        </div>
      </header>
    </>
  );
}

export function StoreFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <span className="logo" style={{ fontSize: 18 }}>
          {SHOP.name}
        </span>
        <span>ผ้าเช็ดหน้าและเซรามิกญี่ปุ่น · ส่งทั่วไทย</span>
        <a href="/admin" style={{ textDecoration: "underline" }}>
          หลังร้าน
        </a>
      </div>
    </footer>
  );
}
