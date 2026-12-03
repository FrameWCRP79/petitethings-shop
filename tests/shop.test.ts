import { describe, expect, it } from "vitest";
import { demoCatalog } from "../src/lib/demo";
import { brandsInCategory, filterProducts, formatPrice, instagramDmUrl, lineOrderUrl, orderMessage, visibleProducts } from "../src/lib/shop";

describe("catalogue", () => {
  const c = demoCatalog();

  it("hides drafts and lists sold items last", () => {
    const drafts = { ...c.products[0], id: "x", status: "draft" as const };
    const list = visibleProducts([...c.products, drafts]);
    expect(list.some((p) => p.id === "x")).toBe(false);
    expect(list.at(-1)?.status).toBe("sold");
  });

  it("filters by category and brand", () => {
    expect(filterProducts(c.products, { category: "brand" }).every((p) => p.category_id === "brand")).toBe(true);
    expect(filterProducts(c.products, { category: "brand", brand: "dior" }).map((p) => p.id)).toEqual(["d1", "d7"]);
  });

  it("builds brand chips only from brands that are listed, with counts", () => {
    const chips = brandsInCategory(c, "brand");
    expect(chips.map((b) => [b.name, b.count])).toEqual([
      ["Celine", 1],
      ["Christian Dior", 2],
      ["Givenchy", 1],
    ]);
    expect(brandsInCategory(c, "ceramic")).toEqual([]);
  });
});

describe("ordering", () => {
  it("formats prices and says when a price is still to be confirmed", () => {
    expect(formatPrice(1290)).toBe("฿1,290");
    expect(formatPrice(0)).toBe("สอบถามราคา");
  });

  it("writes an order message with items and total", () => {
    const msg = orderMessage([
      { id: "a", name: "ผ้าเช็ดหน้าลายตาราง", price: 890, brand: "Givenchy" },
      { id: "b", name: "ถ้วยชา", price: 0, brand: "" },
    ]);
    expect(msg).toContain("1. Givenchy — ผ้าเช็ดหน้าลายตาราง (฿890)");
    expect(msg).toContain("2. ถ้วยชา (สอบถามราคา)");
    expect(msg).toContain("รวม ฿890 (บางชิ้นรอแจ้งราคา)");
  });

  it("links to a LINE Official Account when one is set, otherwise to LINE share", () => {
    expect(lineOrderUrl("hi", "@petitethings")).toBe("https://line.me/R/oaMessage/%40petitethings/?hi");
    expect(lineOrderUrl("สวัสดี")).toMatch(/^https:\/\/line\.me\/R\/msg\/text\/\?%E0%B8/);
    expect(instagramDmUrl("@petitethings.th")).toBe("https://ig.me/m/petitethings.th");
  });
});
