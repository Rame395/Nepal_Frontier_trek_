export default function Loading() {
  return (
    <div className="fixed inset-0 z-40 bg-[#f4f0e8]/90 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center gap-3.5">
        <div className="w-10 h-10 rounded-full border-2 border-[#e3ddd3] border-t-[#f7841e] animate-spin" />
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-[#102019]">
          Nepal Frontier Trek
        </p>
      </div>
    </div>
  );
}
