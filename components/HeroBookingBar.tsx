"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { DirectionalCue } from "@/components/FiveArrowzMotif";
import {
  addDaysIso,
  calculateNights,
  formatDisplayDate,
  formatGuestSummary,
  getDefaultBookingDates,
} from "@/lib/booking";
import {
  ANY_ROOM_OPTION,
  ROOM_PREFERENCE_OPTIONS,
  type BookingDraft,
} from "@/lib/validations";
import { cn } from "@/lib/utils";

interface HeroBookingBarProps {
  onCheckAvailability: (draft: BookingDraft) => void;
}

export function HeroBookingBar({ onCheckAvailability }: HeroBookingBarProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [todayIso, setTodayIso] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomPreference, setRoomPreference] = useState<string>(ANY_ROOM_OPTION);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkInRef = useRef<HTMLInputElement>(null);
  const checkOutRef = useRef<HTMLInputElement>(null);
  const guestsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const defaults = getDefaultBookingDates();
    setTodayIso(defaults.checkIn);
    setCheckIn(defaults.checkIn);
    setCheckOut(defaults.checkOut);
  }, []);

  useEffect(() => {
    if (!guestsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        guestsMenuRef.current &&
        !guestsMenuRef.current.contains(e.target as Node)
      ) {
        setGuestsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGuestsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [guestsOpen]);

  const handleCheckInChange = (nextCheckIn: string) => {
    setError(null);
    setCheckIn(nextCheckIn);
    if (nextCheckIn && (!checkOut || new Date(checkOut) <= new Date(nextCheckIn))) {
      setCheckOut(addDaysIso(nextCheckIn, 1));
    }
  };

  const handleCheckOutChange = (nextCheckOut: string) => {
    setError(null);
    setCheckOut(nextCheckOut);
  };

  const openNativePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
      } catch {
        // Fallback: native input handles click directly
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.");
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setError("Check-out date must be after check-in date.");
      return;
    }
    setError(null);
    setGuestsOpen(false);
    onCheckAvailability({
      checkIn,
      checkOut,
      adults,
      children,
      roomPreference,
    });
  };

  const nights = calculateNights(checkIn, checkOut);
  const shortRoomLabel =
    roomPreference === ANY_ROOM_OPTION
      ? "Any Category"
      : roomPreference.replace(/\s*\(.*\)$/, "");

  return (
    <div className="hero-booking-bar w-full">
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Check Room Availability"
        className="relative bg-ivory text-ink rounded-[3px] border border-ink/12 grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_1.15fr_auto] divide-y lg:divide-y-0 lg:divide-x divide-ink/14 shadow-[0_20px_50px_rgba(20,14,10,0.34)]"
      >
        {/* FIELD 1 — CHECK-IN */}
        <div
          onClick={() => openNativePicker(checkInRef)}
          className="relative px-6 py-4 xl:py-5 transition-colors duration-200 hover:bg-sand/45 cursor-pointer"
        >
          <label
            htmlFor="hero-checkin"
            className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-taupe mb-1 cursor-pointer"
          >
            Check-in
          </label>
          <div className="flex items-center justify-between gap-2">
            <span className="font-editorial text-[20px] xl:text-[22px] font-normal text-ink leading-tight">
              {checkIn ? formatDisplayDate(checkIn) : "Select date"}
            </span>
            <ChevronDown
              className="h-4 w-4 text-brass shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>
          <input
            ref={checkInRef}
            id="hero-checkin"
            type="date"
            min={todayIso || undefined}
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            aria-label="Check-in date"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* FIELD 2 — CHECK-OUT */}
        <div
          onClick={() => openNativePicker(checkOutRef)}
          className="relative px-6 py-4 xl:py-5 transition-colors duration-200 hover:bg-sand/45 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="hero-checkout"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-taupe cursor-pointer"
            >
              Check-out
            </label>
            {nights > 0 && (
              <span className="text-[11px] font-medium text-brass">
                {nights} {nights === 1 ? "night" : "nights"}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-editorial text-[20px] xl:text-[22px] font-normal text-ink leading-tight">
              {checkOut ? formatDisplayDate(checkOut) : "Select date"}
            </span>
            <ChevronDown
              className="h-4 w-4 text-brass shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>
          <input
            ref={checkOutRef}
            id="hero-checkout"
            type="date"
            min={checkIn ? addDaysIso(checkIn, 1) : todayIso || undefined}
            value={checkOut}
            onChange={(e) => handleCheckOutChange(e.target.value)}
            aria-label="Check-out date"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* FIELD 3 — GUESTS (Adults & Children) */}
        <div ref={guestsMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setGuestsOpen((prev) => !prev)}
            aria-expanded={guestsOpen}
            aria-haspopup="dialog"
            className="w-full h-full text-left px-6 py-4 xl:py-5 transition-colors duration-200 hover:bg-sand/45 cursor-pointer"
          >
            <span className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-taupe mb-1">
              Guests
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-editorial text-[20px] xl:text-[22px] font-normal text-ink leading-tight truncate">
                {formatGuestSummary(adults, children)}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-brass shrink-0 transition-transform duration-200",
                  guestsOpen && "rotate-180"
                )}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
          </button>

          {guestsOpen && (
            <div
              role="dialog"
              aria-label="Select number of guests"
              className="absolute left-0 right-0 lg:right-auto lg:w-[280px] bottom-[calc(100%+10px)] z-30 bg-ivory border border-ink/15 rounded-[4px] p-5 shadow-[0_18px_48px_rgba(36,27,21,0.28)] space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink">Adults</p>
                  <p className="text-xs text-taupe">Ages 12+</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    disabled={adults <= 1}
                    aria-label="Decrease adults"
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-medium text-ink tabular-nums">
                    {adults}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(16, a + 1))}
                    disabled={adults >= 16}
                    aria-label="Increase adults"
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="h-px bg-ink/10" aria-hidden="true" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink">Children</p>
                  <p className="text-xs text-taupe">Under 12</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    disabled={children <= 0}
                    aria-label="Decrease children"
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-medium text-ink tabular-nums">
                    {children}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(12, c + 1))}
                    disabled={children >= 12}
                    aria-label="Increase children"
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setGuestsOpen(false)}
                  className="text-xs font-medium uppercase tracking-[0.14em] text-brass hover:text-ink transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FIELD 4 — ROOM TYPE (Optional) */}
        <div className="relative px-6 py-4 xl:py-5 transition-colors duration-200 hover:bg-sand/45">
          <label
            htmlFor="hero-room-type"
            className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-taupe mb-1"
          >
            Room Type
          </label>
          <div className="flex items-center justify-between gap-2">
            <span className="font-editorial text-[20px] xl:text-[22px] font-normal text-ink leading-tight truncate">
              {shortRoomLabel}
            </span>
            <ChevronDown
              className="h-4 w-4 text-brass shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>
          <select
            id="hero-room-type"
            value={roomPreference}
            onChange={(e) => setRoomPreference(e.target.value)}
            aria-label="Optional room category"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          >
            {ROOM_PREFERENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* PRIMARY CTA — CHECK AVAILABILITY */}
        <button
          type="submit"
          className="group inline-flex items-center justify-center lg:justify-between gap-5 bg-walnut text-ivory px-7 xl:px-9 py-5 font-sans text-sm xl:text-[15px] font-medium tracking-[0.02em] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-walnut-deep active:scale-[0.99] rounded-b-[3px] lg:rounded-b-none lg:rounded-r-[3px] cursor-pointer whitespace-nowrap"
        >
          <span>Check Availability</span>
          <DirectionalCue className="text-brass-light group-hover:translate-x-1" />
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-2.5 text-xs font-medium text-ivory bg-walnut-deep/90 border border-brass-light/40 px-4 py-2 inline-block rounded-[3px]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
