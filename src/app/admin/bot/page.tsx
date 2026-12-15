import { Suspense } from "react";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import { getBotMaskedSettings } from "@/lib/trip-import/botConfig";
import AdminBotStudioClient from "@/components/admin/AdminBotStudioClient";

async function AdminBotGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWriteTrips = hasAdminPermission(auth.admin.role, "trips:write");
  const canWriteJournal = hasAdminPermission(auth.admin.role, "journal:write");
  const botSettings = await getBotMaskedSettings();

  return (
    <AdminBotStudioClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWriteTrips={canWriteTrips}
      canWriteJournal={canWriteJournal}
      hasGeminiKey={
        botSettings.geminiKeysMasked.length > 0 || botSettings.hasEnvGeminiKey
      }
      hasOpenAiFallback={
        botSettings.hasOpenAiKey || botSettings.hasEnvOpenAiKey
      }
      initialBotSettings={botSettings}
    />
  );
}

export default function AdminBotPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center font-mono text-sm text-[#f7841e]">
          Loading KUSHAL&apos;S BOT Studio...
        </div>
      }
    >
      <AdminBotGate />
    </Suspense>
  );
}
