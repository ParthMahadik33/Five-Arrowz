"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
} from "lucide-react";
import { DirectionalCue } from "@/components/FiveArrowzMotif";
import {
  bookingEnquirySchema,
  ROOM_PREFERENCE_OPTIONS,
  type BookingDraft,
  type BookingEnquiryInput,
} from "@/lib/validations";
import {
  addDaysIso,
  calculateNights,
  formatDisplayDate,
  formatGuestSummary,
  getDefaultBookingDates,
  resolveRoomOption,
  submitBookingEnquiry,
  type PreparedEnquiryResult,
} from "@/lib/booking";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface BookingFormProps {
  initialDraft?: Partial<BookingDraft>;
  compact?: boolean;
  idPrefix?: string;
}

export function BookingForm({
  initialDraft,
  compact = false,
  idPrefix = "enquiry",
}: BookingFormProps) {
  const [prepared, setPrepared] = useState<PreparedEnquiryResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [todayIso, setTodayIso] = useState("");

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
      checkIn: initialDraft?.checkIn ?? "",
      checkOut: initialDraft?.checkOut ?? "",
      adults: initialDraft?.adults ?? 2,
      children: initialDraft?.children ?? 0,
      roomPreference: resolveRoomOption(initialDraft?.roomPreference),
      message: "",
    },
  });

  useEffect(() => {
    const defaults = getDefaultBookingDates();
    setTodayIso(defaults.checkIn);
    if (!initialDraft?.checkIn) {
      setValue("checkIn", defaults.checkIn);
    }
    if (!initialDraft?.checkOut) {
      setValue("checkOut", defaults.checkOut);
    }
  }, [initialDraft?.checkIn, initialDraft?.checkOut, setValue]);

  useEffect(() => {
    if (!initialDraft) return;
    setPrepared(null);
    if (initialDraft.checkIn) setValue("checkIn", initialDraft.checkIn);
    if (initialDraft.checkOut) setValue("checkOut", initialDraft.checkOut);
    if (typeof initialDraft.adults === "number") {
      setValue("adults", initialDraft.adults);
    }
    if (typeof initialDraft.children === "number") {
      setValue("children", initialDraft.children);
    }
    if (initialDraft.roomPreference) {
      setValue("roomPreference", resolveRoomOption(initialDraft.roomPreference));
    }
  }, [initialDraft, setValue]);

  const checkInValue = watch("checkIn");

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
        <div className="border-t border-b border-ink/15 py-6 space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brass">
            {prepared.mode === "api"
              ? "Enquiry Submitted"
              : "Enquiry Summary Ready — Direct Desk Confirmation"}
          </p>
          <p className="text-sm text-ink/85 leading-relaxed body-pretty">
            {prepared.mode === "api"
              ? "Your stay enquiry has been forwarded to Five Arrowz Hotel. Our reception desk will confirm current room availability and applicable tariff details."
              : "Room inventory is confirmed directly by our 24-hour front desk — no rooms are automatically reserved until confirmed by the hotel. Send this enquiry directly via WhatsApp or Email below."}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-2 text-sm">
            <div>
              <dt className="text-xs font-medium text-taupe">Guest</dt>
              <dd className="text-ink mt-0.5">
                {prepared.referenceSummary.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-taupe">Contact</dt>
              <dd className="text-ink mt-0.5">
                {prepared.referenceSummary.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-taupe">Stay Dates</dt>
              <dd className="text-ink mt-0.5">
                {formatDisplayDate(prepared.referenceSummary.checkIn)} &rarr;{" "}
                {formatDisplayDate(prepared.referenceSummary.checkOut)}
                {prepared.nights > 0 && (
                  <span className="text-taupe">
                    {" "}
                    ({prepared.nights} {prepared.nights === 1 ? "night" : "nights"})
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-taupe">
                Guests &amp; Room
              </dt>
              <dd className="text-ink mt-0.5">
                {formatGuestSummary(
                  prepared.referenceSummary.adults,
                  prepared.referenceSummary.children
                )}{" "}
                &middot; {prepared.referenceSummary.roomPreference}
              </dd>
            </div>
          </dl>
        </div>

        {/* Primary Honest Direct Enquiry Actions: WhatsApp + Email + Copy */}
        <div className="flex flex-wrap items-center gap-3.5">
          <a
            href={prepared.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-walnut text-ivory px-6 py-3.5 rounded-[5px] text-sm font-medium transition-colors duration-300 hover:bg-walnut-deep"
          >
            <MessageCircle className="h-4 w-4 text-brass-light" aria-hidden="true" />
            Enquire via WhatsApp
          </a>

          <a
            href={prepared.mailtoUrl}
            className="inline-flex items-center gap-2.5 border border-ink/25 px-5 py-3.5 rounded-[5px] text-sm font-medium text-ink transition-colors duration-300 hover:border-brass hover:text-brass"
          >
            <Mail className="h-4 w-4 text-taupe" aria-hidden="true" />
            Send via Email
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 border border-ink/18 px-4 py-3.5 rounded-[5px] text-sm font-medium text-taupe transition-colors duration-300 hover:border-ink/40 hover:text-ink cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-brass" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-taupe">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-medium text-taupe">Call Front Desk:</span>
            <a
              href={prepared.primaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-ink hover:text-brass transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              {prepared.primaryPhoneDisplay}
            </a>
            <a
              href={prepared.secondaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-ink hover:text-brass transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              {prepared.secondaryPhoneDisplay}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setPrepared(null)}
            className="inline-flex items-center gap-1.5 text-brass hover:text-ink transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "w-full bg-transparent border-0 border-b border-ink/22 px-0 py-2.5 text-sm text-ink placeholder:text-taupe/70 transition-colors duration-300 focus:border-brass focus:outline-none";
  const labelBase = "block text-xs font-medium text-taupe mb-1";
  const errorClass = "mt-1.5 text-xs text-[#9A4A2E]";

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
            className={cn(inputBase, errors.fullName && "border-[#9A4A2E]")}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className={errorClass} role="alert">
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
            className={cn(inputBase, errors.phone && "border-[#9A4A2E]")}
            {...register("phone")}
          />
          {errors.phone && (
            <p className={errorClass} role="alert">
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
            min={todayIso || undefined}
            aria-invalid={Boolean(errors.checkIn)}
            className={cn(inputBase, errors.checkIn && "border-[#9A4A2E]")}
            {...register("checkIn")}
          />
          {errors.checkIn && (
            <p className={errorClass} role="alert">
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
            min={checkInValue ? addDaysIso(checkInValue, 1) : todayIso || undefined}
            aria-invalid={Boolean(errors.checkOut)}
            className={cn(inputBase, errors.checkOut && "border-[#9A4A2E]")}
            {...register("checkOut")}
          />
          {errors.checkOut && (
            <p className={errorClass} role="alert">
              {errors.checkOut.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        <div>
          <label htmlFor={`${idPrefix}-adults`} className={labelBase}>
            Adults *
          </label>
          <input
            id={`${idPrefix}-adults`}
            type="number"
            min={1}
            max={16}
            aria-invalid={Boolean(errors.adults)}
            className={cn(inputBase, errors.adults && "border-[#9A4A2E]")}
            {...register("adults")}
          />
          {errors.adults && (
            <p className={errorClass} role="alert">
              {errors.adults.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-children`} className={labelBase}>
            Children
          </label>
          <input
            id={`${idPrefix}-children`}
            type="number"
            min={0}
            max={12}
            aria-invalid={Boolean(errors.children)}
            className={cn(inputBase, errors.children && "border-[#9A4A2E]")}
            {...register("children")}
          />
          {errors.children && (
            <p className={errorClass} role="alert">
              {errors.children.message}
            </p>
          )}
        </div>

        <div className="col-span-2">
          <label htmlFor={`${idPrefix}-room`} className={labelBase}>
            Room Preference
          </label>
          <select
            id={`${idPrefix}-room`}
            aria-invalid={Boolean(errors.roomPreference)}
            className={cn(
              inputBase,
              "bg-ivory cursor-pointer",
              errors.roomPreference && "border-[#9A4A2E]"
            )}
            {...register("roomPreference")}
          >
            {ROOM_PREFERENCE_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-ivory text-ink">
                {option}
              </option>
            ))}
          </select>
          {errors.roomPreference && (
            <p className={errorClass} role="alert">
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
          <p className={errorClass} role="alert">
            {errors.message.message}
          </p>
        )}
      </div>

      {submitError && (
        <p className={errorClass} role="alert">
          {submitError}
        </p>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex items-center justify-between gap-6 min-w-[236px] h-[52px] px-7 rounded-[5px] bg-walnut text-ivory font-sans text-[15px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-walnut-deep active:scale-[0.985] disabled:opacity-60 cursor-pointer"
        >
          <span>
            {isSubmitting ? "Preparing Enquiry..." : "Review Stay Enquiry"}
          </span>
          <DirectionalCue className="text-brass-light group-hover:translate-x-1" />
        </button>

        <p className="text-xs text-taupe leading-relaxed">
          Check-in {HOTEL_INFO.checkIn} &middot; Check-out {HOTEL_INFO.checkOut}
        </p>
      </div>
    </form>
  );
}
