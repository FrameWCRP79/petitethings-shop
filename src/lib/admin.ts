"use client";

import { demoCatalog } from "./demo";
import { BUCKET, isSupabaseConfigured, supabase } from "./supabase";
import type { Brand, Catalog, Category, Product, Status } from "./types";

export type ProductInput = Omit<Product, "id" | "created_at" | "images"> & { id?: string; images: string[] };

/** What the back office needs. Two implementations: Supabase (real shop) and a demo kept in this browser. */
export interface AdminApi {
  mode: "supabase" | "demo";
  currentUser(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  load(): Promise<Catalog>;
  uploadImage(file: Blob, productId: string): Promise<string>;
  saveProduct(p: ProductInput): Promise<Product>;
  setStatus(id: string, status: Status): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  addCategory(name: string, hasBrands: boolean): Promise<Category>;
  addBrand(name: string): Promise<Brand>;
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

function supabaseApi(): AdminApi {
  const db = supabase();
  const must = <T>(r: { data: T | null; error: { message: string } | null }): T => {
    if (r.error) throw new Error(r.error.message);
    return r.data as T;
  };
  return {
    mode: "supabase",
    async currentUser() {
      const { data } = await db.auth.getUser();
      return data.user?.email ?? null;
    },
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    },
    async signOut() {
      await db.auth.signOut();
    },
    async load() {
      const [c, b, p] = await Promise.all([
        db.from("categories").select("*").order("sort"),
        db.from("brands").select("*").order("name"),
        db.from("products").select("*").order("created_at", { ascending: false }),
      ]);
      return { categories: must(c) ?? [], brands: must(b) ?? [], products: (must(p) ?? []) as Product[] };
    },
    async uploadImage(file, productId) {
      const path = `${productId}/${newId()}.jpg`;
      const { error } = await db.storage.from(BUCKET).upload(path, file, { contentType: "image/jpeg", upsert: false });
      if (error) throw new Error(`อัปโหลดรูปไม่สำเร็จ: ${error.message}`);
      return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },
    async saveProduct(p) {
      const row = { ...p, id: p.id ?? newId() };
      return must(await db.from("products").upsert(row).select().single()) as Product;
    },
    async setStatus(id, status) {
      must(await db.from("products").update({ status }).eq("id", id));
    },
    async deleteProduct(id) {
      const files = await db.storage.from(BUCKET).list(id);
      if (files.data?.length) await db.storage.from(BUCKET).remove(files.data.map((f) => `${id}/${f.name}`));
      must(await db.from("products").delete().eq("id", id));
    },
    async addCategory(name, hasBrands) {
      return must(
        await db
          .from("categories")
          .insert({ name, has_brands: hasBrands, sort: Date.now() % 100000 })
          .select()
          .single(),
      ) as Category;
    },
    async addBrand(name) {
      return must(await db.from("brands").insert({ name }).select().single()) as Brand;
    },
  };
}

const DEMO_KEY = "petitethings-demo-v1";

/** Demo back office: changes live in this browser only (localStorage). Photos are kept as data URLs. */
function demoApi(): AdminApi {
  const read = (): Catalog => {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw) as Catalog;
    } catch {
      /* fall back to the sample catalogue */
    }
    return demoCatalog();
  };
  const write = (c: Catalog) => {
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(c));
    } catch {
      throw new Error("พื้นที่เก็บข้อมูลในเบราว์เซอร์เต็ม ลองใช้รูปน้อยลง");
    }
  };
  let user: string | null = null;
  return {
    mode: "demo",
    async currentUser() {
      try {
        user = sessionStorage.getItem("demo-user");
      } catch {
        /* ignore */
      }
      return user;
    },
    async signIn(email) {
      user = email || "demo@petitethings.th";
      try {
        sessionStorage.setItem("demo-user", user);
      } catch {
        /* ignore */
      }
    },
    async signOut() {
      user = null;
      try {
        sessionStorage.removeItem("demo-user");
      } catch {
        /* ignore */
      }
    },
    async load() {
      return read();
    },
    async uploadImage(file) {
      return await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("อ่านไฟล์รูปไม่สำเร็จ"));
        r.readAsDataURL(file);
      });
    },
    async saveProduct(p) {
      const c = read();
      const existing = c.products.find((x) => x.id === p.id);
      const saved: Product = { ...p, id: p.id ?? newId(), created_at: existing?.created_at ?? new Date().toISOString() };
      c.products = existing ? c.products.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...c.products];
      write(c);
      return saved;
    },
    async setStatus(id, status) {
      const c = read();
      c.products = c.products.map((x) => (x.id === id ? { ...x, status } : x));
      write(c);
    },
    async deleteProduct(id) {
      const c = read();
      c.products = c.products.filter((x) => x.id !== id);
      write(c);
    },
    async addCategory(name, hasBrands) {
      const c = read();
      const cat: Category = { id: newId(), name, has_brands: hasBrands, sort: c.categories.length + 1 };
      c.categories.push(cat);
      write(c);
      return cat;
    },
    async addBrand(name) {
      const c = read();
      const found = c.brands.find((b) => b.name.toLowerCase() === name.toLowerCase());
      if (found) return found;
      const b: Brand = { id: newId(), name };
      c.brands.push(b);
      write(c);
      return b;
    },
  };
}

let api: AdminApi | null = null;
export function adminApi(): AdminApi {
  api ??= isSupabaseConfigured ? supabaseApi() : demoApi();
  return api;
}

/** Shrink a phone photo before upload: longest side 1600px, JPEG. Keeps uploads fast and storage small. */
export async function resizeImage(file: File, max = 1600, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์นี้ย่อรูปไม่ได้");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("แปลงรูปไม่สำเร็จ"))), "image/jpeg", quality));
}
