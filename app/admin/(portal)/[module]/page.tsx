import { notFound } from "next/navigation";
import { findNavItemBySlug, hasPermission } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import { ModuleStatusCard } from "@/components/admin/ModuleStatusCard";

export const dynamic = "force-dynamic";

interface AdminModulePageProps {
  params: Promise<{ module: string }>;
}

export default async function AdminModulePage({
  params,
}: AdminModulePageProps) {
  const { module: slug } = await params;
  const navItem = findNavItemBySlug(slug);

  if (!navItem || navItem.slug === "dashboard") {
    notFound();
  }

  const session = await requireStaffSession(navItem.href);
  const permitted = hasPermission(
    session.user.role,
    navItem.requiredPermission
  );

  return (
    <ModuleStatusCard
      mode={permitted ? "upcoming" : "forbidden"}
      moduleItem={navItem}
      userRole={session.user.role}
    />
  );
}
