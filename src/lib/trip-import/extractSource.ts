import "server-only";
import dns from "node:dns/promises";
import net from "node:net";
import zlib from "node:zlib";
import {
  inspectPdfBufferPreFlight,
  runPreFlightTextGuardrails,
} from "@/lib/trip-import/preFlightGuardrails";

export type ExtractedSource =
  | { kind: "pdf"; base64: string; filename: string; warnings?: string[] }
  | { kind: "text"; text: string; label: string; warnings?: string[] };

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB

function isPrivateOrLoopbackIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b !== undefined && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b !== undefined && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return true;
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
    if (lower.startsWith("fe80")) return true;
    if (lower.startsWith("::ffff:")) {
      return isPrivateOrLoopbackIp(lower.slice(7));
    }
  }
  return false;
}

/**
 * Pure-Node DOCX (PKZIP + word/document.xml) text extractor that reads the
 * ZIP End of Central Directory (EOCD 0x06054b50) & Central Directory (0x02014b50)
 * so Google Docs, Word Online, LibreOffice, and MS Word files (including Data
 * Descriptor streams where local compSize === 0) extract reliably.
 */
export function extractDocxText(buffer: Buffer): string {
  if (
    buffer.length < 22 ||
    buffer[0] !== 0x50 ||
    buffer[1] !== 0x4b ||
    buffer[2] !== 0x03 ||
    buffer[3] !== 0x04
  ) {
    throw new Error("Invalid DOCX file (not a valid ZIP archive).");
  }

  const minEocdPos = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minEocdPos; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  let xmlContent = "";

  if (eocdOffset >= 0) {
    const cdSize = buffer.readUInt32LE(eocdOffset + 12);
    const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
    let cursor = cdOffset;
    const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

    while (cursor + 46 <= cdEnd) {
      if (buffer.readUInt32LE(cursor) !== 0x02014b50) break;

      const compression = buffer.readUInt16LE(cursor + 10);
      const compSize = buffer.readUInt32LE(cursor + 20);
      const nameLen = buffer.readUInt16LE(cursor + 28);
      const extraLen = buffer.readUInt16LE(cursor + 30);
      const commentLen = buffer.readUInt16LE(cursor + 32);
      const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

      const entryName = buffer.toString("utf8", cursor + 46, cursor + 46 + nameLen);

      if (entryName === "word/document.xml") {
        if (
          localHeaderOffset + 30 <= buffer.length &&
          buffer.readUInt32LE(localHeaderOffset) === 0x04034b50
        ) {
          const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
          const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
          const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
          if (dataStart + compSize <= buffer.length) {
            const compressed = buffer.subarray(dataStart, dataStart + compSize);
            const rawXml =
              compression === 0
                ? compressed
                : compression === 8
                  ? zlib.inflateRawSync(compressed)
                  : Buffer.alloc(0);
            xmlContent = rawXml.toString("utf8");
          }
        }
        break;
      }

      cursor += 46 + nameLen + extraLen + commentLen;
    }
  }

  // Fallback linear local-header scan
  if (!xmlContent) {
    let offset = 0;
    while (offset + 30 <= buffer.length) {
      if (buffer.readUInt32LE(offset) !== 0x04034b50) break;
      const compression = buffer.readUInt16LE(offset + 8);
      const compSize = buffer.readUInt32LE(offset + 18);
      const nameLen = buffer.readUInt16LE(offset + 26);
      const extraLen = buffer.readUInt16LE(offset + 28);
      const nameStart = offset + 30;
      const dataStart = nameStart + nameLen + extraLen;
      if (compSize === 0 || dataStart + compSize > buffer.length) break;

      const entryName = buffer.toString("utf8", nameStart, nameStart + nameLen);
      if (entryName === "word/document.xml") {
        const compressed = buffer.subarray(dataStart, dataStart + compSize);
        const rawXml =
          compression === 0
            ? compressed
            : compression === 8
              ? zlib.inflateRawSync(compressed)
              : Buffer.alloc(0);
        xmlContent = rawXml.toString("utf8");
        break;
      }
      offset = dataStart + compSize;
    }
  }

  if (!xmlContent) {
    throw new Error("Could not locate word/document.xml inside DOCX file.");
  }

  return xmlContent
    .replace(/<\/w:p>/g, "\n")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:tc>/g, " | ")
    .replace(/<w:tab\/>/g, " ")
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractUploadedFileSource(
  buffer: Buffer,
  filename: string
): ExtractedSource {
  if (buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (buffer.length > MAX_FILE_BYTES) {
    throw new Error("File exceeds the 15 MB limit.");
  }

  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf") || buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    const pdfCheck = inspectPdfBufferPreFlight(buffer);
    if (!pdfCheck.ok) {
      throw new Error(pdfCheck.error || "Invalid PDF file.");
    }
    return {
      kind: "pdf",
      base64: buffer.toString("base64"),
      filename,
    };
  }

  if (lower.endsWith(".docx")) {
    const text = extractDocxText(buffer);
    if (!text || text.length < 40) {
      throw new Error("DOCX file contained no readable text.");
    }
    const textCheck = runPreFlightTextGuardrails(text, filename);
    if (!textCheck.ok) {
      throw new Error(textCheck.error || "Document rejected by pre-flight check.");
    }
    return {
      kind: "text",
      text,
      label: filename,
      warnings: textCheck.warnings,
    };
  }

  throw new Error("Unsupported file type. Upload a .pdf or .docx file.");
}

export async function extractWebUrlSource(rawUrl: string): Promise<ExtractedSource> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Invalid URL format.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Private or local network URLs are not allowed.");
  }

  const resolved = await dns.lookup(hostname, { all: true });
  if (
    resolved.length === 0 ||
    resolved.some((r) => isPrivateOrLoopbackIp(r.address))
  ) {
    throw new Error("Target host resolves to a restricted network address.");
  }

  const res = await fetch(parsed.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; NepalFrontierTrek-BotImporter/3.0)",
      Accept: "text/html,application/xhtml+xml,text/plain",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch URL (HTTP ${res.status}).`);
  }

  const html = (await res.text()).slice(0, MAX_HTML_BYTES);
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<form[\s\S]*?<\/form>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (text.length < 100) {
    throw new Error(
      "Could not extract readable content from that URL (site may require JavaScript rendering or block scrapers)."
    );
  }

  const textCheck = runPreFlightTextGuardrails(text, parsed.hostname);
  if (!textCheck.ok) {
    throw new Error(textCheck.error || "URL content rejected by pre-flight check.");
  }

  return {
    kind: "text",
    text: text.slice(0, 65000),
    label: parsed.hostname,
    warnings: textCheck.warnings,
  };
}
