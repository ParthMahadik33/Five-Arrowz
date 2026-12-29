import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  HousekeepingStatus,
  PaymentProvider,
  PaymentStatus,
  PrismaClient,
  ReservationSource,
  ReservationStatus,
  StaffRole,
} from "../lib/generated/prisma/client";
import { HOTEL_INFO, ROOM_CATEGORIES } from "../lib/hotel-data";
import { calculateTaxPaise, parseTariffStringToPaise } from "../lib/money";

// Load local environment variables (.env.local first, then .env)
config({ path: ".env.local" });
config({ path: ".env" });

/**
 * Repeatable Demo Database Seed — Five Arrowz Hotel
 *
 * IMPORTANT:
 * - Room categories and base tariffs come from verified hotel data in `lib/hotel-data.ts`.
 * - Physical room numbers (`DEMO-101` .. `DEMO-504`), guest profiles, reservations,
 *   payments, tax rate (12%), and cancellation policy text are CLEARLY LABELLED DEMO DATA
 *   and must NOT be treated as confirmed hotel capacity, real customers, or approved policy.
 * - Safe to execute repeatedly (`npm run db:seed`) without duplicating records.
 */

const DEMO_TAX_PERCENT = 12;
const DEMO_ROOMS_PER_CATEGORY = 4;

interface DemoRoomSpec {
  categorySlug: string;
  floor: string;
  prefix: string;
  maxOccupancy: number;
}

// Configurable demo inventory map (4 sample rooms per category = 20 demo rooms total)
const DEMO_INVENTORY_PLAN: DemoRoomSpec[] = [
  { categorySlug: "arrowz-classic", floor: "1st Floor (Demo)", prefix: "DEMO-10", maxOccupancy: 2 },
  { categorySlug: "arrowz-deluxe", floor: "2nd Floor (Demo)", prefix: "DEMO-20", maxOccupancy: 3 },
  { categorySlug: "arrowz-executive", floor: "3rd Floor (Demo)", prefix: "DEMO-30", maxOccupancy: 3 },
  { categorySlug: "arrowz-premium", floor: "4th Floor (Demo)", prefix: "DEMO-40", maxOccupancy: 3 },
  { categorySlug: "arrowz-royal-suite", floor: "5th Floor (Demo)", prefix: "DEMO-50", maxOccupancy: 4 },
];

