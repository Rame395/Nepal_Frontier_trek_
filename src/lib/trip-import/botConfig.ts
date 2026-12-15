import "server-only";
import prisma from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/auth/crypto";

export interface StoredBotConfig {
  geminiKeysEncrypted?: string[];
  openaiKeyEncrypted?: string | null;
  geminiModel?: string;
  updatedAt?: string;
}

export interface BotRuntimeConfig {
  geminiKeys: string[];
  openaiKey: string;
  geminiModel: string;
}

export interface BotMaskedSettings {
  geminiKeysMasked: string[];
  hasOpenAiKey: boolean;
  openaiKeyMasked: string | null;
  hasEnvGeminiKey: boolean;
  hasEnvOpenAiKey: boolean;
  geminiModel: string;
  updatedAt: string | null;
}

const DEPRECATED_MODELS = new Set([
  "gemini-2.0-flash",
  "gemini-2.5-flash-lite",
]);

export function sanitizeGeminiModel(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || DEPRECATED_MODELS.has(trimmed)) {
    return "gemini-2.5-flash";
  }
  return trimmed;
}

export function maskApiKey(raw: string): string {
  const s = raw.trim();
  if (s.length <= 10) return "••••••••";
  return `${s.slice(0, 6)}••••${s.slice(-4)}`;
}

async function readStoredBotConfig(): Promise<StoredBotConfig | null> {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { botConfig: true },
    });
    if (!row?.botConfig || typeof row.botConfig !== "object") return null;
    return row.botConfig as StoredBotConfig;
  } catch {
    return null;
  }
}

export async function getBotRuntimeConfig(): Promise<BotRuntimeConfig> {
  const stored = await readStoredBotConfig();
  const uiGeminiKeys: string[] = [];

  if (Array.isArray(stored?.geminiKeysEncrypted)) {
    for (const enc of stored.geminiKeysEncrypted) {
      if (typeof enc !== "string" || !enc) continue;
      try {
        const plain = decryptSecret(enc).trim();
        if (plain) uiGeminiKeys.push(plain);
      } catch {
        // Ignore unreadable ciphertexts (e.g., if AUTH_SECRET rotated)
      }
    }
  }

  const envGemini = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiKeys = Array.from(
    new Set([...uiGeminiKeys, ...(envGemini ? [envGemini] : [])])
  );

  let uiOpenAi = "";
  if (typeof stored?.openaiKeyEncrypted === "string" && stored.openaiKeyEncrypted) {
    try {
      uiOpenAi = decryptSecret(stored.openaiKeyEncrypted).trim();
    } catch {}
  }
  const openaiKey = uiOpenAi || process.env.OPENAI_API_KEY?.trim() || "";
  const geminiModel = sanitizeGeminiModel(
    stored?.geminiModel || process.env.GEMINI_MODEL
  );

  return { geminiKeys, openaiKey, geminiModel };
}

export async function getBotMaskedSettings(): Promise<BotMaskedSettings> {
  const stored = await readStoredBotConfig();
  const geminiKeysMasked: string[] = [];

  if (Array.isArray(stored?.geminiKeysEncrypted)) {
    for (const enc of stored.geminiKeysEncrypted) {
      if (typeof enc !== "string" || !enc) continue;
      try {
        const plain = decryptSecret(enc).trim();
        if (plain) geminiKeysMasked.push(maskApiKey(plain));
      } catch {}
    }
  }

  let openaiKeyMasked: string | null = null;
  if (typeof stored?.openaiKeyEncrypted === "string" && stored.openaiKeyEncrypted) {
    try {
      const plain = decryptSecret(stored.openaiKeyEncrypted).trim();
      if (plain) openaiKeyMasked = maskApiKey(plain);
    } catch {}
  }

  return {
    geminiKeysMasked,
    hasOpenAiKey: Boolean(openaiKeyMasked),
    openaiKeyMasked,
    hasEnvGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    hasEnvOpenAiKey: Boolean(process.env.OPENAI_API_KEY?.trim()),
    geminiModel: sanitizeGeminiModel(
      stored?.geminiModel || process.env.GEMINI_MODEL
    ),
    updatedAt: stored?.updatedAt ?? null,
  };
}

export async function saveBotSettings(input: {
  geminiKeys?: string[];
  clearGeminiKeys?: boolean;
  openaiKey?: string | null;
  clearOpenAiKey?: boolean;
  geminiModel?: string;
}): Promise<BotMaskedSettings> {
  const existing = (await readStoredBotConfig()) ?? {};

  let geminiKeysEncrypted = existing.geminiKeysEncrypted ?? [];
  if (input.clearGeminiKeys) {
    geminiKeysEncrypted = [];
  } else if (Array.isArray(input.geminiKeys)) {
    const cleaned = Array.from(
      new Set(input.geminiKeys.map((k) => k.trim()).filter(Boolean))
    ).slice(0, 10);
    if (cleaned.length > 0) {
      geminiKeysEncrypted = cleaned.map((k) => encryptSecret(k));
    }
  }

  let openaiKeyEncrypted = existing.openaiKeyEncrypted ?? null;
  if (input.clearOpenAiKey) {
    openaiKeyEncrypted = null;
  } else if (typeof input.openaiKey === "string" && input.openaiKey.trim()) {
    openaiKeyEncrypted = encryptSecret(input.openaiKey.trim());
  }

  const nextConfig: StoredBotConfig = {
    geminiKeysEncrypted,
    openaiKeyEncrypted,
    geminiModel: sanitizeGeminiModel(input.geminiModel ?? existing.geminiModel),
    updatedAt: new Date().toISOString(),
  };

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: { botConfig: nextConfig as never },
    create: {
      id: "default",
      botConfig: nextConfig as never,
    },
  });

  return getBotMaskedSettings();
}
