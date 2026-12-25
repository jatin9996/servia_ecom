import type { NextConfig } from "next";

const razorpayHosts =
  "https://*.razorpay.com https://*.razorpay.in https://checkout.razorpay.com https://api.razorpay.com";
const firebaseScripts =
  "https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://apis.google.com";
const firebaseConnect =
  "https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://firebaseinstallations.googleapis.com http://127.0.0.1:9099 http://localhost:9099";
const firebaseFrames =
  "https://www.google.com https://recaptcha.google.com https://www.recaptcha.net https://*.firebaseapp.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  `form-action 'self' ${razorpayHosts}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${razorpayHosts} ${firebaseScripts}`,
  "style-src 'self' 'unsafe-inline' https://www.gstatic.com https://fonts.googleapis.com https://*.razorpay.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com https://*.razorpay.com",
  `connect-src 'self' ${razorpayHosts} ${firebaseConnect}`,
  `frame-src ${razorpayHosts} ${firebaseFrames}`,
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
