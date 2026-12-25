"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowUpRight,
  Calendar,
  Volume2,
  VolumeX,
} from "lucide-react";
import { EditorialTopBar, type InfoTab } from "@/components/EditorialTopBar";
import { TrailRuler } from "@/components/TrailRuler";
import { ProjectDemoModal } from "@/components/ProjectDemoModal";
import { InfoOverlayModal } from "@/components/InfoOverlayModal";
import { SanctuaryBookingSection } from "@/components/SanctuaryBookingSection";
import { gardenAudio } from "@/lib/gardenAudio";
import type { ProjectedHotspot } from "@/components/SpiralRotunda3D";
import {
  OPENING_SANCTUARY_BIOME,
  PROFILE,
  SELECTED_WORKS,
} from "@/data/portfolio";

const SpiralRotunda3D = dynamic(
  () => import("@/components/SpiralRotunda3D"),
  { ssr: false }
);

export function GardenPortfolio() {
  // stationFloat ∈ [0 .. 8]:
  //   0     = Opening Intro & Bio Snapshot
  //   1..7  = 7 Ascending Spiral Projects
  //   8     = On-Page Profile, Skills & Contact Finale under the Top Oculus
  const [stationFloat, setStationFloat] = useState(0);
  const [stationIndex, setStationIndex] = useState(0);
  const [demoProjectIdx, setDemoProjectIdx] = useState<number | null>(null);
  const [infoTab, setInfoTab] = useState<InfoTab | null>(null);
  const [audioOn, setAudioOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const hotspotWrapRef = useRef<HTMLDivElement>(null);
  const hotspotProjectIdxRef = useRef(0);

  const projectCount = SELECTED_WORKS.length; // 7
  const profileStation = projectCount + 1;    // 8
  const totalStations = projectCount + 2;     // 9 (0..8)

  const projectIndex = Math.max(0, Math.min(projectCount - 1, stationIndex - 1));
  const activeProject =
    stationIndex >= 1 && stationIndex <= projectCount
      ? SELECTED_WORKS[stationIndex - 1] ?? SELECTED_WORKS[0]
      : null;

  const currentBiome = activeProject
    ? activeProject.biome
    : OPENING_SANCTUARY_BIOME;
  const anyModalOpen = demoProjectIdx !== null || Boolean(infoTab);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluate = () => setReducedMotion(reduced.matches);
    evaluate();
    reduced.addEventListener("change", evaluate);
    return () => {
      reduced.removeEventListener("change", evaluate);
      gardenAudio.dispose();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const u = Math.min(1, Math.max(0, window.scrollY / max));
      const sf = u * profileStation;
      setStationFloat(sf);

      const nearestStation = Math.min(profileStation, Math.max(0, Math.round(sf)));
      setStationIndex((prev) => {
        if (prev !== nearestStation) {
          gardenAudio.playHover(nearestStation);
          return nearestStation;
        }
        return prev;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [profileStation]);

  const scrollToStation = useCallback(
    (targetStation: number) => {
      const wrapped =
        ((targetStation % totalStations) + totalStations) % totalStations;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetScrollY = (wrapped / profileStation) * max;
      window.scrollTo({
        top: targetScrollY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [profileStation, reducedMotion, totalStations]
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
        stationIndex <= projectCount &&
        document.activeElement === document.body
      ) {
        gardenAudio.playBloom(stationIndex - 1);
        setDemoProjectIdx(stationIndex - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [anyModalOpen, projectCount, scrollToStation, stationIndex]);

  const handleToggleAudio = async () => {
    const next = await gardenAudio.setEnabled(!audioOn);
    setAudioOn(next);
  };

  const handleOpenProjectByIndex = useCallback((idx: number) => {
    gardenAudio.playBloom(idx);
    setDemoProjectIdx(idx);
  }, []);

  const handleHotspotFrame = useCallback((hs: ProjectedHotspot) => {
    const el = hotspotWrapRef.current;
    if (!el) return;
    if (!hs.visible) {
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
      return;
    }
    hotspotProjectIdxRef.current = hs.projectIndex;
    el.style.transform = `translate3d(${hs.x.toFixed(1)}px, ${hs.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  }, []);

  const modalProject =
    demoProjectIdx !== null
      ? SELECTED_WORKS[demoProjectIdx] ?? SELECTED_WORKS[0]
      : null;

  // Smooth eased opacities across 00 (Opening), 01..07 (Projects), 08 (On-Page Profile & Contact Finale)
  const smoothstep = (x: number) => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };

  const introOpacity = reducedMotion
    ? stationIndex === 0
      ? 1
      : 0
    : smoothstep(1 - stationFloat / 0.24);

  // Subtle cue while the ground-floor ivory-stone entrance doors swing open (0.18 -> 0.62)
  const entryCueOpacity = reducedMotion
    ? 0
    : Math.min(
        smoothstep((stationFloat - 0.16) / 0.14),
        smoothstep((0.64 - stationFloat) / 0.14)
      );

  const distFromFloor = Math.abs(stationFloat - stationIndex);
  const entryClearFade =
    stationFloat < 1 ? smoothstep((stationFloat - 0.66) / 0.24) : 1;
  const doorClearFade =
    stationFloat > projectCount
      ? smoothstep((projectCount + 0.22 - stationFloat) / 0.16)
      : 1;
  const chapterTitleOpacity =
    activeProject && !anyModalOpen
      ? reducedMotion
        ? 1
        : smoothstep(1 - Math.max(0, distFromFloor - 0.2) / 0.28) *
          entryClearFade *
          doorClearFade
      : 0;

  // Subtle cue while the 3D walnut double doors swing open (stationFloat 7.12 -> 7.68)
  const doorCueOpacity = reducedMotion
    ? 0
    : Math.min(
        smoothstep((stationFloat - (projectCount + 0.08)) / 0.16),
        smoothstep((projectCount + 0.66 - stationFloat) / 0.16)
      );

  // Reveal Profile + Hotel Booking Sanctuary right AFTER stepping across the open doorway
  const profileFinaleOpacity = reducedMotion
    ? stationIndex === profileStation
      ? 1
      : 0
    : smoothstep((stationFloat - (profileStation - 0.34)) / 0.26);

  return (
    <div className="relative w-full">
      {/* 360° Golden-Hour Guggenheim Spiral Rotunda & Kinetic Rings Helix */}
      <SpiralRotunda3D
        stationIndex={stationIndex}
        totalStations={totalStations}
        modalOpen={anyModalOpen}
        onOpenProject={handleOpenProjectByIndex}
        onHotspotFrame={handleHotspotFrame}
      />

      {/* Subtle 35mm Cinema Film Grain + Warm Golden Vignette */}
      <div aria-hidden="true" className="cinema-vignette pointer-events-none fixed inset-0 z-10" />
      <div aria-hidden="true" className="cinema-grain pointer-events-none fixed inset-0 z-10" />

      {/* Clear Top Bar: Nguyễn Hải Anh | Dự án · Hồ sơ · Liên hệ */}
      <EditorialTopBar
        onOpenProjects={() => setInfoTab("projects")}
        onGoProfile={() => scrollToStation(profileStation)}
        onGoTop={() => scrollToStation(0)}
      />

      {/* OPENING SPLIT HERO (Left editorial card + Right 3D Arched Entrance Doors ajar 10°) */}
      {introOpacity > 0.02 && !anyModalOpen && (
        <section
          aria-label={`Giới thiệu ${PROFILE.fullName}`}
          style={{
            opacity: introOpacity,
            transform: `translate3d(${(1 - introOpacity) * -20}px, 0, 0)`,
            pointerEvents: introOpacity > 0.35 ? "auto" : "none",
          }}
          className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-5 pt-20 pb-12 md:justify-start md:px-12 lg:px-16"
        >
          <div
            data-ui-control="true"
            className="glass-panel pointer-events-auto w-full max-w-[33.5rem] rounded-[28px] p-6 text-left select-text sm:p-8 lg:p-9"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 font-mono text-[0.7rem] font-medium tracking-[0.06em] text-accent uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span>{PROFILE.fullName} · Hà Nội · Nhận dự án</span>
            </div>

            <h1 className="mt-4 text-balance font-display text-[clamp(2rem,1.25rem+2.5vw,3.25rem)] font-semibold leading-[1.07] tracking-[-0.025em] text-ink">
              Thiết kế &amp; xây dựng trải nghiệm web giàu cảm xúc.
            </h1>

            <p className="mt-3.5 max-w-[46ch] font-body text-[0.9375rem] leading-[1.64] text-ink-2">
              Lập trình viên Creative &amp; Full-stack chuyên kết hợp{" "}
              <strong className="font-medium text-ink">Next.js / TypeScript</strong>,
              đồ họa <strong className="font-medium text-ink">Three.js WebGL 60fps</strong>{" "}
              và thẩm mỹ biên tập cho thương hiệu &amp; sản phẩm số.
            </p>

            {/* 3 Quick Capability Highlights */}
            <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-ink/[0.08] py-3.5">
              <div>
                <dt className="font-body text-[0.8125rem] font-medium text-ink">
                  Web App Next.js
                </dt>
                <dd className="mt-0.5 font-mono text-[0.68rem] text-ink-3">
                  App Router · TS
                </dd>
              </div>
              <div>
                <dt className="font-body text-[0.8125rem] font-medium text-ink">
                  Đồ họa 3D WebGL
                </dt>
                <dd className="mt-0.5 font-mono text-[0.68rem] text-ink-3">
                  Three.js · 60fps
                </dd>
              </div>
              <div>
                <dt className="font-body text-[0.8125rem] font-medium text-ink">
                  Tối ưu &amp; Bảo mật
                </dt>
                <dd className="mt-0.5 font-mono text-[0.68rem] text-ink-3">
                  SEO · OWASP
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToStation(1)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-body text-[0.9rem] font-medium text-on-accent shadow-[0_10px_24px_-10px_rgba(47,75,57,0.55)] transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-accent-hover active:translate-y-0 active:scale-[0.97]"
              >
                <span>Bước vào triển lãm</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToStation(profileStation)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-surface/90 px-5 font-body text-[0.9rem] font-medium text-ink ring-1 ring-ink/12 transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-surface hover:ring-ink/25 active:translate-y-0 active:scale-[0.97]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Đặt lịch ngay</span>
              </button>
            </div>

            <p className="mt-5 inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.06em] text-ink-3 uppercase">
              <span className="h-px w-5 bg-ink/30" aria-hidden="true" />
              <span>Cuộn xuống để mở cửa vào triển lãm</span>
            </p>
          </div>
        </section>
      )}

      {/* ENTRANCE PORTAL CUE: Visible while the 3D stone & moss-bronze entrance doors swing open */}
      {entryCueOpacity > 0.02 && !anyModalOpen && (
        <div
          aria-hidden="true"
          style={{
            opacity: entryCueOpacity,
            transform: `translate3d(-50%, ${(1 - entryCueOpacity) * 10}px, 0)`,
          }}
          className="glass-panel pointer-events-none fixed bottom-9 left-1/2 z-20 inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.72rem] tracking-[0.06em] text-ink uppercase"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>Mở cổng bước vào triển lãm</span>
          <ArrowDown className="h-3.5 w-3.5 text-accent" />
        </div>
      )}

      {/* STATIONS 01..07: Warm Frosted Glass Card on Left (rounded-[24px], zero hard borders) */}
      {activeProject && chapterTitleOpacity > 0.02 && !anyModalOpen && (
        <section
          aria-live="polite"
          style={{
            opacity: chapterTitleOpacity,
            transform: `translate3d(0, ${(1 - chapterTitleOpacity) * 16}px, 0) scale(${0.97 + chapterTitleOpacity * 0.03})`,
            pointerEvents: chapterTitleOpacity > 0.35 ? "auto" : "none",
          }}
          className="glass-panel fixed left-6 top-[16vh] z-20 max-w-[min(calc(100vw-3rem),25.5rem)] rounded-[24px] p-6 text-left select-text md:left-12 md:top-[18vh] md:p-7 lg:left-16"
        >
          <div className="inline-flex items-center gap-2.5">
            <span
              style={{ backgroundColor: activeProject.biome.uiAccent }}
              className="inline-block h-2 w-2 rounded-full"
              aria-hidden="true"
            />
            <span className="font-mono text-[0.72rem] tracking-[0.09em] text-ink-2 uppercase">
              {activeProject.category} · {activeProject.year}
            </span>
          </div>

          <h2
            style={{ color: activeProject.biome.uiAccent }}
            className="mt-3.5 font-display text-[clamp(2rem,1.35rem+2.4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
          >
            {activeProject.horizonTitle}
          </h2>

          <p className="mt-3 max-w-[36ch] font-body text-[0.9375rem] leading-[1.64] text-ink-2">
            {activeProject.summary}
          </p>
        </section>
      )}

      {/* DOORWAY TRANSITION CUE: Visible only while the 3D walnut double doors swing open */}
      {doorCueOpacity > 0.02 && !anyModalOpen && (
        <div
          aria-hidden="true"
          style={{
            opacity: doorCueOpacity,
            transform: `translate3d(-50%, ${(1 - doorCueOpacity) * 10}px, 0)`,
          }}
          className="glass-panel pointer-events-none fixed bottom-9 left-1/2 z-20 inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.72rem] tracking-[0.06em] text-ink uppercase"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>Mở cửa vào Hồ sơ &amp; Đặt lịch</span>
          <ArrowDown className="h-3.5 w-3.5 text-accent" />
        </div>
      )}

      {/* STATION 08 FINALE: Private Sanctuary — Profile, Skills & Boutique Hotel Contact Booking */}
      {profileFinaleOpacity > 0.02 && !anyModalOpen && (
        <SanctuaryBookingSection
          opacity={profileFinaleOpacity}
          onOpenProjects={() => setInfoTab("projects")}
          onGoTop={() => scrollToStation(0)}
        />
      )}

      {/* GLOWING 3D-PROJECTED HOTSPOT PIN on active Exhibit (Stations 01..07) */}
      {!anyModalOpen && (
        <div
          ref={hotspotWrapRef}
          data-ui-control="true"
          style={{ opacity: 0, pointerEvents: "none" }}
          className="fixed left-0 top-0 z-20 hidden transition-opacity duration-[260ms] md:block"
        >
          <button
            type="button"
            onClick={() => handleOpenProjectByIndex(hotspotProjectIdxRef.current)}
            aria-label={
              activeProject
                ? `Mở Live Demo ${activeProject.horizonTitle}`
                : "Mở Live Demo dự án"
            }
            className="glass-panel group inline-flex h-11 items-center gap-2.5 rounded-full pl-3.5 pr-4.5 text-ink transition-all duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] hover:bg-surface active:scale-[0.96]"
          >
            <span className="relative flex h-5 w-5 items-center justify-center">
              <span
                style={{ borderColor: currentBiome.uiAccent }}
                className="cinema-ring-pulse absolute inset-0 rounded-full border"
              />
              <span
                style={{ backgroundColor: currentBiome.uiAccent }}
                className="h-2 w-2 rounded-full"
              />
            </span>
            <span className="font-body text-[0.8125rem] font-medium">
              Xem Live Demo
            </span>
            <ArrowUpRight
              className="h-3.5 w-3.5 opacity-75 transition-transform duration-[200ms] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      {/* Minimal Mobile Demo Button */}
      {activeProject && !anyModalOpen && (
        <div
          data-ui-control="true"
          className="fixed bottom-16 left-1/2 z-30 -translate-x-1/2 md:hidden"
        >
          <button
            type="button"
            onClick={() => handleOpenProjectByIndex(projectIndex)}
            style={{ backgroundColor: activeProject.biome.uiAccent }}
            className="inline-flex h-11 items-center gap-2 rounded-full px-5 font-body text-[0.875rem] font-medium text-on-accent shadow-md transition-transform active:scale-[0.97]"
          >
            <span>Xem Live Demo</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Vertical Chapter Dots (00 -> 01..07 -> 08 Hồ sơ) */}
      <TrailRuler
        stationIndex={stationIndex}
        accentColor={currentBiome.uiAccent}
        onSelectStation={scrollToStation}
      />

      {/* Bottom-Right Single Circular Sound Button */}
      <div
        data-ui-control="true"
        className="fixed bottom-5 right-6 z-30 hidden sm:block md:bottom-7 md:right-10"
      >
        <button
          type="button"
          aria-pressed={audioOn}
          aria-label={audioOn ? "Tắt âm thanh bảo tàng" : "Bật âm thanh bảo tàng"}
          title={audioOn ? "Tắt âm thanh" : "Bật âm thanh"}
          onClick={handleToggleAudio}
          style={{
            color: audioOn ? currentBiome.uiAccent : undefined,
          }}
          className="glass-panel inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/80 transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-105 hover:bg-surface active:scale-[0.95]"
        >
          {audioOn ? (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Smooth 9-station scroll runway (9 stops × 140vh = 1260vh) */}
      <div aria-hidden="true" className="pointer-events-none relative z-0">
        {Array.from({ length: totalStations }, (_, idx) => (
          <div key={idx} className="h-[140vh] w-full" />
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
      />

      {/* Quick 7-Project Index Overlay */}
      <InfoOverlayModal
        tab={infoTab}
        activeIndex={projectIndex}
        onChangeTab={(next) => setInfoTab(next)}
        onClose={() => setInfoTab(null)}
        onJumpToProject={jumpToProject}
      />
    </div>
  );
}
