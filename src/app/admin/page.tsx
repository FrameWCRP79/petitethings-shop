"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/admin";
import { brandName, categoryName, formatPrice } from "@/lib/shop";
import { STATUS_LABEL, type Catalog, type Status } from "@/lib/types";

export default function AdminProducts() {
  const api = adminApi();
  const [data, setData] = useState<Catalog | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [confirm, setConfirm] = useState<string | null>(null);

  const load = useCallback(() => api.load().then(setData, (e: Error) => setErr(e.message)), [api]);
  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    return data.products.filter((p) => (status === "all" || p.status === status) && (!term || `${p.name} ${brandName(data, p)}`.toLowerCase().includes(term)));
  }, [data, q, status]);

  async function change(id: string, s: Status) {
    try {
      await api.setStatus(id, s);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function remove(id: string) {
    try {
      await api.deleteProduct(id);
      setConfirm(null);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <section className="panel">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 className="display" style={{ fontSize: 26 }}>
          สินค้าในร้าน{" "}
          <span className="mute" style={{ fontSize: 15, fontFamily: "Anuphan" }}>
            {data ? `${data.products.length} รายการ` : ""}
          </span>
        </h1>
        <a className="btn" href="/admin/edit">
          + เพิ่มสินค้า
        </a>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <input
          className="inp"
          style={{ flex: "1 1 220px", width: "auto" }}
          type="search"
          placeholder="ค้นหาชื่อหรือแบรนด์"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="ค้นหา"
        />
        <select
          className="inp"
          style={{ flex: "0 1 220px", width: "auto" }}
          value={status}
          onChange={(e) => setStatus(e.target.value as Status | "all")}
          aria-label="กรองสถานะ"
        >
          <option value="all">ทุกสถานะ</option>
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>
      {err && <p className="notice err">{err}</p>}
      {!data ? (
        <p className="mute">กำลังโหลด…</p>
      ) : (
        <div className="table-box">
          <table className="table">
            <thead>
              <tr>
                <th>สินค้า</th>
                <th>หมวด / แบรนด์</th>
                <th>ราคา</th>
                <th>สถานะ</th>
                <th>
                  <span className="sr">จัดการ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} data-testid="admin-row">
                  <td>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      {p.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt="" width={48} height={48} style={{ borderRadius: 8, objectFit: "cover" }} />
                      ) : (
                        <span className="pat-0" style={{ width: 48, height: 48, borderRadius: 8, flex: "none" }} aria-hidden="true" />
                      )}
                      <b>{p.name}</b>
                    </div>
                  </td>
                  <td>
                    {categoryName(data.categories, p.category_id)}
                    {p.brand_id && ` · ${brandName(data, p)}`}
                  </td>
                  <td>{formatPrice(p.price)}</td>
                  <td>
                    <select
                      className="inp"
                      style={{ width: "auto", minHeight: 38, padding: "4px 8px" }}
                      value={p.status}
                      onChange={(e) => change(p.id, e.target.value as Status)}
                      aria-label={`สถานะ ${p.name}`}
                    >
                      {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <a className="btn ghost sm" href={`/admin/edit?id=${p.id}`}>
                      แก้ไข
                    </a>{" "}
                    {confirm === p.id ? (
                      <>
                        <button type="button" className="btn sm" style={{ background: "#b42318", borderColor: "#b42318" }} onClick={() => remove(p.id)}>
                          ยืนยันลบ
                        </button>{" "}
                        <button type="button" className="btn ghost sm" onClick={() => setConfirm(null)}>
                          ไม่ลบ
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn ghost sm" onClick={() => setConfirm(p.id)}>
                        ลบ
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    ไม่พบสินค้า
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="mute" style={{ fontSize: 14, marginBottom: 0 }}>
        ขายแล้วแนะนำให้ตั้งสถานะ “ขายแล้ว” แทนการลบ ลูกค้าจะเห็นว่าร้านมีของขายออกจริง
      </p>
    </section>
  );
}
