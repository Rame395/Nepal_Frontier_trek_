"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Nav from "@/components/site/Nav";
import type { DestinationTaxonomyDTO, NavTripDTO } from "@/lib/types";

export default function Header({
  navTrips,
  taxonomy,
  contactPhone,
  contactEmail,
  officeAddress,
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  contactPhone?: string;
  contactEmail?: string;
  officeAddress?: string;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isHomePage = pathname === "/";

  return (
    <>
      <Suspense fallback={null}>
        <Nav
          navTrips={navTrips}
          taxonomy={taxonomy}
          contactPhone={contactPhone}
          contactEmail={contactEmail}
          officeAddress={officeAddress}
        />
      </Suspense>
      {!isHomePage && (
        <div className="h-[72px] lg:h-[78px] w-full shrink-0" aria-hidden="true" />
      )}
    </>
  );
}
