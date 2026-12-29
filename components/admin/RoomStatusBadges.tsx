import type { HousekeepingStatus } from "@/lib/generated/prisma/enums";
import {
  HOUSEKEEPING_STATUS_LABELS,
  OPERATIONAL_STATUS_LABELS,
  type RoomOperationalStatus,
} from "@/lib/admin/room-status";

const OPERATIONAL_STYLES: Record<RoomOperationalStatus, string> = {
  AVAILABLE: "bg-[#E6EFE8] text-[#224B2E] border-[#224B2E]/25",
  OCCUPIED: "bg-walnut-footer text-ivory-text border-walnut-footer",
  RESERVED: "bg-taupe-active text-ink border-bronze/45",
  DIRTY: "bg-[#FBF1DF] text-[#7A4E10] border-[#B47A24]/35",
  CLEANING: "bg-[#EAEFF7] text-[#24436B] border-[#24436B]/25",
  INSPECTING: "bg-[#F2ECF8] text-[#4C3268] border-[#4C3268]/25",
  OUT_OF_ORDER: "bg-[#F7E6E4] text-[#7D2B22] border-[#7D2B22]/30",
  INACTIVE: "bg-sand text-muted border-ink/20",
};

const HOUSEKEEPING_STYLES: Record<HousekeepingStatus, string> = {
  CLEAN: "bg-[#E6EFE8] text-[#224B2E] border-[#224B2E]/20",
  DIRTY: "bg-[#FBF1DF] text-[#7A4E10] border-[#B47A24]/30",
  CLEANING: "bg-[#EAEFF7] text-[#24436B] border-[#24436B]/25",
  INSPECTING: "bg-[#F2ECF8] text-[#4C3268] border-[#4C3268]/25",
  OUT_OF_ORDER: "bg-[#F7E6E4] text-[#7D2B22] border-[#7D2B22]/25",
};

export function OperationalStatusBadge({
  status,
}: {
  status: RoomOperationalStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${OPERATIONAL_STYLES[status]}`}
    >
      {OPERATIONAL_STATUS_LABELS[status]}
    </span>
  );
}

export function HousekeepingStatusBadge({
  status,
}: {
  status: HousekeepingStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${HOUSEKEEPING_STYLES[status]}`}
    >
      {HOUSEKEEPING_STATUS_LABELS[status]}
    </span>
  );
}
