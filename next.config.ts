import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

function buildContentSecurityPolicy(): string {
  const directives = [
    "default-src 'self'",
    // Note: Next.js statically prerendered App Router pages emit inline hydration chunks
    // (`self.__next_f.push`), so `'unsafe-inline'` is retained to preserve static generation
    // and 98/100 performance without `'unsafe-eval'` or wildcards.
    `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://www.googletagmanager.com`,
    // Required for GSAP inline transform/opacity/clip-path styles and React inline styles
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com",
    "font-src 'self' data:",
    "media-src 'self'",
    "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://www.googletagmanager.com",
    "frame-src 'self' https://www.googletagmanager.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProd ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: buildContentSecurityPolicy(),
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [
          {
            type: "host",
            value: "hotelfivearrowz.com",
          },
        ],
        destination: "https://www.hotelfivearrowz.com/",
        permanent: true,
      },
      {
        source: "/:path+",
        has: [
          {
            type: "host",
            value: "hotelfivearrowz.com",
          },
        ],
        destination: "https://www.hotelfivearrowz.com/:path+",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
