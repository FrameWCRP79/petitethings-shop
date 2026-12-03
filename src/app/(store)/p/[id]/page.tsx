import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddButton } from "@/components/Cart";
import { Gallery } from "@/components/Gallery";
import { ProductCard } from "@/components/ProductCard";
import { getProduct } from "@/lib/catalog";
import { brandName, categoryName, formatPrice, instagramDmUrl, lineOrderUrl, orderMessage, visibleProducts } from "@/lib/shop";
import { SHOP } from "@/lib/config";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { catalog, product } = await getProduct(id);
  if (!product) return { title: "ไม่พบสินค้า" };
  const brand = brandName(catalog, product);
  return {
    title: `${brand ? `${brand} ` : ""}${product.name}`,
    description: `${product.name} ${[product.material, product.size].filter(Boolean).join(" ")} ${formatPrice(product.price)}`,
    openGraph: product.images[0] && !product.images[0].startsWith("data:") ? { images: [product.images[0]] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const { catalog, product: p } = await getProduct(id);
  if (!p) notFound();
  const brand = brandName(catalog, p);
  const cat = categoryName(catalog.categories, p.category_id);
  const sold = p.status === "sold";
  const msg = orderMessage([{ id: p.id, name: p.name, price: p.price, brand }]);
  const related = visibleProducts(catalog.products)
    .filter((x) => x.id !== p.id && x.status !== "sold")
    .sort((a, b) => Number(b.category_id === p.category_id) - Number(a.category_id === p.category_id))
    .slice(0, 4);

  return (
    <main>
      <div className="wrap">
        <nav className="crumbs" aria-label="ตำแหน่งหน้า">
          <a href="/">หน้าแรก</a> / <a href={`/?cat=${p.category_id}#shop`}>{cat}</a>
          {brand && (
            <>
              {" "}
              / <a href={`/?cat=${p.category_id}&brand=${p.brand_id}#shop`}>{brand}</a>
            </>
          )}
        </nav>
        <div className="pdp">
          <Gallery images={p.images} name={p.name} seed={p.id} />
          <div className="info">
            {brand && (
              <span style={{ fontSize: 14, color: "var(--pink-ink)", fontWeight: 600, letterSpacing: ".4px", textTransform: "uppercase" }}>{brand}</span>
            )}
            <h1>{p.name}</h1>
            <div className="chips">
              {p.status === "reserved" && <span className="tag pink">มีคนจองแล้ว</span>}
              {sold && <span className="tag">ขายแล้ว</span>}
              {p.tags.map((t) => (
                <span key={t} className={`tag${t === "ของใหม่" ? " good" : t === "มีชิ้นเดียว" ? " pink" : ""}`}>
                  {t}
                </span>
              ))}
            </div>
            <p className="price">
              {formatPrice(p.price)}{" "}
              <span className="mute" style={{ fontSize: 15, fontWeight: 400 }}>
                ยังไม่รวมค่าส่ง
              </span>
            </p>
            <div style={{ display: "grid", gap: 10, marginBottom: 26 }}>
              <AddButton big item={{ id: p.id, name: p.name, price: p.price, brand, image: p.images[0] }} disabled={sold} />
              {!sold && (
                <div className="two">
                  <a className="btn line" href={lineOrderUrl(msg, SHOP.lineOaId)}>
                    สั่งชิ้นนี้ผ่าน LINE
                  </a>
                  <a className="btn ghost" href={instagramDmUrl(SHOP.instagram)}>
                    ทักทาง Instagram
                  </a>
                </div>
              )}
            </div>
            <h2 style={{ fontSize: 18, marginBottom: 10 }}>รายละเอียด</h2>
            <dl className="specs">
              <dt>หมวด</dt>
              <dd>{cat}</dd>
              {p.size && (
                <>
                  <dt>ขนาด</dt>
                  <dd>{p.size}</dd>
                </>
              )}
              {p.material && (
                <>
                  <dt>วัสดุ</dt>
                  <dd>{p.material}</dd>
                </>
              )}
              <dt>ตำหนิ / หมายเหตุ</dt>
              <dd>{p.note || "ไม่พบ"}</dd>
            </dl>
            <details className="fold" open>
              <summary>การจัดส่ง</summary>
              <p className="mute">ส่งภายใน 1–2 วันหลังยืนยันยอดโอน ห่อกันกระแทกและกันน้ำ แจ้งเลขพัสดุทางแชท</p>
            </details>
            <details className="fold">
              <summary>การดูแลรักษา</summary>
              <p className="mute">ผ้า: ซักมือน้ำเย็น ไม่ใช้น้ำยาฟอกขาว ผึ่งในที่ร่ม · เซรามิก: ล้างมือ เลี่ยงการเปลี่ยนอุณหภูมิกะทันหัน</p>
            </details>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="shop">
          <div className="wrap">
            <h2 className="display" style={{ fontSize: 28, marginBottom: 20 }}>
              ชิ้นอื่นที่อาจชอบ
            </h2>
            <div className="grid">
              {related.map((r) => (
                <ProductCard key={r.id} p={r} brand={brandName(catalog, r)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
