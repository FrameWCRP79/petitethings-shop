import { Suspense } from "react";
import { ProductForm } from "@/components/ProductForm";

export default function EditPage() {
  return (
    <Suspense fallback={<p className="mute">กำลังโหลด…</p>}>
      <ProductForm />
    </Suspense>
  );
}
