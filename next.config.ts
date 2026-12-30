import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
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
