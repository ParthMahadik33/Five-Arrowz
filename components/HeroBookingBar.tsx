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
        className="relative bg-paper text-ink rounded-[6px] border border-espresso/12 p-3 sm:p-3.5 lg:p-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.95fr_1.05fr_auto] items-stretch gap-2 lg:gap-0 shadow-[0_18px_48px_rgba(41,22,14,0.22)]"
      >
        {/* FIELD 1 — CHECK-IN */}
        <div
          onClick={() => openNativePicker(checkInRef)}
          className="relative flex items-center gap-3 px-4 py-3 lg:py-3.5 lg:border-r lg:border-ink/12 rounded-[4px] lg:rounded-none transition-colors duration-200 hover:bg-cream/60 cursor-pointer"
        >
          <Calendar
            className="h-[18px] w-[18px] shrink-0 text-taupe"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-checkin"
              className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe mb-0.5 cursor-pointer"
            >
              Check-in
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {checkIn ? formatDisplayDate(checkIn) : "Select date"}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-taupe shrink-0"
                strokeWidth={1.7}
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
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* FIELD 2 — CHECK-OUT */}
        <div
          onClick={() => openNativePicker(checkOutRef)}
          className="relative flex items-center gap-3 px-4 py-3 lg:py-3.5 lg:border-r lg:border-ink/12 rounded-[4px] lg:rounded-none transition-colors duration-200 hover:bg-cream/60 cursor-pointer"
        >
          <Calendar
            className="h-[18px] w-[18px] shrink-0 text-taupe"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <label
                htmlFor="hero-checkout"
                className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe cursor-pointer"
              >
                Check-out
              </label>
              {nights > 0 && (
                <span className="text-[10.5px] font-medium text-terracotta">
                  {nights} {nights === 1 ? "night" : "nights"}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {checkOut ? formatDisplayDate(checkOut) : "Select date"}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-taupe shrink-0"
                strokeWidth={1.7}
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
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* FIELD 3 — GUESTS */}
        <div
          ref={guestsMenuRef}
          className="relative lg:border-r lg:border-ink/12"
        >
          <button
            type="button"
            onClick={() => setGuestsOpen((prev) => !prev)}
            aria-expanded={guestsOpen}
            aria-haspopup="dialog"
            className="w-full h-full flex items-center gap-3 text-left px-4 py-3 lg:py-3.5 rounded-[4px] lg:rounded-none transition-colors duration-200 hover:bg-cream/60 cursor-pointer"
          >
            <User
              className="h-[18px] w-[18px] shrink-0 text-taupe"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe mb-0.5">
                Guests
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                  {formatGuestSummary(adults, children)}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-taupe shrink-0 transition-transform duration-200",
                    guestsOpen && "rotate-180"
                  )}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>

          {guestsOpen && (
            <div
              role="dialog"
              aria-label="Select number of guests"
              className="absolute left-0 right-0 lg:right-auto lg:w-[276px] bottom-[calc(100%+12px)] z-30 bg-paper border border-espresso/15 rounded-[5px] p-5 shadow-[0_18px_48px_rgba(41,22,14,0.28)] space-y-4"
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
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-terracotta disabled:opacity-35 cursor-pointer"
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
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-terracotta disabled:opacity-35 cursor-pointer"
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
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-terracotta disabled:opacity-35 cursor-pointer"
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
                    className="inline-flex h-8 w-8 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-terracotta disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setGuestsOpen(false)}
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-terracotta hover:text-ink transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FIELD 4 — ROOM TYPE */}
        <div className="relative flex items-center gap-3 px-4 py-3 lg:py-3.5 rounded-[4px] lg:rounded-none transition-colors duration-200 hover:bg-cream/60">
          <BedDouble
            className="h-[18px] w-[18px] shrink-0 text-taupe"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-room-type"
              className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe mb-0.5"
            >
              Room Type
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[14.5px] xl:text-[15px] font-semibold text-ink leading-tight truncate">
                {shortRoomLabel}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-taupe shrink-0"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </div>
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

        {/* PRIMARY CTA — TERRACOTTA CHECK AVAILABILITY */}
        <div className="sm:col-span-2 lg:col-span-1 lg:pl-3 flex items-center">
          <button
            type="submit"
            className="group w-full lg:w-auto inline-flex items-center justify-center gap-3 bg-terracotta text-ivory px-6 xl:px-7 h-[50px] lg:h-[52px] rounded-[5px] font-sans text-[14px] font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-terracotta-dark active:scale-[0.985] cursor-pointer whitespace-nowrap"
          >
            <span>Check Availability</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-2.5 text-xs font-medium text-ivory bg-espresso border border-terracotta px-4 py-2 inline-block rounded-[4px]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
