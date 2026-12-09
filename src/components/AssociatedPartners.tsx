import Link from "next/link";

interface AssociatedPartnersProps {
  variant?: "light" | "dark";
}

function NepalGovtEmblem() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="h-12 w-12 sm:h-14 sm:w-14 shrink-0"
      role="img"
      aria-label="Government of Nepal Emblem"
    >
      {/* Rhododendron wreath arc */}
      <path
        d="M21 56 C10 42, 14 20, 40 12 C66 20, 70 42, 59 56"
        fill="none"
        stroke="#c81e2b"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="2 5"
      />
      <path
        d="M20 57 C14 48, 16 32, 24 22 M60 57 C66 48, 64 32, 56 22"
        fill="none"
        stroke="#1c7c3c"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Nepal flag top */}
      <path d="M38 7 L46 12 L40 14 L46 18 L38 18 Z" fill="#dc143c" />
      {/* Himalayan peaks */}
      <path d="M24 44 L34 25 L41 34 L48 23 L57 44 Z" fill="#2d6da8" />
      <path d="M34 25 L38 32 L31 32 Z M48 23 L52 31 L44 31 Z" fill="#ffffff" />
      {/* Green hills & map */}
      <path d="M23 44 Q40 39 57 44 L54 53 Q40 50 26 53 Z" fill="#1e824c" />
      <path d="M31 46 L48 49 L46 53 L29 50 Z" fill="#ffffff" />
      {/* Bottom ribbon */}
      <path
        d="M19 59 Q40 69 61 59"
        fill="none"
        stroke="#c81e2b"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NtbLogo({ dark }: { dark: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 64 64"
        className="h-12 w-12 sm:h-14 sm:w-14 shrink-0"
        role="img"
        aria-label="Nepal Tourism Board"
      >
        {/* Pagoda / Stupa */}
        <path d="M26 12 L30 12 L28 6 Z" fill="#2980b9" />
        <path d="M22 18 L34 18 L32 13 L24 13 Z" fill="#d32f2f" />
        <path d="M20 25 L36 25 L34 19 L22 19 Z" fill="#1976d2" />
        <path d="M18 33 L38 33 L35 26 L21 26 Z" fill="#d32f2f" />
        <rect x="22" y="33" width="12" height="10" fill="#1976d2" />
        {/* Mountain */}
        <path d="M36 43 L47 22 L58 43 Z" fill="#0288d1" />
        <path d="M47 22 L51 30 L43 30 Z" fill="#ffffff" />
        {/* NTB letters */}
        <text
          x="32"
          y="56"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          letterSpacing="3"
          fill={dark ? "#38bdf8" : "#0284c7"}
        >
          NTB
        </text>
      </svg>
      <div
        className={`text-left leading-[1.08] font-heading font-bold uppercase tracking-wide text-[11px] sm:text-xs ${
          dark ? "text-[#38bdf8]" : "text-[#0369a1]"
        }`}
      >
        <div>Nepal</div>
        <div>Tourism</div>
        <div>Board</div>
      </div>
    </div>
  );
}

function TaanLogo() {
  return (
    <svg
      viewBox="0 0 72 72"
      className="h-12 w-12 sm:h-14 sm:w-14 shrink-0"
      role="img"
      aria-label="TAAN - Trekking Agencies Association of Nepal"
    >
      {/* Ice axe handle */}
      <line
        x1="44"
        y1="14"
        x2="26"
        y2="62"
        stroke="#22c55e"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Ice axe pick */}
      <path
        d="M27 16 Q42 10 56 22 Q48 16 36 16 Z"
        fill="#22c55e"
      />
      {/* Emblem circle */}
      <circle
        cx="36"
        cy="38"
        r="16"
        fill="#15803d"
        stroke="#22c55e"
        strokeWidth="2"
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        letterSpacing="1"
        fill="#ffffff"
      >
        TAAN
      </text>
    </svg>
  );
}

