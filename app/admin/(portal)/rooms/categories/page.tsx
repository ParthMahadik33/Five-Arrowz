import { requireStaffSession } from "@/lib/auth/session";
import { findNavItemBySlug, hasPermission } from "@/lib/auth/permissions";
import { listCategoriesWithCounts } from "@/lib/admin/rooms";
import { RoomsSubNav } from "@/components/admin/RoomsSubNav";
import { RoomCategoriesClient } from "@/components/admin/RoomCategoriesClient";
import { ModuleStatusCard } from "@/components/admin/ModuleStatusCard";

export const dynamic = "force-dynamic";

export default async function AdminRoomCategoriesPage() {
  const session = await requireStaffSession("/admin/rooms/categories");
  const { role } = session.user;

  const canViewTariffs = hasPermission(role, "rooms:view_tariffs");
  if (!canViewTariffs) {
    const roomsNav = findNavItemBySlug("rooms")!;
    return (
      <ModuleStatusCard
        mode="forbidden"
        moduleItem={{
          ...roomsNav,
          label: "Room Categories & Tariffs",
        }}
        userRole={role}
      />
    );
  }

  const canManageCategories = hasPermission(role, "rooms:manage_categories");
  const initialCategories = await listCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <RoomsSubNav canViewTariffs={canViewTariffs} />
      <RoomCategoriesClient
        initialCategories={initialCategories}
        canManageCategories={canManageCategories}
      />
    </div>
  );
}
