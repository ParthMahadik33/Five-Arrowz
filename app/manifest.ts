import type { MetadataRoute } from "next";
import { HOTEL_INFO } from "@/lib/hotel-data";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: HOTEL_INFO.name,
    short_name: HOTEL_INFO.shortName,
    description:
      "Stay at Five Arrowz Hotel in Sakinaka, Mumbai. Explore comfortable rooms, Wi-Fi and room service, and send an enquiry for your stay.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF0E6",
    theme_color: "#211710",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
