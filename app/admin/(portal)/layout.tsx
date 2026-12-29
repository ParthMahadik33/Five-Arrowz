import { requireStaffSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireStaffSession();
  const neonBranch = process.env.NEON_BRANCH || "development";
  const environmentLabel =
    neonBranch === "production"
      ? "Production"
      : `DEMO / DEV (${neonBranch})`;

  return (
    <AdminShell user={session.user} environmentLabel={environmentLabel}>
      {children}
    </AdminShell>
  );
}
