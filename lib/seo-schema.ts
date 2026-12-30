import {
  AMENITY_GROUPS,
  GALLERY_ITEMS,
  HOTEL_GEO,
  HOTEL_INFO,
  ROOM_CATEGORIES,
  SITE_URL,
} from "@/lib/hotel-data";
import type { FaqEntry } from "@/lib/faq-data";

export const HOTEL_ENTITY_ID = `${SITE_URL}/#hotel`;
export const WEBSITE_ENTITY_ID = `${SITE_URL}/#website`;

/**
 * Core interconnected Schema.org JSON-LD @graph for Five Arrowz Hotel.
 * Uses only verified facts and actual hotel photographs — zero fabricated star
 * ratings, reviews, awards, distances, or unverified amenities.
 */
export function buildSiteKnowledgeGraphJsonLd() {
  const verifiedAmenities = AMENITY_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "LocationFeatureSpecification",
      name: item.label,
      value: true,
    }))
  );

  const actualHotelImages = GALLERY_ITEMS.filter(
    (item) => !item.isConceptual
  ).map((item) => `${SITE_URL}${item.src}`);

  const verifiedOffers = ROOM_CATEGORIES.map((room) => ({
    "@type": "Offer",
    name: room.name,
    url: `${SITE_URL}/rooms#${room.id}`,
    price: room.tariff.replace(/[^\d]/g, ""),
    priceCurrency: "INR",
    description: `${room.name} at ${HOTEL_INFO.name} (${HOTEL_INFO.taxNote}; extra person ${HOTEL_INFO.extraPersonTariff})`,
  }));

  const hotelNode: Record<string, unknown> = {
    "@type": "Hotel",
    "@id": HOTEL_ENTITY_ID,
    name: HOTEL_INFO.name,
    description:
      "Five Arrowz Hotel on Andheri-Kurla Road, Sakinaka, Mumbai offers comfortable air-conditioned rooms close to Mumbai International Airport, BKC, Juhu Beach, and Marol Metro, Aqua Line (Airport Metro), and Sakinaka Metro Line connectivity.",
    url: `${SITE_URL}/`,
    image:
      actualHotelImages.length > 0
        ? actualHotelImages
        : [`${SITE_URL}/assets/posters/room-poster.jpg`],
    logo: `${SITE_URL}/assets/images/logo.png`,
    telephone: HOTEL_INFO.phones[0].display,
    email: HOTEL_INFO.email,
    priceRange: "₹3,999 - ₹7,499",
    checkinTime: "12:00",
    checkoutTime: "11:00",
    currenciesAccepted: "INR",
    paymentAccepted: "Major Credit Cards",
    hasMap: HOTEL_INFO.mapsDirectionsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: HOTEL_INFO.streetAddress,
      addressLocality: HOTEL_INFO.city,
      addressRegion: HOTEL_INFO.region,
      postalCode: HOTEL_INFO.postalCode,
      addressCountry: HOTEL_INFO.country,
    },
    contactPoint: HOTEL_INFO.phones.map((phone) => ({
      "@type": "ContactPoint",
      telephone: phone.display,
      email: HOTEL_INFO.email,
      contactType: "reservations",
      availableLanguage: ["en", "hi"],
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    })),
    areaServed: [
      { "@type": "City", name: "Mumbai" },
      { "@type": "Place", name: "Sakinaka, Mumbai" },
      { "@type": "Place", name: "Mumbai International Airport" },
      { "@type": "Place", name: "BKC (Bandra Kurla Complex)" },
      { "@type": "Place", name: "Juhu Beach" },
      { "@type": "Place", name: "Andheri-Kurla Road" },
    ],
    amenityFeature: verifiedAmenities,
    makesOffer: verifiedOffers,
  };

  if (HOTEL_GEO) {
    hotelNode.geo = {
      "@type": "GeoCoordinates",
      latitude: HOTEL_GEO.latitude,
      longitude: HOTEL_GEO.longitude,
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      hotelNode,
      {
        "@type": "WebSite",
        "@id": WEBSITE_ENTITY_ID,
        name: HOTEL_INFO.name,
        url: `${SITE_URL}/`,
        publisher: { "@id": HOTEL_ENTITY_ID },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  crumbs: ReadonlyArray<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: crumb.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${crumb.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: ReadonlyArray<FaqEntry>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildRoomsItemListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${HOTEL_INFO.name} Room Categories & Tariffs`,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: ROOM_CATEGORIES.length,
    itemListElement: ROOM_CATEGORIES.map((room, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "HotelRoom",
        name: room.name,
        description: room.summary,
        image: `${SITE_URL}${room.image}`,
        url: `${SITE_URL}/rooms#${room.id}`,
        containedInPlace: { "@id": HOTEL_ENTITY_ID },
        offers: {
          "@type": "Offer",
          price: room.tariff.replace(/[^\d]/g, ""),
          priceCurrency: "INR",
          description: `${HOTEL_INFO.taxNote}; Extra person ${HOTEL_INFO.extraPersonTariff}`,
        },
      },
    })),
  };
}
