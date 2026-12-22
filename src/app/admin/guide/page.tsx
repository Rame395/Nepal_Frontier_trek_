import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/guards";
import AdminGuideClient from "@/components/admin/AdminGuideClient";

async function AdminGuideGate() {
  const auth = await requireAdmin();

  return (
    <AdminGuideClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
    />
  );
}

export default function AdminGuidePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f6f2] font-sans text-sm font-medium text-[#f7841e]">
          Loading Quick Admin Guide...
        </div>
      }
    >
      <AdminGuideGate />
    </Suspense>
  );
}
