"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, User } from "lucide-react";
import { KatiaTopBar, type InfoTab } from "@/components/KatiaTopBar";
import { FlowerNavBadge } from "@/components/FlowerNavBadge";
import { ProjectDemoModal } from "@/components/ProjectDemoModal";
import { InfoOverlayModal } from "@/components/InfoOverlayModal";
import { StaticBotanicalBackdrop } from "@/components/StaticBotanicalBackdrop";
import { gardenAudio } from "@/lib/gardenAudio";
import {
  OPENING_SANCTUARY_BIOME,
  PROFILE,
  SELECTED_WORKS,
} from "@/data/portfolio";

const KatiaMeadowScene = dynamic(
  () => import("@/components/KatiaMeadowScene"),
  { ssr: false }
);

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function GardenPortfolio() {
  // stationIndex: 0 = Opening Profile Sanctuary, 1..7 = SELECTED_WORKS[0..6]
  const [stationIndex, setStationIndex] = useState(0);
  const [introOpacity, setIntroOpacity] = useState(1);
  const [demoProjectIdx, setDemoProjectIdx] = useState<number | null>(null);
  const [infoTab, setInfoTab] = useState<InfoTab | null>(null);
  const [audioOn, setAudioOn] = useState(false);
  const [staticFallback, setStaticFallback] = useState(false);

  const cursorRingRef = useRef<HTMLDivElement>(null);

  const projectCount = SELECTED_WORKS.length; // 7
  const totalStations = projectCount + 1;     // 8 (0..7)
  const activeProject =
    stationIndex >= 1
      ? SELECTED_WORKS[stationIndex - 1] ?? SELECTED_WORKS[0]
      : null;

  const currentBiome = activeProject
    ? activeProject.biome
    : OPENING_SANCTUARY_BIOME;
  const anyModalOpen = demoProjectIdx !== null || Boolean(infoTab);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluate = () => {
      setStaticFallback(reduced.matches || !supportsWebGL());
    };
    evaluate();
    reduced.addEventListener("change", evaluate);
    return () => {
      reduced.removeEventListener("change", evaluate);
      gardenAudio.dispose();
    };
  }, []);

  // Sync stationIndex & smooth Profile Intro fade with native long-path scroll
  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const stationFloat =
        Math.min(1, Math.max(0, window.scrollY / max)) * projectCount;
      const nearest = Math.min(
        projectCount,
        Math.max(0, Math.round(stationFloat))
      );
      setStationIndex((prev) => {
        if (prev !== nearest) {
          gardenAudio.playHover(nearest);
          return nearest;
        }
        return prev;
      });
      // Fade opening profile intro card smoothly between stationFloat 0.0 -> 0.52
      setIntroOpacity(Math.max(0, Math.min(1, 1 - stationFloat / 0.52)));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [projectCount]);

  const scrollToStation = useCallback(
    (targetStation: number) => {
      const wrapped =
        ((targetStation % totalStations) + totalStations) % totalStations;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetScrollY = (wrapped / projectCount) * max;
      window.scrollTo({
        top: targetScrollY,
        behavior: staticFallback ? "auto" : "smooth",
      });
    },
    [projectCount, staticFallback, totalStations]
  );

  const jumpToProject = useCallback(
    (projIdx: number, openDemoAfter = false) => {
      const clamped = ((projIdx % projectCount) + projectCount) % projectCount;
      scrollToStation(clamped + 1);
      if (openDemoAfter) {
        gardenAudio.playBloom(clamped);
        setDemoProjectIdx(clamped);
      }
    },
    [projectCount, scrollToStation]
  );

  // Left/Right keyboard navigation along the 8 garden stations
  useEffect(() => {
    if (anyModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToStation(stationIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToStation(stationIndex - 1);
      } else if (
        e.key === "Enter" &&
        stationIndex >= 1 &&
        document.activeElement === document.body
      ) {
        gardenAudio.playBloom(stationIndex - 1);
        setDemoProjectIdx(stationIndex - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [anyModalOpen, scrollToStation, stationIndex]);

  // Subtle spring-lagged botanical pointer ring
  useEffect(() => {
    if (staticFallback) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ring = cursorRingRef.current;
    if (!ring) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let visible = false;
    let raf = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const overUi =
        e.target instanceof Element &&
        Boolean(e.target.closest("a, button, [role='dialog']"));
      visible = !overUi;
      ring.style.opacity = visible ? "1" : "0";
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = "0";
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ease = 1 - Math.exp(-11 * dt);
      cx += (tx - cx) * ease;
      cy += (ty - cy) * ease;
      if (visible) {
        ring.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [staticFallback]);

  const handleToggleAudio = async () => {
    const next = await gardenAudio.setEnabled(!audioOn);
    setAudioOn(next);
  };

  const handleOpenProjectByIndex = useCallback((idx: number) => {
    gardenAudio.playBloom(idx);
    setDemoProjectIdx(idx);
  }, []);

  const modalProject =
    demoProjectIdx !== null
      ? SELECTED_WORKS[demoProjectIdx] ?? SELECTED_WORKS[0]
      : null;

  return (
    <div className="relative w-full">
      {/* Fixed 3D Living Floral Forest Meadow (or Reduced-Motion Static Biome) */}
      {staticFallback ? (
        <StaticBotanicalBackdrop
          project={activeProject ?? SELECTED_WORKS[0]}
        />
      ) : (
        <KatiaMeadowScene
          modalOpen={anyModalOpen}
          onOpenProjectByIndex={handleOpenProjectByIndex}
        />
      )}

      {/* Subtle Katia-style spring pointer ring */}
      <div
        ref={cursorRingRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          borderColor: currentBiome.uiAccent,
        }}
        className="pointer-events-none fixed left-0 top-0 z-20 hidden h-9 w-9 rounded-full border transition-opacity duration-[200ms] lg:flex items-center justify-center"
      >
        <span
          className="h-1 w-1 rounded-full"
          style={{ backgroundColor: currentBiome.uiAccent }}
        />
      </div>

      {/* 1-Line Top Bar */}
      <KatiaTopBar
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        onOpenInfo={(t) => setInfoTab(t)}
        accentColor={currentBiome.uiAccent}
      />

      {/* STATION 00: Opening Profile Sanctuary Introduction (airily framed in upper sky, leaving center flower path open!) */}
      {introOpacity > 0.02 && !anyModalOpen && (
        <section
          aria-label="Giới thiệu Hải Anh"
          style={{
            opacity: introOpacity,
            transform: `translate3d(0, ${(1 - introOpacity) * -26}px, 0)`,
            pointerEvents: introOpacity > 0.35 ? "auto" : "none",
          }}
          className="fixed inset-x-0 top-[13vh] z-20 mx-auto flex max-w-[780px] flex-col items-center px-6 text-center select-text"
        >
          <p className="inline-flex items-center gap-2 border border-ink/15 bg-paper/75 px-3.5 py-1 font-mono text-[0.75rem] tracking-[0.04em] text-ink-2">
            <span>{PROFILE.fullName.toUpperCase()}</span>
            <span style={{ color: currentBiome.uiAccent }} aria-hidden="true">
              ✻
            </span>
            <span>CREATIVE &amp; FULL-STACK DEVELOPER</span>
          </p>

          <h1 className="mt-4 text-balance font-display text-[clamp(2rem,1.4rem+2.5vw,3.625rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
            Thiết kế &amp; xây dựng không gian web giàu cảm xúc, hiệu năng cao.
          </h1>

          <p className="mt-3.5 max-w-[56ch] font-body text-[0.96875rem] leading-[1.65] text-ink-2">
            Kết hợp kiến trúc Next.js / TypeScript vững chắc, tương tác 3D WebGL
            mượt 60fps và tư duy thẩm mỹ biên tập cho thương hiệu, showroom số
            và nền tảng trực tuyến.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 font-mono text-[0.75rem] text-ink-2">
            <span className="border border-ink/15 bg-paper/75 px-2.5 py-1">
              Next.js · TypeScript · Tailwind v4
            </span>
            <span className="border border-ink/15 bg-paper/75 px-2.5 py-1">
              Three.js · Custom GLSL Shaders
            </span>
            <span className="border border-ink/15 bg-paper/75 px-2.5 py-1">
              Editorial UI &amp; Web Security
            </span>
          </div>

          <div
            data-ui-control="true"
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollToStation(1)}
              style={{ backgroundColor: currentBiome.uiAccent }}
              className="inline-flex h-11 items-center gap-2 rounded-sm px-5 font-body text-[0.875rem] font-medium text-on-accent transition-opacity duration-[160ms] hover:opacity-90"
            >
              <span>Dạo lối hoa xem 7 dự án</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setInfoTab("about")}
              className="inline-flex h-11 items-center gap-2 rounded-sm border border-ink/25 bg-paper/80 px-4 font-body text-[0.875rem] font-medium text-ink transition-colors duration-[160ms] hover:bg-paper"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Hồ sơ &amp; Liên hệ</span>
            </button>
          </div>
        </section>
      )}

      {/* Screen-reader live region when walking into project stations 01..07 */}
      {activeProject && (
        <div className="sr-only" aria-live="polite">
          <h2>
            Dự án {activeProject.index} trên 07: {activeProject.title} —{" "}
            {activeProject.biome.flowerVi}
          </h2>
          <p>{activeProject.summary}</p>
        </div>
      )}

      {/* Left & Right Scalloped Flower Navigation Badges */}
      <div className="fixed left-4 top-1/2 z-30 -translate-y-1/2 md:left-10 lg:left-14">
        <FlowerNavBadge
          direction="prev"
          onClick={() => scrollToStation(stationIndex - 1)}
          accentColor={currentBiome.uiAccent}
          label="Lùi về trạm trước trên lối hoa"
        />
      </div>

      <div className="fixed right-4 top-1/2 z-30 -translate-y-1/2 md:right-10 lg:right-14">
        <FlowerNavBadge
          direction="next"
          onClick={() => scrollToStation(stationIndex + 1)}
          accentColor={currentBiome.uiAccent}
          label="Tiến tới trạm tiếp theo trên lối hoa"
        />
      </div>

      {/* Bottom Center Garden Path Station Bar */}
      <div
        data-ui-control="true"
        className="fixed inset-x-0 bottom-5 z-30 flex flex-col items-center gap-3 px-4 md:bottom-7"
      >
        {activeProject ? (
          <div className="flex flex-wrap items-center justify-center gap-3 border border-line bg-paper/92 px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2.5 text-left">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-ink/20"
                style={{ backgroundColor: activeProject.biome.petalPrimary }}
                aria-hidden="true"
              />
              <span className="font-mono text-[0.75rem] text-ink-3">
                {activeProject.index}/07 · {activeProject.biome.flowerVi}
              </span>
              <span
                className="hidden sm:inline text-line-strong"
                aria-hidden="true"
              >
                |
              </span>
              <span className="hidden sm:inline font-body text-[0.875rem] font-medium text-ink">
                {activeProject.horizonTitle}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleOpenProjectByIndex(stationIndex - 1)}
              style={{ backgroundColor: activeProject.biome.uiAccent }}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm px-3.5 font-body text-[0.8125rem] font-medium text-on-accent transition-opacity duration-[160ms] hover:opacity-90"
            >
              <span>Xem Demo &amp; Chi tiết</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="border border-line bg-paper/88 px-4 py-2 font-mono text-[0.75rem] text-ink-2">
            Cuộn chậm dọc lối đi ở giữa để dạo qua 7 mùa hoa &amp; dự án ↓
          </div>
        )}

        {/* 8 Trail Waypoint Dots (00 Profile + 01..07 Projects) */}
        <div
          role="tablist"
          aria-label="Hành trình 8 trạm: Giới thiệu và 7 khu vườn dự án"
          className="flex items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stationIndex === 0}
            aria-label="Cổng vườn: Giới thiệu Hải Anh"
            title="Cổng vườn · Giới thiệu Hải Anh"
            onClick={() => scrollToStation(0)}
            className="group flex h-6 w-6 items-center justify-center"
          >
            <span
              style={{
                backgroundColor:
                  stationIndex === 0
                    ? currentBiome.uiAccent
                    : "rgba(252, 251, 248, 0.75)",
                borderColor: currentBiome.uiAccent,
              }}
              className={[
                "block rounded-full border transition-all duration-[240ms]",
                stationIndex === 0
                  ? "h-2.5 w-6"
                  : "h-2 w-2 group-hover:scale-125",
              ].join(" ")}
            />
          </button>

          {SELECTED_WORKS.map((item, idx) => {
            const st = idx + 1;
            const active = stationIndex === st;
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${item.index}: ${item.title} (${item.biome.flowerVi})`}
                title={`${item.index} · ${item.biome.flowerVi} — ${item.horizonTitle}`}
                onClick={() => scrollToStation(st)}
                className="group flex h-6 w-6 items-center justify-center"
              >
                <span
                  style={{
                    backgroundColor: active
                      ? currentBiome.uiAccent
                      : "rgba(252, 251, 248, 0.75)",
                    borderColor: currentBiome.uiAccent,
                  }}
                  className={[
                    "block rounded-full border transition-all duration-[240ms]",
                    active ? "h-2.5 w-6" : "h-2 w-2 group-hover:scale-125",
                  ].join(" ")}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Long, spacious native scroll runway (8 stations × 165vh = 1320vh) for calm, unhurried walking! */}
      <div aria-hidden="true" className="pointer-events-none relative z-0">
        {Array.from({ length: totalStations }, (_, idx) => (
          <div key={idx} className="h-[165vh] w-full" />
        ))}
      </div>

      {/* Live Demo + Case Study Modal */}
      <ProjectDemoModal
        project={modalProject}
        onClose={() => setDemoProjectIdx(null)}
        onPrev={() =>
          setDemoProjectIdx((prev) =>
            prev === null ? 0 : (prev - 1 + projectCount) % projectCount
          )
        }
        onNext={() =>
          setDemoProjectIdx((prev) =>
            prev === null ? 0 : (prev + 1) % projectCount
          )
        }
        totalCount={projectCount}
      />

      {/* Top-bar Info Overlays: Dự án (7), Giới thiệu, Liên hệ */}
      <InfoOverlayModal
        tab={infoTab}
        activeIndex={Math.max(0, stationIndex - 1)}
        onChangeTab={(next) => setInfoTab(next)}
        onClose={() => setInfoTab(null)}
        onJumpToProject={jumpToProject}
      />
    </div>
  );
}
