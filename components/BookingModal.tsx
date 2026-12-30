"use client";

import { MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingForm } from "@/components/BookingForm";
import {
  buildQuickWhatsAppUrl,
  calculateNights,
  formatDisplayDate,
  formatGuestSummary,
} from "@/lib/booking";
import type { BookingDraft } from "@/lib/validations";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDraft?: Partial<BookingDraft>;
}

export function BookingModal({
  open,
  onOpenChange,
  initialDraft,
}: BookingModalProps) {
  const hasStayDates = Boolean(initialDraft?.checkIn && initialDraft?.checkOut);
  const nights = hasStayDates
    ? calculateNights(initialDraft!.checkIn!, initialDraft!.checkOut!)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="mb-5 pr-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
            Direct Reservation Desk
          </p>
          <DialogTitle>Check availability &amp; enquire</DialogTitle>
          <DialogDescription>
            Live availability is confirmed directly by our 24-hours front desk.
            Review your stay summary or send an instant WhatsApp enquiry.
          </DialogDescription>
        </DialogHeader>

        {hasStayDates && (
          <div className="mb-6 bg-cream border border-ink/12 px-4 py-3.5 rounded-[5px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-[13px] text-ink leading-relaxed">
              <p className="font-semibold">
                {formatDisplayDate(initialDraft!.checkIn!)} &rarr;{" "}
                {formatDisplayDate(initialDraft!.checkOut!)}
                {nights > 0 && (
                  <span className="text-ink-muted font-normal">
                    {" "}
                    &middot; {nights} {nights === 1 ? "night" : "nights"}
                  </span>
                )}
              </p>
              <p className="text-ink-muted mt-0.5">
                {formatGuestSummary(
                  initialDraft?.adults ?? 2,
                  initialDraft?.children ?? 0
                )}
                {initialDraft?.roomPreference
                  ? ` · ${initialDraft.roomPreference}`
                  : ""}
              </p>
            </div>

            <a
              href={buildQuickWhatsAppUrl(initialDraft ?? {})}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-placement="booking_modal"
              data-analytics-room={initialDraft?.roomPreference?.replace(
                /\s*\(.*\)$/,
                ""
              )}
              className="inline-flex items-center justify-center gap-2 shrink-0 bg-walnut-btn text-cream px-4 py-2.5 rounded-[5px] text-xs font-medium transition-colors duration-250 hover:bg-walnut-btn-hover"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp Desk
            </a>
          </div>
        )}

        <BookingForm
          initialDraft={initialDraft}
          compact
          idPrefix="modal-enquiry"
        />
      </DialogContent>
    </Dialog>
  );
}
