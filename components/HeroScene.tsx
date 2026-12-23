"use client";

import dynamic from "next/dynamic";

const HeroCanvas = dynamic(
  () => import("@/components/HeroCanvas").then((mod) => mod.HeroCanvas),
  {
    ssr: false,
    loading: () => <div className="aspect-square w-full" aria-hidden="true" />,
  }
);

export function HeroScene() {
  return <HeroCanvas />;
}