function utcDateOffset(dayOffset: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + dayOffset)
  );
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Configure .env.local before running `npm run db:seed`."
    );
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    console.log("Seeding Five Arrowz Hotel database (verified tariffs + labelled demo data)...");

    const extraPersonTariffPaise = parseTariffStringToPaise(
      HOTEL_INFO.extraPersonTariff
    );

    // -------------------------------------------------------------------------
    // 1. HotelSetting (Singleton)
    // -------------------------------------------------------------------------
    await prisma.hotelSetting.upsert({
      where: { id: "default" },
      update: {
        hotelName: HOTEL_INFO.name,
        checkInTime: HOTEL_INFO.checkIn,
        checkOutTime: HOTEL_INFO.checkOut,
        defaultCurrency: "INR",
        extraPersonTariffPaise,
        primaryPhone: HOTEL_INFO.phones[0].display,
        secondaryPhone: HOTEL_INFO.phones[1].display,
        contactEmail: HOTEL_INFO.email,
        address: HOTEL_INFO.address,
      },
      create: {
        id: "default",
        hotelName: HOTEL_INFO.name,
        checkInTime: HOTEL_INFO.checkIn,
        checkOutTime: HOTEL_INFO.checkOut,
        defaultCurrency: "INR",
        extraPersonTariffPaise,
        // UNVERIFIED DEMO PLACEHOLDER — update in CMS once confirmed by hotel management
        defaultTaxPercent: DEMO_TAX_PERCENT,
        isTaxSettingDemo: true,
        bookingHoldMinutes: 15,
        cancellationPolicyText:
          "[DEMO PLACEHOLDER POLICY — NOT YET APPROVED BY HOTEL MANAGEMENT] Standard cancellation terms will be confirmed by Five Arrowz Hotel before live bookings go public.",
        isCancellationPolicyDemo: true,
        primaryPhone: HOTEL_INFO.phones[0].display,
        secondaryPhone: HOTEL_INFO.phones[1].display,
        contactEmail: HOTEL_INFO.email,
        address: HOTEL_INFO.address,
      },
    });

    // -------------------------------------------------------------------------
    // 2. Five Verified Room Categories (from lib/hotel-data.ts)
    // -------------------------------------------------------------------------
    const categoryBySlug = new Map<string, { id: string; baseTariffPaise: number; extraPersonTariffPaise: number }>();

    for (const cat of ROOM_CATEGORIES) {
      const plan = DEMO_INVENTORY_PLAN.find((p) => p.categorySlug === cat.id);
      const baseTariffPaise = parseTariffStringToPaise(cat.tariff);

      const record = await prisma.roomCategory.upsert({
        where: { slug: cat.id },
        update: {
          name: cat.name,
          description: cat.summary,
          baseTariffPaise,
          extraPersonTariffPaise,
          maxOccupancy: plan?.maxOccupancy ?? 3,
          isActive: true,
        },
        create: {
          name: cat.name,
          slug: cat.id,
          description: cat.summary,
          baseTariffPaise,
          extraPersonTariffPaise,
          maxOccupancy: plan?.maxOccupancy ?? 3,
          isActive: true,
        },
      });

      categoryBySlug.set(record.slug, {
        id: record.id,
        baseTariffPaise: record.baseTariffPaise,
        extraPersonTariffPaise: record.extraPersonTariffPaise,
      });
    }

    // -------------------------------------------------------------------------
    // 3. Clearly Labelled Demo Physical Room Inventory (4 per category = 20)
    // -------------------------------------------------------------------------
    const roomByNumber = new Map<string, string>();
    const demoStatuses: HousekeepingStatus[] = [
      HousekeepingStatus.CLEAN,
      HousekeepingStatus.CLEAN,
      HousekeepingStatus.DIRTY,
      HousekeepingStatus.INSPECTING,
    ];

    for (const plan of DEMO_INVENTORY_PLAN) {
      const category = categoryBySlug.get(plan.categorySlug);
      if (!category) continue;

      for (let i = 1; i <= DEMO_ROOMS_PER_CATEGORY; i++) {
        const roomNumber = `${plan.prefix}${i}`;
        // Mark one sample executive room as OUT_OF_ORDER to test housekeeping filters
        const housekeepingStatus =
          roomNumber === "DEMO-304"
            ? HousekeepingStatus.OUT_OF_ORDER
            : demoStatuses[(i - 1) % demoStatuses.length];

        const room = await prisma.room.upsert({
          where: { roomNumber },
          update: {
            floor: plan.floor,
            categoryId: category.id,
            housekeepingStatus,
            isActive: roomNumber !== "DEMO-304",
            isDemoInventory: true,
          },
          create: {
            roomNumber,
            floor: plan.floor,
            categoryId: category.id,
            housekeepingStatus,
            isActive: roomNumber !== "DEMO-304",
            isDemoInventory: true,
          },
        });

        roomByNumber.set(room.roomNumber, room.id);
      }
    }

    // -------------------------------------------------------------------------
    // 4. Demo Staff Users (Salted bcrypt hashes — never plain text)
    // -------------------------------------------------------------------------
    const demoStaffPlainPassword =
      process.env.DEMO_STAFF_PASSWORD || "FiveArrowzDemo!2026";
    const demoPasswordHash = await bcrypt.hash(demoStaffPlainPassword, 10);

    const demoStaffDefinitions = [
      {
        name: "Demo Admin",
        email: "admin@demo.fivearrowz.local",
        role: StaffRole.SUPER_ADMIN,
      },
      {
        name: "Demo Manager",
        email: "manager@demo.fivearrowz.local",
        role: StaffRole.MANAGER,
      },
      {
        name: "Demo Front Desk",
        email: "reception@demo.fivearrowz.local",
        role: StaffRole.RECEPTIONIST,
      },
      {
        name: "Demo Housekeeping",
        email: "housekeeping@demo.fivearrowz.local",
        role: StaffRole.HOUSEKEEPING,
      },
    ] as const;

    const staffByEmail = new Map<string, string>();
    for (const staff of demoStaffDefinitions) {
      const user = await prisma.staffUser.upsert({
        where: { email: staff.email },
        update: {
          name: staff.name,
          role: staff.role,
          isActive: true,
        },
        create: {
          name: staff.name,
          email: staff.email,
          passwordHash: demoPasswordHash,
          role: staff.role,
          isActive: true,
        },
      });
      staffByEmail.set(user.email, user.id);
    }

    const adminUserId = staffByEmail.get("admin@demo.fivearrowz.local") ?? null;
    const receptionUserId =
      staffByEmail.get("reception@demo.fivearrowz.local") ?? null;

    // -------------------------------------------------------------------------
    // 5. Fictional Demo Guests (No real customer data or identity numbers)
    // -------------------------------------------------------------------------
    const demoGuests = [
      {
        id: "demo-guest-01",
        fullName: "Aarav Deshmukh (Demo)",
        email: "aarav.demo@example.test",
        phone: "+91 90000 00001",
        address: "Pune, Maharashtra (Demo)",
        notes: "Fictional demo guest record.",
      },
      {
        id: "demo-guest-02",
        fullName: "Meera Nair (Demo)",
        email: "meera.demo@example.test",
        phone: "+91 90000 00002",
        address: "Bengaluru, Karnataka (Demo)",
        notes: "Fictional demo guest record — early flight arrival note.",
      },
      {
        id: "demo-guest-03",
        fullName: "Rohan Kulkarni (Demo)",
        email: "rohan.demo@example.test",
        phone: "+91 90000 00003",
        address: "Ahmedabad, Gujarat (Demo)",
        notes: "Fictional demo guest record.",
      },
      {
        id: "demo-guest-04",
        fullName: "Priya Menon (Demo)",
        email: "priya.demo@example.test",
        phone: "+91 90000 00004",
        address: "Kochi, Kerala (Demo)",
        notes: "Fictional demo guest record.",
      },
      {
        id: "demo-guest-05",
        fullName: "Kabir Sharma (Demo)",
        email: "kabir.demo@example.test",
        phone: "+91 90000 00005",
        address: "New Delhi (Demo)",
        notes: "Fictional demo guest record.",
      },
    ];

    for (const guest of demoGuests) {
      await prisma.guest.upsert({
        where: { id: guest.id },
        update: {
          fullName: guest.fullName,
          email: guest.email,
          phone: guest.phone,
          address: guest.address,
          notes: guest.notes,
        },
        create: guest,
      });
    }

    // -------------------------------------------------------------------------
    // 6. Demo Reservations (Varied statuses & sources, server-calculated paise)
    // -------------------------------------------------------------------------
    const buildPricing = (
      slug: string,
      nights: number,
      extraPersons: number
    ) => {
      const cat = categoryBySlug.get(slug);
      if (!cat) throw new Error(`Missing category for slug: ${slug}`);
      const subtotalPaise =
        (cat.baseTariffPaise + extraPersons * cat.extraPersonTariffPaise) *
        nights;
      const taxPaise = calculateTaxPaise(subtotalPaise, DEMO_TAX_PERCENT);
      return {
        roomCategoryId: cat.id,
        subtotalPaise,
        taxPaise,
        totalPaise: subtotalPaise + taxPaise,
      };
    };

    const now = new Date();
    const demoReservations = [
      {
        bookingCode: "FAH-DEMO-1001",
        guestId: "demo-guest-01",
        slug: "arrowz-deluxe",
        assignedRoomNumber: "DEMO-201",
        checkInOffset: -1,
        nights: 2,
        adults: 2,
        children: 0,
        extraPersons: 0,
        source: ReservationSource.ONLINE,
        status: ReservationStatus.CHECKED_IN,
        checkedInAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        checkedOutAt: null,
        holdExpiresAt: null,
        specialRequests: "Demo in-house reservation.",
      },
      {
        bookingCode: "FAH-DEMO-1002",
        guestId: "demo-guest-02",
        slug: "arrowz-executive",
        assignedRoomNumber: "DEMO-301",
        checkInOffset: 0,
        nights: 2,
        adults: 2,
        children: 1,
        extraPersons: 1,
        source: ReservationSource.ONLINE,
        status: ReservationStatus.CONFIRMED,
        checkedInAt: null,
        checkedOutAt: null,
        holdExpiresAt: null,
        specialRequests: "Demo confirmed arrival with airport pickup request.",
      },
      {
        bookingCode: "FAH-DEMO-1003",
        guestId: "demo-guest-03",
        slug: "arrowz-classic",
        assignedRoomNumber: "DEMO-101",
        checkInOffset: -4,
        nights: 2,
        adults: 1,
        children: 0,
        extraPersons: 0,
        source: ReservationSource.WALK_IN,
        status: ReservationStatus.CHECKED_OUT,
        checkedInAt: new Date(now.getTime() - 96 * 60 * 60 * 1000),
        checkedOutAt: new Date(now.getTime() - 48 * 60 * 60 * 1000),
        holdExpiresAt: null,
        specialRequests: "Demo completed walk-in stay.",
      },
      {
        bookingCode: "FAH-DEMO-1004",
        guestId: "demo-guest-04",
        slug: "arrowz-premium",
        assignedRoomNumber: null,
        checkInOffset: 3,
        nights: 2,
        adults: 2,
        children: 0,
        extraPersons: 0,
        source: ReservationSource.ONLINE,
        status: ReservationStatus.PENDING_PAYMENT,
        checkedInAt: null,
        checkedOutAt: null,
        holdExpiresAt: new Date(now.getTime() + 15 * 60 * 1000),
        specialRequests: "Demo pending online checkout hold.",
      },
      {
        bookingCode: "FAH-DEMO-1005",
        guestId: "demo-guest-05",
        slug: "arrowz-royal-suite",
        assignedRoomNumber: "DEMO-501",
        checkInOffset: 5,
        nights: 1,
        adults: 2,
        children: 0,
        extraPersons: 0,
        source: ReservationSource.WHATSAPP,
        status: ReservationStatus.CONFIRMED,
        checkedInAt: null,
        checkedOutAt: null,
        holdExpiresAt: null,
        specialRequests: "Demo WhatsApp desk booking.",
      },
      {
        bookingCode: "FAH-DEMO-1006",
        guestId: "demo-guest-03",
        slug: "arrowz-classic",
        assignedRoomNumber: null,
        checkInOffset: 7,
        nights: 1,
        adults: 1,
        children: 0,
        extraPersons: 0,
        source: ReservationSource.PHONE,
        status: ReservationStatus.CANCELLED,
        checkedInAt: null,
        checkedOutAt: null,
        holdExpiresAt: null,
        specialRequests: "Demo cancelled phone reservation.",
      },
    ];

    const reservationIdByCode = new Map<string, { id: string; totalPaise: number }>();

    for (const item of demoReservations) {
      const pricing = buildPricing(item.slug, item.nights, item.extraPersons);
      const assignedRoomId = item.assignedRoomNumber
        ? (roomByNumber.get(item.assignedRoomNumber) ?? null)
        : null;

      const reservation = await prisma.reservation.upsert({
        where: { bookingCode: item.bookingCode },
        update: {
          guestId: item.guestId,
          roomCategoryId: pricing.roomCategoryId,
          assignedRoomId,
          checkInDate: utcDateOffset(item.checkInOffset),
          checkOutDate: utcDateOffset(item.checkInOffset + item.nights),
          adults: item.adults,
          children: item.children,
          extraPersons: item.extraPersons,
          subtotalPaise: pricing.subtotalPaise,
          taxPaise: pricing.taxPaise,
          totalPaise: pricing.totalPaise,
          source: item.source,
          status: item.status,
          holdExpiresAt: item.holdExpiresAt,
          checkedInAt: item.checkedInAt,
          checkedOutAt: item.checkedOutAt,
          specialRequests: item.specialRequests,
        },
        create: {
          bookingCode: item.bookingCode,
          guestId: item.guestId,
          roomCategoryId: pricing.roomCategoryId,
          assignedRoomId,
          checkInDate: utcDateOffset(item.checkInOffset),
          checkOutDate: utcDateOffset(item.checkInOffset + item.nights),
          adults: item.adults,
          children: item.children,
          extraPersons: item.extraPersons,
          subtotalPaise: pricing.subtotalPaise,
          taxPaise: pricing.taxPaise,
          totalPaise: pricing.totalPaise,
          source: item.source,
          status: item.status,
          holdExpiresAt: item.holdExpiresAt,
          checkedInAt: item.checkedInAt,
          checkedOutAt: item.checkedOutAt,
          specialRequests: item.specialRequests,
        },
      });

      reservationIdByCode.set(reservation.bookingCode, {
        id: reservation.id,
        totalPaise: reservation.totalPaise,
      });
    }

    // -------------------------------------------------------------------------
    // 7. Demo Payments (Synthetic records only — zero live gateway calls)
    // -------------------------------------------------------------------------
    const demoPayments = [
      {
        id: "demo-payment-1001",
        bookingCode: "FAH-DEMO-1001",
        provider: PaymentProvider.RAZORPAY,
        status: PaymentStatus.CAPTURED,
        razorpayOrderId: "order_demo_fah_1001",
        razorpayPaymentId: "pay_demo_fah_1001",
        paidAt: new Date(now.getTime() - 26 * 60 * 60 * 1000),
        recordedByUserId: null,
      },
      {
        id: "demo-payment-1002",
        bookingCode: "FAH-DEMO-1002",
        provider: PaymentProvider.RAZORPAY,
        status: PaymentStatus.CAPTURED,
        razorpayOrderId: "order_demo_fah_1002",
        razorpayPaymentId: "pay_demo_fah_1002",
        paidAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        recordedByUserId: null,
      },
      {
        id: "demo-payment-1003",
        bookingCode: "FAH-DEMO-1003",
        provider: PaymentProvider.CASH,
        status: PaymentStatus.CAPTURED,
        razorpayOrderId: null,
        razorpayPaymentId: null,
        paidAt: new Date(now.getTime() - 96 * 60 * 60 * 1000),
        recordedByUserId: receptionUserId,
      },
      {
        id: "demo-payment-1004",
        bookingCode: "FAH-DEMO-1004",
        provider: PaymentProvider.RAZORPAY,
        status: PaymentStatus.CREATED,
        razorpayOrderId: "order_demo_fah_1004",
        razorpayPaymentId: null,
        paidAt: null,
        recordedByUserId: null,
      },
      {
        id: "demo-payment-1005",
        bookingCode: "FAH-DEMO-1005",
        provider: PaymentProvider.UPI_DESK,
        status: PaymentStatus.CAPTURED,
        razorpayOrderId: null,
        razorpayPaymentId: null,
        paidAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        recordedByUserId: receptionUserId,
      },
    ];

    for (const p of demoPayments) {
      const res = reservationIdByCode.get(p.bookingCode);
      if (!res) continue;

      await prisma.payment.upsert({
        where: { id: p.id },
        update: {
          reservationId: res.id,
          provider: p.provider,
          amountPaise: res.totalPaise,
          currency: "INR",
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          paidAt: p.paidAt,
          recordedByUserId: p.recordedByUserId,
        },
        create: {
          id: p.id,
          reservationId: res.id,
          provider: p.provider,
          amountPaise: res.totalPaise,
          currency: "INR",
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          paidAt: p.paidAt,
          recordedByUserId: p.recordedByUserId,
        },
      });
    }

    // -------------------------------------------------------------------------
    // 8. Seed Audit Log Entry (Idempotent)
    // -------------------------------------------------------------------------
    await prisma.auditLog.upsert({
      where: { id: "demo-audit-seed-init" },
      update: {
        actorUserId: adminUserId,
        metadata: {
          isDemoSeed: true,
          roomCategoriesCount: ROOM_CATEGORIES.length,
          demoRoomsCount: DEMO_INVENTORY_PLAN.length * DEMO_ROOMS_PER_CATEGORY,
          demoTaxPercent: DEMO_TAX_PERCENT,
          note: "Sample demo inventory only — replace with confirmed hotel room numbers before launch.",
        },
      },
      create: {
        id: "demo-audit-seed-init",
        actorUserId: adminUserId,
        entityType: "System",
        entityId: "seed",
        action: "DEMO_SEED_INITIALIZED",
        metadata: {
          isDemoSeed: true,
          roomCategoriesCount: ROOM_CATEGORIES.length,
          demoRoomsCount: DEMO_INVENTORY_PLAN.length * DEMO_ROOMS_PER_CATEGORY,
          demoTaxPercent: DEMO_TAX_PERCENT,
          note: "Sample demo inventory only — replace with confirmed hotel room numbers before launch.",
        },
      },
    });

    console.log("Seed completed successfully:");
    console.log(`- Room Categories (verified): ${ROOM_CATEGORIES.length}`);
    console.log(
      `- Physical Rooms (DEMO ONLY): ${
        DEMO_INVENTORY_PLAN.length * DEMO_ROOMS_PER_CATEGORY
      } (${DEMO_ROOMS_PER_CATEGORY} per category, prefixed DEMO-*)`
    );
    console.log(`- Demo Staff Users: ${demoStaffDefinitions.length}`);
    console.log(`- Demo Guests: ${demoGuests.length}`);
    console.log(`- Demo Reservations: ${demoReservations.length}`);
    console.log(`- Demo Payments: ${demoPayments.length}`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Error while seeding database:", err);
  process.exit(1);
});
