import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Command Portal | Nepal Frontier Trek",
    template: "%s | Command Portal",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-portal min-h-screen w-full bg-[#f7f6f2] font-sans text-[#102019] selection:bg-[#f7841e] selection:text-white">
      {children}
    </div>
  );
}
