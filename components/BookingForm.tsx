"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  Phone,
  RotateCcw,
} from "lucide-react";
import {
  bookingEnquirySchema,
  ROOM_PREFERENCE_OPTIONS,
  type BookingEnquiryInput,
} from "@/lib/validations";
import {
  submitBookingEnquiry,
  type PreparedEnquiryResult,
} from "@/lib/booking";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface BookingFormProps {
  defaultRoom?: string;
  compact?: boolean;
  idPrefix?: string;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function BookingForm({
  defaultRoom,
  compact = false,
  idPrefix = "enquiry",
}: BookingFormProps) {
  const [prepared, setPrepared] = useState<PreparedEnquiryResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const initialRoom =
    defaultRoom &&
    ROOM_PREFERENCE_OPTIONS.find((opt) =>
      opt.toLowerCase().startsWith(defaultRoom.toLowerCase())
    )
      ? ROOM_PREFERENCE_OPTIONS.find((opt) =>
          opt.toLowerCase().startsWith(defaultRoom.toLowerCase())
        )!
      : ROOM_PREFERENCE_OPTIONS[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingEnquiryInput>({
    resolver: zodResolver(bookingEnquirySchema),
    defaultValues: {
      fullName: "",
      phone: "",
      checkIn: "",
      checkOut: "",
      guests: 2,
      roomPreference: initialRoom,
      message: "",
    },
  });

  useEffect(() => {
    if (defaultRoom) {
      const matched = ROOM_PREFERENCE_OPTIONS.find((opt) =>
        opt.toLowerCase().startsWith(defaultRoom.toLowerCase())
      );
      if (matched) {
        setValue("roomPreference", matched);
      }
    }
  }, [defaultRoom, setValue]);

  const checkInValue = watch("checkIn");
  const todayIso = getTodayIso();

  const onSubmit = async (data: BookingEnquiryInput) => {
    setSubmitError(null);
    try {
      const result = await submitBookingEnquiry(data);
      setPrepared(result);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong while preparing your enquiry. Please call our front desk directly."
      );
    }
  };

  const handleCopy = async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  if (prepared) {
    return (
      <div className="space-y-6">
        <div className="border-t border-b border-[#D9AD56]/25 py-6 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D9AD56]">
            {prepared.mode === "api"
              ? "Enquiry Submitted"
              : "Enquiry Prepared for Direct Desk Confirmation"}
          </p>
          <p className="text-sm text-[#F6F0E6]/90 leading-relaxed body-pretty">
            {prepared.mode === "api"
              ? "Your stay enquiry has been forwarded to the Five Arrowz Hotel team. Our front desk will reach out to confirm room availability and applicable tariff details."
              : "Live room inventory is confirmed directly by our 24-hour front desk. Use the options below to send your enquiry by email or speak with our reception team right away."}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-2 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-[#A99A8A]">
                Guest
              </dt>
              <dd className="text-[#F6F0E6] mt-0.5">
                {prepared.referenceSummary.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-[#A99A8A]">
                Contact
              </dt>
              <dd className="text-[#F6F0E6] mt-0.5">
                {prepared.referenceSummary.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-[#A99A8A]">
                Stay Dates
              </dt>
              <dd className="text-[#F6F0E6] mt-0.5">
                {prepared.referenceSummary.checkIn} to{" "}
                {prepared.referenceSummary.checkOut}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-[#A99A8A]">
                Room & Guests
              </dt>
              <dd className="text-[#F6F0E6] mt-0.5">
                {prepared.referenceSummary.roomPreference} &middot;{" "}
                {prepared.referenceSummary.guests}{" "}
                {prepared.referenceSummary.guests === 1 ? "guest" : "guests"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={prepared.mailtoUrl}
            className="inline-flex items-center gap-3 bg-[#D9AD56] text-[#211710] px-6 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-300 hover:bg-[#E9C77D]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Send via Email
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2.5 border border-[#F6F0E6]/25 px-5 py-3 rounded-[4px] text-xs font-medium uppercase tracking-[0.16em] text-[#F6F0E6] transition-colors duration-300 hover:border-[#D9AD56] hover:text-[#E9C77D] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#D9AD56]" aria-hidden="true" />
                Copied Summary
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#A99A8A]" aria-hidden="true" />
                Copy Details
              </>
            )}
          </button>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A99A8A]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="uppercase tracking-[0.16em] text-[#A99A8A]">
              Call Front Desk:
            </span>
            <a
              href={prepared.primaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-[#F6F0E6] hover:text-[#D9AD56] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#D9AD56]" aria-hidden="true" />
              {prepared.primaryPhoneDisplay}
            </a>
            <a
              href={prepared.secondaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-[#F6F0E6] hover:text-[#D9AD56] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#D9AD56]" aria-hidden="true" />
              {prepared.secondaryPhoneDisplay}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setPrepared(null)}
            className="inline-flex items-center gap-1.5 text-[#D9AD56] hover:text-[#E9C77D] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "w-full bg-transparent border-0 border-b border-[#F6F0E6]/22 px-0 py-2.5 text-sm text-[#F6F0E6] placeholder:text-[#A99A8A]/55 transition-colors duration-300 focus:border-[#D9AD56] focus:outline-none";
  const labelBase =
    "block text-[11px] uppercase tracking-[0.2em] text-[#A99A8A] mb-1";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={cn("space-y-6", compact && "space-y-5")}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor={`${idPrefix}-fullName`} className={labelBase}>
            Full Name *
          </label>
          <input
            id={`${idPrefix}-fullName`}
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.fullName)}
            className={cn(
              inputBase,
              errors.fullName && "border-amber-400/80"
            )}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-phone`} className={labelBase}>
            Phone Number *
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="+91 98XXX XXXXX"
            aria-invalid={Boolean(errors.phone)}
            className={cn(inputBase, errors.phone && "border-amber-400/80")}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor={`${idPrefix}-checkIn`} className={labelBase}>
            Check-in Date *
          </label>
          <input
            id={`${idPrefix}-checkIn`}
            type="date"
            min={todayIso}
            aria-invalid={Boolean(errors.checkIn)}
            className={cn(inputBase, errors.checkIn && "border-amber-400/80")}
            {...register("checkIn")}
          />
          {errors.checkIn && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.checkIn.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-checkOut`} className={labelBase}>
            Check-out Date *
          </label>
          <input
            id={`${idPrefix}-checkOut`}
            type="date"
            min={checkInValue || todayIso}
            aria-invalid={Boolean(errors.checkOut)}
            className={cn(inputBase, errors.checkOut && "border-amber-400/80")}
            {...register("checkOut")}
          />
          {errors.checkOut && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.checkOut.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <label htmlFor={`${idPrefix}-guests`} className={labelBase}>
            Guests *
          </label>
          <input
            id={`${idPrefix}-guests`}
            type="number"
            min={1}
            max={20}
            aria-invalid={Boolean(errors.guests)}
            className={cn(inputBase, errors.guests && "border-amber-400/80")}
            {...register("guests")}
          />
          {errors.guests && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.guests.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${idPrefix}-room`} className={labelBase}>
            Room Preference *
          </label>
          <select
            id={`${idPrefix}-room`}
            aria-invalid={Boolean(errors.roomPreference)}
            className={cn(
              inputBase,
              "bg-[#1B120C] cursor-pointer",
              errors.roomPreference && "border-amber-400/80"
            )}
            {...register("roomPreference")}
          >
            {ROOM_PREFERENCE_OPTIONS.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-[#211710] text-[#F6F0E6]"
              >
                {option}
              </option>
            ))}
          </select>
          {errors.roomPreference && (
            <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
              {errors.roomPreference.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-message`} className={labelBase}>
          Additional Notes (Optional)
        </label>
        <textarea
          id={`${idPrefix}-message`}
          rows={compact ? 2 : 3}
          placeholder="Flight arrival window, airport pickup request, or special preferences"
          className={cn(inputBase, "resize-none")}
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-[#E9C77D]" role="alert">
            {errors.message.message}
          </p>
        )}
      </div>

      {submitError && (
        <p className="text-xs text-[#E9C77D]" role="alert">
          {submitError}
        </p>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex items-center justify-center gap-3 bg-[#D9AD56] text-[#211710] px-7 py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#E9C77D] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
        >
          <span>{isSubmitting ? "Preparing Enquiry..." : "Send Booking Enquiry"}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>

        <p className="text-xs text-[#A99A8A] leading-relaxed">
          Check-in {HOTEL_INFO.checkIn} &middot; Check-out {HOTEL_INFO.checkOut}
        </p>
      </div>
    </form>
  );
}
