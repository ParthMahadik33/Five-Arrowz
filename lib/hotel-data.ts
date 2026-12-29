export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://www.hotelfivearrowz.com";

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
    "Ahuja Center, Opp. Dattani Plaza, Safed Pool, Near MTNL, Andheri-Kurla Road, Close to International Airport",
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
      "24-hours front desk support",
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
    id: "gallery-spacious-room",
    src: "/assets/images/gallery/img_3181.webp",
    alt: "Spacious air-conditioned guest room at Five Arrowz Hotel with warm cove ceiling lighting, crisp white bedding, dark chocolate runners, and work desk",
    caption: "Spacious Guest Room",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-twin-room",
    src: "/assets/images/gallery/img_3187.webp",
    alt: "Twin-bed air-conditioned room at Five Arrowz Hotel featuring upholstered headboards, warm cove illumination, tea and coffee setup, and attached bath",
    caption: "Twin Bed Guest Room",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-signature-double",
    src: "/assets/images/gallery/img_3178.webp",
    alt: "Signature double room at Five Arrowz Hotel with warm oak wood panelling, charcoal headboard, halo bedside sconces, and wall-mounted TV",
    caption: "Signature Double Room",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-double-wood",
    src: "/assets/images/gallery/img_3198.webp",
    alt: "Double guest room at Five Arrowz Hotel showcasing warm wooden wall panelling, LED halo bedside lamps, kettle tray, and crisp hotel linens",
    caption: "Warm Wood & Halo Lighting",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
  {
    id: "gallery-family-room",
    src: "/assets/images/gallery/img_3185.webp",
    alt: "Air-conditioned family guest room at Five Arrowz Hotel with double and single bedding, wardrobe storage, window blinds, and television",
    caption: "Air-Conditioned Family Room",
    detail: "Five Arrowz Hotel, Mumbai",
    isConceptual: false,
  },
];
