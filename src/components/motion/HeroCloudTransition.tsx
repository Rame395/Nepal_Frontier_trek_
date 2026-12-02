export function HeroCloudTransition() {
  return (
    <div
      aria-hidden="true"
      className="relative z-30 -mt-[115svh] lg:-mt-[110vh] h-20 sm:h-24 lg:h-28 w-full pointer-events-none select-none"
      style={{
        background:
          "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 55%, rgba(255,255,255,0.68) 100%)",
      }}
    />
  );
}
