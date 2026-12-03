"use client";

import { useState } from "react";
import { ProductImage } from "./ProductImage";

export function Gallery({ images, name, seed }: { images: string[]; name: string; seed: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="gallery">
      <div className="main">
        <ProductImage src={images[i]} alt={images.length > 1 ? `${name} รูปที่ ${i + 1}` : name} seed={seed} sizes="(max-width: 900px) 100vw, 580px" />
      </div>
      {images.length > 1 && (
        <div className="thumbs" role="group" aria-label="เลือกรูป">
          {images.map((src, n) => (
            <button key={src} type="button" aria-pressed={n === i} aria-label={`ดูรูปที่ ${n + 1}`} onClick={() => setI(n)}>
              <ProductImage src={src} alt="" seed={seed} sizes="120px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
