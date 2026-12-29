# Five Arrowz Hotel — SEO, GEO & AEO Architecture Plan

This document summarises the Search Engine Optimization (**SEO**), Generative Engine Optimization (**GEO**), and Answer Engine Optimization (**AEO**) architecture implemented in the Five Arrowz Hotel Next.js platform, plus the post-launch operational checklist.

---

## 1. Technical SEO & Crawlability (Implemented)

- **Static Prerendering:** All 6 public indexable pages (`/`, `/rooms`, `/location`, `/faq`, `/hotel-near-mumbai-airport`, `/hotel-near-bkc-consulates`) are statically prerendered (`○`) for fast TTFB and Core Web Vitals.
- **Canonical URLs & Metadata:** Unique `<title>`, `<meta name="description">`, `alternates.canonical`, Open Graph, and Twitter Card metadata on every route; `max-snippet: -1`, `max-image-preview: large`, `max-video-preview: -1` enabled in `app/layout.tsx`.
- **Dynamic Sitemap (`app/sitemap.ts`):** Lists all 6 public pages with priority hierarchy (`1.0` → `0.8`).
- **Robots & Admin Isolation (`app/robots.ts` + `proxy.ts`):** Explicitly blocks `/admin` and `/api` across all user agents and sends `X-Robots-Tag: noindex, nofollow` on every admin/API response.
- **Internal Linking:** Clean 1-click crawl paths from the global `Footer` and cross-links across every guide page without changing the approved homepage layout.

---

## 2. GEO — Generative Engine Optimization (Implemented)

Designed so ChatGPT, Perplexity, Gemini, and Claude retrieve and cite accurate, hallucination-free hotel facts:

- **`public/llms.txt`:** Machine-readable Markdown summary containing verified address, phone numbers, email, check-in/out times, all 5 room categories & INR tariffs, verified amenities (without complimentary breakfast), nearby landmarks (`Mumbai International Airport`, `BKC Consulates`, `Juhu Beach`), and metro connectivity (`Marol Metro`, `Airport Metro`, `Sakinaka Metro Line`).
- **Explicit AI Search Bot Access (`app/robots.ts`):** Welcomes `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, and `Google-Extended` on public pages while keeping `/admin` and `/api` disallowed.
- **Interconnected Entity Knowledge Graph (`lib/seo-schema.ts`):** Uses `@id` linking (`#hotel` ↔ `#website` ↔ `HotelRoom` `ItemList` ↔ `BreadcrumbList` ↔ `FAQPage`) with strictly verified facts and zero fabricated star ratings or reviews.

---

## 3. AEO — Answer Engine Optimization (Implemented)

Designed for Google AI Overviews, Featured Snippets, People Also Ask, and voice search:

- **Answer-First Structure:** Every subpage opens with a concise 40–60 word direct-answer summary paragraph.
- **Structured HTML Tables:** `/rooms` uses semantic `<table>` markup for direct tariff & feature extraction.
- **Dedicated `/faq` Hub (`app/faq/page.tsx`) + Targeted Landing FAQs:** 12 factual Q&As on `/faq` plus focused 5-question blocks on `/hotel-near-mumbai-airport` and `/hotel-near-bkc-consulates`, each paired with matching `FAQPage` JSON-LD schema (`buildFaqJsonLd`).

---

## 4. Public Indexable Page Map

| Route | Primary Search / Answer Intent | Structured Data Emitted |
|---|---|---|
| `/` | Brand & flagship hotel homepage | `Hotel`, `LocalBusiness`, `WebSite` (`@graph`) |
| `/rooms` | Room categories, INR tariffs, amenities comparison | `BreadcrumbList`, `ItemList` (`HotelRoom` + `Offer`) |
| `/location` | Full address, Google Maps, Airport, BKC, Juhu, Metro access | `BreadcrumbList` |
| `/faq` | Direct answers for voice search, PAA & AI Overviews | `BreadcrumbList`, `FAQPage` (12 Q&As) |
| `/hotel-near-mumbai-airport` | Airport transit & flight stays near T2 / Andheri-Kurla Road | `BreadcrumbList`, `FAQPage` (5 airport Q&As) |
| `/hotel-near-bkc-consulates` | BKC Consulate visits, corporate stays & Juhu Beach access | `BreadcrumbList`, `FAQPage` (5 BKC/Juhu Q&As) |
| `/llms.txt` | AI engine / LLM canonical fact sheet | Plain Markdown |

---

## 5. Post-Launch Off-Page & Local SEO Checklist (Owner Actions)

1. **Set Production `NEXT_PUBLIC_SITE_URL`:** Once the final domain is live, set `NEXT_PUBLIC_SITE_URL="https://yourdomain.com"` so canonicals, sitemap, robots, and JSON-LD `@id`s emit the live domain.
2. **Google Business Profile (GBP):** Match Name, Address, Phone (`+91 87792 22831` / `+91 98923 99688`), category (`Hotel`), check-in/out times, and website URL identically to `lib/hotel-data.ts` (NAP consistency). Upload genuine hotel photos (exterior, reception, rooms, corridor).
3. **Search Console & Bing Webmaster Tools:** Verify domain ownership and submit `/sitemap.xml` to both Google Search Console and Bing Webmaster Tools (Bing feeds ChatGPT Search).
4. **Rich Results Validation:** Run `/`, `/rooms`, `/faq`, `/hotel-near-mumbai-airport`, and `/hotel-near-bkc-consulates` through Google's Rich Results Test and Schema.org Validator.
5. **Real Guest Reviews:** Once verified Google / OTA reviews accumulate, avoid fabricating ratings on-site — only link to verified review profiles or sync authenticated review widgets if desired later.
