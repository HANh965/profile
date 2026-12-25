"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { EditorialTopBar, type InfoTab } from "@/components/EditorialTopBar";
import { TrailRuler } from "@/components/TrailRuler";
import { ProjectDemoModal } from "@/components/ProjectDemoModal";
import { InfoOverlayModal } from "@/components/InfoOverlayModal";
import { gardenAudio } from "@/lib/gardenAudio";
import type { ProjectedHotspot } from "@/components/SpiralRotunda3D";
import {
  OPENING_SANCTUARY_BIOME,
  PROFILE,
  SELECTED_WORKS,
  SKILL_GROUPS,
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
  const [copiedEmail, setCopiedEmail] = useState(false);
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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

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

  // Smooth opacities across 00 (Opening), 01..07 (Projects), 08 (On-Page Profile & Contact Finale)
  const introOpacity = reducedMotion
    ? stationIndex === 0
      ? 1
      : 0
    : Math.max(0, Math.min(1, 1 - stationFloat / 0.45));

  const distFromFloor = Math.abs(stationFloat - stationIndex);
  const chapterTitleOpacity =
    activeProject && !anyModalOpen
      ? reducedMotion
        ? 1
        : Math.max(0, Math.min(1, 1 - Math.max(0, distFromFloor - 0.22) / 0.26))
      : 0;

  const profileFinaleOpacity = reducedMotion
    ? stationIndex === profileStation
      ? 1
      : 0
    : Math.max(0, Math.min(1, (stationFloat - (profileStation - 0.55)) / 0.42));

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

      {/* Clear Top Bar: Hải Anh | Dự án (7) · Hồ sơ · Liên hệ */}
      <EditorialTopBar
        onOpenProjects={() => setInfoTab("projects")}
        onGoProfile={() => scrollToStation(profileStation)}
        onGoTop={() => scrollToStation(0)}
      />

      {/* STATION 00 OPENING: Clear Profile Snapshot + Core Stack + Direct CTAs */}
      {introOpacity > 0.02 && !anyModalOpen && (
        <section
          aria-label="Giới thiệu Hải Anh"
          style={{
            opacity: introOpacity,
            transform: `translate3d(0, ${(1 - introOpacity) * -18}px, 0)`,
            pointerEvents: introOpacity > 0.35 ? "auto" : "none",
          }}
          className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center select-text"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 52% 44% at 50% 48%, rgba(247, 241, 229, 0.84) 0%, rgba(247, 241, 229, 0.44) 50%, rgba(247, 241, 229, 0) 82%)",
            }}
          />

          <p className="relative font-mono text-[0.75rem] tracking-[0.1em] text-accent uppercase">
            {PROFILE.fullName} · {PROFILE.availability}
          </p>

          <h1 className="relative mt-3 max-w-[17ch] text-balance font-display text-[clamp(2.2rem,1.35rem+3.4vw,4.2rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">
            Thiết kế &amp; xây dựng trải nghiệm web giàu cảm xúc.
          </h1>

          <p className="relative mt-3.5 max-w-[50ch] font-body text-[0.9375rem] leading-[1.58] text-ink">
            Lập trình viên Creative &amp; Full-stack chuyên kết hợp{" "}
            <strong className="font-medium">Next.js / TypeScript</strong>, đồ họa{" "}
            <strong className="font-medium">Three.js / WebGL 60fps</strong> và thẩm mỹ
            biên tập cho thương hiệu &amp; sản phẩm số.
          </p>

          <div
            data-ui-control="true"
            className="relative mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollToStation(1)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 font-body text-[0.875rem] font-medium text-on-accent transition-opacity duration-[160ms] hover:opacity-90"
            >
              <span>Khám phá 7 dự án</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToStation(profileStation)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/25 bg-[#FCFBF8]/90 px-5 font-body text-[0.875rem] font-medium text-ink transition-colors duration-[160ms] hover:border-ink hover:bg-[#FCFBF8]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Xem Hồ sơ &amp; Kỹ năng</span>
            </button>
          </div>
        </section>
      )}

      {/* STATIONS 01..07: Crisp Warm-Paper Museum Placard on Left */}
      {activeProject && chapterTitleOpacity > 0.02 && !anyModalOpen && (
        <section
          aria-live="polite"
          style={{
            opacity: chapterTitleOpacity,
            transform: `translate3d(0, ${(1 - chapterTitleOpacity) * 14}px, 0)`,
            pointerEvents: chapterTitleOpacity > 0.35 ? "auto" : "none",
          }}
          className="fixed left-6 top-[16vh] z-20 max-w-[min(calc(100vw-3rem),25rem)] border border-ink/12 bg-[#F7F2E8]/92 p-5 text-left backdrop-blur-[4px] select-text md:left-12 md:top-[18vh] md:p-6 lg:left-16"
        >
          <div className="inline-flex items-center gap-3">
            <span
              style={{
                borderColor: activeProject.biome.uiAccent,
                color: activeProject.biome.uiAccent,
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[0.75rem] font-medium"
            >
              {activeProject.index}
            </span>
            <span className="font-mono text-[0.72rem] tracking-[0.1em] text-ink-2 uppercase">
              {activeProject.category} · {activeProject.year}
            </span>
          </div>

          <h2
            style={{ color: activeProject.biome.uiAccent }}
            className="mt-3 font-display text-[clamp(2.1rem,1.35rem+2.6vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.025em]"
          >
            {activeProject.horizonTitle}
          </h2>

          <p className="mt-3 max-w-[36ch] font-body text-[0.9375rem] leading-[1.58] text-ink">
            {activeProject.summary}
          </p>
        </section>
      )}

      {/* STATION 08 FINALE: Full On-Page Profile, 3 Skill Columns & 1-Click Contact directly under Top Oculus! */}
      {profileFinaleOpacity > 0.02 && !anyModalOpen && (
        <section
          id="ho-so"
          aria-label="Hồ sơ, kỹ năng và liên hệ Hải Anh"
          style={{
            opacity: profileFinaleOpacity,
            transform: `translate3d(0, ${(1 - profileFinaleOpacity) * 20}px, 0)`,
            pointerEvents: profileFinaleOpacity > 0.35 ? "auto" : "none",
          }}
          className="fixed inset-0 z-20 flex items-center justify-center px-5 py-20 sm:px-8"
        >
          <div
            data-ui-control="true"
            className="max-h-[82vh] w-full max-w-[920px] overflow-y-auto border border-ink/15 bg-[#F8F4EB]/94 p-6 text-left shadow-lg backdrop-blur-[6px] sm:p-8 md:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/12 pb-6">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.08em] text-accent uppercase">
                  08 / 08 — HỒ SƠ &amp; LIÊN HỆ
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,1.2rem+2vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
                  {PROFILE.fullName} — Creative &amp; Full-stack Developer
                </h2>
                <p className="mt-2.5 max-w-[60ch] font-body text-[0.9375rem] leading-[1.6] text-ink-2">
                  Xây dựng sản phẩm web trọn gói từ kiến trúc hệ thống Next.js /
                  TypeScript, bảo mật ứng dụng cho tới đồ họa WebGL 60fps và trải
                  nghiệm biên tập chỉn chu trên mọi thiết bị.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInfoTab("projects")}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 border border-ink/20 bg-[#FCFBF8] px-4 font-body text-[0.8125rem] font-medium text-ink transition-colors duration-[160ms] hover:border-ink"
              >
                <span>Danh mục 7 dự án</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* 3 Skill Columns from data/portfolio.ts */}
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="font-mono text-[0.75rem] font-medium tracking-[0.06em] text-accent uppercase">
                    {group.title}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 font-body text-[0.875rem] text-ink">
                    {group.items.map((skill) => (
                      <li key={skill} className="leading-[1.5]">
                        · {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Direct 1-Click Contact Strip */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ink/12 pt-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex h-11 items-center gap-2 bg-accent px-5 font-body text-[0.875rem] font-medium text-on-accent transition-opacity duration-[160ms] hover:opacity-90"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Đã copy {PROFILE.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy email: {PROFILE.email}</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex h-11 items-center gap-2 border border-ink/20 bg-[#FCFBF8] px-4 font-body text-[0.875rem] font-medium text-ink transition-colors duration-[160ms] hover:border-ink"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi mail ngay</span>
                </a>
              </div>

              <div className="flex items-center gap-4 font-mono text-[0.8125rem] text-ink-2">
                {PROFILE.github && (
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:text-ink hover:underline"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => scrollToStation(0)}
                  className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink"
                >
                  ↑ Về đầu trang
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GLOWING 3D-PROJECTED HOTSPOT PIN on active Exhibit (Stations 01..07) */}
      {!anyModalOpen && (
        <div
          ref={hotspotWrapRef}
          data-ui-control="true"
          style={{ opacity: 0, pointerEvents: "none" }}
          className="fixed left-0 top-0 z-20 hidden transition-opacity duration-[220ms] md:block"
        >
          <button
            type="button"
            onClick={() => handleOpenProjectByIndex(hotspotProjectIdxRef.current)}
            aria-label={
              activeProject
                ? `Mở Live Demo ${activeProject.horizonTitle}`
                : "Mở Live Demo dự án"
            }
            className="group inline-flex h-11 items-center gap-2.5 rounded-full border border-ink/25 bg-[#FCFBF8]/92 pl-3 pr-4 text-ink shadow-md backdrop-blur-[2px] transition-all duration-[200ms] hover:scale-105 hover:border-ink hover:bg-[#FCFBF8]"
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
              className="h-3.5 w-3.5 opacity-75 transition-transform duration-[180ms] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
            className="inline-flex h-11 items-center gap-2 rounded-full px-5 font-body text-[0.875rem] font-medium text-on-accent shadow-sm"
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
            borderColor: audioOn ? currentBiome.uiAccent : undefined,
            color: audioOn ? currentBiome.uiAccent : undefined,
          }}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/25 bg-[#FCFBF8]/75 text-ink/80 transition-all duration-[200ms] hover:scale-105 hover:border-ink/50 hover:bg-[#FCFBF8]"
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
        totalCount={projectCount}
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
