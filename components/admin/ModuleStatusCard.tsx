import Link from "next/link";
import { ArrowLeft, Clock3, ShieldAlert } from "lucide-react";
import { ROLE_LABELS, type AdminNavItem } from "@/lib/auth/permissions";
import type { StaffRole } from "@/lib/generated/prisma/enums";

interface ModuleStatusCardProps {
  mode: "upcoming" | "forbidden";
  moduleItem: AdminNavItem;
  userRole: StaffRole;
}

export function ModuleStatusCard({
  mode,
  moduleItem,
  userRole,
}: ModuleStatusCardProps) {
  const isForbidden = mode === "forbidden";

  return (
    <div className="max-w-2xl rounded-[6px] border border-ink/14 bg-paper p-7 sm:p-9 space-y-5">
      <div className="inline-flex items-center gap-2 rounded-[4px] border border-ink/15 bg-sand/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
        {isForbidden ? (
          <>
            <ShieldAlert className="h-3.5 w-3.5 text-[#8C3B2B]" strokeWidth={2} />
            <span>Access Restricted (403)</span>
          </>
        ) : (
          <>
            <Clock3 className="h-3.5 w-3.5 text-bronze" strokeWidth={2} />
            <span>Upcoming Module · {moduleItem.plannedPhase}</span>
          </>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="font-editorial text-3xl font-medium text-ink">
          {isForbidden
            ? `You do not have access to ${moduleItem.label}`
            : moduleItem.label}
        </h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          {isForbidden
            ? `Your current role (${ROLE_LABELS[userRole]}) is not permitted to open the ${moduleItem.label} module under Five Arrowz Hotel's least-privilege access policy.`
            : `${moduleItem.description} This module is scheduled for ${moduleItem.plannedPhase} and intentionally has no placeholder actions enabled in Phase 2.`}
        </p>
      </div>

      <div className="pt-2">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-4 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-walnut-btn-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
