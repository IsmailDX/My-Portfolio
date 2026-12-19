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
