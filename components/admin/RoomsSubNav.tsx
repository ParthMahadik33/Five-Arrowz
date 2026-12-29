"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BedDouble, Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoomsSubNavProps {
  canViewTariffs: boolean;
}

export function RoomsSubNav({ canViewTariffs }: RoomsSubNavProps) {
  const pathname = usePathname();

  const tabs = [
    {
      label: "All Rooms",
      href: "/admin/rooms",
      icon: BedDouble,
      visible: true,
    },
    {
      label: "Categories & Tariffs",
      href: "/admin/rooms/categories",
      icon: Layers,
      visible: canViewTariffs,
    },
    {
      label: "Housekeeping",
      href: "/admin/rooms/housekeeping",
      icon: Sparkles,
      visible: true,
    },
  ].filter((t) => t.visible);

  return (
    <nav
      aria-label="Rooms Section Navigation"
      className="flex flex-wrap items-center gap-1.5 border-b border-ink/12 pb-3"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-[5px] px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-colors",
              active
                ? "bg-walnut-btn text-cream"
                : "text-ink-muted hover:bg-sand/75 hover:text-ink"
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
