import { connection } from "next/server";
import AdminLoginClient from "@/components/admin/AdminLoginClient";
import { getAdminPortalBasePath } from "@/lib/auth/admin-portal";

export default async function AdminLoginPage() {
  await connection();
  return <AdminLoginClient portalBase={getAdminPortalBasePath()} />;
}
