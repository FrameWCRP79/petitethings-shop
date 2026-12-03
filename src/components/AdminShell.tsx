"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminApi } from "@/lib/admin";

/** Wraps every back-office page: shows the sign-in form until the seller is signed in. */
export function AdminShell({ children }: { children: ReactNode }) {
  const api = adminApi();
  const path = usePathname();
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.currentUser().then(setUser, () => setUser(null));
  }, [api]);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api.signIn(email.trim(), password);
      setUser(await api.currentUser());
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const nav = [
    ["/admin", "สินค้าในร้าน"],
    ["/admin/edit", "เพิ่มสินค้า"],
    ["/admin/settings", "หมวดหมู่และแบรนด์"],
  ] as const;

  return (
    <div className="admin">
      <header className="admin-head">
        <div className="wrap">
          <span className="logo" style={{ fontSize: 22 }}>
            petite<span style={{ color: "#f0b6c4" }}>things</span> <small style={{ color: "#cfc9d2" }}>· หลังร้าน</small>
          </span>
          {user && (
            <nav aria-label="เมนูหลังร้าน">
              {nav.map(([href, label]) => (
                <a key={href} href={href} aria-current={path === href ? "page" : undefined}>
                  {label}
                </a>
              ))}
            </nav>
          )}
          <a href="/" style={{ color: "#fff", fontSize: 14, textDecoration: "underline" }}>
            ดูหน้าร้าน
          </a>
          {user && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={async () => {
                await api.signOut();
                setUser(null);
              }}
            >
              ออกจากระบบ
            </button>
          )}
        </div>
      </header>
      {api.mode === "demo" && <div className="demo">โหมดสาธิต: ข้อมูลที่เพิ่มจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น และไม่ขึ้นหน้าร้านจริง</div>}
      <main className="wrap" style={{ padding: "28px 24px 56px" }}>
        {user === undefined ? (
          <p className="mute">กำลังโหลด…</p>
        ) : user ? (
          children
        ) : (
          <form onSubmit={signIn} className="panel" style={{ maxWidth: 420, margin: "40px auto", display: "grid", gap: 14 }}>
            <h1 className="display" style={{ fontSize: 26 }}>
              เข้าสู่ระบบหลังร้าน
            </h1>
            {api.mode === "demo" && (
              <p className="mute" style={{ margin: 0 }}>
                โหมดสาธิต: กดเข้าสู่ระบบได้เลย ไม่ต้องใส่รหัส
              </p>
            )}
            <label className="field">
              อีเมล
              <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required={api.mode !== "demo"} />
            </label>
            <label className="field">
              รหัสผ่าน
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={api.mode !== "demo"}
              />
            </label>
            {err && <p className="notice err">{err}</p>}
            <button className="btn" disabled={busy}>
              {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
