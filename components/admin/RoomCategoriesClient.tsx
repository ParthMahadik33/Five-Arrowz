"use client";

import { useCallback, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Lock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { RoomCategoryListItem } from "@/lib/admin/rooms";
import { formatPaiseInr, paiseToRupees } from "@/lib/money";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RoomCategoriesClientProps {
  initialCategories: RoomCategoryListItem[];
  canManageCategories: boolean;
}

export function RoomCategoriesClient({
  initialCategories,
  canManageCategories,
}: RoomCategoriesClientProps) {
  const [categories, setCategories] =
    useState<RoomCategoryListItem[]>(initialCategories);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoomCategoryListItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [baseTariffInr, setBaseTariffInr] = useState("");
  const [extraPersonTariffInr, setExtraPersonTariffInr] = useState("999");
  const [maxOccupancy, setMaxOccupancy] = useState("3");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation modal
  const [deletingCat, setDeletingCat] = useState<RoomCategoryListItem | null>(
    null
  );
  const [deleteBusy, setDeleteBusy] = useState(false);

  const reloadCategories = useCallback(async () => {
    const res = await fetch("/api/admin/room-categories", {
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as {
      categories?: RoomCategoryListItem[];
      error?: string;
    } | null;
    if (res.ok && json?.categories) {
      setCategories(json.categories);
    }
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setBaseTariffInr("");
    setExtraPersonTariffInr("999");
    setMaxOccupancy("3");
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: RoomCategoryListItem) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setBaseTariffInr(String(paiseToRupees(cat.baseTariffPaise)));
    setExtraPersonTariffInr(String(paiseToRupees(cat.extraPersonTariffPaise)));
    setMaxOccupancy(String(cat.maxOccupancy));
    setIsActive(cat.isActive);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFormError(null);
    setError(null);
    setFeedback(null);

    try {
      const endpoint = editing
        ? `/api/admin/room-categories/${editing.id}`
        : "/api/admin/room-categories";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          baseTariffInr: Number(baseTariffInr),
          extraPersonTariffInr: Number(extraPersonTariffInr),
          maxOccupancy: Number(maxOccupancy),
          isActive,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setFormError(json?.error || "Unable to save room category.");
        return;
      }

      setModalOpen(false);
      setFeedback(
        editing
          ? `Category "${name.trim()}" updated and recorded in audit log.`
          : `Category "${name.trim()}" created.`
      );
      await reloadCategories();
    } catch {
      setFormError("Network error while saving room category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCat || deleteBusy) return;
    setDeleteBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/room-categories/${deletingCat.id}`, {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setError(json?.error || "Unable to delete room category.");
      } else {
        setFeedback(`Category "${deletingCat.name}" deleted.`);
        await reloadCategories();
      }
      setDeletingCat(null);
    } catch {
      setError("Network error while deleting room category.");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-ink">
            Room Categories &amp; Tariffs
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Stored strictly as integer paise in Neon dev · Displayed in INR
          </p>
        </div>

        {canManageCategories ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-walnut-btn px-3.5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover cursor-pointer w-fit"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>Add Category</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ink/15 bg-sand/70 px-3 py-1.5 text-xs font-medium text-ink-muted w-fit">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.85} />
            Read-only tariff view
          </span>
        )}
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

      {/* Categories Table / Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <article
            key={cat.id}
            className="rounded-[6px] border border-ink/12 bg-paper p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-2xl font-medium text-ink">
                      {cat.name}
                    </h3>
                    {!cat.isActive && (
                      <span className="rounded-[3px] bg-sand px-2 py-0.5 text-[10px] font-semibold uppercase text-muted">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-muted mt-0.5">
                    slug: {cat.slug}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-editorial text-2xl font-semibold text-ink tabular-nums">
                    {formatPaiseInr(cat.baseTariffPaise)}
                  </p>
                  <p className="text-[11px] text-muted">
                    Extra person: {formatPaiseInr(cat.extraPersonTariffPaise)}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-ink-muted leading-relaxed">
                {cat.description}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-[4px] border border-ink/10 bg-cream/65 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Rooms
                  </p>
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {cat.activeRoomCount} / {cat.roomCount}
                  </p>
                </div>
                <div className="rounded-[4px] border border-ink/10 bg-cream/65 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Max Occupancy
                  </p>
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {cat.maxOccupancy} guests
                  </p>
                </div>
                <div className="rounded-[4px] border border-ink/10 bg-cream/65 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Reservations
                  </p>
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {cat.reservationCount}
                  </p>
                </div>
              </div>
            </div>

            {canManageCategories && (
              <div className="border-t border-ink/10 pt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted">
                  {cat.canDelete
                    ? "Unused — eligible for deletion"
                    : "Protected: linked to rooms or reservations"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-ink/20 bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sand/70 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" strokeWidth={1.85} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={!cat.canDelete}
                    onClick={() => setDeletingCat(cat)}
                    title={
                      cat.canDelete
                        ? "Delete unused category"
                        : "Cannot delete categories linked to rooms or reservations"
                    }
                    className="inline-flex items-center gap-1 rounded-[4px] border border-[#7D2B22]/30 px-2.5 py-1.5 text-xs font-semibold text-[#7D2B22] hover:bg-[#F7E6E4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader className="mb-4 pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
              Category Configuration
            </p>
            <DialogTitle>
              {editing ? `Edit ${editing.name}` : "Add Room Category"}
            </DialogTitle>
            <DialogDescription>
              Tariff amounts are entered in whole INR rupees and stored on the
              server as integer paise. All updates are audit-logged.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="cat-name"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
              >
                Category Name *
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Arrowz Deluxe"
                className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="cat-tariff"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
                >
                  Base Tariff (₹) *
                </label>
                <input
                  id="cat-tariff"
                  type="number"
                  min={100}
                  step={1}
                  required
                  value={baseTariffInr}
                  onChange={(e) => setBaseTariffInr(e.target.value)}
                  className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink tabular-nums focus:border-walnut-btn focus:bg-paper focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cat-extra"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
                >
                  Extra Person (₹) *
                </label>
                <input
                  id="cat-extra"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={extraPersonTariffInr}
                  onChange={(e) => setExtraPersonTariffInr(e.target.value)}
                  className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink tabular-nums focus:border-walnut-btn focus:bg-paper focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cat-occ"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
                >
                  Max Occupancy *
                </label>
                <input
                  id="cat-occ"
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={maxOccupancy}
                  onChange={(e) => setMaxOccupancy(e.target.value)}
                  className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink tabular-nums focus:border-walnut-btn focus:bg-paper focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cat-desc"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-1.5"
              >
                Description *
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-[5px] border border-ink/20 bg-cream/65 px-3 py-2 text-base sm:text-sm text-ink focus:border-walnut-btn focus:bg-paper focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-walnut-btn"
              />
              <span>Category active for operations</span>
            </label>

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
                onClick={() => setModalOpen(false)}
                className="rounded-[5px] border border-ink/20 px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-[5px] bg-walnut-btn px-5 py-2 text-xs font-semibold text-cream hover:bg-walnut-btn-hover disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={deletingCat !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingCat(null);
        }}
      >
        <DialogContent>
          {deletingCat && (
            <>
              <DialogHeader className="mb-4 pr-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D2B22]">
                  Confirm Deletion
                </p>
                <DialogTitle>Delete {deletingCat.name}?</DialogTitle>
                <DialogDescription>
                  This unused room category has 0 rooms and 0 reservations. This
                  action cannot be undone and will be recorded in the audit log.
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeletingCat(null)}
                  className="rounded-[5px] border border-ink/20 px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteBusy}
                  onClick={() => void handleDelete()}
                  className="rounded-[5px] bg-[#7D2B22] px-5 py-2 text-xs font-semibold text-cream hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {deleteBusy ? "Deleting..." : "Delete Category"}
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
