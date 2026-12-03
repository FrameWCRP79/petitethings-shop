"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { adminApi } from "@/lib/admin";
import type { Catalog } from "@/lib/types";

export default function Settings() {
  const api = adminApi();
  const [data, setData] = useState<Catalog | null>(null);
  const [catName, setCatName] = useState("");
  const [hasBrands, setHasBrands] = useState(false);
  const [brand, setBrand] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(() => api.load().then(setData), [api]);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      await load();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  const addCat = (e: FormEvent) => {
    e.preventDefault();
    const name = catName.trim();
    if (!name) return;
    run(() => api.addCategory(name, hasBrands), `เพิ่มหมวด “${name}” แล้ว`).then(() => {
      setCatName("");
      setHasBrands(false);
    });
  };
  const addBrand = (e: FormEvent) => {
    e.preventDefault();
    const name = brand.trim();
    if (!name) return;
    run(() => api.addBrand(name), `เพิ่มแบรนด์ “${name}” แล้ว`).then(() => setBrand(""));
  };

  if (!data) return <p className="mute">กำลังโหลด…</p>;
  const count = (pred: (p: Catalog["products"][number]) => boolean) => data.products.filter((p) => p.status !== "draft" && pred(p)).length;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {msg && (
        <p className={`notice ${msg.ok ? "ok" : "err"}`} role="status">
          {msg.text}
        </p>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <section className="panel">
          <h1 className="display" style={{ fontSize: 22, marginBottom: 12 }}>
            หมวดหมู่
          </h1>
          {data.categories.map((c) => (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid #f2ecef" }}>
              <span>
                {c.name} {c.has_brands && <span className="tag pink">มีแบรนด์</span>}
              </span>
              <span className="mute">{count((p) => p.category_id === c.id)} ชิ้น</span>
            </div>
          ))}
          <form onSubmit={addCat} style={{ display: "grid", gap: 10, marginTop: 14 }}>
            <input className="inp" value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="ชื่อหมวดใหม่ เช่น ผ้าพันคอ" aria-label="ชื่อหมวดใหม่" />
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 15 }}>
              <input type="checkbox" checked={hasBrands} onChange={(e) => setHasBrands(e.target.checked)} style={{ width: 20, height: 20 }} />
              หมวดนี้แยกตามแบรนด์ (ลูกค้ากรองตามแบรนด์ได้)
            </label>
            <button className="btn" style={{ justifySelf: "start" }}>
              + เพิ่มหมวด
            </button>
          </form>
        </section>
        <section className="panel">
          <h2 className="display" style={{ fontSize: 22, marginBottom: 6 }}>
            แบรนด์
          </h2>
          <p className="mute" style={{ margin: "0 0 10px", fontSize: 14 }}>
            แบรนด์ที่มีสินค้าขึ้นหน้าร้าน จะกลายเป็นปุ่มกรองให้ลูกค้าเอง
          </p>
          {[...data.brands]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((b) => (
              <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f2ecef" }}>
                <span>{b.name}</span>
                <span className="mute">{count((p) => p.brand_id === b.id)} ชิ้น</span>
              </div>
            ))}
          <form onSubmit={addBrand} style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <input className="inp" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="ชื่อแบรนด์ เช่น Hermès" aria-label="ชื่อแบรนด์ใหม่" />
            <button className="btn" style={{ flex: "none", borderRadius: 10 }}>
              + เพิ่ม
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
