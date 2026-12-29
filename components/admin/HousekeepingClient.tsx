"use client";

import { useCallback, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import type { HousekeepingStatus } from "@/lib/generated/prisma/enums";
import type { RoomListItem, RoomsListResponse } from "@/lib/admin/rooms";
import { HOUSEKEEPING_STATUS_LABELS } from "@/lib/admin/room-status";
import {
  HousekeepingStatusBadge,
  OperationalStatusBadge,
} from "@/components/admin/RoomStatusBadges";

interface HousekeepingClientProps {
  initialData: RoomsListResponse;
  canUpdateHousekeeping: boolean;
  canManageOutOfOrder: boolean;
}

type QueueTab =
  | "ATTENTION"
  | "DIRTY"
  | "CLEANING"
  | "INSPECTING"
  | "CLEAN"
  | "OUT_OF_ORDER"
  | "ALL";

export function HousekeepingClient({
  initialData,
  canUpdateHousekeeping,
  canManageOutOfOrder,
}: HousekeepingClientProps) {
  const [data, setData] = useState<RoomsListResponse>(initialData);
  const [tab, setTab] = useState<QueueTab>("ATTENTION");
  const [loading, setLoading] = useState(false);
  const [busyRoomId, setBusyRoomId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/rooms?pageSize=100&sortBy=roomNumber", {
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as
        | (RoomsListResponse & { error?: string })
        | null;
      if (!res.ok || !json) {
        setError(json?.error || "Unable to refresh housekeeping queue.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while refreshing housekeeping board.");
    } finally {
      setLoading(false);
    }
  }, []);

  const transitionStatus = async (
    room: RoomListItem,
    nextStatus: HousekeepingStatus
  ) => {
    if (busyRoomId) return;
    setBusyRoomId(room.id);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/rooms/${room.id}/housekeeping`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ housekeepingStatus: nextStatus }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setError(json?.error || "Unable to update housekeeping status.");
        return;
      }

      setFeedback(
        `Room ${room.roomNumber} updated to ${HOUSEKEEPING_STATUS_LABELS[nextStatus]}.`
      );
      await refresh();
    } catch {
      setError("Network error while updating housekeeping status.");
    } finally {
      setBusyRoomId(null);
    }
  };

  const activeRooms = data.rooms.filter((r) => r.isActive);
  const attentionCount =
    data.counts.dirty + data.counts.cleaning + data.counts.inspecting;

  const visibleRooms = activeRooms.filter((room) => {
    if (tab === "ATTENTION") {
      return (
        room.housekeepingStatus === "DIRTY" ||
        room.housekeepingStatus === "CLEANING" ||
        room.housekeepingStatus === "INSPECTING"
      );
    }
    if (tab === "ALL") return true;
    return room.housekeepingStatus === tab;
  });

  const renderPrimaryActions = (room: RoomListItem) => {
    if (!canUpdateHousekeeping) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] text-muted">
          <Lock className="h-3 w-3" /> Read-only
        </span>
      );
    }

    if (room.isOccupied) {
      return (
        <span className="text-[11px] font-medium text-muted">
          Occupied — turnover locked until check-out
        </span>
      );
    }

    const busy = busyRoomId === room.id;

    switch (room.housekeepingStatus) {
      case "DIRTY":
        return (
          <button
            type="button"
            disabled={busy}
            onClick={() => void transitionStatus(room, "CLEANING")}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-walnut-btn px-3.5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover disabled:opacity-50 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{busy ? "Updating..." : "Start Cleaning"}</span>
          </button>
        );
      case "CLEANING":
        return (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void transitionStatus(room, "INSPECTING")}
              className="inline-flex items-center gap-1.5 rounded-[5px] bg-walnut-btn px-3.5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{busy ? "Updating..." : "Mark Cleaning Complete"}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void transitionStatus(room, "DIRTY")}
              className="inline-flex items-center gap-1 rounded-[5px] border border-ink/20 px-3 py-2 text-xs font-semibold text-ink hover:bg-sand/60 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>Back to Dirty</span>
            </button>
          </div>
        );
      case "INSPECTING":
        return (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void transitionStatus(room, "CLEAN")}
              className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#224B2E] px-3.5 py-2 text-xs font-semibold text-cream hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{busy ? "Updating..." : "Mark Inspected & Ready"}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void transitionStatus(room, "DIRTY")}
              className="inline-flex items-center gap-1 rounded-[5px] border border-ink/20 px-3 py-2 text-xs font-semibold text-ink hover:bg-sand/60 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>Needs Re-clean</span>
            </button>
          </div>
        );
      case "CLEAN":
        return (
          <button
            type="button"
            disabled={busy}
            onClick={() => void transitionStatus(room, "DIRTY")}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-ink/20 bg-cream px-3 py-2 text-xs font-semibold text-ink hover:bg-sand/70 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>{busy ? "Updating..." : "Flag as Dirty"}</span>
          </button>
        );
      case "OUT_OF_ORDER":
        return canManageOutOfOrder ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void transitionStatus(room, "DIRTY")}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#224B2E]/35 bg-[#E6EFE8] px-3.5 py-2 text-xs font-semibold text-[#224B2E] hover:opacity-85 disabled:opacity-50 cursor-pointer"
          >
            <Wrench className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>{busy ? "Restoring..." : "Restore to Dirty"}</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7D2B22]">
            <Lock className="h-3 w-3" /> Management release required
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-ink">
            Housekeeping Operations
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Workflow: Dirty → Cleaning → Pending Inspection → Inspected &amp; Ready
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-[5px] border border-ink/20 bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-sand/60 disabled:opacity-50 cursor-pointer w-fit"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            strokeWidth={1.9}
          />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Queue Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["ATTENTION", "Needs Attention", attentionCount],
            ["DIRTY", "Dirty", data.counts.dirty],
            ["CLEANING", "Cleaning", data.counts.cleaning],
            ["INSPECTING", "Pending Inspection", data.counts.inspecting],
            ["CLEAN", "Inspected & Ready", data.counts.available + data.counts.reserved + data.counts.occupied],
            ["OUT_OF_ORDER", "Out of Order", data.counts.outOfOrder],
            ["ALL", "All Active", activeRooms.length],
          ] as Array<[QueueTab, string, number]>
        ).map(([key, label, count]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 rounded-[5px] border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "border-walnut-btn bg-walnut-btn text-cream"
                  : "border-ink/14 bg-paper text-ink hover:bg-sand/60"
              }`}
            >
              <span>{label}</span>
              <span
                className={`rounded-[3px] px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                  active ? "bg-ivory-text/15 text-cream" : "bg-sand text-ink"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[5px] border border-[#224B2E]/25 bg-[#E6EFE8] px-4 py-2.5 text-xs font-medium text-[#224B2E]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss"
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-[5px] border border-[#8C3B2B]/30 bg-[#F7E6E4] px-4 py-2.5 text-xs font-medium text-[#7D2B22]"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2} />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss"
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Room Cards Grid */}
      {visibleRooms.length === 0 ? (
        <div className="rounded-[6px] border border-ink/12 bg-paper p-8 text-center text-sm text-muted">
          No rooms currently in this housekeeping queue.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleRooms.map((room) => (
            <article
              key={room.id}
              className="rounded-[6px] border border-ink/12 bg-paper p-4.5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-mono text-base font-semibold text-ink">
                      {room.roomNumber}
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      {room.categoryName}
                      {room.floor ? ` · ${room.floor}` : ""}
                    </p>
                  </div>
                  <OperationalStatusBadge status={room.operationalStatus} />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] font-medium text-muted">
                    Housekeeping:
                  </span>
                  <HousekeepingStatusBadge status={room.housekeepingStatus} />
                </div>
              </div>

              <div className="border-t border-ink/10 pt-3">
                {renderPrimaryActions(room)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
