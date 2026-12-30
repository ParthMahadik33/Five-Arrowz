export const CANONICAL_PRODUCTION_URL = "https://www.hotelfivearrowz.com";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (!raw) return CANONICAL_PRODUCTION_URL;

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();

    // Enforce canonical www host to match the production root-to-www redirect
    if (host === "hotelfivearrowz.com" || host === "www.hotelfivearrowz.com") {
      return CANONICAL_PRODUCTION_URL;
    }

    // Prevent accidental localhost or staging/preview hostnames from leaking into production builds
    const isNonProductionHost =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".local") ||
      host.endsWith(".netlify.app") ||
      host.endsWith(".vercel.app") ||
      host.includes("staging") ||
      host.includes("preview");
    if (process.env.NODE_ENV === "production" && isNonProductionHost) {
      return CANONICAL_PRODUCTION_URL;
    }

    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return CANONICAL_PRODUCTION_URL;
  }
}

export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE_PATH = "/assets/images/og-five-arrowz.jpg";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;

/**
 * Optional official verified hotel profile URLs (e.g. Google Business Profile,
 * official Instagram/Facebook) configured via NEXT_PUBLIC_HOTEL_SAME_AS
 * (comma-separated HTTPS URLs). Empty by default so unverified links are never invented.
 */
export const HOTEL_SAME_AS: string[] = (
  process.env.NEXT_PUBLIC_HOTEL_SAME_AS ?? ""
)
  .split(",")
  .map((entry) => entry.trim())
  .filter((entry) => {
    if (!entry) return false;
    try {
      const parsed = new URL(entry);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  });

function parseVerifiedCoordinate(
  raw: string | undefined,
  min: number,
  max: number
): number | null {
  if (!raw) return null;
  const parsed = Number.parseFloat(raw.trim());
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

/**
 * Optional verified building-level coordinates configured via environment variables
 * once confirmed against the hotel's Google Business Profile pin.
 * Intentionally null unless explicitly verified so unverified coordinates are never emitted.
 */
export const HOTEL_GEO: { latitude: number; longitude: number } | null = (() => {
  const latitude = parseVerifiedCoordinate(
    process.env.NEXT_PUBLIC_HOTEL_GEO_LAT,
    18.8,
    19.4
  );
  const longitude = parseVerifiedCoordinate(
    process.env.NEXT_PUBLIC_HOTEL_GEO_LNG,
    72.7,
    73.1
  );
  return latitude !== null && longitude !== null
    ? { latitude, longitude }
    : null;
})();

export const HOTEL_INFO = {
  name: "Five Arrowz Hotel",
  shortName: "Five Arrowz",
  tagline: "Close to International Airport",
  heroEyebrow: "WELCOME TO",
  heroSupportingLine1: "A Comfortable & Convenient Stay",
  heroSupportingLine2: "Close to International Airport",
  category: "Hotel & Accommodation",
  locality: "Close to International Airport, Mumbai",
  address:
    "Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Close to International Airport, Mumbai-72",
  streetAddress:
    "Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Sakinaka",
  postalCode: "400072",
  city: "Mumbai",
  region: "Maharashtra",
  country: "IN",
  mapsQuery:
    "Five Arrowz Hotel, Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Sakinaka, Mumbai",
  mapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Ahuja+Center+Opp+Dattani+Plaza+Safed+Pool+Near+MTNL+Andheri+Kurla+Road+Sakinaka+Mumbai",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=Ahuja+Center,+Safed+Pool,+Andheri+Kurla+Road,+Sakinaka,+Mumbai&output=embed",
  phones: [
    {
      display: "+91 87792 22831",
      href: "tel:+918779222831",
      raw: "+918779222831",
      primary: true,
    },
    {
      display: "+91 98923 99688",
      href: "tel:+919892399688",
      raw: "+919892399688",
      primary: false,
    },
  ],
  email: "hotelfivearrowz@gmail.com",
  emailHref: "mailto:hotelfivearrowz@gmail.com",
  checkIn: "12 noon",
  checkOut: "11 am",
  extraPersonTariff: "₹999/-",
  taxNote: "Taxes as applicable",
  tariffDisclaimer:
    "Displayed tariffs are listed from the hotel tariff board. Taxes are applicable as per prevailing norms. Please confirm rate basis, inclusions, and current availability directly with the front desk upon enquiry.",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Rooms", href: "#rooms" },
  { label: "Amenities", href: "#amenities" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
] as const;

export const NEARBY_CONNECTIVITY = {
  landmarks: [
    "Close to International Airport",
    "Near BKC",
    "Near Juhu Beach",
  ],
  metro: ["Marol Metro", "Aqua Line (Airport Metro)", "Sakinaka Metro Line"],
} as const;

export const HERO_AMENITIES = [
  { id: "airport", label: "Airport Transfer", icon: "Plane" },
  { id: "wifi", label: "Free Wi-Fi", icon: "Wifi" },
  { id: "room-service", label: "24-Hours Room Service", icon: "Bell" },
  { id: "parking", label: "Free Parking", icon: "Car" },
  { id: "desk", label: "24-Hours Front Desk", icon: "Clock" },
] as const;

export interface RoomCategory {
  id: string;
  index: string;
  name: string;
  tierLabel: string;
  tariff: string;
  summary: string;
  highlights: string[];
  image: string;
  images: string[];
  imageAlt: string;
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: "arrowz-classic",
    index: "01",
    name: "Arrowz Classic",
    tierLabel: "Essential Comfort",
    tariff: "₹3,999/-",
    summary:
      "Well-appointed air-conditioned accommodation with warm wood panelling, crisp bedding, and essential comforts for a restful stay close to the International Airport.",
    highlights: [
      "Air-conditioned room",
      "Free Wi-Fi & television",
      "Tea & coffee facilities",
      "Running hot & cold water",
    ],
    image: "/assets/rooms/arrowz-classic/01.webp",
    images: ["/assets/rooms/arrowz-classic/01.webp"],
    imageAlt:
      "Arrowz Classic air-conditioned room at Five Arrowz Hotel featuring upholstered headboards, warm cove lighting, tea and coffee desk, and attached bathroom",
  },
  {
    id: "arrowz-deluxe",
    index: "02",
    name: "Arrowz Deluxe",
    tierLabel: "Refined Stay",
    tariff: "₹4,599/-",
    summary:
      "Refined guest accommodation tailored for business and transit travellers visiting Andheri-Kurla Road and the International Airport precinct.",
    highlights: [
      "Air-conditioned room",
      "Direct dialling & cable TV",
      "Complimentary toiletries",
      "Daily housekeeping",
    ],
    image: "/assets/rooms/arrowz-deluxe/05.webp",
    images: [
      "/assets/rooms/arrowz-deluxe/05.webp",
      "/assets/rooms/arrowz-deluxe/01.webp",
      "/assets/rooms/arrowz-deluxe/03.webp",
      "/assets/rooms/arrowz-deluxe/04.webp",
      "/assets/rooms/arrowz-deluxe/02.webp",
    ],
    imageAlt:
      "Arrowz Deluxe air-conditioned room at Five Arrowz Hotel with warm wood panelling, upholstered charcoal headboard, halo bedside lighting, and modern attached bathroom",
  },
  {
    id: "arrowz-executive",
    index: "03",
    name: "Arrowz Executive",
    tierLabel: "Business Friendly",
    tariff: "₹5,499/-",
    summary:
      "Designed around quiet comfort and practical work convenience, paired with round-the-clock room service and hotel travel assistance.",
    highlights: [
      "Air-conditioned room",
      "Free Wi-Fi & tea/coffee setup",
      "Round-the-clock room service",
      "Laundry & concierge access",
    ],
    image: "/assets/rooms/arrowz-executive/01.webp",
    images: [
      "/assets/rooms/arrowz-executive/01.webp",
      "/assets/rooms/arrowz-executive/02.webp",
      "/assets/rooms/arrowz-executive/03.webp",
      "/assets/rooms/arrowz-executive/04.webp",
    ],
    imageAlt:
      "Arrowz Executive air-conditioned room at Five Arrowz Hotel featuring warm wooden wall panelling, upholstered headboard, halo bedside sconces, built-in work desk, and marble-finish bathroom",
  },
  {
    id: "arrowz-premium",
    index: "04",
    name: "Arrowz Premium",
    tierLabel: "Elevated Presentation",
    tariff: "₹6,499/-",
    summary:
      "Spacious elevated stay category offering attentive hospitality, calm cove lighting, and seamless access to front desk and airport transfer services.",
    highlights: [
      "Air-conditioned room",
      "Cable TV & direct dialling",
      "Complimentary toiletries",
      "24-hours front desk support",
    ],
    image: "/assets/rooms/arrowz-premium/01.webp",
    images: [
      "/assets/rooms/arrowz-premium/01.webp",
      "/assets/rooms/arrowz-premium/02.webp",
    ],
    imageAlt:
      "Arrowz Premium spacious air-conditioned room at Five Arrowz Hotel with concealed cove illumination, crisp white linens, dark chocolate accent cushions, wardrobe, and work desk",
  },
];

export interface AmenityItem {
  label: string;
  icon: string;
}

export interface AmenityGroup {
  id: string;
  title: string;
  subtitle: string;
  items: AmenityItem[];
}

export const AMENITY_GROUPS: AmenityGroup[] = [
  {
    id: "room-features",
    title: "In-Room Features",
    subtitle: "Thoughtful essentials across every air-conditioned stay.",
    items: [
      { label: "Well-appointed air-conditioned rooms", icon: "Wind" },
      { label: "Running hot and cold water", icon: "Droplets" },
      { label: "Free Wi-Fi", icon: "Wifi" },
      { label: "Cable TV / television", icon: "Tv" },
      { label: "Tea and coffee facilities", icon: "Coffee" },
      { label: "Direct dialling facility", icon: "PhoneCall" },
      { label: "Complimentary toiletries", icon: "Sparkles" },
    ],
  },
  {
    id: "hotel-services",
    title: "Guest Services",
    subtitle: "Attentive care around the clock, from arrival to departure.",
    items: [
      { label: "24-hours front desk", icon: "Clock" },
      { label: "Round-the-clock room service", icon: "Bell" },
      { label: "Airport pickup & drop / transfer", icon: "Plane" },
      { label: "Daily housekeeping", icon: "CheckCircle2" },
      { label: "Laundry services", icon: "Shirt" },
      { label: "Luggage storage", icon: "Briefcase" },
      { label: "Concierge services", icon: "Compass" },
      { label: "Travel assistance & ticketing services", icon: "Ticket" },
      { label: "Doctor on call", icon: "Stethoscope" },
    ],
  },
  {
    id: "facilities",
    title: "Facilities & Convenience",
    subtitle: "Practical hotel infrastructure on Andheri-Kurla Road.",
    items: [
      { label: "Conference and banquet facilities", icon: "Users" },
      { label: "Spacious car parking / free parking", icon: "Car" },
      { label: "Elevator access", icon: "ArrowUpDown" },
      { label: "CCTV security", icon: "ShieldCheck" },
      { label: "Major credit cards accepted", icon: "CreditCard" },
    ],
  },
];

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  detail: string;
  isConceptual?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gallery-signature-room",
    src: "/assets/images/gallery/pic-1.webp",
    alt: "Signature air-conditioned double room at Five Arrowz Hotel featuring warm wooden panelling, charcoal headboard, halo bedside sconces, work desk, and crisp white bedding",
    caption: "Signature Guest Room",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-tea-coffee-station",
    src: "/assets/images/gallery/pic-2.webp",
    alt: "In-room tea and coffee station with electric kettle, cups, bottled water, and climate control remotes at Five Arrowz Hotel",
    caption: "In-Room Tea & Coffee",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-lobby-lounge",
    src: "/assets/images/gallery/pic-3.webp",
    alt: "Spacious air-conditioned lobby and guest lounge at Five Arrowz Hotel with marble flooring, warm wood panelling, and textured stone feature wall",
    caption: "Lobby & Guest Lounge",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-reception-desk",
    src: "/assets/images/gallery/pic-4.webp",
    alt: "24-hours reception desk at Five Arrowz Hotel with marble front counter, world-time wall clocks, warm wooden panelling, and ground-level parking access",
    caption: "24-Hours Reception Desk",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
];
