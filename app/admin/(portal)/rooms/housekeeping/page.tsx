import { requireStaffSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { listRoomsWithStatus } from "@/lib/admin/rooms";
import { RoomsSubNav } from "@/components/admin/RoomsSubNav";
import { HousekeepingClient } from "@/components/admin/HousekeepingClient";

export const dynamic = "force-dynamic";

export default async function AdminHousekeepingPage() {
  const session = await requireStaffSession("/admin/rooms/housekeeping");
  const { role } = session.user;

  const canViewTariffs = hasPermission(role, "rooms:view_tariffs");
  const canUpdateHousekeeping = hasPermission(role, "rooms:update_housekeeping");
  const canManageOutOfOrder = hasPermission(role, "rooms:manage_inventory");

  const initialData = await listRoomsWithStatus({
    role,
    page: 1,
    pageSize: 100,
    sortBy: "roomNumber",
    sortDir: "asc",
  });

  return (
    <div className="space-y-6">
      <RoomsSubNav canViewTariffs={canViewTariffs} />
      <HousekeepingClient
        initialData={initialData}
        canUpdateHousekeeping={canUpdateHousekeeping}
        canManageOutOfOrder={canManageOutOfOrder}
      />
    </div>
  );
}
