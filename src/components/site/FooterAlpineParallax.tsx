"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

function CloudLayerOneSvg({ gradientId }: { gradientId: string }) {
  return (
    <svg
      className="w-1/2 h-full shrink-0"
      viewBox="0 0 1200 180"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cfe0f2" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#ddeaf7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M80,104 C92,80 124,68 150,78 C166,52 210,48 232,72 C256,64 284,78 288,104 C288,112 280,118 270,118 L94,118 C82,118 76,112 80,104 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M460,84 C474,56 512,44 544,58 C566,28 622,26 648,54 C676,46 708,64 712,92 C712,102 702,108 690,108 L476,108 C464,108 456,96 460,84 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M880,98 C894,74 926,64 952,74 C972,46 1020,44 1044,68 C1068,62 1094,76 1098,98 C1098,108 1090,114 1078,114 L894,114 C882,114 876,108 880,98 Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

function CloudLayerTwoSvg({ gradientId }: { gradientId: string }) {
  return (
    <svg
      className="w-1/2 h-full shrink-0"
      viewBox="0 0 1200 180"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ddeaf7" stopOpacity="0.6" />
          <stop offset="75%" stopColor="#cfe0f2" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M220,122 C232,100 260,92 284,100 C304,76 344,74 366,94 C388,88 414,102 418,122 C418,130 410,136 398,136 L234,136 C224,136 216,130 220,122 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M670,118 C684,92 718,82 746,94 C768,66 816,64 842,88 C868,82 898,96 902,118 C902,128 894,134 880,134 L686,134 C674,134 666,126 670,118 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M1010,76 C1022,58 1046,52 1066,60 C1082,40 1118,38 1136,56 C1154,50 1176,62 1180,78 C1180,86 1172,90 1162,90 L1022,90 C1012,90 1006,84 1010,76 Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

export default function FooterAlpineParallax(props: {
  containerRef?: React.RefObject<HTMLElement | null>;
}) {
  void props.containerRef;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      root.setAttribute("data-paused", "true");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        root.setAttribute(
          "data-paused",
          entry?.isIntersecting ? "false" : "true"
        );
      },
      { threshold: 0.02 }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-paused="false"
      aria-hidden="true"
      className="relative w-full h-[125px] sm:h-[175px] lg:h-[220px] xl:h-[245px] overflow-hidden bg-white select-none pointer-events-none"
    >
      {/* Full-Width Edge-to-Edge Himalayan Peaks & Trekkers Artwork */}
      <div className="relative w-full h-full">
        <Image
          src="/images/footer-trekkers-skyline.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom sm:object-fill block"
        />
      </div>

      {/* Upper-Sky Roaming Cloud Layer 1 (Leftward Drift) */}
      <div className="absolute inset-x-0 top-0 h-[48%] pointer-events-none overflow-hidden">
        <div
          className="w-[200%] h-full flex animate-cloud-drift-left"
          style={{ animationDuration: "46s" }}
        >
          <CloudLayerOneSvg gradientId="footerSkyCloudLeftA" />
          <CloudLayerOneSvg gradientId="footerSkyCloudLeftB" />
        </div>
      </div>

      {/* Upper-Sky Roaming Cloud Layer 2 (Gentle Counter-Drift) */}
      <div className="absolute inset-x-0 top-0 h-[48%] pointer-events-none overflow-hidden">
        <div
          className="w-[200%] h-full flex animate-cloud-drift-right"
          style={{ animationDuration: "64s" }}
        >
          <CloudLayerTwoSvg gradientId="footerSkyCloudRightA" />
          <CloudLayerTwoSvg gradientId="footerSkyCloudRightB" />
        </div>
      </div>

      {/* Crisp Bottom Join Into Deep Midnight Slate-Navy Footer (#142136) */}
      <div
        className="absolute inset-x-0 bottom-0 h-6 sm:h-8 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, #142136 0%, #142136 22%, rgba(20,33,54,0) 100%)",
        }}
      />
    </div>
  );
}
