export type Status = "live" | "reserved" | "sold" | "draft";

export interface Category {
  id: string;
  name: string;
  /** Categories with brands (brand-name handkerchiefs) show a brand picker and brand filter. */
  has_brands: boolean;
  sort: number;
}

export interface Brand {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category_id: string;
  brand_id: string | null;
  price: number;
  size: string;
  material: string;
  note: string;
  tags: string[];
  status: Status;
  /** Public image URLs; the first one is the cover. */
  images: string[];
  created_at: string;
}

export interface Catalog {
  categories: Category[];
  brands: Brand[];
  products: Product[];
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  brand: string;
  image?: string;
}

export const STATUS_LABEL: Record<Status, string> = {
  live: "ขึ้นหน้าร้าน",
  reserved: "มีคนจองแล้ว",
  sold: "ขายแล้ว",
  draft: "ฉบับร่าง (ซ่อน)",
};

export const TAGS = ["ของใหม่", "ไม่มีกล่อง", "มีชิ้นเดียว", "มาใหม่", "หายาก"] as const;
