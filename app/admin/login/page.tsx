import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";
import { getCurrentStaffSession } from "@/lib/auth/session";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const existingSession = await getCurrentStaffSession();
  if (existingSession) {
    redirect("/admin");
  }

  const params = await searchParams;
  const neonBranch = process.env.NEON_BRANCH || "development";
  const isDevEnvironment = neonBranch !== "production";

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-md flex items-center justify-between text-xs text-muted">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Public Website</span>
        </Link>

        {isDevEnvironment && (
          <span className="inline-flex items-center rounded-[4px] border border-bronze/40 bg-sand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
            DEMO / DEV ({neonBranch})
          </span>
        )}
      </div>

      <main className="mx-auto w-full max-w-md my-8">
        <div className="rounded-[8px] border border-ink/14 bg-paper p-7 sm:p-9 shadow-[0_14px_40px_rgba(43,27,18,0.08)]">
          <div className="flex flex-col items-center text-center mb-7">
            <Image
              src="/assets/images/logo-dark.png"
              alt="Five Arrowz Hotel"
              width={160}
              height={126}
              priority
              className="h-14 w-auto object-contain mb-4"
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bronze">
              Staff Operations Portal
            </p>
            <h1 className="font-editorial text-3xl font-medium text-ink mt-1">
              Sign in to continue
            </h1>
            <p className="text-xs text-muted mt-1.5 max-w-xs leading-relaxed">
              Authorised Five Arrowz Hotel personnel only. All sessions are
              verified server-side and recorded in the audit log.
            </p>
          </div>

          <AdminLoginForm nextPath={params.next} />

          <div className="mt-6 pt-5 border-t border-ink/10 flex items-center justify-center gap-2 text-[11px] text-muted">
            <Shield className="h-3.5 w-3.5 text-bronze shrink-0" strokeWidth={1.85} />
            <span>Role-based access control · HTTP-only session cookies</span>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-[11px] text-muted">
        Five Arrowz Hotel, Close to International Airport, Mumbai · Internal Management System
      </footer>
    </div>
  );
}
