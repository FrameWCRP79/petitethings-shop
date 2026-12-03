import { demoCatalog } from "./demo";
import { isSupabaseConfigured, supabase } from "./supabase";
import type { Catalog, Product } from "./types";

/** Public catalogue for the storefront (server side). Drafts are excluded by row level security and again here. */
export async function getCatalog(): Promise<Catalog> {
  if (!isSupabaseConfigured) return demoCatalog();
  const db = supabase();
  const [cats, brands, products] = await Promise.all([
    db.from("categories").select("*").order("sort"),
    db.from("brands").select("*").order("name"),
    db.from("products").select("*").neq("status", "draft").order("created_at", { ascending: false }),
  ]);
  const err = cats.error ?? brands.error ?? products.error;
  if (err) throw new Error(`Could not load the catalogue: ${err.message}`);
  return { categories: cats.data ?? [], brands: brands.data ?? [], products: (products.data ?? []) as Product[] };
}

export async function getProduct(id: string): Promise<{ catalog: Catalog; product: Product | undefined }> {
  const catalog = await getCatalog();
  return { catalog, product: catalog.products.find((p) => p.id === id) };
}
