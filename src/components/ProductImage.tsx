import Image from "next/image";

/** A product photo, or a fabric-pattern placeholder when the product has no photo yet. */
export function ProductImage({ src, alt, seed, sizes }: { src?: string; alt: string; seed: string; sizes: string }) {
  if (src) {
    // Photos uploaded in demo mode are data URLs; Next's optimiser only handles real URLs.
    return <Image src={src} alt={alt} fill sizes={sizes} unoptimized={src.startsWith("data:")} />;
  }
  const n = [...seed].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 5;
  return <div className={`pat-${n}`} role="img" aria-label={`${alt} (ยังไม่มีรูป)`} style={{ position: "absolute", inset: 0 }} />;
}
