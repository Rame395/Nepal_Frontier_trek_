import { SafeImage } from "@/components/ui/SafeImage";

export function CompanyPageHero({
  eyebrow,
  title,
  subtitle,
  imageSrc,
  imageAlt,
  metaNote,
  objectPosition = "object-center",
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  metaNote?: string;
  objectPosition?: string;
}) {
  return (
    <section className="relative w-full bg-[#f4f0e8] border-b border-[#e3ddd3] pt-28 pb-10 sm:pt-32 sm:pb-14">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-[2px] w-7 bg-[#f7841e] shrink-0" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
              {eyebrow}
            </p>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#102019] leading-[1.05]">
            {title}
          </h1>

          <p className="text-[15px] sm:text-base text-[#57534e] max-w-xl leading-relaxed">
            {subtitle}
          </p>

          {metaNote && (
            <p className="inline-flex items-center rounded-[6px] border border-[#e3ddd3] bg-white px-3 py-1 text-xs font-medium text-[#6b665f]">
              {metaNote}
            </p>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[#ddd5c7] bg-[#091e15] shadow-[0_14px_34px_-16px_rgba(9,30,21,0.28)]">
            <SafeImage
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className={`object-cover ${objectPosition}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
