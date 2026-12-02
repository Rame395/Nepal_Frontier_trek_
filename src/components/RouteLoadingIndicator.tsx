"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const DURATION = 520;
const REDUCED_DURATION = 200;
const EXIT_DURATION = 200;
const COMPASS_RADIUS = 48;
const COMPASS_CIRCUMFERENCE = 2 * Math.PI * COMPASS_RADIUS;

/**
 * Refined Nepal Frontier Trek warm-parchment compass & topographic page transition.
 * Runs on client-side internal route navigation between pages.
 */
export default function RouteLoadingIndicator() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  const rafRef = useRef(0);
  const exitTimerRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = 0;
    }
  }, []);

  const startTransit = useCallback(() => {
    clearTimers();

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? REDUCED_DURATION : DURATION;

    setActive(true);
    setProgress(0);
    setPhase("enter");

    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased =
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      setProgress(eased * 100);

      if (t >= 1) {
        setPhase("exit");
        exitTimerRef.current = window.setTimeout(() => {
          setActive(false);
          setProgress(0);
          setPhase("enter");
          exitTimerRef.current = 0;
        }, EXIT_DURATION);
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [clearTimers]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (!target) return;
      if (
        target.hasAttribute("data-launch-reload") ||
        target.closest("[data-launch-reload]")
      ) {
        return;
      }
      const href = target.getAttribute("href");
      if (
        href &&
        href.startsWith("/") &&
        !href.startsWith("//") &&
        !href.startsWith("/#") &&
        !target.getAttribute("download") &&
        target.getAttribute("target") !== "_blank" &&
        href !== pathname
      ) {
        startTransit();
      }
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [pathname, startTransit]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  if (!active) return null;

  const pct = Math.round(progress);
  const strokeOffset = COMPASS_CIRCUMFERENCE * (1 - progress / 100);
  const needleAngle = -35 + progress * 0.35;

  return (
    <>
      <style>{`
        @keyframes nft-loader-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes nft-loader-out { from { opacity: 1; } to { opacity: 0; } }
      `}</style>

      <div
        role="status"
        aria-live="polite"
        aria-label={`Navigating, ${pct} percent`}
        className="fixed inset-0 z-[10000] pointer-events-none select-none flex items-center justify-center overflow-hidden bg-[#f4f0e8]"
        style={{
          animation:
            phase === "exit"
              ? `nft-loader-out ${EXIT_DURATION}ms ease-out forwards`
              : "nft-loader-in 120ms ease-out forwards",
        }}
      >
        {/* Warm sunrise ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(247,132,30,0.09) 0%, rgba(244,240,232,0) 68%)",
          }}
        />

        {/* Subtle topographic contour rings backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 500"
          className="pointer-events-none absolute inset-0 h-full w-full text-[#102019] opacity-[0.05]"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M40 420 C160 360 240 240 400 220 C560 200 660 290 770 210"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M20 350 C150 280 260 155 415 145 C565 135 650 225 785 140"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M90 470 C210 410 295 310 420 295 C555 280 650 365 760 295"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse cx="400" cy="245" rx="185" ry="110" stroke="currentColor" strokeWidth="0.9" />
          <ellipse cx="400" cy="245" rx="260" ry="155" stroke="currentColor" strokeWidth="0.75" />
          <ellipse cx="400" cy="245" rx="340" ry="205" stroke="currentColor" strokeWidth="0.65" />
        </svg>

        {/* Top hairline progress bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#e3ddd3] overflow-hidden">
          <div
            className="h-full bg-[#f7841e] transition-all duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Center Compass & Peak Emblem */}
        <div className="relative z-10 flex flex-col items-center px-6 text-center">
          <div className="relative h-28 w-28">
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full"
              aria-hidden="true"
            >
              {/* Outer hairline dial ring */}
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="#ddd5c7"
                strokeWidth="1"
              />

              {/* 12 dial ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const r1 = 50;
                const r2 = 54;
                const x1 = 60 + Math.sin(angle) * r1;
                const y1 = 60 - Math.cos(angle) * r1;
                const x2 = 60 + Math.sin(angle) * r2;
                const y2 = 60 - Math.cos(angle) * r2;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={i === 0 ? "#f7841e" : "#c7bfb2"}
                    strokeWidth={i % 3 === 0 ? "1.6" : "1"}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Cardinal letters */}
              <text
                x="60"
                y="18"
                textAnchor="middle"
                fill="#f7841e"
                fontSize="8"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                N
              </text>
              <text
                x="102"
                y="63"
                textAnchor="middle"
                fill="#6b665f"
                fontSize="7"
                fontWeight="600"
              >
                E
              </text>
              <text
                x="60"
                y="107"
                textAnchor="middle"
                fill="#6b665f"
                fontSize="7"
                fontWeight="600"
              >
                S
              </text>
              <text
                x="18"
                y="63"
                textAnchor="middle"
                fill="#6b665f"
                fontSize="7"
                fontWeight="600"
              >
                W
              </text>

              {/* Progress track ring */}
              <circle
                cx="60"
                cy="60"
                r={COMPASS_RADIUS}
                fill="none"
                stroke="#e7e1d7"
                strokeWidth="2.5"
              />

              {/* Animated orange progress arc */}
              <circle
                cx="60"
                cy="60"
                r={COMPASS_RADIUS}
                fill="none"
                stroke="#f7841e"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray={COMPASS_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
                transform="rotate(-90 60 60)"
              />

              {/* Rotating compass pointer settling onto North */}
              <g transform={`rotate(${needleAngle} 60 60)`}>
                <polygon points="60,26 63.5,38 56.5,38" fill="#f7841e" />
                <line
                  x1="60"
                  y1="38"
                  x2="60"
                  y2="46"
                  stroke="#f7841e"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Twin geometric Himalayan peaks + sunrise dot */}
              <circle cx="69" cy="55" r="4.2" fill="#f7841e" />
              <path
                d="M39 74 L54 53 L64 66 L72 58 L83 74 Z"
                fill="#102019"
              />
              <path
                d="M54 53 L58.5 61 L54 59.5 L50 61 Z"
                fill="#f4f0e8"
              />
            </svg>
          </div>

          <p className="mt-5 font-heading text-xl sm:text-2xl font-bold uppercase tracking-[0.2em] text-[#102019]">
            Nepal Frontier Trek
          </p>

          <div className="mt-4 flex items-center gap-3">
            <div className="w-44 sm:w-56 h-[3px] rounded-full bg-[#e3ddd3] overflow-hidden">
              <div
                className="h-full bg-[#f7841e] transition-all duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#f7841e] tabular-nums w-9 text-right">
              {pct}%
            </span>
          </div>

          <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#6b665f]">
            27.7172° N · 85.3240° E · Himalaya
          </p>
        </div>
      </div>
    </>
  );
}
