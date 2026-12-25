"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export interface FlowerNavBadgeProps {
  direction: "prev" | "next";
  onClick: () => void;
  accentColor: string;
  label: string;
}

/**
 * 12-petal scalloped flower-outline navigation button inspired by katiasmet.com.
 */
const SCALLOP_PATH = (() => {
  const lobes = 12;
  const rOuter = 21.5;
  const rInner = 18.8;
  const steps = lobes * 8;
  const pts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wave = Math.cos(a * lobes) * 0.5 + 0.5;
    const r = rInner + (rOuter - rInner) * wave;
    const x = 24 + Math.cos(a) * r;
    const y = 24 + Math.sin(a) * r;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(" ")} Z`;
})();

export function FlowerNavBadge({
  direction,
  onClick,
  accentColor,
  label,
}: FlowerNavBadgeProps) {
  return (
    <button
      type="button"
      data-ui-control="true"
      onClick={onClick}
      aria-label={label}
      style={{ color: accentColor }}
      className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 active:scale-95"
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45"
      >
        <path
          d={SCALLOP_PATH}
          fill="rgba(252, 251, 248, 0.36)"
          stroke="currentColor"
          strokeWidth="1.35"
        />
      </svg>

      {direction === "prev" ? (
        <ChevronLeft className="relative z-10 h-4 w-4 stroke-[1.75]" aria-hidden="true" />
      ) : (
        <ChevronRight className="relative z-10 h-4 w-4 stroke-[1.75]" aria-hidden="true" />
      )}
    </button>
  );
}
