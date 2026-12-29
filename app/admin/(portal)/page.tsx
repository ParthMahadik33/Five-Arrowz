import { requireStaffSession } from "@/lib/auth/session";
import { getDashboardMetrics } from "@/lib/admin/dashboard";
import { DashboardView } from "@/components/admin/DashboardView";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireStaffSession("/admin");
  const data = await getDashboardMetrics(session.user.role);

  return <DashboardView data={data} user={session.user} />;
}
