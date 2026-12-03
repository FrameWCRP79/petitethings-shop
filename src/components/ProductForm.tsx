"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { adminApi, resizeImage, type ProductInput } from "@/lib/admin";
import { TAGS, STATUS_LABEL, type Catalog, type Status } from "@/lib/types";

type Photo = { kind: "saved"; url: string } | { kind: "new"; url: string; file: File };

const blank = (categoryId: string): ProductInput => ({
  name: "",
  category_id: categoryId,
  brand_id: null,
  price: 0,
  size: "",
  material: "",
  note: "",
  tags: ["ของใหม่"],
  status: "live",
  images: [],
});

export function ProductForm() {
  const api = adminApi();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [cat, setCat] = useState<Catalog | null>(null);
  const [f, setF] = useState<ProductInput | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [newBrand, setNewBrand] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api.load().then((c) => {
      setCat(c);
      const existing = id ? c.products.find((p) => p.id === id) : undefined;
      if (existing) {
        const { created_at: _c, ...rest } = existing;
        void _c;
        setF(rest);
        setPhotos(existing.images.map((url) => ({ kind: "saved", url })));
      } else setF(blank(c.categories[0]?.id ?? ""));
    });
  }, [api, id]);

  // Free the in-memory previews of new photos when they leave the form.
  useEffect(() => () => photos.forEach((p) => p.kind === "new" && URL.revokeObjectURL(p.url)), [photos]);

  const category = useMemo(() => cat?.categories.find((c) => c.id === f?.category_id), [cat, f?.category_id]);
  if (!cat || !f) return <p className="mute">กำลังโหลด…</p>;
  const set = (patch: Partial<ProductInput>) => setF({ ...f, ...patch });

  function addFiles(list: FileList | null) {
    const files = Array.from(list ?? []).filter((x) => x.type.startsWith("image/"));
    setPhotos((ps) => [...ps, ...files.map((file) => ({ kind: "new" as const, url: URL.createObjectURL(file), file }))].slice(0, 10));
  }

  async function addBrand() {
    const name = newBrand.trim();
    if (!name) return;
    try {
      const b = await api.addBrand(name);
      setCat((c) => (c && !c.brands.some((x) => x.id === b.id) ? { ...c, brands: [...c.brands, b] } : c));
      set({ brand_id: b.id });
      setNewBrand("");
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!f) return;
    if (!f.name.trim()) return setNote({ ok: false, text: "ใส่ชื่อสินค้าก่อนนะคะ" });
    setNote(null);
    try {
      const productId = f.id ?? (crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}`);
      const urls: string[] = [];
      let n = 0;
      for (const p of photos) {
        if (p.kind === "saved") urls.push(p.url);
        else {
          n += 1;
          setBusy(`กำลังอัปโหลดรูป ${n}/${photos.filter((x) => x.kind === "new").length}…`);
          urls.push(await api.uploadImage(await resizeImage(p.file), productId));
        }
      }
      setBusy("กำลังบันทึก…");
      const saved = await api.saveProduct({ ...f, id: productId, name: f.name.trim(), brand_id: category?.has_brands ? f.brand_id : null, images: urls });
      if (id) {
        setF({ ...f, id: saved.id, images: urls });
        setPhotos(urls.map((url) => ({ kind: "saved", url })));
        setNote({ ok: true, text: "บันทึกการแก้ไขแล้ว หน้าร้านจะอัปเดตภายใน 1 นาที" });
      } else {
        setF({ ...blank(f.category_id), brand_id: f.brand_id });
        setPhotos([]);
        setNote({ ok: true, text: `บันทึก “${saved.name}” แล้ว เพิ่มชิ้นต่อไปได้เลย` });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (x) {
      setNote({ ok: false, text: (x as Error).message });
    } finally {
      setBusy("");
    }
  }

  const brandChoices = [...cat.brands].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <form onSubmit={save} className="panel" style={{ display: "grid", gap: 18, maxWidth: 820 }}>
      <h1 className="display" style={{ fontSize: 26 }}>
        {id ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
      </h1>
      {note && (
        <p className={`notice ${note.ok ? "ok" : "err"}`} role="status">
          {note.text}
        </p>
      )}

      <div>
        <p style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 600 }}>
          รูปสินค้า{" "}
          <span className="mute" style={{ fontWeight: 400 }}>
            (ถ่ายจากมือถือได้เลย รูปแรกเป็นรูปปก สูงสุด 10 รูป)
          </span>
        </p>
        <div className="photos">
          {photos.map((p, i) => (
            <div className="photo" key={p.url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`รูปที่ ${i + 1}`} />
              {i === 0 ? (
                <span className="cover">ปก</span>
              ) : (
                <button type="button" className="mv" onClick={() => setPhotos((ps) => [ps[i], ...ps.filter((_, j) => j !== i)])}>
                  ตั้งเป็นปก
                </button>
              )}
              <button type="button" className="x" aria-label={`ลบรูปที่ ${i + 1}`} onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
          {photos.length < 10 && (
            <label className="drop">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
              ถ่าย / เลือกรูป
              <input
                type="file"
                accept="image/*"
                multiple
                aria-label="เพิ่มรูปสินค้า"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </div>

      <label className="field">
        ชื่อสินค้า
        <input value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="เช่น ผ้าเช็ดหน้าขอบลายโลโก้ สีชมพูอ่อน" required />
      </label>

      <div className="two">
        <label className="field">
          หมวดหมู่
          <select value={f.category_id} onChange={(e) => set({ category_id: e.target.value })}>
            {cat.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          ราคา (บาท)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={f.price || ""}
            onChange={(e) => set({ price: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
            placeholder="ว่างไว้ = สอบถามราคา"
          />
        </label>
      </div>

      {category?.has_brands && (
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>แบรนด์</legend>
          <div className="chips" role="radiogroup" aria-label="แบรนด์" style={{ marginBottom: 10 }}>
            {brandChoices.map((b) => (
              <button
                key={b.id}
                type="button"
                role="radio"
                aria-checked={f.brand_id === b.id}
                className="chip brand"
                aria-pressed={f.brand_id === b.id}
                onClick={() => set({ brand_id: b.id })}
              >
                {b.name}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="inp" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="แบรนด์อื่น พิมพ์แล้วกดเพิ่ม" aria-label="เพิ่มแบรนด์ใหม่" />
            <button type="button" className="btn ghost" style={{ borderRadius: 10, flex: "none" }} onClick={addBrand}>
              + เพิ่ม
            </button>
          </div>
        </fieldset>
      )}

      <div className="two">
        <label className="field">
          ขนาด
          <input value={f.size} onChange={(e) => set({ size: e.target.value })} placeholder="เช่น 48 × 48 ซม." />
        </label>
        <label className="field">
          วัสดุ
          <input value={f.material} onChange={(e) => set({ material: e.target.value })} placeholder="เช่น ผ้าฝ้าย" />
        </label>
      </div>

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>สภาพและป้าย</legend>
        <div className="chips">
          {TAGS.map((t) => {
            const on = f.tags.includes(t);
            return (
              <button
                key={t}
                type="button"
                className="chip brand"
                aria-pressed={on}
                onClick={() => set({ tags: on ? f.tags.filter((x) => x !== t) : [...f.tags, t] })}
              >
                {t}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="field">
        ตำหนิหรือหมายเหตุ
        <textarea value={f.note} onChange={(e) => set({ note: e.target.value })} placeholder="บอกตรง ๆ ถ้ามีจุดเล็ก ๆ ลูกค้าจะมั่นใจขึ้น" />
      </label>

      <label className="field" style={{ maxWidth: 320 }}>
        สถานะ
        <select value={f.status} onChange={(e) => set({ status: e.target.value as Status })}>
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </label>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", borderTop: "1px solid var(--line)", paddingTop: 18 }}>
        <button className="btn" disabled={Boolean(busy)}>
          {busy || (id ? "บันทึกการแก้ไข" : "บันทึกสินค้า")}
        </button>
        <button type="button" className="btn ghost" onClick={() => router.push("/admin")}>
          กลับไปรายการสินค้า
        </button>
      </div>
    </form>
  );
}