function NmaLogo() {
  return (
    <svg
      viewBox="0 0 80 70"
      className="h-12 w-14 sm:h-14 sm:w-16 shrink-0"
      role="img"
      aria-label="NMA - Nepal Mountaineering Association"
    >
      {/* Outer white-bordered triangle */}
      <path
        d="M40 6 L72 58 Q74 62 69 62 L11 62 Q6 62 8 58 Z"
        fill="#ffffff"
        stroke="#d6d3cd"
        strokeWidth="1.5"
      />
      {/* Left blue mountain */}
      <path d="M40 12 L38 50 L14 50 Z" fill="#003893" />
      {/* Right crimson flag peak */}
      <path d="M42 14 L63 48 L42 48 Z" fill="#dc143c" />
      <circle cx="48" cy="40" r="2.6" fill="#ffffff" />
      <circle cx="46.5" cy="29" r="2" fill="#ffffff" />
      {/* Bottom NMA text */}
      <text
        x="40"
        y="59.5"
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        letterSpacing="5"
        fill="#003893"
      >
        NMA
      </text>
    </svg>
  );
}

function KeepLogo({ dark }: { dark: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg
        viewBox="0 0 56 64"
        className="h-12 w-11 sm:h-14 sm:w-12 shrink-0"
        role="img"
        aria-label="KEEP - Kathmandu Environmental Education Project"
      >
        <rect x="4" y="6" width="48" height="24" rx="2" fill="#1d70b8" />
        <path d="M6 30 A22 20 0 0 1 50 30 Z" fill="#0c1b2a" />
        <rect x="4" y="30" width="48" height="28" rx="2" fill="#15803d" />
        <path d="M8 40 L20 26 L28 35 L38 24 L48 40 Z" fill="#22c55e" />
        <text
          x="28"
          y="52"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          letterSpacing="1"
          fill="#ffffff"
        >
          KEEP
        </text>
      </svg>
      <div
        className={`text-left leading-[1.12] font-semibold text-[10px] sm:text-[11px] ${
          dark ? "text-[#7dd3fc]" : "text-[#0f4c81]"
        }`}
      >
        <div>Kathmandu</div>
        <div>Environmental</div>
        <div>Education</div>
        <div>Project</div>
      </div>
    </div>
  );
}

const PARTNERS = [
  {
    id: "govt-nepal",
    title: "Government of Nepal — Department of Tourism",
  },
  {
    id: "ntb",
    title: "Nepal Tourism Board (NTB)",
  },
  {
    id: "taan",
    title: "Trekking Agencies' Association of Nepal (TAAN)",
  },
  {
    id: "nma",
    title: "Nepal Mountaineering Association (NMA)",
  },
  {
    id: "keep",
    title: "Kathmandu Environmental Education Project (KEEP)",
  },
] as const;

export default function AssociatedPartners({
  variant = "light",
}: AssociatedPartnersProps) {
  const isDark = variant === "dark";

  const renderBadge = (id: (typeof PARTNERS)[number]["id"]) => {
    switch (id) {
      case "govt-nepal":
        return <NepalGovtEmblem />;
      case "ntb":
        return <NtbLogo dark={isDark} />;
      case "taan":
        return <TaanLogo />;
      case "nma":
        return <NmaLogo />;
      case "keep":
        return <KeepLogo dark={isDark} />;
    }
  };

  if (isDark) {
    return (
      <div className="mt-10 pt-8 border-t border-white/10">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75 mb-6">
          Associated With
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 lg:gap-14">
          {PARTNERS.map((partner) => (
            <Link
              key={partner.id}
              href="/legal-documents"
              title={partner.title}
              className="opacity-95 hover:opacity-100 hover:-translate-y-0.5 transition-all"
            >
              {renderBadge(partner.id)}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Official associations and accreditations"
      className="w-full border-y border-[#e7e3dc] bg-white py-10 sm:py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-1.5 mb-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Official Accreditations
          </p>
          <h2 className="font-heading text-lg sm:text-xl font-bold uppercase tracking-[0.12em] text-[#102019]">
            Associated With
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-12 lg:gap-16">
          {PARTNERS.map((partner) => (
            <Link
              key={partner.id}
              href="/legal-documents"
              title={partner.title}
              className="group flex items-center justify-center rounded-xl px-2 py-1.5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              {renderBadge(partner.id)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
