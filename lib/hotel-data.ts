export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fivearrowzhotel.com";

export const HOTEL_INFO = {
  name: "Five Arrowz Hotel",
  shortName: "Five Arrowz",
  tagline: "Close to International Airport",
  heroEyebrow: "WELCOME TO",
  heroSupportingLine1: "A Comfortable & Convenient Stay",
  heroSupportingLine2: "Close to International Airport",
  category: "Hotel & Accommodation",
  locality: "Sakinaka, Mumbai",
  address:
    "Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Sakinaka, Mumbai-72",
  streetAddress:
    "Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Sakinaka",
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

export const HERO_AMENITIES = [
  { id: "airport", label: "Airport Transfer", icon: "Plane" },
  { id: "wifi", label: "Free Wi-Fi", icon: "Wifi" },
  { id: "breakfast", label: "Complimentary Breakfast", icon: "Utensils" },
  { id: "parking", label: "Free Parking", icon: "Car" },
  { id: "desk", label: "24-Hour Front Desk", icon: "Clock" },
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
      "Well-appointed air-conditioned accommodation with warm wood panelling, crisp bedding, and essential comforts for a restful stay in Sakinaka.",
    highlights: [
      "Air-conditioned room",
      "Free Wi-Fi & television",
      "Tea & coffee facilities",
      "Running hot & cold water",
    ],
    image: "/assets/rooms/arrowz-classic.webp",
    imageAlt:
      "Conceptual interior preview of Arrowz Classic featuring warm walnut panelling, charcoal-grey headboard, crisp white linens, dark chocolate cushions, and bedside lighting",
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
    image: "/assets/rooms/arrowz-deluxe.webp",
    imageAlt:
      "Conceptual interior preview of Arrowz Deluxe with warm wood joinery, upholstered headboard, tea and coffee console, and natural drapery",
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
    image: "/assets/rooms/arrowz-executive.webp",
    imageAlt:
      "Conceptual interior preview of Arrowz Executive highlighting the built-in walnut work desk, upholstered chair, warm task lamp, and double bed",
  },
  {
    id: "arrowz-premium",
    index: "04",
    name: "Arrowz Premium",
    tierLabel: "Elevated Presentation",
    tariff: "₹6,499/-",
    summary:
      "Elevated stay category offering attentive hospitality, calm evening lighting, and seamless access to front desk and airport transfer services.",
    highlights: [
      "Air-conditioned room",
      "Cable TV & direct dialling",
      "Complimentary toiletries",
      "24-hour front desk support",
    ],
    image: "/assets/rooms/arrowz-premium.webp",
    imageAlt:
      "Conceptual interior preview of Arrowz Premium showing a wide warm walnut wall, concealed cove lighting, crisp hotel linens, and sheer window drapes",
  },
  {
    id: "arrowz-royal-suite",
    index: "05",
    name: "Arrowz Royal Suite",
    tierLabel: "Flagship Category",
    tariff: "₹7,499/-",
    summary:
      "Our flagship accommodation category at Five Arrowz Hotel, pairing understated warmth with full access to guest services and concierge care.",
    highlights: [
      "Flagship room category",
      "Air-conditioned comfort",
      "Round-the-clock room service",
      "Airport transfer assistance",
    ],
    image: "/assets/rooms/arrowz-royal-suite.webp",
    imageAlt:
      "Conceptual interior preview of Arrowz Royal Suite with warm walnut wood panelling, charcoal headboard, and sunlit lounge seating corner",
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
      { label: "24-hour front desk", icon: "Clock" },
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
      { label: "Complimentary breakfast", icon: "Utensils" },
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
  aspect: "wide" | "tall" | "standard";
  isVideo?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "signature-suite",
    src: "/assets/images/room-signature.jpg",
    alt: "Five Arrowz Hotel guest room showing plush bedding, warm wood panelling, halo bedside sconce, and work desk",
    caption: "Warm Walnut & Soft Neutrals",
    detail: "Guest Room Interior",
    aspect: "wide",
  },
  {
    id: "bed-symmetrical",
    src: "/assets/images/room-bed-wide.jpg",
    alt: "Symmetrical view of upholstered grey headboard, concealed cove illumination, twin wall sconces, and bedside direct-dial telephone",
    caption: "Evening Cove Illumination",
    detail: "Headboard & Bedside Comfort",
    aspect: "standard",
  },
  {
    id: "sconce-detail",
    src: "/assets/images/room-sconce-detail.jpg",
    alt: "Close-up of sculptural circular bedside lamp, walnut side table, and in-room direct dialling telephone",
    caption: "Architectural Lighting & Direct Dial",
    detail: "Bedside Detail",
    aspect: "tall",
  },
  {
    id: "workspace-corner",
    src: "/assets/images/room-workspace.jpg",
    alt: "In-room walnut desk and chocolate velvet chair beside floor-to-ceiling drapery",
    caption: "Dedicated Work Corner",
    detail: "Business & Transit Utility",
    aspect: "standard",
  },
  {
    id: "headboard-linens",
    src: "/assets/images/room-headboard.jpg",
    alt: "Crisp white hotel linens with dark chocolate accent cushions against a soft upholstered headboard",
    caption: "Restful Linens & Quiet Textures",
    detail: "Sleep Sanctuary",
    aspect: "standard",
  },
  {
    id: "desk-detail",
    src: "/assets/images/room-desk-detail.jpg",
    alt: "Warm wooden panelling, bedside circular light, and upholstered desk seating",
    caption: "Tailored Woodwork",
    detail: "Interior Craft",
    aspect: "wide",
  },
];
