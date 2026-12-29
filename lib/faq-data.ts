import { HOTEL_INFO, NEARBY_CONNECTIVITY, ROOM_CATEGORIES } from "@/lib/hotel-data";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: "location" | "rooms" | "services" | "booking";
}

/**
 * Verified, factual Q&A pairs for AEO (Answer Engine Optimization) & GEO.
 * Strictly grounded in confirmed hotel details — zero fabricated claims,
 * star ratings, or unverified travel times.
 */
export const HOTEL_FAQS: ReadonlyArray<FaqEntry> = [
  {
    id: "location-address",
    category: "location",
    question: "Where is Five Arrowz Hotel located in Mumbai?",
    answer: `Five Arrowz Hotel is located at ${HOTEL_INFO.address}. It sits on Andheri-Kurla Road with convenient access to Mumbai International Airport, BKC Consulates, Juhu Beach, and key Mumbai Metro lines.`,
  },
  {
    id: "airport-proximity",
    category: "location",
    question: "Is Five Arrowz Hotel close to Mumbai International Airport?",
    answer:
      "Yes. Five Arrowz Hotel is situated close to Mumbai International Airport on Andheri-Kurla Road, making it a practical stay for international and domestic flight passengers, transit travellers, and business visitors.",
  },
  {
    id: "metro-connectivity",
    category: "location",
    question: "Which Mumbai Metro stations and lines are near Five Arrowz Hotel?",
    answer: `Five Arrowz Hotel offers convenient access to ${NEARBY_CONNECTIVITY.metro.join(", ")}, helping guests connect smoothly across Andheri, Mumbai Airport, and major city corridors.`,
  },
  {
    id: "bkc-juhu-access",
    category: "location",
    question:
      "Is Five Arrowz Hotel suitable for visiting BKC Consulates or Juhu Beach?",
    answer:
      "Yes. From Andheri-Kurla Road, guests can conveniently access the BKC Consulates business and visa district as well as Juhu Beach, alongside Mumbai International Airport and nearby Metro links.",
  },
  {
    id: "room-categories-tariffs",
    category: "rooms",
    question: "What are the room categories and tariffs at Five Arrowz Hotel?",
    answer: `Five Arrowz Hotel offers five air-conditioned room categories: ${ROOM_CATEGORIES.map(
      (r) => `${r.name} (${r.tariff})`
    ).join(", ")}. Displayed amounts are from the hotel tariff board and taxes are applicable as per prevailing norms.`,
  },
  {
    id: "extra-person-tax",
    category: "rooms",
    question: "What is the extra person tariff and tax policy?",
    answer: `The displayed extra person tariff is ${HOTEL_INFO.extraPersonTariff}, with taxes applicable as per prevailing norms. Guests should confirm rate inclusions and current availability directly with the 24-hours front desk.`,
  },
  {
    id: "checkin-checkout-times",
    category: "booking",
    question: "What are the check-in and check-out times at Five Arrowz Hotel?",
    answer: `Standard check-in time is ${HOTEL_INFO.checkIn} and standard check-out time is ${HOTEL_INFO.checkOut}. Because the hotel operates a 24-hours front desk, guests arriving on late-night or early-morning flights can coordinate their arrival directly with reception.`,
  },
  {
    id: "airport-transfer",
    category: "services",
    question: "Does Five Arrowz Hotel provide airport pickup and drop services?",
    answer:
      "Yes. Five Arrowz Hotel offers airport pickup and drop / airport transfer assistance, along with travel assistance, ticketing services, and concierge support. Please mention your flight details when enquiring.",
  },
  {
    id: "amenities-list",
    category: "services",
    question: "What room amenities and guest services are included?",
    answer:
      "Rooms are air-conditioned and feature free Wi-Fi, television / cable TV, tea and coffee facilities, running hot and cold water, direct dialling, and complimentary toiletries. Hotel services include a 24-hours front desk, round-the-clock room service, daily housekeeping, laundry, luggage storage, concierge, and doctor on call.",
  },
  {
    id: "parking-facilities",
    category: "services",
    question: "Does Five Arrowz Hotel have car parking and elevator access?",
    answer:
      "Yes. Property facilities include spacious car parking / free parking, elevator access, CCTV security, conference and banquet facilities, and acceptance of major credit cards.",
  },
  {
    id: "conference-banquet",
    category: "services",
    question: "Are conference or banquet facilities available at the hotel?",
    answer: `Yes. Five Arrowz Hotel provides conference and banquet facilities on-site. For capacity, setup, and availability enquiries, contact the hotel directly at ${HOTEL_INFO.phones[0].display} or ${HOTEL_INFO.email}.`,
  },
  {
    id: "how-to-enquire",
    category: "booking",
    question: "How can I check room availability or enquire about a stay?",
    answer: `You can submit a stay enquiry directly through the Five Arrowz Hotel website or contact our 24-hours front desk by phone or WhatsApp at ${HOTEL_INFO.phones[0].display}, alternate line ${HOTEL_INFO.phones[1].display}, or email ${HOTEL_INFO.email}.`,
  },
];

export const AIRPORT_LANDING_FAQS: ReadonlyArray<FaqEntry> = HOTEL_FAQS.filter(
  (f) =>
    [
      "airport-proximity",
      "airport-transfer",
      "metro-connectivity",
      "checkin-checkout-times",
      "room-categories-tariffs",
    ].includes(f.id)
);

export const BKC_LANDING_FAQS: ReadonlyArray<FaqEntry> = HOTEL_FAQS.filter(
  (f) =>
    [
      "bkc-juhu-access",
      "location-address",
      "metro-connectivity",
      "room-categories-tariffs",
      "how-to-enquire",
    ].includes(f.id)
);
