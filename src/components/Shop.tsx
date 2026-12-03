"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard } from "./ProductCard";
import { brandName, brandsInCategory, filterProducts, visibleProducts } from "@/lib/shop";
import type { Catalog } from "@/lib/types";

/** Product grid with category and brand filters. Filters live in the URL (?cat=&brand=) so a filtered view can be shared. */
export function Shop({ catalog }: { catalog: Catalog }) {
  const params = useSearchParams();
  const router = useRouter();
  const cat = params.get("cat") ?? "";
  const brand = params.get("brand") ?? "";
  const category = catalog.categories.find((c) => c.id === cat);

  const go = (next: { cat?: string; brand?: string }) => {
    const q = new URLSearchParams();
    if (next.cat) q.set("cat", next.cat);
    if (next.brand) q.set("brand", next.brand);
    router.replace(q.size ? `/?${q}#shop` : "/#shop", { scroll: false });
  };

  const brands = useMemo(() => (category?.has_brands ? brandsInCategory(catalog, category.id) : []), [catalog, category]);
  const list = useMemo(
    () => filterProducts(visibleProducts(catalog.products), { category: cat || undefined, brand: brand || undefined }),
    [catalog, cat, brand],
  );
  const brandTotal = brands.reduce((s, b) => s + b.count, 0);

  return (
    <>
      <div className="shop-head">
        <div>
          <h2 className="display" style={{ fontSize: 34 }}>
            {category ? category.name : "สินค้าทั้งหมด"}
          </h2>
          <p className="mute" style={{ margin: "6px 0 0" }}>
            มีอย่างละชิ้นเดียว สนใจทักแชทได้เลย
          </p>
        </div>
        <div className="chips" role="group" aria-label="กรองตามหมวด">
          <button type="button" className="chip" aria-pressed={!cat} onClick={() => go({})}>
            ทั้งหมด
          </button>
          {catalog.categories.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => go({ cat: c.id })}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {brands.length > 0 && (
        <div className="brand-row" role="group" aria-label="กรองตามแบรนด์">
          <span className="mute" style={{ fontSize: 14, marginRight: 4 }}>
            แบรนด์
          </span>
          <button type="button" className="chip brand" aria-pressed={!brand} onClick={() => go({ cat })}>
            ทุกแบรนด์ ({brandTotal})
          </button>
          {brands.map((b) => (
            <button key={b.id} type="button" className="chip brand" aria-pressed={brand === b.id} onClick={() => go({ cat, brand: b.id })}>
              {b.name} ({b.count})
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <p className="empty">ยังไม่มีสินค้าในหมวดนี้ แวะมาดูใหม่เร็ว ๆ นี้นะคะ</p>
      ) : (
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} brand={brandName(catalog, p)} />
          ))}
        </div>
      )}
    </>
  );
}
