import {
  AlertTriangle,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  DoorClosed,
  DoorOpen,
  Lock,
  Sparkles,
} from "lucide-react";
import type { DashboardMetricsData } from "@/lib/admin/dashboard";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { AuthenticatedStaff } from "@/lib/auth/session";
import { formatPaiseInr } from "@/lib/money";
import type { ReservationStatus } from "@/lib/generated/prisma/enums";

interface DashboardViewProps {
  data: DashboardMetricsData;
  user: AuthenticatedStaff;
}

const STATUS_BADGE_STYLES: Record<ReservationStatus, string> = {
  CONFIRMED: "bg-[#E6EFE8] text-[#224B2E] border-[#224B2E]/20",
  CHECKED_IN: "bg-taupe-active text-ink border-bronze/40",
  CHECKED_OUT: "bg-sand text-ink-muted border-ink/15",
  PENDING_PAYMENT: "bg-[#FBF1DF] text-[#7A4E10] border-[#B47A24]/30",
  CANCELLED: "bg-[#F7E6E4] text-[#7D2B22] border-[#7D2B22]/20",
  NO_SHOW: "bg-[#F7E6E4] text-[#7D2B22] border-[#7D2B22]/20",
  EXPIRED: "bg-sand/70 text-muted border-ink/15",
};

function formatStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function DashboardView({ data, user }: DashboardViewProps) {
  const { kpis, housekeepingBreakdown, categories, recentReservations, environment } =
    data;

  const canViewFinancials = kpis.pendingPaymentsCount !== null;

  return (
    <div className="space-y-7">
      {/* Explicit DEMO / DEVELOPMENT Environment Banner */}
      {environment.isDemoEnvironment && (
        <section
          aria-label="Environment Notice"
          className="rounded-[6px] border border-bronze/45 bg-sand/75 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="h-4 w-4 text-walnut-btn shrink-0 mt-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
            <div className="text-xs sm:text-[13px] leading-relaxed text-ink">
              <p className="font-semibold">
                DEMO / DEVELOPMENT ENVIRONMENT — Neon branch:{" "}
                <span className="font-mono">{environment.neonBranch}</span>
              </p>
              <p className="text-ink-muted mt-0.5">
                All room numbers ({environment.demoRoomCount} demo units), guest
                records, tax placeholder, and reservations shown below come from
                seeded development data and do not represent live hotel
                operations.
              </p>
            </div>
          </div>

          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-walnut-btn shrink-0 self-start sm:self-center">
            Snapshot: {data.asOfDateIso} (UTC)
          </span>
        </section>
      )}

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            {environment.hotelName} · {ROLE_LABELS[user.role]} View
          </p>
          <h2 className="font-editorial text-3xl sm:text-[34px] font-medium text-ink leading-tight mt-0.5">
            Property Operations Overview
          </h2>
        </div>
        <p className="text-xs text-muted">
          Live figures queried directly from Neon PostgreSQL ({environment.neonBranch})
        </p>
      </div>

      {/* 7 Live KPI Cards */}
      <section aria-label="Key Operational Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Rooms */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Total Rooms
              </span>
              <BedDouble className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.totalRooms}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              {kpis.activeRooms} active · {kpis.outOfOrderRooms} out of order (demo)
            </p>
          </div>

          {/* 2. Available Rooms */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Available Rooms
              </span>
              <CheckCircle2 className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.availableRooms}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Inspected &amp; clean rooms ready for immediate check-in
              {kpis.reservedRooms > 0 ? ` (${kpis.reservedRooms} reserved today)` : ""}
            </p>
          </div>

          {/* 3. Occupied Rooms */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Occupied Rooms
              </span>
              <DoorClosed className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.occupiedRooms}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Assigned rooms with CHECKED_IN status
            </p>
          </div>

          {/* 4. Active Reservations */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Active Reservations
              </span>
              <CalendarCheck className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.activeReservations}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Pending payment, confirmed &amp; checked-in
            </p>
          </div>

          {/* 5. Today's Check-ins */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Today&apos;s Check-ins
              </span>
              <DoorOpen className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.todaysCheckIns}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Scheduled arrivals for {data.asOfDateIso}
            </p>
          </div>

          {/* 6. Today's Check-outs */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Today&apos;s Check-outs
              </span>
              <Clock className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            </div>
            <p className="mt-3 font-editorial text-4xl font-medium text-ink tabular-nums">
              {kpis.todaysCheckOuts}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Scheduled departures for {data.asOfDateIso}
            </p>
          </div>

          {/* 7. Pending Payments (RBAC-protected for financial roles) */}
          <div className="rounded-[6px] border border-ink/12 bg-paper p-5 sm:col-span-2">
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Pending Payments
              </span>
              {canViewFinancials ? (
                <CreditCard className="h-4 w-4 text-bronze" strokeWidth={1.85} />
              ) : (
                <Lock className="h-4 w-4 text-muted" strokeWidth={1.85} />
              )}
            </div>

            {canViewFinancials ? (
              <>
                <div className="mt-3 flex items-baseline gap-3 flex-wrap">
                  <p className="font-editorial text-4xl font-medium text-ink tabular-nums">
                    {kpis.pendingPaymentsCount}
                  </p>
                  <span className="text-sm font-semibold text-walnut-btn tabular-nums">
                    {formatPaiseInr(kpis.pendingPaymentsAmountPaise ?? 0)} pending
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  Payment records currently in CREATED or AUTHORIZED state
                </p>
              </>
            ) : (
              <div className="mt-3">
                <p className="text-sm font-semibold text-ink">
                  Restricted for {ROLE_LABELS[user.role]}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Payment totals are accessible to Reception, Management, and Super Admin roles only.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Housekeeping Status Summary */}
      <section
        aria-label="Housekeeping Readiness"
        className="rounded-[6px] border border-ink/12 bg-paper p-5"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-bronze" strokeWidth={1.85} />
            <h3 className="font-editorial text-xl font-medium text-ink">
              Housekeeping Status Breakdown
            </h3>
          </div>
          <span className="text-xs text-muted">
            {kpis.totalRooms} demo rooms tracked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-[5px] border border-ink/10 bg-cream/65 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Clean
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
              {housekeepingBreakdown.clean}
            </p>
          </div>
          <div className="rounded-[5px] border border-ink/10 bg-cream/65 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Dirty
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
              {housekeepingBreakdown.dirty}
            </p>
          </div>
          <div className="rounded-[5px] border border-ink/10 bg-cream/65 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Cleaning
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
              {housekeepingBreakdown.cleaning}
            </p>
          </div>
          <div className="rounded-[5px] border border-ink/10 bg-cream/65 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Inspecting
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
              {housekeepingBreakdown.inspecting}
            </p>
          </div>
          <div className="rounded-[5px] border border-ink/10 bg-cream/65 px-4 py-3 col-span-2 sm:col-span-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Out of Order
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
              {housekeepingBreakdown.outOfOrder}
            </p>
          </div>
        </div>
      </section>

      {/* Room Categories Snapshot Table */}
      <section
        aria-label="Room Categories Inventory"
        className="rounded-[6px] border border-ink/12 bg-paper overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-editorial text-xl font-medium text-ink">
              Room Categories &amp; Demo Inventory
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Verified base tariffs paired with sample physical room units (replaceable in Phase 3)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-sand/45 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-4">Base Tariff</th>
                <th className="py-3 px-4">Extra Person</th>
                <th className="py-3 px-4 text-right">Demo Units</th>
                <th className="py-3 px-4 text-right">Clean</th>
                <th className="py-3 px-4 text-right">Dirty / Insp.</th>
                <th className="py-3 px-5 text-right">Out of Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-cream/60 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-ink whitespace-nowrap">
                    {cat.name}
                  </td>
                  <td className="py-3.5 px-4 text-ink tabular-nums whitespace-nowrap">
                    {formatPaiseInr(cat.baseTariffPaise)}
                  </td>
                  <td className="py-3.5 px-4 text-muted tabular-nums whitespace-nowrap">
                    {formatPaiseInr(cat.extraPersonTariffPaise)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-ink tabular-nums">
                    {cat.totalRooms}
                  </td>
                  <td className="py-3.5 px-4 text-right text-ink tabular-nums">
                    {cat.cleanRooms}
                  </td>
                  <td className="py-3.5 px-4 text-right text-muted tabular-nums">
                    {cat.dirtyRooms + cat.cleaningRooms + cat.inspectingRooms}
                  </td>
                  <td className="py-3.5 px-5 text-right text-muted tabular-nums">
                    {cat.outOfOrderRooms}
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 px-5 text-center text-sm text-muted">
                    No active room categories found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Reservations Table */}
      <section
        aria-label="Recent Reservations"
        className="rounded-[6px] border border-ink/12 bg-paper overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-editorial text-xl font-medium text-ink">
              Recent Demo Reservations
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Latest reservation records from Neon dev (full CRUD management opens in Phase 5)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-sand/45 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                <th className="py-3 px-5">Booking Code</th>
                <th className="py-3 px-4">Guest</th>
                <th className="py-3 px-4">Category / Room</th>
                <th className="py-3 px-4">Stay Dates</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
                {canViewFinancials && (
                  <th className="py-3 px-5 text-right">Total</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {recentReservations.map((res) => (
                <tr key={res.id} className="hover:bg-cream/60 transition-colors">
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-ink whitespace-nowrap">
                    {res.bookingCode}
                  </td>
                  <td className="py-3.5 px-4 text-ink whitespace-nowrap">
                    {res.guestName}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-medium text-ink">{res.categoryName}</span>
                    {res.assignedRoomNumber && (
                      <span className="ml-2 text-xs font-mono text-muted">
                        ({res.assignedRoomNumber})
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                    {res.checkInDate} → {res.checkOutDate}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-muted whitespace-nowrap">
                    {formatStatusLabel(res.source)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLES[res.status]}`}
                    >
                      {formatStatusLabel(res.status)}
                    </span>
                  </td>
                  {canViewFinancials && (
                    <td className="py-3.5 px-5 text-right font-semibold text-ink tabular-nums whitespace-nowrap">
                      {res.totalPaise !== null
                        ? formatPaiseInr(res.totalPaise)
                        : "—"}
                    </td>
                  )}
                </tr>
              ))}
              {recentReservations.length === 0 && (
                <tr>
                  <td
                    colSpan={canViewFinancials ? 7 : 6}
                    className="py-8 px-5 text-center text-sm text-muted"
                  >
                    No reservations found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
