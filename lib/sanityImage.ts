import type { ImageLoader } from "next/image";

// Sanity's image CDN resizes and converts to WebP/AVIF on the fly, so images
// from Sanity skip Next's optimizer (no extra hop, no Vercel optimization quota).
export const sanityLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  return url.toString();
};

// For Sanity images used as CSS backgrounds, where next/image is not an option.
export function sanityImageUrl(
  src: string | undefined,
  { width = 1920, quality = 75 }: { width?: number; quality?: number } = {}
) {
  if (!src) return undefined;
  return sanityLoader({ src, width, quality });
}
