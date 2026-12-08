import { connection } from "next/server";
import AdminResetClient from "@/components/admin/AdminResetClient";
import { getAdminPortalBasePath } from "@/lib/auth/admin-portal";

export default async function AdminResetPasswordPage() {
  await connection();
  return <AdminResetClient portalBase={getAdminPortalBasePath()} />;
}
