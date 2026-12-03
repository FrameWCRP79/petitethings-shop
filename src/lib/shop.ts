import type { Brand, CartItem, Catalog, Category, Product } from "./types";

export const formatPrice = (n: number) => (n > 0 ? `฿${n.toLocaleString("th-TH")}` : "สอบถามราคา");

/** Products a customer may see: everything except drafts, newest first, sold items last. */
export function visibleProducts(products: Product[]): Product[] {
  const rank = { live: 0, reserved: 1, sold: 2, draft: 3 } as const;
  return products.filter((p) => p.status !== "draft").sort((a, b) => rank[a.status] - rank[b.status] || b.created_at.localeCompare(a.created_at));
}

export interface Filter {
  category?: string;
  brand?: string;
}

export function filterProducts(products: Product[], f: Filter): Product[] {
  return products.filter((p) => (!f.category || p.category_id === f.category) && (!f.brand || p.brand_id === f.brand));
}

/** Brand chips for a category, built from what is actually listed, with counts. */
export function brandsInCategory(catalog: Catalog, categoryId: string): (Brand & { count: number })[] {
  const listed = visibleProducts(catalog.products).filter((p) => p.category_id === categoryId && p.brand_id);
  return catalog.brands
    .map((b) => ({ ...b, count: listed.filter((p) => p.brand_id === b.id).length }))
    .filter((b) => b.count > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const byId = <T extends { id: string }>(list: T[], id: string | null | undefined) => list.find((x) => x.id === id);

export function brandName(catalog: Pick<Catalog, "brands">, p: Product): string {
  return byId(catalog.brands, p.brand_id)?.name ?? "";
}

export function categoryName(categories: Category[], id: string): string {
  return byId(categories, id)?.name ?? "";
}

/** The message a customer sends to the shop from the cart. */
export function orderMessage(items: CartItem[], shopName = "petitethings.th"): string {
  const lines = items.map((it, i) => `${i + 1}. ${it.brand ? `${it.brand} — ` : ""}${it.name} (${formatPrice(it.price)})`);
  const total = items.reduce((s, it) => s + (it.price > 0 ? it.price : 0), 0);
  const unpriced = items.some((it) => it.price <= 0);
  return [
    `สวัสดีค่ะ ${shopName} สนใจสินค้าต่อไปนี้ค่ะ`,
    ...lines,
    `รวม ${formatPrice(total)}${unpriced ? " (บางชิ้นรอแจ้งราคา)" : ""} ยังไม่รวมค่าส่ง`,
    "รบกวนเช็กว่ายังมีของ และแจ้งยอดโอนด้วยค่ะ",
  ].join("\n");
}

/** LINE link that opens a chat with the message pre-filled. */
export function lineOrderUrl(message: string, lineOaId?: string): string {
  const text = encodeURIComponent(message);
  const id = lineOaId?.trim();
  if (id && id.startsWith("@")) return `https://line.me/R/oaMessage/${encodeURIComponent(id)}/?${text}`;
  return `https://line.me/R/msg/text/?${text}`;
}

export const instagramDmUrl = (handle = "petitethings.th") => `https://ig.me/m/${encodeURIComponent(handle.replace(/^@/, ""))}`;
