"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BedDouble,
  CalendarCheck,
  CreditCard,
  DoorOpen,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  ADMIN_NAV_ITEMS,
  hasPermission,
  ROLE_LABELS,
  type AdminNavIcon,
  type AdminNavItem,
} from "@/lib/auth/permissions";
import type { AuthenticatedStaff } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<AdminNavIcon, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  LayoutDashboard,
  CalendarCheck,
  DoorOpen,
  BedDouble,
  Users,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Settings,
};

interface AdminShellProps {
  user: AuthenticatedStaff;
  environmentLabel: string;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  environmentLabel,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const activeNavItem =
    ADMIN_NAV_ITEMS.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? ADMIN_NAV_ITEMS[0];

  const renderNavItem = (item: AdminNavItem) => {
    const Icon = ICON_MAP[item.icon];
    const permitted = hasPermission(user.role, item.requiredPermission);
    const isActive =
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname === item.href || pathname.startsWith(`${item.href}/`);

    if (!permitted) {
      return (
        <div
          key={item.slug}
          aria-disabled="true"
          title={`Unavailable for ${ROLE_LABELS[user.role]} role`}
          className="flex items-center justify-between gap-2 rounded-[5px] px-3 py-2.5 text-sm text-taupe-light/40 select-none cursor-not-allowed"
        >
          <span className="flex items-center gap-3 min-w-0">
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{item.label}</span>
          </span>
          <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" strokeWidth={1.75} />
        </div>
      );
    }

    return (
      <Link
        key={item.slug}
        href={item.href}
        className={cn(
          "flex items-center justify-between gap-2 rounded-[5px] px-3 py-2.5 text-sm transition-colors duration-150",
          isActive
            ? "bg-taupe-active text-ink font-semibold shadow-sm"
            : "text-ivory-text/85 hover:bg-walnut-deep/55 hover:text-ivory-text font-medium"
        )}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
          <span className="truncate">{item.label}</span>
        </span>
        {!item.implemented && (
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-[3px] shrink-0",
              isActive
                ? "bg-ink/10 text-ink"
                : "bg-ivory-text/10 text-taupe-light/85"
            )}
          >
            Soon
          </span>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-walnut-footer text-ivory-text">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-3 border-b border-ivory-text/14 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3 min-w-0">
          <Image
            src="/assets/images/logo.png"
            alt="Five Arrowz Hotel"
            width={120}
            height={95}
            className="h-10 w-auto object-contain shrink-0"
          />
          <div className="min-w-0">
            <p className="font-editorial text-lg leading-tight text-ivory-text truncate">
              Five Arrowz
            </p>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-taupe-light/80">
              Hotel Operations
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation drawer"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-[5px] text-taupe-light hover:bg-walnut-deep/60 hover:text-ivory-text cursor-pointer"
        >
          <X className="h-5 w-5" strokeWidth={1.8} />
        </button>
      </div>

      {/* Primary Sidebar Navigation */}
      <nav
        aria-label="Admin Navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe-light/65">
          Operations
        </p>
        {ADMIN_NAV_ITEMS.slice(0, 6).map(renderNavItem)}

        <p className="px-3 pt-5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe-light/65">
          Administration
        </p>
        {ADMIN_NAV_ITEMS.slice(6).map(renderNavItem)}
      </nav>

      {/* Bottom Utility Link */}
      <div className="border-t border-ivory-text/14 px-4 py-3.5 space-y-2.5">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded-[5px] px-2.5 py-2 text-xs font-medium text-taupe-light hover:bg-walnut-deep/50 hover:text-ivory-text transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream text-ink flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-ink/12">
        {sidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[84vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-ink/12 bg-paper/95 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-ink/15 text-ink hover:bg-cream cursor-pointer shrink-0"
              >
                <Menu className="h-5 w-5" strokeWidth={1.9} />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-editorial text-xl sm:text-2xl font-medium text-ink truncate">
                    {activeNavItem.label}
                  </h1>
                  <span className="hidden sm:inline-flex items-center rounded-[4px] border border-bronze/45 bg-sand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink shrink-0">
                    {environmentLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Staff Identity & Logout */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-ink leading-tight">
                  {user.name}
                </p>
                <p className="text-[11px] font-medium text-muted">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>

              <span className="sm:hidden inline-flex items-center rounded-[4px] bg-sand px-2 py-1 text-[11px] font-semibold text-ink">
                {ROLE_LABELS[user.role]}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex items-center gap-2 rounded-[5px] border border-ink/20 bg-cream px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span className="hidden xs:inline">
                  {signingOut ? "Signing out..." : "Sign Out"}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
