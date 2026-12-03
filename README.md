# petitethings.th — online shop

**A small online shop for vintage brand-name handkerchiefs and Japanese ceramics, with a back office the seller runs from her phone.**

![Home page](docs/home.png)

## What it does

**For customers**
- Browse by category; brand-name handkerchiefs can be filtered **by brand** (Christian Dior, Givenchy, Celine…). Brand buttons are built from what is listed, with counts, and filters live in the URL so a filtered view can be shared
- Product pages with a photo gallery, condition tags (new / no box / one of a kind) and honest notes on flaws
- One-of-a-kind items: no quantities; sold and reserved items stay visible but cannot be added
- Cart → order message sent to the shop via **LINE** (pre-filled) or copied for an **Instagram** DM. No online payment: the shop confirms stock and the transfer in chat, as small IG shops do

**For the seller (`/admin`)**
- Sign in, take photos straight from the phone (resized to 1600px JPEG in the browser before upload), pick the cover photo
- Choose a category and brand, or add a new brand on the spot; add categories, including ones split by brand
- Price, size, material, tags, notes; status: listed / reserved / sold / draft (hidden)
- Changes reach the storefront within a minute (incremental static regeneration)

| Brand filter | Back office | Phone |
| --- | --- | --- |
| ![Brand filter](docs/brand-filter.png) | ![Add product](docs/admin.png) | ![Phone](docs/phone.png) |

## Tech

Next.js 16 (App Router, server components, ISR) · React 19 · TypeScript (strict) · Supabase (Postgres, Auth, Storage, row level security) · Vitest · Playwright · GitHub Actions · Vercel

- **Security:** customers read through Supabase row level security — drafts are never returned to them. Only accounts listed in the `admins` table can write data or upload photos (`supabase/schema.sql`).
- **Demo mode:** without Supabase settings the site runs with sample products and a back office that saves to the browser, so anyone can try it and the end-to-end tests need no database.
- **Tests:** unit tests for filters, brand counts and order messages; Playwright end-to-end tests on desktop and phone (filtering by brand, cart → LINE message, sold items blocked, seller adds a product with a photo and a new brand). CI runs them on every push.

```
src/app/(store)/     storefront: home, product page, cart
src/app/admin/       back office: product list, add/edit, categories & brands
src/lib/             types, filters and order message (shop.ts), catalogue loading, admin API (Supabase or demo)
supabase/schema.sql  tables, row level security, photo bucket, starting categories and brands
tests/, e2e/         Vitest and Playwright
```

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000 (demo mode until .env.local is filled)
npm test               # unit tests
npm run build && npx playwright install chromium && npm run test:e2e
```

---

# คู่มือภาษาไทย: เอาขึ้นเว็บและใช้งานจริง

ใช้บริการฟรีทั้งหมด 3 อย่าง: **GitHub** (เก็บโค้ด) · **Supabase** (ฐานข้อมูล รูป และระบบล็อกอิน) · **Vercel** (เปิดเว็บให้คนทั่วไปเข้า)
ใช้เวลาประมาณ 30–45 นาที ทำครั้งเดียว

## ขั้นที่ 1 — เอาโค้ดขึ้น GitHub

แนะนำใช้แอป **GitHub Desktop** (ฟรี) เพราะโปรเจกต์นี้มีไฟล์ที่ชื่อขึ้นต้นด้วยจุด เช่น `.github` ที่หน้าอัปโหลดของเว็บ GitHub มักข้ามไป

1. ที่ github.com สร้าง repository ใหม่ชื่อ `petitethings-shop` เลือก **Public** (ถ้าจะใช้เป็นผลงาน)
2. ติดตั้ง GitHub Desktop → ล็อกอินบัญชี FrameWCRP79 → **File › Clone repository** เลือก repo ที่เพิ่งสร้าง
3. คัดลอกไฟล์ทั้งหมดจากโฟลเดอร์ที่แตก zip ไปวางในโฟลเดอร์ที่ clone มา (รวมไฟล์ซ่อน: บน Mac กด Cmd + Shift + . ใน Finder)
4. ใน GitHub Desktop พิมพ์ข้อความใน Summary เช่น `First version` → **Commit to main** → **Push origin**

## ขั้นที่ 2 — ตั้งค่าฐานข้อมูล Supabase

1. สมัครที่ supabase.com → **New project** ตั้งชื่อ `petitethings` เลือก Region **Singapore** ตั้งรหัสผ่านฐานข้อมูลแล้วจดเก็บไว้
2. เมนู **SQL Editor** → **New query** → เปิดไฟล์ `supabase/schema.sql` คัดลอกทั้งหมดไปวาง → **Run** (จะสร้างตาราง สิทธิ์การเข้าถึง ที่เก็บรูป และหมวด/แบรนด์ตั้งต้นให้)
3. เมนู **Authentication**
   - ไปที่การตั้งค่าการสมัคร (Sign In / Providers) แล้ว **ปิด “Allow new users to sign up”** คนอื่นจะสมัครเองไม่ได้
   - ไปที่ **Users** → **Add user** → **Create new user** ใส่อีเมลและรหัสผ่านของคุณ ติ๊ก **Auto Confirm User**
4. กลับไป **SQL Editor** รันคำสั่งนี้ (เปลี่ยนอีเมลเป็นของคุณ) เพื่อให้บัญชีนี้เป็นเจ้าของร้าน:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'อีเมลของคุณ';
   ```
