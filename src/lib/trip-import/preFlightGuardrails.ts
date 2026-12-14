import "server-only";

export interface PreFlightCheckResult {
  ok: boolean;
  error?: string;
  warnings: string[];
}

const REGION_KEYWORDS = [
  "everest",
  "khumbu",
  "annapurna",
  "langtang",
  "manaslu",
  "mustang",
  "dolpo",
  "kanchenjunga",
  "makalu",
  "dhaulagiri",
  "pokhara",
  "kathmandu",
  "chitwan",
  "lumbini",
  "tamang",
  "gokyo",
  "mardi",
  "poon hill",
  "pikey",
  "island peak",
  "mera peak",
  "ama dablam",
];

const TRAVEL_CONTEXT_SIGNALS = [
  "trek",
  "trail",
  "itinerary",
  "altitude",
  "kathmandu",
  "nepal",
  "himalaya",
  "mountain",
  "guide",
  "permit",
  "teahouse",
  "lodge",
  "tour",
  "expedition",
  "base camp",
  "day 1",
  "acclimatization",
  "flight",
  "jeep",
  "hotel",
  "peak",
  "valley",
  "pass",
];

/**
 * Inspects raw PDF bytes for encryption, missing fonts (scanned-only PDFs),
 * and non-PDF payloads before sending anything to the LLM.
 */
export function inspectPdfBufferPreFlight(buffer: Buffer): {
  ok: boolean;
  error?: string;
} {
  if (buffer.length < 5 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return {
      ok: false,
      error: "Invalid file format: missing %PDF- binary signature.",
    };
  }

  // Scan Latin-1 representation for PDF dictionary markers
  const ascii = buffer.toString("latin1");

  if (/\/Encrypt\b/.test(ascii)) {
    return {
      ok: false,
      error: "PDF is password-encrypted and cannot be parsed.",
    };
  }

  const hasFont = /\/Font\b|\/Type\s*\/Font\b/.test(ascii);
  const hasImage = /\/Subtype\s*\/Image\b/.test(ascii);
  if (!hasFont && hasImage) {
    return {
      ok: false,
      error:
        "PDF appears to be a scanned image without selectable text (no embedded fonts). Please run OCR or upload a text-based PDF/DOCX.",
    };
  }

  return { ok: true };
}

/**
 * Checks extracted text (from DOCX or Web URL) against unrelated document
 * patterns (CVs, tax/financial statements) and checks filename vs. content
 * region mismatches.
 */
export function runPreFlightTextGuardrails(
  text: string,
  filenameOrLabel: string
): PreFlightCheckResult {
  const warnings: string[] = [];
  const lower = text.toLowerCase();

  const travelHits = TRAVEL_CONTEXT_SIGNALS.filter((kw) =>
    lower.includes(kw)
  ).length;

  const financialSignals = [
    "tax return",
    "form 1040",
    "w-2",
    "balance sheet",
    "account statement",
    "adjusted gross income",
    "taxable income",
  ].filter((kw) => lower.includes(kw));

  if (financialSignals.length >= 2 && travelHits < 2) {
    return {
      ok: false,
      error:
        "Unrelated document rejected: detected financial or tax statement content.",
      warnings,
    };
  }

  const resumeSignals = [
    "curriculum vitae",
    "work experience",
    "professional summary",
    "references available",
    "objective",
  ].filter((kw) => lower.includes(kw));

  if (resumeSignals.length >= 2 && travelHits < 2) {
    return {
      ok: false,
      error: "Unrelated document rejected: detected personal resume / CV.",
      warnings,
    };
  }

  const fileLower = filenameOrLabel.toLowerCase();
  const filenameRegions = REGION_KEYWORDS.filter((kw) =>
    fileLower.includes(kw)
  );
  for (const kw of filenameRegions) {
    if (!lower.includes(kw)) {
      warnings.push(
        `Filename mentions "${kw}", which does not appear in the extracted document text — verify you uploaded the right file.`
      );
      break;
    }
  }

  return { ok: true, warnings };
}
