"use client";

import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { ImageMaskReveal } from "@/components/motion/ImageMaskReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export default function JourneyPeopleSection({
  tripCount,
}: {
  tripCount: number;
}) {
  const stats = [
    { target: 15, suffix: "+", label: "Years of Experience" },
    { target: Math.max(tripCount, 30), suffix: "+", label: "Number of Trips" },
    { target: 2000, suffix: "+", label: "Happy Travelers" },
  ];

  const cardAspectClass =
    "h-[280px] sm:h-[340px] lg:h-[400px] shadow-sm transition-shadow duration-500 group-hover:shadow-[0_18px_40px_rgba(17,24,39,0.12)]";

  return (
    <section
      aria-label="The People Behind Your Journey"
      className="relative w-full bg-white py-12 sm:py-14 lg:py-16 border-b border-[#e7e3dc] overflow-hidden"
    >
      <div className="max-w-4xl mx-auto px-6 text-center">
        <ScrollReveal direction="up" distance={24}>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#111827] leading-tight">
            The People Behind Your Journey
          </h2>
          <p className="mt-4 sm:mt-5 font-sans text-sm sm:text-base lg:text-[17px] leading-[1.8] text-[#374151] max-w-3xl mx-auto">
            Some journeys stay with you long after the trail ends—not because of
            how many miles you covered, but because of how deeply you felt every
            morning in the high valleys. Operating directly from Thamel,
            Kathmandu, our senior Sherpa leaders keep groups intimate so every
            acclimatization day, lodge arrival, and summit crossing is shaped by
            personal care, mountain craft, and genuine connection.
          </p>
        </ScrollReveal>

        <ScrollReveal direction="up" distance={20} delay={90}>
          <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-4 sm:gap-12 max-w-2xl mx-auto tabular-nums">
            {stats.map((item) => (
              <div key={item.label} className="group text-center cursor-default">
                <div className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#111827] group-hover:text-[#3f6e15] transition-colors duration-300">
                  <AnimatedCounter target={item.target} suffix={item.suffix} />
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#374151]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 mt-8 sm:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
          <ImageMaskReveal
            src="/images/trips/peak.jpg"
            alt="Senior Sherpa guides leading trekkers along a snowy Himalayan ridge at sunrise"
            aspectClassName={cardAspectClass}
            sizes="(max-width: 1024px) 100vw, 50vw"
            delay={0}
            rounded
          />
          <ImageMaskReveal
            src="/images/trips/everest.jpg"
            alt="Himalayan prayer flags overlooking Mount Everest and Ama Dablam at sunrise"
            aspectClassName={cardAspectClass}
            sizes="(max-width: 1024px) 100vw, 50vw"
            delay={140}
            rounded
          />
        </div>
      </div>
    </section>
  );
}
