import Image from "next/image";
import Link from "next/link";

interface AssociatedPartnersProps {
  variant?: "light" | "dark";
}

const PARTNERS = [
  {
    id: "govt-nepal",
    title: "Government of Nepal — Department of Tourism",
    src: "/images/partners/nepal-govt.png",
    width: 120,
    height: 102,
    lightImgClass: "h-12 sm:h-14 w-auto object-contain",
    darkImgClass: "h-9 sm:h-10 w-auto object-contain",
  },
  {
    id: "ntb",
    title: "Nepal Tourism Board (NTB)",
    src: "/images/partners/ntb.png",
    width: 240,
    height: 70,
    lightImgClass: "h-10 sm:h-12 w-auto object-contain",
    darkImgClass: "h-8 sm:h-9 w-auto object-contain",
  },
  {
    id: "taan",
    title: "Trekking Agencies' Association of Nepal (TAAN)",
    src: "/images/partners/taan.png",
    width: 300,
    height: 84,
    lightImgClass: "h-10 sm:h-12 w-auto object-contain",
    darkImgClass: "h-8 sm:h-9 w-auto object-contain",
  },
  {
    id: "nma",
    title: "Nepal Mountaineering Association (NMA)",
    src: "/images/partners/nma.png",
    width: 320,
    height: 60,
    lightImgClass: "h-9 sm:h-11 w-auto object-contain",
    darkImgClass: "h-7 sm:h-8 w-auto object-contain",
  },
  {
    id: "keep",
    title: "Kathmandu Environmental Education Project (KEEP)",
    src: "/images/partners/keep.svg",
    width: 176,
    height: 68,
    lightImgClass: "h-10 sm:h-12 w-auto object-contain",
    darkImgClass: "h-8 sm:h-9 w-auto object-contain",
  },
] as const;

export default function AssociatedPartners({
  variant = "light",
}: AssociatedPartnersProps) {
  if (variant === "dark") {
    return (
      <div className="mt-10 pt-8 border-t border-white/10">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75 mb-5">
          Associated With
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5">
          {PARTNERS.map((partner) => (
            <Link
              key={partner.id}
              href="/legal-documents"
              title={partner.title}
              className="inline-flex items-center justify-center rounded-lg bg-white/95 hover:bg-white px-3.5 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              <Image
                src={partner.src}
                alt={partner.title}
                width={partner.width}
                height={partner.height}
                className={partner.darkImgClass}
              />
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
        <div className="text-center space-y-1.5 mb-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Official Accreditations
          </p>
          <h2 className="font-heading text-lg sm:text-xl font-bold uppercase tracking-[0.12em] text-[#102019]">
            Associated With
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10 lg:gap-14">
          {PARTNERS.map((partner) => (
            <Link
              key={partner.id}
              href="/legal-documents"
              title={partner.title}
              className="group inline-flex items-center justify-center rounded-xl px-2 py-1.5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Image
                src={partner.src}
                alt={partner.title}
                width={partner.width}
                height={partner.height}
                className={partner.lightImgClass}
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
