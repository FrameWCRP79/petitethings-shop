import { expect, test } from "@playwright/test";

test.describe("storefront", () => {
  test("filters brand-name handkerchiefs by brand", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("product-card").first()).toBeVisible();
    await page.getByRole("group", { name: "กรองตามหมวด" }).getByRole("button", { name: "ผ้าเช็ดหน้าแบรนด์เนม" }).click();
    const brands = page.getByRole("group", { name: "กรองตามแบรนด์" });
    await expect(brands).toBeVisible();
    await brands.getByRole("button", { name: /Christian Dior/ }).click();
    await expect(page).toHaveURL(/cat=brand&brand=dior/);
    await expect(page.getByTestId("product-card")).toHaveCount(2);
  });

  test("puts an item in the cart and builds the LINE order message", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /หยิบ ผ้าเช็ดหน้าลายตาราง ใส่ตะกร้า/ }).click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await page.getByRole("link", { name: /ตะกร้าสินค้า/ }).click();
    await expect(page.getByTestId("order-message")).toContainText("Givenchy — ผ้าเช็ดหน้าลายตาราง");
    await expect(page.getByRole("link", { name: "ส่งรายการทาง LINE" })).toHaveAttribute("href", /^https:\/\/line\.me\/R\//);
  });

  test("does not let customers add sold or reserved items", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /จานเล็กลายจุดคราม/ })).toBeDisabled();
    await page.goto("/p/d8");
    await expect(page.getByRole("button", { name: "ขายแล้ว" })).toBeDisabled();
  });

  test("fits a phone screen without sideways scrolling", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("back office (demo mode)", () => {
  test("seller adds a product with a photo and a new brand", async ({ page }) => {
    await page.goto("/admin");
    await page.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
    await page.getByRole("link", { name: "+ เพิ่มสินค้า" }).click();
    await page.getByLabel("เพิ่มรูปสินค้า").setInputFiles("e2e/fixtures/handkerchief.jpg");
    await expect(page.getByRole("img", { name: "รูปที่ 1" })).toBeVisible();
    await page.getByLabel("ชื่อสินค้า").fill("ผ้าเช็ดหน้าทดสอบ ลายริ้ว");
    await page.getByLabel("เพิ่มแบรนด์ใหม่").fill("Hermès");
    await page.getByRole("button", { name: "+ เพิ่ม" }).click();
    await expect(page.getByRole("radio", { name: "Hermès" })).toHaveAttribute("aria-checked", "true");
    await page.getByLabel(/ราคา/).fill("1290");
    await page.getByRole("button", { name: "บันทึกสินค้า" }).click();
    await expect(page.getByRole("status")).toContainText("บันทึก “ผ้าเช็ดหน้าทดสอบ ลายริ้ว” แล้ว");
    await page.getByRole("link", { name: "สินค้าในร้าน" }).click();
    const row = page.getByTestId("admin-row").filter({ hasText: "ผ้าเช็ดหน้าทดสอบ ลายริ้ว" });
    await expect(row).toContainText("Hermès");
    await expect(row).toContainText("฿1,290");
    await row.getByRole("combobox").selectOption("sold");
    await expect(row.getByRole("combobox")).toHaveValue("sold");
  });
});
