"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CartItem } from "@/lib/types";

interface CartCtx {
  items: CartItem[];
  has: (id: string) => boolean;
  toggle: (item: CartItem) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "petite-cart-v1";

/** Cart kept in the visitor's browser. Every item is one of a kind, so there are no quantities. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, ready]);

  const value: CartCtx = {
    items,
    has: (id) => items.some((i) => i.id === id),
    toggle: (item) => setItems((xs) => (xs.some((i) => i.id === item.id) ? xs.filter((i) => i.id !== item.id) : [...xs, item])),
    remove: (id) => setItems((xs) => xs.filter((i) => i.id !== id)),
    clear: () => setItems([]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be inside <CartProvider>");
  return c;
}

export function CartLink() {
  const { items } = useCart();
  return (
    <a href="/cart" className="cart-btn" aria-label={`ตะกร้าสินค้า ${items.length} ชิ้น`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 8h14l-1.2 11H6.2z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      ตะกร้า <span data-testid="cart-count">{items.length}</span>
    </a>
  );
}

export function AddButton({ item, disabled, big }: { item: CartItem; disabled?: boolean; big?: boolean }) {
  const { has, toggle } = useCart();
  const inCart = has(item.id);
  if (big)
    return (
      <button
        type="button"
        className="btn"
        style={{ width: "100%", minHeight: 54, fontSize: 17 }}
        disabled={disabled}
        aria-pressed={inCart}
        onClick={() => toggle(item)}
      >
        {disabled ? "ขายแล้ว" : inCart ? "อยู่ในตะกร้าแล้ว (กดเพื่อเอาออก)" : "หยิบใส่ตะกร้า"}
      </button>
    );
  return (
    <button
      type="button"
      className="add"
      disabled={disabled}
      aria-pressed={inCart}
      aria-label={inCart ? `เอา ${item.name} ออกจากตะกร้า` : `หยิบ ${item.name} ใส่ตะกร้า`}
      onClick={() => toggle(item)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {inCart ? <path d="M5 12l5 5 9-10" /> : <path d="M12 5v14M5 12h14" />}
      </svg>
    </button>
  );
}
