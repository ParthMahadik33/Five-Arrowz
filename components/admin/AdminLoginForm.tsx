"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { staffLoginSchema, type StaffLoginInput } from "@/lib/auth/validation";

interface AdminLoginFormProps {
  nextPath?: string;
}

function sanitizeNextPath(raw?: string): string {
  if (!raw || !raw.startsWith("/admin") || raw.startsWith("//")) {
    return "/admin";
  }
  if (raw === "/admin/login") return "/admin";
  return raw;
}

export function AdminLoginForm({ nextPath }: AdminLoginFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StaffLoginInput>({
    resolver: zodResolver(staffLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: StaffLoginInput) => {
    setServerError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setServerError(
          payload?.error || "Unable to sign in. Please verify your credentials."
        );
        return;
      }

      const destination = sanitizeNextPath(nextPath);
      router.replace(destination);
      router.refresh();
    } catch {
      setServerError(
        "Unable to reach the authentication server. Please try again."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="staff-email"
          className="block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2"
        >
          Staff Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="staff-email"
            type="email"
            autoComplete="username"
            placeholder="name@fivearrowzhotel.com"
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-[5px] border border-ink/20 bg-cream/65 pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-muted/65 transition-colors focus:border-walnut-btn focus:bg-paper focus:outline-none"
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p role="alert" className="mt-1.5 text-xs text-[#8C3B2B]">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="staff-password"
          className="block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="staff-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            className="w-full rounded-[5px] border border-ink/20 bg-cream/65 pl-10 pr-11 py-2.5 text-base sm:text-sm text-ink placeholder:text-muted/65 transition-colors focus:border-walnut-btn focus:bg-paper focus:outline-none"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-muted hover:text-ink transition-colors cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
        </div>
        {errors.password && (
          <p role="alert" className="mt-1.5 text-xs text-[#8C3B2B]">
            {errors.password.message}
          </p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-[5px] border border-[#8C3B2B]/30 bg-[#8C3B2B]/8 px-3.5 py-2.5 text-xs font-medium text-[#7A2E20]"
        >
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="group w-full inline-flex items-center justify-center gap-2.5 h-11 rounded-[5px] bg-walnut-btn text-cream text-sm font-medium transition-colors duration-200 hover:bg-walnut-btn-hover disabled:opacity-60 cursor-pointer"
      >
        <span>{isSubmitting ? "Signing In..." : "Sign In to Operations Portal"}</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>
    </form>
  );
}
