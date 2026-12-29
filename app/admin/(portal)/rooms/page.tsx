import { requireStaffSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { listRoomsWithStatus } from "@/lib/admin/rooms";
import { RoomsSubNav } from "@/components/admin/RoomsSubNav";
import { RoomsManagerClient } from "@/components/admin/RoomsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminRoomsPage() {
  const session = await requireStaffSession("/admin/rooms");
  const { role } = session.user;

  const canManageInventory = hasPermission(role, "rooms:manage_inventory");
  const canUpdateHousekeeping = hasPermission(role, "rooms:update_housekeeping");
  const canViewTariffs = hasPermission(role, "rooms:view_tariffs");

  const initialData = await listRoomsWithStatus({
    role,
    page: 1,
    pageSize: 25,
    sortBy: "roomNumber",
    sortDir: "asc",
  });

  return (
    <div className="space-y-6">
      <RoomsSubNav canViewTariffs={canViewTariffs} />
      <RoomsManagerClient
        initialData={initialData}
        canManageInventory={canManageInventory}
        canUpdateHousekeeping={canUpdateHousekeeping}
        canViewTariffs={canViewTariffs}
      />
    </div>
  );
}
