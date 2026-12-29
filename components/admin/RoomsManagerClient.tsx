"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Power,
  RefreshCw,
  Search,
  Wrench,
  X,
} from "lucide-react";
import type { HousekeepingStatus } from "@/lib/generated/prisma/enums";
import type {
  RoomListItem,
  RoomsListResponse,
} from "@/lib/admin/rooms";
import {
  HOUSEKEEPING_STATUS_LABELS,
  OPERATIONAL_STATUS_LABELS,
  type RoomOperationalStatus,
} from "@/lib/admin/room-status";
import { formatPaiseInr } from "@/lib/money";
import {
  HousekeepingStatusBadge,
  OperationalStatusBadge,
} from "@/components/admin/RoomStatusBadges";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RoomsManagerClientProps {
  initialData: RoomsListResponse;
  canManageInventory: boolean;
  canUpdateHousekeeping: boolean;
  canViewTariffs: boolean;
}

type ConfirmAction =
  | { type: "deactivate"; room: RoomListItem }
  | { type: "activate"; room: RoomListItem }
  | { type: "out_of_order"; room: RoomListItem }
  | { type: "restore"; room: RoomListItem };

const OPERATIONAL_FILTER_OPTIONS: ReadonlyArray<{
  value: RoomOperationalStatus | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "All Statuses" },
  { value: "AVAILABLE", label: "Available" },
  { value: "OCCUPIED", label: "Occupied" },
  { value: "RESERVED", label: "Reserved" },
  { value: "DIRTY", label: "Dirty" },
  { value: "CLEANING", label: "Cleaning" },
  { value: "INSPECTING", label: "Inspecting" },
  { value: "OUT_OF_ORDER", label: "Out of Order" },
  { value: "INACTIVE", label: "Inactive" },
];

const HOUSEKEEPING_FILTER_OPTIONS: ReadonlyArray<{
  value: HousekeepingStatus | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "All Housekeeping" },
  { value: "CLEAN", label: "Inspected & Clean" },
  { value: "DIRTY", label: "Dirty" },
  { value: "CLEANING", label: "Cleaning" },
  { value: "INSPECTING", label: "Pending Inspection" },
  { value: "OUT_OF_ORDER", label: "Out of Order" },
];

