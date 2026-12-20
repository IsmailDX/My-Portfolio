/** @type {import('next').NextConfig} */

// Files in /public are not content-hashed, so cache them for a day and let the
// CDN serve a stale copy while it revalidates (replacing a file still works).
const publicAssetCache = {
  key: "Cache-Control",
  value: "public, max-age=86400, stale-while-revalidate=604800",
};

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Next's defaults plus 1440 (common laptop widths otherwise jump to the
    // 1920 file) and 320 (the ~290px experience figures otherwise get 384).
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 320, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
  experimental: {
    // Only bundle the icons/modules actually imported.
    optimizePackageImports: ["react-icons", "swiper"],
  },
  async redirects() {
    return [
      // Old story URLs (shared links, search results) move permanently.
      { source: "/myStory/ar", destination: "/ar/story", permanent: true },
      { source: "/myStory/:path*", destination: "/story", permanent: true },
      { source: "/mystory/ar", destination: "/ar/story", permanent: true },
      { source: "/mystory/:path*", destination: "/story", permanent: true },
      // Guessable variants.
      { source: "/en/story", destination: "/story", permanent: true },
      { source: "/ar", destination: "/ar/story", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:dir(images|videos|audio)/:path*",
        headers: [publicAssetCache],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
