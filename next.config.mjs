export default {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 31536000, deviceSizes: [360, 640, 750, 828, 1080, 1200], imageSizes: [64, 128, 256, 384] },
  async redirects() { return [
    { source: "/agent", destination: "/#agent", permanent: false },
    { source: "/vigila-agent", destination: "/#agent", permanent: false },
    { source: "/cli", destination: "/#agent", permanent: false },
    { source: "/documentation", destination: "/docs", permanent: false },
    { source: "/plans", destination: "/pricing", permanent: false },
    { source: "/news", destination: "/blog", permanent: false },
    { source: "/callback", destination: "/contact", permanent: false },
    { source: "/scan", destination: "/#scanner", permanent: false },
    { source: "/team", destination: "/about", permanent: false },
  ]; },
  async headers() { return [
    { source: "/:all*(webp|avif|svg|png|jpg)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-Frame-Options", value: "DENY" },
    ]},
  ]; },
};
