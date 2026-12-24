"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingForm } from "@/components/BookingForm";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultRoom?: string;
}

export function BookingModal({
  open,
  onOpenChange,
  defaultRoom,
}: BookingModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="mb-6 pr-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#D9AD56]">
            Direct Reservation Desk
          </p>
          <DialogTitle>Enquire for Your Stay</DialogTitle>
          <DialogDescription>
            Share your dates and preferred room category. Our front desk will
            confirm current room availability, taxes, and stay inclusions
            directly with you.
          </DialogDescription>
        </DialogHeader>

        <BookingForm
          defaultRoom={defaultRoom}
          compact
          idPrefix="modal-enquiry"
        />
      </DialogContent>
    </Dialog>
  );
}
