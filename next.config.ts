import type { NextConfig } from "next";

const razorpayHosts =
  "https://*.razorpay.com https://*.razorpay.in https://checkout.razorpay.com https://api.razorpay.com";
const firebaseScripts =
  "https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://apis.google.com";
const firebaseConnect =
  "https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://firebaseinstallations.googleapis.com http://127.0.0.1:9099 http://localhost:9099";
const firebaseFrames =
  "https://www.google.com https://recaptcha.google.com https://www.recaptcha.net https://*.firebaseapp.com";

const apiMediaOrigin = (() => {
  const raw =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.API_URL ||
    "http://localhost:4002/api/v1";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:4002";
  }
})();

const apiMediaUrl = new URL(apiMediaOrigin);

const isDevOrLocalApi =
  process.env.NODE_ENV !== "production" ||
  apiMediaUrl.hostname === "localhost" ||
  apiMediaUrl.hostname === "127.0.0.1";
const devLocalOrigins = isDevOrLocalApi
  ? " http://localhost:4002 http://127.0.0.1:4002"
  : "";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  `form-action 'self' ${razorpayHosts}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${razorpayHosts} ${firebaseScripts}`,
  "style-src 'self' 'unsafe-inline' https://www.gstatic.com https://fonts.googleapis.com https://*.razorpay.com",
  `img-src 'self' data: blob: https:${devLocalOrigins} ${apiMediaOrigin}`,
  `media-src 'self' blob: https://res.cloudinary.com${devLocalOrigins} ${apiMediaOrigin}`,
  "font-src 'self' data: https://fonts.gstatic.com https://*.razorpay.com",
  `connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com ${razorpayHosts} ${firebaseConnect}`,
  `frame-src ${razorpayHosts} ${firebaseFrames}`,
].join("; ");

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "4002",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "4002",
        pathname: "/uploads/**",
      },
      {
        protocol: apiMediaUrl.protocol.replace(":", "") as "http" | "https",
        hostname: apiMediaUrl.hostname,
        ...(apiMediaUrl.port ? { port: apiMediaUrl.port } : {}),
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/bghhejsu/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
    ];
  },
};

export default nextConfig;
