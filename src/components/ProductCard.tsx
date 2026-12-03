import { AddButton } from "./Cart";
import { ProductImage } from "./ProductImage";
import { formatPrice } from "@/lib/shop";
import type { Product } from "@/lib/types";

const BADGE = { reserved: "มีคนจองแล้ว", sold: "ขายแล้ว" } as const;

export function ProductCard({ p, brand }: { p: Product; brand: string }) {
  const unavailable = p.status === "sold" || p.status === "reserved";
  const badge = p.status === "sold" || p.status === "reserved" ? BADGE[p.status] : p.tags.find((t) => t === "มาใหม่" || t === "หายาก" || t === "มีชิ้นเดียว");
  return (
    <article className={`card${p.status === "sold" ? " sold" : ""}`} data-testid="product-card">
      <a href={`/p/${p.id}`} className="pic">
        <ProductImage src={p.images[0]} alt={p.name} seed={p.id} sizes="(max-width: 600px) 100vw, 300px" />
        {badge && <span className="tag">{badge}</span>}
      </a>
      <div className="body">
        {brand && <span className="brand">{brand}</span>}
        <a href={`/p/${p.id}`} className="name">
          {p.name}
        </a>
        <span className="mute" style={{ fontSize: 14 }}>
          {[p.material, p.size].filter(Boolean).join(" · ")}
        </span>
        <div className="foot">
          <b style={{ fontSize: 17 }}>{formatPrice(p.price)}</b>
          <AddButton item={{ id: p.id, name: p.name, price: p.price, brand, image: p.images[0] }} disabled={unavailable} />
        </div>
      </div>
    </article>
  );
}