export function RoomsManagerClient({
  initialData,
  canManageInventory,
  canUpdateHousekeeping,
  canViewTariffs,
}: RoomsManagerClientProps) {
  const [data, setData] = useState<RoomsListResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<RoomOperationalStatus | "ALL">("ALL");
  const [hkFilter, setHkFilter] = useState<HousekeepingStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"roomNumber" | "category">("roomNumber");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomListItem | null>(null);
  const [roomNumber, setRoomNumber] = useState("");
  const [floor, setFloor] = useState("");
  const [formCategoryId, setFormCategoryId] = useState(
    initialData.categories[0]?.id ?? ""
  );
  const [formHkStatus, setFormHkStatus] = useState<HousekeepingStatus>("CLEAN");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Confirmation dialog state
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmReason, setConfirmReason] = useState("");
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [updatingRoomId, setUpdatingRoomId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        categoryId,
        status: statusFilter,
        housekeepingStatus: hkFilter,
        sortBy,
        sortDir,
        page: String(page),
        pageSize: "25",
      });
      if (debouncedSearch.trim()) qs.set("search", debouncedSearch.trim());

      const res = await fetch(`/api/admin/rooms?${qs.toString()}`, {
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as
        | (RoomsListResponse & { error?: string })
        | null;

      if (!res.ok || !json) {
        setError(json?.error || "Failed to load rooms from database.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading rooms. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [categoryId, statusFilter, hkFilter, sortBy, sortDir, page, debouncedSearch]);

  const [hasInitialized, setHasInitialized] = useState(false);
  useEffect(() => {
    if (!hasInitialized) {
      setHasInitialized(true);
      return;
    }
    void fetchRooms();
  }, [fetchRooms, hasInitialized]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setRoomNumber("");
    setFloor("");
    setFormCategoryId(data.categories[0]?.id ?? "");
    setFormHkStatus("CLEAN");
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (room: RoomListItem) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setFloor(room.floor ?? "");
    setFormCategoryId(room.categoryId);
    setFormHkStatus(room.housekeepingStatus);
    setFormError(null);
    setFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formSubmitting) return;
    setFormSubmitting(true);
    setFormError(null);
    setFeedback(null);

    try {
      const endpoint = editingRoom
        ? `/api/admin/rooms/${editingRoom.id}`
        : "/api/admin/rooms";
      const method = editingRoom ? "PATCH" : "POST";

      const payload = editingRoom
        ? {
            roomNumber: roomNumber.trim(),
            floor: floor.trim() || null,
            categoryId: formCategoryId,
          }
        : {
            roomNumber: roomNumber.trim(),
            floor: floor.trim() || null,
            categoryId: formCategoryId,
            housekeepingStatus: formHkStatus,
            isActive: true,
            isDemoInventory: true,
          };

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setFormError(json?.error || "Unable to save room details.");
        return;
      }

      setFormOpen(false);
      setFeedback(
        editingRoom
          ? `Room ${roomNumber.trim()} updated successfully.`
          : `Room ${roomNumber.trim()} added to demo inventory.`
      );
      await fetchRooms();
    } catch {
      setFormError("Network error while saving room. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmExecute = async () => {
    if (!confirmAction || confirmBusy) return;
    setConfirmBusy(true);
    setError(null);
    setFeedback(null);

    try {
      const { type, room } = confirmAction;
      const body: Record<string, unknown> = {};
      if (confirmReason.trim()) body.reason = confirmReason.trim();

      if (type === "deactivate") body.isActive = false;
      else if (type === "activate") body.isActive = true;
      else if (type === "out_of_order") body.housekeepingStatus = "OUT_OF_ORDER";
      else if (type === "restore") {
        body.housekeepingStatus = "DIRTY";
        body.isActive = true;
      }

      const res = await fetch(`/api/admin/rooms/${room.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setError(json?.error || "Action could not be completed.");
      } else {
        const messageMap: Record<ConfirmAction["type"], string> = {
          deactivate: `Room ${room.roomNumber} deactivated.`,
          activate: `Room ${room.roomNumber} reactivated.`,
          out_of_order: `Room ${room.roomNumber} marked Out of Order.`,
          restore: `Room ${room.roomNumber} restored and flagged Dirty for housekeeping inspection.`,
        };
        setFeedback(messageMap[type]);
        await fetchRooms();
      }
      setConfirmAction(null);
      setConfirmReason("");
    } catch {
      setError("Network error while updating room status.");
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleHousekeepingQuickChange = async (
    room: RoomListItem,
    nextStatus: HousekeepingStatus
  ) => {
    if (updatingRoomId) return;
    setUpdatingRoomId(room.id);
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
        setError(json?.error || "Failed to update housekeeping status.");
        return;
      }

      setFeedback(
        `Room ${room.roomNumber} housekeeping updated to ${HOUSEKEEPING_STATUS_LABELS[nextStatus]}.`
      );
      await fetchRooms();
    } catch {
      setError("Network error while updating housekeeping status.");
    } finally {
      setUpdatingRoomId(null);
    }
  };

  const toggleSort = (field: "roomNumber" | "category") => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategoryId("ALL");
    setStatusFilter("ALL");
    setHkFilter("ALL");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    categoryId !== "ALL" ||
    statusFilter !== "ALL" ||
    hkFilter !== "ALL";

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-ink">
            Rooms &amp; Inventory
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Live availability &amp; readiness as of {data.asOfDateIso} (UTC) ·
            Demo inventory on Neon dev
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void fetchRooms()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-ink/20 bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-sand/60 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              strokeWidth={1.9}
            />
            <span>Refresh</span>
          </button>

          {canManageInventory && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-[5px] bg-walnut-btn px-3.5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              <span>Add Room</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Status Summary Strip (Clickable Quick Filters) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {(
          [
            ["ALL", "All Rooms", data.counts.total],
            ["AVAILABLE", "Available", data.counts.available],
            ["OCCUPIED", "Occupied", data.counts.occupied],
            ["RESERVED", "Reserved", data.counts.reserved],
            ["DIRTY", "Dirty", data.counts.dirty],
            ["CLEANING", "Cleaning", data.counts.cleaning],
            ["INSPECTING", "Inspecting", data.counts.inspecting],
            ["OUT_OF_ORDER", "Out of Order", data.counts.outOfOrder],
          ] as Array<[RoomOperationalStatus | "ALL", string, number]>
        ).map(([key, label, count]) => {
          const active = statusFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setStatusFilter(key);
                setPage(1);
              }}
              className={`rounded-[5px] border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                active
                  ? "border-walnut-btn bg-walnut-btn text-cream"
                  : "border-ink/12 bg-paper text-ink hover:bg-sand/50"
              }`}
            >
              <p
                className={`text-[10px] font-semibold uppercase tracking-[0.08em] truncate ${
                  active ? "text-taupe-light" : "text-muted"
                }`}
              >
                {label}
              </p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">
                {count}
              </p>
            </button>
          );
        })}
      </div>

      {/* Feedback & Error Alerts */}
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
            aria-label="Dismiss notice"
            className="p-0.5 hover:opacity-75 cursor-pointer"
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
            aria-label="Dismiss error"
            className="p-0.5 hover:opacity-75 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Compact Filter Bar */}
      <div className="rounded-[6px] border border-ink/12 bg-paper p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            strokeWidth={1.85}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search room number or floor..."
            aria-label="Search by room number"
            className="w-full rounded-[5px] border border-ink/18 bg-cream/65 pl-9 pr-3 py-2 text-base sm:text-xs text-ink placeholder:text-muted/70 focus:border-walnut-btn focus:bg-paper focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by room category"
            className="w-full rounded-[5px] border border-ink/18 bg-cream/65 px-3 py-2 text-base sm:text-xs text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {data.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as RoomOperationalStatus | "ALL");
              setPage(1);
            }}
            aria-label="Filter by operational status"
            className="w-full rounded-[5px] border border-ink/18 bg-cream/65 px-3 py-2 text-base sm:text-xs text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
          >
            {OPERATIONAL_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={hkFilter}
            onChange={(e) => {
              setHkFilter(e.target.value as HousekeepingStatus | "ALL");
              setPage(1);
            }}
            aria-label="Filter by housekeeping status"
            className="w-full rounded-[5px] border border-ink/18 bg-cream/65 px-3 py-2 text-base sm:text-xs text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
          >
            {HOUSEKEEPING_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-1 flex justify-end">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-walnut-btn hover:underline cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block rounded-[6px] border border-ink/12 bg-paper overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-sand/45 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort("roomNumber")}
                    className="inline-flex items-center gap-1.5 hover:text-ink cursor-pointer"
                  >
                    <span>Room</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort("category")}
                    className="inline-flex items-center gap-1.5 hover:text-ink cursor-pointer"
                  >
                    <span>Category</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3 px-4">Floor</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4">Housekeeping</th>
                {canViewTariffs && <th className="py-3 px-4 text-right">Tariff</th>}
                {(canManageInventory || canUpdateHousekeeping) && (
                  <th className="py-3 px-4 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {loading && data.rooms.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-muted">
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                    Loading rooms...
                  </td>
                </tr>
              )}

              {!loading && data.rooms.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-sm text-muted">
                    No rooms match your current filters.
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="ml-2 font-semibold text-walnut-btn underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}

              {data.rooms.map((room) => (
                <tr
                  key={room.id}
                  className={`hover:bg-cream/60 transition-colors ${
                    !room.isActive ? "opacity-65" : ""
                  }`}
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">
                        {room.roomNumber}
                      </span>
                      {room.isDemoInventory && (
                        <span className="rounded-[3px] bg-sand px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                          Demo
                        </span>
                      )}
                    </div>
                    {room.activeBookingCode && (
                      <p className="text-[11px] font-mono text-muted mt-0.5">
                        Ref: {room.activeBookingCode}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-ink whitespace-nowrap">
                    {room.categoryName}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted whitespace-nowrap">
                    {room.floor || "—"}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <OperationalStatusBadge status={room.operationalStatus} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <HousekeepingStatusBadge status={room.housekeepingStatus} />
                  </td>
                  {canViewTariffs && (
                    <td className="py-3.5 px-4 text-right font-medium text-ink tabular-nums whitespace-nowrap">
                      {room.baseTariffPaise !== null
                        ? formatPaiseInr(room.baseTariffPaise)
                        : "—"}
                    </td>
                  )}
                  {(canManageInventory || canUpdateHousekeeping) && (
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {canUpdateHousekeeping &&
                          room.allowedHousekeepingTargets.length > 0 && (
                            <select
                              aria-label={`Update housekeeping status for ${room.roomNumber}`}
                              disabled={updatingRoomId === room.id}
                              value=""
                              onChange={(e) => {
                                const val = e.target.value as HousekeepingStatus;
                                if (val) void handleHousekeepingQuickChange(room, val);
                              }}
                              className="rounded-[4px] border border-ink/20 bg-cream px-2 py-1 text-[11px] font-medium text-ink cursor-pointer disabled:opacity-50"
                            >
                              <option value="">Set status…</option>
                              {room.allowedHousekeepingTargets.map((target) => (
                                <option key={target} value={target}>
                                  → {HOUSEKEEPING_STATUS_LABELS[target]}
                                </option>
                              ))}
                            </select>
                          )}

                        {canManageInventory && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(room)}
                              title="Edit room details"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-ink/18 text-ink hover:bg-sand/70 cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.85} />
                            </button>

                            {room.housekeepingStatus === "OUT_OF_ORDER" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({ type: "restore", room })
                                }
                                title="Restore from Out of Order"
                                className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-[#224B2E]/30 bg-[#E6EFE8] px-2 text-[11px] font-semibold text-[#224B2E] hover:opacity-85 cursor-pointer"
                              >
                                <Wrench className="h-3 w-3" strokeWidth={2} />
                                <span>Restore</span>
                              </button>
                            ) : (
                              !room.isOccupied &&
                              room.isActive && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({
                                      type: "out_of_order",
                                      room,
                                    })
                                  }
                                  title="Mark Out of Order"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-ink/18 text-ink-muted hover:border-[#7D2B22]/40 hover:text-[#7D2B22] cursor-pointer"
                                >
                                  <Wrench className="h-3.5 w-3.5" strokeWidth={1.85} />
                                </button>
                              )
                            )}

                            {!room.isOccupied && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    type: room.isActive
                                      ? "deactivate"
                                      : "activate",
                                    room,
                                  })
                                }
                                title={
                                  room.isActive
                                    ? "Deactivate room"
                                    : "Activate room"
                                }
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-[4px] border cursor-pointer ${
                                  room.isActive
                                    ? "border-ink/18 text-ink-muted hover:border-[#7D2B22]/40 hover:text-[#7D2B22]"
                                    : "border-[#224B2E]/30 bg-[#E6EFE8] text-[#224B2E]"
                                }`}
                              >
                                <Power className="h-3.5 w-3.5" strokeWidth={1.85} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Responsive Room Cards */}
      <div className="md:hidden space-y-3">
        {data.rooms.length === 0 ? (
          <div className="rounded-[6px] border border-ink/12 bg-paper p-6 text-center text-sm text-muted">
            No rooms match your filters.
          </div>
        ) : (
          data.rooms.map((room) => (
            <div
              key={room.id}
              className={`rounded-[6px] border border-ink/12 bg-paper p-4 space-y-3 ${
                !room.isActive ? "opacity-70" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {room.roomNumber}
                    </span>
                    {room.isDemoInventory && (
                      <span className="rounded-[3px] bg-sand px-1.5 py-0.5 text-[9.5px] font-semibold uppercase text-muted">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-ink-muted mt-0.5">
                    {room.categoryName}
                    {room.floor ? ` · ${room.floor}` : ""}
                  </p>
                </div>
                <OperationalStatusBadge status={room.operationalStatus} />
              </div>

              <div className="flex items-center justify-between text-xs border-t border-ink/10 pt-2.5">
                <HousekeepingStatusBadge status={room.housekeepingStatus} />
                {canViewTariffs && room.baseTariffPaise !== null && (
                  <span className="font-semibold text-ink tabular-nums">
                    {formatPaiseInr(room.baseTariffPaise)}
                  </span>
                )}
              </div>

              {(canManageInventory || canUpdateHousekeeping) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {canUpdateHousekeeping &&
                    room.allowedHousekeepingTargets.length > 0 && (
                      <select
                        aria-label={`Update housekeeping for ${room.roomNumber}`}
                        disabled={updatingRoomId === room.id}
                        value=""
                        onChange={(e) => {
                          const val = e.target.value as HousekeepingStatus;
                          if (val) void handleHousekeepingQuickChange(room, val);
                        }}
                        className="flex-1 min-w-[140px] rounded-[4px] border border-ink/20 bg-cream px-2.5 py-2 text-xs font-medium text-ink"
                      >
                        <option value="">Update housekeeping…</option>
                        {room.allowedHousekeepingTargets.map((target) => (
                          <option key={target} value={target}>
                            → {HOUSEKEEPING_STATUS_LABELS[target]}
                          </option>
                        ))}
                      </select>
                    )}

                  {canManageInventory && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(room)}
                        className="rounded-[4px] border border-ink/20 px-3 py-2 text-xs font-semibold text-ink cursor-pointer"
                      >
                        Edit
                      </button>
                      {room.housekeepingStatus === "OUT_OF_ORDER" ? (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({ type: "restore", room })
                          }
                          className="rounded-[4px] border border-[#224B2E]/30 bg-[#E6EFE8] px-3 py-2 text-xs font-semibold text-[#224B2E] cursor-pointer"
                        >
                          Restore
                        </button>
                      ) : (
                        !room.isOccupied &&
                        room.isActive && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ type: "out_of_order", room })
                            }
                            className="rounded-[4px] border border-ink/20 px-3 py-2 text-xs font-semibold text-[#7D2B22] cursor-pointer"
                          >
                            Out of Order
                          </button>
                        )
                      )}
                      {!room.isOccupied && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: room.isActive ? "deactivate" : "activate",
                              room,
                            })
                          }
                          className="rounded-[4px] border border-ink/20 px-3 py-2 text-xs font-semibold text-ink-muted cursor-pointer"
                        >
                          {room.isActive ? "Deactivate" : "Activate"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted">
        <p>
          Showing {data.rooms.length} of {data.totalFiltered} matching room(s) (
          {data.counts.total} total)
        </p>
        {data.totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-[4px] border border-ink/20 bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <span className="tabular-nums">
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              className="rounded-[4px] border border-ink/20 bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Room Modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader className="mb-4 pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
              Room Inventory
            </p>
            <DialogTitle>
              {editingRoom ? `Edit Room ${editingRoom.roomNumber}` : "Add New Room"}
            </DialogTitle>
            <DialogDescription>
              {editingRoom
                ? "Update room number, floor label, or category assignment."
                : "Add a physical room unit to the Neon dev inventory."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="room-number-input"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
              >
                Room Number *
              </label>
              <input
                id="room-number-input"
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g., DEMO-105 or 204"
                className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="room-category-select"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
              >
                Room Category *
              </label>
              <select
                id="room-category-select"
                required
                disabled={Boolean(editingRoom?.isOccupied)}
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none disabled:opacity-60"
              >
                {data.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {editingRoom?.isOccupied && (
                <p className="mt-1 text-[11px] text-muted">
                  Category cannot be changed while a guest is checked in.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="room-floor-input"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
              >
                Floor (Optional)
              </label>
              <input
                id="room-floor-input"
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="e.g., 2nd Floor"
                className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
              />
            </div>

            {!editingRoom && (
              <div>
                <label
                  htmlFor="room-hk-select"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
                >
                  Initial Housekeeping Status
                </label>
                <select
                  id="room-hk-select"
                  value={formHkStatus}
                  onChange={(e) =>
                    setFormHkStatus(e.target.value as HousekeepingStatus)
                  }
                  className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
                >
                  <option value="CLEAN">Inspected &amp; Clean</option>
                  <option value="DIRTY">Dirty</option>
                  <option value="CLEANING">Cleaning</option>
                  <option value="INSPECTING">Pending Inspection</option>
                  <option value="OUT_OF_ORDER">Out of Order</option>
                </select>
              </div>
            )}

            {formError && (
              <p
                role="alert"
                className="rounded-[5px] border border-[#8C3B2B]/30 bg-[#F7E6E4] px-3 py-2 text-xs font-medium text-[#7D2B22]"
              >
                {formError}
              </p>
            )}

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-[5px] border border-ink/20 px-4 py-2 text-xs font-semibold text-ink hover:bg-sand/50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formSubmitting}
                className="rounded-[5px] bg-walnut-btn px-5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover disabled:opacity-60 cursor-pointer"
              >
                {formSubmitting
                  ? "Saving..."
                  : editingRoom
                    ? "Save Changes"
                    : "Create Room"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog for Out of Order / Restore / Activate / Deactivate */}
      <Dialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmAction(null);
            setConfirmReason("");
          }
        }}
      >
        <DialogContent>
          {confirmAction && (
            <>
              <DialogHeader className="mb-4 pr-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
                  Confirm Inventory Action
                </p>
                <DialogTitle>
                  {confirmAction.type === "out_of_order" &&
                    `Mark ${confirmAction.room.roomNumber} Out of Order?`}
                  {confirmAction.type === "restore" &&
                    `Restore ${confirmAction.room.roomNumber}?`}
                  {confirmAction.type === "deactivate" &&
                    `Deactivate ${confirmAction.room.roomNumber}?`}
                  {confirmAction.type === "activate" &&
                    `Activate ${confirmAction.room.roomNumber}?`}
                </DialogTitle>
                <DialogDescription>
                  {confirmAction.type === "out_of_order" &&
                    "This room will be removed from check-in availability until restored by management."}
                  {confirmAction.type === "restore" &&
                    "This room will be restored as active and set to Dirty so housekeeping can clean and inspect it before guest check-in."}
                  {confirmAction.type === "deactivate" &&
                    "Inactive rooms are excluded from operational availability and housekeeping queues."}
                  {confirmAction.type === "activate" &&
                    `This room will rejoin active inventory with its current housekeeping status (${OPERATIONAL_STATUS_LABELS[confirmAction.room.housekeepingStatus === "CLEAN" ? "AVAILABLE" : "DIRTY"]}).`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="confirm-reason-input"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
                  >
                    Audit Note (Optional)
                  </label>
                  <input
                    id="confirm-reason-input"
                    type="text"
                    value={confirmReason}
                    onChange={(e) => setConfirmReason(e.target.value)}
                    placeholder="e.g., AC maintenance completed"
                    className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmAction(null);
                      setConfirmReason("");
                    }}
                    className="rounded-[5px] border border-ink/20 px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => void handleConfirmExecute()}
                    className="rounded-[5px] bg-walnut-btn px-5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover disabled:opacity-60 cursor-pointer"
                  >
                    {confirmBusy ? "Updating..." : "Confirm"}
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