5. เมนู **Project Settings › API** (หรือ **API Keys**) คัดลอก 2 ค่าไว้:
   - **Project URL** (เช่น `https://xxxx.supabase.co`)
   - **anon public key** หรือ **Publishable key** (คีย์นี้ใส่ในเว็บได้ ปลอดภัยเพราะมีกฎสิทธิ์คุมอยู่) — **ห้ามใช้ service_role / secret key เด็ดขาด**

## ขั้นที่ 3 — เปิดเว็บด้วย Vercel

1. สมัคร vercel.com ด้วยบัญชี GitHub → **Add New… › Project** → เลือก `petitethings-shop` → **Import**
2. เปิด **Environment Variables** ใส่ค่าเหล่านี้:

   | ชื่อ | ค่า |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL จากขั้นที่ 2 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / Publishable key จากขั้นที่ 2 |
   | `NEXT_PUBLIC_INSTAGRAM` | `petitethings.th` |
   | `NEXT_PUBLIC_LINE_OA_ID` | LINE Official Account ของร้าน เช่น `@petitethings` (ถ้ายังไม่มี เว้นว่างได้) |
   | `NEXT_PUBLIC_SITE_URL` | ลิงก์เว็บจริง เช่น `https://petitethings.vercel.app` (ใส่หลัง deploy ครั้งแรกแล้วกด Redeploy) |

3. กด **Deploy** รอ 1–2 นาที จะได้ลิงก์เว็บ เปลี่ยนชื่อได้ที่ **Settings › Domains** หรือผูกโดเมนของตัวเองภายหลัง

> **เรื่อง LINE:** ถ้าใส่ LINE Official Account (ขึ้นต้นด้วย @) ปุ่มสั่งซื้อจะเปิดแชทกับร้านพร้อมข้อความรายการสินค้าให้ทันที ถ้าใช้ LINE ส่วนตัว ลูกค้าจะต้องเลือกว่าจะส่งข้อความให้ใคร แนะนำสมัคร LINE OA (ฟรี) ให้ร้าน

## ขั้นที่ 4 — ใช้งานหลังร้าน (สำหรับผู้ขาย)

1. บนมือถือ เปิด `ลิงก์เว็บ/admin` แล้วกด **เพิ่มลงในหน้าจอโฮม** (Add to Home Screen) จะได้เหมือนมีแอปของร้าน
2. ล็อกอินด้วยอีเมลและรหัสผ่านที่สร้างในขั้นที่ 2
3. **เพิ่มสินค้า:** กด “เพิ่มสินค้า” → แตะ **ถ่าย / เลือกรูป** (ถ่ายได้หลายรูป รูปแรกเป็นปก กด “ตั้งเป็นปก” เพื่อสลับได้) → ใส่ชื่อ เลือกหมวด
   - ถ้าเป็นผ้าเช็ดหน้าแบรนด์เนม จะมีให้เลือกแบรนด์ แบรนด์ใหม่พิมพ์แล้วกด **+ เพิ่ม**
   - ใส่ราคา (ว่างไว้ = ขึ้นว่า “สอบถามราคา”) ขนาด วัสดุ ป้าย และตำหนิ
   - กด **บันทึกสินค้า** แล้วเพิ่มชิ้นต่อไปได้เลย สินค้าขึ้นหน้าร้านภายใน 1 นาที
4. **มีคนจอง / ขายแล้ว:** ไปที่ “สินค้าในร้าน” แล้วเปลี่ยนสถานะ แนะนำตั้ง “ขายแล้ว” แทนการลบ ลูกค้าจะเห็นว่าร้านขายของออกจริง
5. **เพิ่มหมวดใหม่** (เช่น ผ้าพันคอ): ไปที่ “หมวดหมู่และแบรนด์” ถ้าติ๊ก “แยกตามแบรนด์” หมวดนั้นจะมีปุ่มกรองแบรนด์ให้ลูกค้าเหมือนผ้าเช็ดหน้าแบรนด์เนม

## ค่าใช้จ่ายและข้อควรรู้

- Supabase, Vercel และ GitHub มีแพ็กเกจฟรีที่พอสำหรับร้านขนาดนี้ เงื่อนไขแพ็กเกจฟรีเปลี่ยนได้ ควรเช็กหน้า Pricing ของแต่ละเจ้าเป็นระยะ เช่น โปรเจกต์ Supabase แบบฟรีอาจถูกพักชั่วคราวถ้าไม่มีการใช้งานนานติดต่อกัน (กดเปิดใหม่ได้จากหน้า Dashboard)
- เว็บไม่มีระบบรับชำระเงิน การโอนเงินคุยกันในแชทเหมือนเดิม
- รูปถูกย่อเหลือด้านยาว 1,600 px ก่อนอัปโหลด ประหยัดพื้นที่และโหลดเร็ว
- ใช้รูปที่ถ่ายเอง และไม่ใช้โลโก้ของแบรนด์มาตกแต่งหน้าเว็บ

---

Built by [Watcharaporn (Frame) Pradidtaen](https://framewcrp79.github.io) · MIT License
