"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronDown,
  Minus,
  Plus,
  User,
} from "lucide-react";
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
    if (
      nextCheckIn &&
      (!checkOut || new Date(checkOut) <= new Date(nextCheckIn))
    ) {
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
        className="relative bg-paper text-ink rounded-[6px] border border-ink/14 p-2.5 sm:p-3 lg:p-2.5 grid grid-cols-2 lg:grid-cols-[1fr_1fr_0.92fr_1.05fr_auto] items-stretch gap-0 shadow-[0_14px_40px_rgba(43,27,18,0.16)]"
      >
        {/* FIELD 1 — CHECK-IN */}
        <div
          onClick={() => openNativePicker(checkInRef)}
          className="relative flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 lg:py-3.5 border-r border-b lg:border-b-0 border-ink/14 transition-colors duration-200 hover:bg-cream cursor-pointer min-w-0"
        >
          <Calendar
            className="h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0 text-ink"
            strokeWidth={1.85}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-checkin"
              className="block font-sans text-[10.5px] sm:text-[11px] font-medium text-ink-muted mb-0.5 cursor-pointer"
            >
              Check-in
            </label>
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <span className="font-sans text-[13.5px] sm:text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {checkIn ? formatDisplayDate(checkIn) : "Select date"}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-ink shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
          </div>
          <input
            ref={checkInRef}
            id="hero-checkin"
            type="date"
            min={todayIso || undefined}
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            aria-label="Check-in date"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer text-base"
          />
        </div>

        {/* FIELD 2 — CHECK-OUT */}
        <div
          onClick={() => openNativePicker(checkOutRef)}
          className="relative flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 lg:py-3.5 border-b lg:border-b-0 lg:border-r border-ink/14 transition-colors duration-200 hover:bg-cream cursor-pointer min-w-0"
        >
          <Calendar
            className="h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0 text-ink"
            strokeWidth={1.85}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5 mb-0.5">
              <label
                htmlFor="hero-checkout"
                className="block font-sans text-[10.5px] sm:text-[11px] font-medium text-ink-muted cursor-pointer truncate"
              >
                Check-out
              </label>
              {nights > 0 && (
                <span className="text-[10px] sm:text-[11px] font-semibold text-ink shrink-0">
                  {nights} {nights === 1 ? "night" : "nights"}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <span className="font-sans text-[13.5px] sm:text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {checkOut ? formatDisplayDate(checkOut) : "Select date"}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-ink shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
          </div>
          <input
            ref={checkOutRef}
            id="hero-checkout"
            type="date"
            min={checkIn ? addDaysIso(checkIn, 1) : todayIso || undefined}
            value={checkOut}
            onChange={(e) => handleCheckOutChange(e.target.value)}
            aria-label="Check-out date"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer text-base"
          />
        </div>

        {/* FIELD 3 — GUESTS */}
        <div
          ref={guestsMenuRef}
          className="lg:relative border-r border-ink/14 min-w-0"
        >
          <button
            type="button"
            onClick={() => setGuestsOpen((prev) => !prev)}
            aria-expanded={guestsOpen}
            aria-haspopup="dialog"
            className="w-full h-full flex items-center gap-2.5 sm:gap-3 text-left px-3 sm:px-4 py-3 lg:py-3.5 transition-colors duration-200 hover:bg-cream cursor-pointer"
          >
            <User
              className="h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0 text-ink"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <span className="block font-sans text-[10.5px] sm:text-[11px] font-medium text-ink-muted mb-0.5">
                Guests
              </span>
              <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                <span className="font-sans text-[13.5px] sm:text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                  {formatGuestSummary(adults, children)}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 sm:h-4 sm:w-4 text-ink shrink-0 transition-transform duration-200",
                    guestsOpen && "rotate-180"
                  )}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>

          {guestsOpen && (
            <div
              role="dialog"
              aria-label="Select number of guests"
              className="absolute left-2.5 right-2.5 lg:left-0 lg:right-auto lg:w-[276px] top-[calc(100%+8px)] lg:top-auto lg:bottom-[calc(100%+12px)] z-30 bg-paper border border-ink/20 rounded-[6px] p-5 shadow-[0_18px_48px_rgba(43,27,18,0.24)] space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">Adults</p>
                  <p className="text-xs text-muted">Ages 12+</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    disabled={adults <= 1}
                    aria-label="Decrease adults"
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-[4px] border border-ink/30 text-ink transition-colors hover:border-walnut-btn disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold text-ink tabular-nums">
                    {adults}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(16, a + 1))}
                    disabled={adults >= 16}
                    aria-label="Increase adults"
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-[4px] border border-ink/30 text-ink transition-colors hover:border-walnut-btn disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>

              <div className="h-px bg-ink/12" aria-hidden="true" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">Children</p>
                  <p className="text-xs text-muted">Under 12</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    disabled={children <= 0}
                    aria-label="Decrease children"
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-[4px] border border-ink/30 text-ink transition-colors hover:border-walnut-btn disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold text-ink tabular-nums">
                    {children}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(12, c + 1))}
                    disabled={children >= 12}
                    aria-label="Increase children"
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-[4px] border border-ink/30 text-ink transition-colors hover:border-walnut-btn disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setGuestsOpen(false)}
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-walnut-btn hover:text-ink transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FIELD 4 — ROOM TYPE */}
        <div className="relative flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 lg:py-3.5 transition-colors duration-200 hover:bg-cream min-w-0">
          <BedDouble
            className="h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0 text-ink"
            strokeWidth={1.85}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-room-type"
              className="block font-sans text-[10.5px] sm:text-[11px] font-medium text-ink-muted mb-0.5"
            >
              Room Type
            </label>
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <span className="font-sans text-[13.5px] sm:text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {shortRoomLabel}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-ink shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
          </div>
          <select
            id="hero-room-type"
            value={roomPreference}
            onChange={(e) => setRoomPreference(e.target.value)}
            aria-label="Optional room category"
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer text-base"
          >
            {ROOM_PREFERENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* PRIMARY CTA — DEEP CHOCOLATE CHECK AVAILABILITY */}
        <div className="col-span-2 lg:col-span-1 pt-2.5 lg:pt-0 lg:pl-3 border-t lg:border-t-0 border-ink/12 flex items-center">
          <button
            type="submit"
            className="group w-full lg:w-auto inline-flex items-center justify-center gap-3 bg-walnut-btn text-cream px-6 xl:px-7 h-[48px] sm:h-[50px] lg:h-[52px] rounded-[5px] font-sans text-[14px] font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-walnut-btn-hover active:scale-[0.985] cursor-pointer whitespace-nowrap"
          >
            <span>Check Availability</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-2.5 text-xs font-medium text-cream bg-walnut-btn px-4 py-2 inline-block rounded-[4px]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
