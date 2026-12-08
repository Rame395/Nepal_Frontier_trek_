import { connection } from "next/server";
import AdminForgotClient from "@/components/admin/AdminForgotClient";
import { getAdminPortalBasePath } from "@/lib/auth/admin-portal";

export default async function AdminForgotPasswordPage() {
  await connection();
  return <AdminForgotClient portalBase={getAdminPortalBasePath()} />;
}
