"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
} from "lucide-react";
import {
  bookingEnquirySchema,
  ROOM_PREFERENCE_OPTIONS,
  type BookingDraft,
  type BookingEnquiryInput,
} from "@/lib/validations";
import {
  addDaysIso,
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
        <div className="border-t border-b border-ink/14 py-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-bronze">
            {prepared.mode === "api"
              ? "Enquiry Submitted"
              : "Enquiry Summary Ready — Direct Desk Confirmation"}
          </p>
          <p className="text-sm text-ink/85 leading-relaxed body-pretty">
            {prepared.mode === "api"
              ? "Your stay enquiry has been forwarded to Five Arrowz Hotel. Our reception desk will confirm current room availability and applicable tariff details."
              : "Room inventory is confirmed directly by our 24-hours front desk — no rooms are automatically reserved until confirmed by the hotel. Send this enquiry directly via WhatsApp or Email below."}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-2 text-sm">
            <div>
              <dt className="text-xs font-medium text-muted">Guest</dt>
              <dd className="text-ink mt-0.5">
                {prepared.referenceSummary.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Contact</dt>
              <dd className="text-ink mt-0.5">
                {prepared.referenceSummary.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Stay Dates</dt>
              <dd className="text-ink mt-0.5">
                {formatDisplayDate(prepared.referenceSummary.checkIn)} &rarr;{" "}
                {formatDisplayDate(prepared.referenceSummary.checkOut)}
                {prepared.nights > 0 && (
                  <span className="text-muted">
                    {" "}
                    ({prepared.nights} {prepared.nights === 1 ? "night" : "nights"})
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">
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

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
          <a
            href={prepared.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 bg-walnut-btn text-cream px-6 py-3 rounded-[5px] text-sm font-medium transition-colors duration-250 hover:bg-walnut-btn-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Enquire via WhatsApp
          </a>

          <div className="grid grid-cols-2 sm:contents gap-2.5">
            <a
              href={prepared.mailtoUrl}
              className="inline-flex items-center justify-center gap-2 border border-ink/25 px-4 sm:px-5 py-3 rounded-[5px] text-sm font-medium text-ink transition-colors duration-250 hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 border border-ink/18 px-4 py-3 rounded-[5px] text-sm font-medium text-ink-muted transition-colors duration-250 hover:border-ink/40 hover:text-ink cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-bronze" aria-hidden="true" />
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
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-medium text-muted">Call Front Desk:</span>
            <a
              href={prepared.primaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-ink hover:text-bronze transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              {prepared.primaryPhoneDisplay}
            </a>
            <a
              href={prepared.secondaryPhoneHref}
              className="inline-flex items-center gap-1.5 text-ink hover:text-bronze transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              {prepared.secondaryPhoneDisplay}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setPrepared(null)}
            className="inline-flex items-center gap-1.5 text-walnut-btn hover:text-ink transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "w-full bg-transparent border-0 border-b border-ink/22 px-0 py-2.5 text-base sm:text-sm text-ink placeholder:text-muted/70 transition-colors duration-300 focus:border-walnut-btn focus:outline-none";
  const labelBase = "block text-xs font-medium text-ink-muted mb-1";
  const errorClass = "mt-1.5 text-xs text-[#8C3B2B]";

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
            className={cn(inputBase, errors.fullName && "border-[#8C3B2B]")}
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
            className={cn(inputBase, errors.phone && "border-[#8C3B2B]")}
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
            className={cn(inputBase, errors.checkIn && "border-[#8C3B2B]")}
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
            min={
              checkInValue ? addDaysIso(checkInValue, 1) : todayIso || undefined
            }
            aria-invalid={Boolean(errors.checkOut)}
            className={cn(inputBase, errors.checkOut && "border-[#8C3B2B]")}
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
            className={cn(inputBase, errors.adults && "border-[#8C3B2B]")}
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
            className={cn(inputBase, errors.children && "border-[#8C3B2B]")}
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
              "bg-paper cursor-pointer",
              errors.roomPreference && "border-[#8C3B2B]"
            )}
            {...register("roomPreference")}
          >
            {ROOM_PREFERENCE_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-paper text-ink">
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

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 sm:min-w-[220px] h-[50px] px-7 rounded-[5px] bg-walnut-btn text-cream font-sans text-sm font-medium transition-colors duration-250 hover:bg-walnut-btn-hover active:scale-[0.985] disabled:opacity-60 cursor-pointer"
        >
          <span>
            {isSubmitting ? "Preparing Enquiry..." : "Review Stay Enquiry"}
          </span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </button>

        <p className="text-xs text-muted leading-relaxed">
          Check-in {HOTEL_INFO.checkIn} &middot; Check-out {HOTEL_INFO.checkOut}
        </p>
      </div>
    </form>
  );
}
