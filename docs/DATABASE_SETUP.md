# Five Arrowz Hotel — Database Setup Guide (PostgreSQL + Prisma 7)

This guide covers setting up PostgreSQL, configuring environment variables, running Prisma migrations, seeding demo data, and transitioning safely from demo inventory to real Five Arrowz Hotel inventory.

---

## 1. PostgreSQL Setup

Choose either a local PostgreSQL installation or a hosted PostgreSQL provider.

### Option A — Local PostgreSQL (Windows / macOS / Linux)
1. Install PostgreSQL 16+ (via the official [PostgreSQL installer](https://www.postgresql.org/download/) or Docker):
   ```bash
   # Docker quick-start alternative
   docker run --name five-arrowz-pg \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=postgres \
     -e POSTGRES_DB=five_arrowz_hotel \
     -p 5432:5432 \
     -d postgres:16-alpine
   ```
2. If using a native PostgreSQL install, create the database:
   ```sql
   CREATE DATABASE five_arrowz_hotel;
   ```
3. Your connection URL will look like:
   ```text
   postgresql://postgres:YOUR_PASSWORD@localhost:5432/five_arrowz_hotel?schema=public
   ```

### Option B — Hosted PostgreSQL (Neon or Supabase)
- **Neon:** Create a project at [neon.tech](https://neon.tech). Copy the **Pooled** connection string for `DATABASE_URL` and the **Direct** (non-pooled) connection string for `DIRECT_URL`.
- **Supabase:** Create a project at [supabase.com](https://supabase.com) → **Project Settings → Database → Connection string**. Use the **Transaction Pooler (port 6543)** URI for `DATABASE_URL` and the **Direct / Session (port 5432)** URI for `DIRECT_URL`.

---

## 2. Environment Configuration

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your actual values in `.env.local`:
   - `DATABASE_URL` — Primary PostgreSQL connection URL used at runtime by `lib/prisma.ts`.
   - `DIRECT_URL` — Direct PostgreSQL connection URL used by `prisma.config.ts` for schema migrations (for local Postgres, set it identical to `DATABASE_URL`).
   - `NEXT_PUBLIC_SITE_URL` — Base URL of the site (e.g., `http://localhost:3000` locally).
   - *(Optional, local dev only)* `DEMO_STAFF_PASSWORD` — Overrides the default local password hashed by `prisma/seed.ts`.

> **Security:** `.env.local` is ignored by `.gitignore`. Never commit credentials or real connection strings to Git.

---

## 3. Prisma Installation & Client Generation

Prisma 7 (`prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`) is already listed in `package.json`.

After `npm install` (which also runs `postinstall` → `prisma generate`), you can validate and regenerate the client anytime:

```bash
npm run db:validate
npm run db:generate
```

- Prisma 7 config lives in `prisma.config.ts` and loads `.env.local` then `.env`.
- Generated TypeScript client files output to `lib/generated/prisma/` (gitignored).
- Runtime database access uses the hot-reload-safe singleton in `lib/prisma.ts` powered by `@prisma/adapter-pg` and `pg.Pool`.

---

## 4. Running Migrations

An initial SQL migration (`prisma/migrations/20261225000000_init/migration.sql`) is already prepared, including tables, enums, composite indexes, foreign keys, and PostgreSQL `CHECK` constraints (`checkOutDate > checkInDate`, non-negative integer paise, positive adult count).

- **Local development (applies existing migrations & creates new ones when schema changes):**
  ```bash
  npm run db:migrate
  ```
- **Production / CI (applies committed migrations cleanly without prompting):**
  ```bash
  npm run db:migrate:deploy
  ```

---

## 5. Running the Demo Seed Script

Once migrations have been applied to your PostgreSQL database, populate verified room categories and clearly labelled demo records:

```bash
npm run db:seed
```

The seed script (`prisma/seed.ts`) is **idempotent** (safe to run multiple times without creating duplicate rows). It seeds:
- **5 Verified Room Categories** from `lib/hotel-data.ts` (`Arrowz Classic` ₹3,999 through `Arrowz Royal Suite` ₹7,499; extra person ₹999), stored as integer paise (`399900`–`749900`, `99900`).
- **20 Demo Physical Rooms** (`DEMO-101` through `DEMO-504`, 4 per category, flagged `isDemoInventory: true`).
- **4 Demo Staff Users** (`admin@demo.fivearrowz.local`, `manager@demo.fivearrowz.local`, `reception@demo.fivearrowz.local`, `housekeeping@demo.fivearrowz.local`) with salted `bcryptjs` password hashes.
- **5 Fictional Demo Guests** (synthetic names/phones, zero real identity numbers).
- **6 Demo Reservations** across `CHECKED_IN`, `CONFIRMED`, `CHECKED_OUT`, `PENDING_PAYMENT`, and `CANCELLED` statuses.
- **5 Demo Payments** (`RAZORPAY`, `CASH`, `UPI_DESK`) and an initial `AuditLog` entry.
- **1 `HotelSetting` Singleton** (`id = "default"`) with verified hotel contact details and clearly flagged unverified demo placeholders (`defaultTaxPercent: 12.00`, `isTaxSettingDemo: true`, `isCancellationPolicyDemo: true`).

Inspect seeded data visually with:
```bash
npm run db:studio
```

---

## 6. Resetting Local Demo Data Safely

> **Warning:** Only run reset commands against a **local/development** database — never against production.

To wipe and rebuild the local database from scratch (re-applying all migrations and re-running `prisma/seed.ts`):

```bash
npx prisma migrate reset
```

---

## 7. Switching from Demo Inventory to Actual Hotel Inventory

Demo records are intentionally isolated so they can be replaced cleanly once Five Arrowz Hotel confirms real room numbers, GST rates, and policies:

1. **Before going live**, remove demo reservations/payments/guests/rooms (or start with a fresh production database where `npm run db:migrate:deploy` runs without seeding demo bookings/guests):
   - Demo physical rooms are flagged `isDemoInventory = true` and prefixed `DEMO-*`.
   - Demo reservations use booking codes prefixed `FAH-DEMO-*`.
   - Demo guests use IDs prefixed `demo-guest-*`.
   - Demo staff use `@demo.fivearrowz.local` emails — disable or delete them and create real staff accounts with strong production passwords.
2. **Confirm & update real hotel settings** in `HotelSetting` (`id = "default"`):
   - Set confirmed GST/tax rate and flip `isTaxSettingDemo = false`.
   - Set approved cancellation policy text and flip `isCancellationPolicyDemo = false`.
   - Verify `bookingHoldMinutes`, check-in/check-out times, and `extraPersonTariffPaise`.
3. **Enter real room inventory** (either via the Phase 3 `/admin/rooms` CMS screen or a dedicated production seed script) with `isDemoInventory = false`, actual room numbers, floors, and confirmed `maxOccupancy` per category.

---

## 8. How This Schema Supports the Future Booking Engine & CMS

- **Double-Booking Prevention (Phase 3):**
  - Composite indexes on `Reservation(roomCategoryId, status, checkInDate, checkOutDate)`, `Reservation(assignedRoomId, status, checkInDate, checkOutDate)`, and `Reservation(status, holdExpiresAt)` enable fast, transactional overlap checks inside PostgreSQL transactions (`SERIALIZABLE` or row/advisory locks).
  - `holdExpiresAt` supports automatic expiration of unpaid `PENDING_PAYMENT` holds so abandoned checkouts never permanently lock room inventory.
  - Database `CHECK` constraints guarantee `checkOutDate > checkInDate`, `adults >= 1`, and non-negative monetary values at the storage layer.
- **Server-Side Pricing & Razorpay Test Mode (Phase 4):**
  - All tariffs and payment amounts are stored as **integer paise** (`baseTariffPaise`, `subtotalPaise`, `taxPaise`, `totalPaise`, `amountPaise`), matching Razorpay's exact subunit format with zero floating-point rounding drift.
  - Unique constraints on `Payment.razorpayOrderId` and `Payment.razorpayPaymentId` enforce idempotency between client verification and Razorpay webhooks.
- **Hotel CMS, Operations & Accountability (Phases 2, 5, 6):**
  - `Room.housekeepingStatus` (`CLEAN`, `DIRTY`, `INSPECTING`, `OUT_OF_ORDER`) integrates front-desk room assignment with housekeeping readiness.
  - `Reservation.source` (`ONLINE`, `WALK_IN`, `PHONE`, `WHATSAPP`) and `Payment.provider` (`RAZORPAY`, `CASH`, `CARD_POS`, `UPI_DESK`) unify online and walk-in/desk workflows in one ledger.
  - `StaffUser.role` (`SUPER_ADMIN`, `MANAGER`, `RECEPTIONIST`, `HOUSEKEEPING`) powers RBAC, while `AuditLog` tracks every sensitive mutation with actor attribution and JSON metadata.
  - `onDelete: Restrict` on `RoomCategory → Room/Reservation`, `Guest → Reservation`, and `Reservation → Payment` prevents accidental deletion of financial or stay history.
