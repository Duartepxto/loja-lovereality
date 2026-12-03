import { defaultLocale, localeCookie, locales } from "./lib/locales.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:locale/orders/:id", headers: [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "private, no-store" },
    ] }];
  },
  async redirects() {
    return [
      ...locales.map(({ code }) => ({
        source: "/",
        has: [{ type: "cookie", key: localeCookie, value: code }],
        destination: "/" + code,
        permanent: false,
      })),
      { source: "/", destination: "/" + defaultLocale, permanent: false },
      ...["catalog", "collections", "products", "wishlist"].map((section) => ({
        source: "/" + section + "/:path*",
        destination: "/" + defaultLocale + "/" + section + "/:path*",
        permanent: false,
      })),
    ];
  },
};

export default nextConfig;
