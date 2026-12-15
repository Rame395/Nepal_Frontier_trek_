import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/guards";
import {
  getBotMaskedSettings,
  getBotRuntimeConfig,
  maskApiKey,
  sanitizeGeminiModel,
  saveBotSettings,
} from "@/lib/trip-import/botConfig";

const botSettingsPostSchema = z.object({
  action: z.enum(["save", "test"]).optional().default("save"),
  geminiKeysText: z.string().max(4000).optional(),
  clearGeminiKeys: z.boolean().optional().default(false),
  openaiKey: z.string().max(500).optional(),
  clearOpenAiKey: z.boolean().optional().default(false),
  geminiModel: z.string().max(80).optional(),
  testKey: z.string().max(500).optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  const settings = await getBotMaskedSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = botSettingsPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid settings payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.action === "test") {
      const runtime = await getBotRuntimeConfig();
      const candidateKey = d.testKey?.trim() || runtime.geminiKeys[0] || "";
      if (!candidateKey) {
        return NextResponse.json(
          { ok: false, error: "No Gemini API key found to test." },
          { status: 400 }
        );
      }

      const modelToTest = sanitizeGeminiModel(
        d.geminiModel || runtime.geminiModel
      );
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelToTest
      )}:generateContent?key=${encodeURIComponent(candidateKey)}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Reply OK" }] }],
          generationConfig: { maxOutputTokens: 8, temperature: 0 },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        const hint =
          res.status === 429
            ? "Quota / rate limit reached on this key (HTTP 429). Paste a new key or add a backup key."
            : res.status === 401 || res.status === 403
              ? "Invalid or restricted API key (HTTP 401/403)."
              : `HTTP ${res.status}: ${errText.slice(0, 180)}`;
        return NextResponse.json({
          ok: false,
          error: `${maskApiKey(candidateKey)} (${modelToTest}) — ${hint}`,
        });
      }

      return NextResponse.json({
        ok: true,
        message: `Key ${maskApiKey(candidateKey)} is active on ${modelToTest}.`,
      });
    }

    const geminiKeys =
      typeof d.geminiKeysText === "string"
        ? d.geminiKeysText
            .split(/[\r\n,]+/)
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined;

    const settings = await saveBotSettings({
      geminiKeys,
      clearGeminiKeys: d.clearGeminiKeys,
      openaiKey: d.openaiKey,
      clearOpenAiKey: d.clearOpenAiKey,
      geminiModel: d.geminiModel,
    });

    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    console.error("POST /api/admin/bot/settings error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not save bot AI keys. If you just pulled new code, run `npx prisma db push` first.",
      },
      { status: 500 }
    );
  }
}
