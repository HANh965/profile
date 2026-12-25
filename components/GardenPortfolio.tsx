"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  LayoutGrid,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Container } from "@/components/Container";
import { Button, buttonClasses } from "@/components/Button";
import { SelectedWorks } from "@/components/SelectedWorks";
import { LabSection } from "@/components/LabSection";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";
import { StaticBotanicalBackdrop } from "@/components/StaticBotanicalBackdrop";
import { GardenMiniMap } from "@/components/GardenMiniMap";
import { CaseStudyDrawer } from "@/components/CaseStudyDrawer";
import { QuickIndexModal } from "@/components/QuickIndexModal";
import type { FocusedExhibit } from "@/components/ExhibitionGarden";
import { gardenAudio } from "@/lib/gardenAudio";
import {
  EXHIBITION_STAGES,
  LAB_ITEMS,
  PROFILE,
  SELECTED_WORKS,
  SKILL_GROUPS,
} from "@/data/portfolio";

const ExhibitionGarden = dynamic(
  () => import("@/components/ExhibitionGarden"),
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
  const [useStaticMode, setUseStaticMode] = useState(true);
  const [activeStageId, setActiveStageId] = useState<string>(
    EXHIBITION_STAGES[0].id
  );
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [focusedExhibit, setFocusedExhibit] = useState<FocusedExhibit | null>(
    null
  );
  const [indexOpen, setIndexOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const specTagRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 767px)"
    );
    const evaluate = () => {
      setUseStaticMode(media.matches || !supportsWebGL());
    };
    evaluate();
    media.addEventListener("change", evaluate);
    return () => {
      media.removeEventListener("change", evaluate);
      gardenAudio.dispose();
    };
  }, []);

  useEffect(() => {
    const openHandler = () => setIndexOpen(true);
    window.addEventListener("garden:open-index", openHandler);
    return () => window.removeEventListener("garden:open-index", openHandler);
  }, []);

  useEffect(() => {
    const elements = EXHIBITION_STAGES.map((stage) =>
      document.getElementById(stage.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveStageId(visible.target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0, 0.2, 0.5] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [useStaticMode]);

  const handleToggleAudio = async () => {
    const next = await gardenAudio.setEnabled(!audioOn);
    setAudioOn(next);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const selectWithAudio = useCallback((target: FocusedExhibit) => {
    const seed =
      target.kind === "project"
        ? SELECTED_WORKS.findIndex((w) => w.slug === target.item.slug)
        : LAB_ITEMS.findIndex((l) => l.index === target.item.index) + 4;
    gardenAudio.playBloom(Math.max(0, seed));
    setFocusedExhibit(target);
  }, []);

  const stepExhibit = useCallback(
    (delta: number) => {
      if (!focusedExhibit) return;
      if (focusedExhibit.kind === "project") {
        const idx = SELECTED_WORKS.findIndex(
          (w) => w.slug === focusedExhibit.item.slug
        );
        const nextIdx =
          (idx + delta + SELECTED_WORKS.length) % SELECTED_WORKS.length;
        gardenAudio.playBloom(nextIdx);
        setFocusedExhibit({ kind: "project", item: SELECTED_WORKS[nextIdx] });
      } else {
        const idx = LAB_ITEMS.findIndex(
          (l) => l.index === focusedExhibit.item.index
        );
        const nextIdx = (idx + delta + LAB_ITEMS.length) % LAB_ITEMS.length;
        gardenAudio.playBloom(nextIdx + 4);
        setFocusedExhibit({ kind: "lab", item: LAB_ITEMS[nextIdx] });
      }
    },
    [focusedExhibit]
  );

  const positionLabel = focusedExhibit
    ? focusedExhibit.kind === "project"
      ? `${
          SELECTED_WORKS.findIndex((w) => w.slug === focusedExhibit.item.slug) +
          1
        } / ${SELECTED_WORKS.length}`
      : `${
          LAB_ITEMS.findIndex((l) => l.index === focusedExhibit.item.index) + 1
        } / ${LAB_ITEMS.length}`
    : undefined;

  const hoveredSpecimenMeta = (() => {
    if (!hoveredKey) return null;
    if (hoveredKey.startsWith("project:")) {
      const slug = hoveredKey.slice(8);
      const p = SELECTED_WORKS.find((w) => w.slug === slug);
      return p
        ? {
            index: p.index,
            botanicalName: p.botanicalName,
            title: p.title,
            meta: `${p.category} · ${p.year}`,
          }
        : null;
    }
    if (hoveredKey.startsWith("lab:")) {
      const idx = hoveredKey.slice(4);
      const l = LAB_ITEMS.find((item) => item.index === idx);
      return l
        ? {
            index: l.index,
            botanicalName: l.botanicalName,
            title: l.title,
            meta: `Nhà kính · ${l.year}`,
          }
        : null;
    }
    return null;
  })();

  // Static / Mobile / Reduced-motion editorial 5-stage view (zero WebGL, zero Audio)
  if (useStaticMode) {
    return (
      <div className="relative">
        <StaticBotanicalBackdrop />

        <div className="relative z-10">
          <section
            id="cong-vuon"
            className="flex min-h-[calc(100vh-4rem)] items-center py-12 md:py-20 scroll-mt-20"
          >
            <Container grid className="gap-y-8">
              <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-6 border border-line bg-paper/92 p-6 md:p-10">
                <p className="font-mono text-[0.8125rem] text-ink-3">
                  Cổng vườn · Full-stack Web · Bảo mật thông tin · Creative Dev
                </p>
                <h1 className="text-balance font-display text-[clamp(2.25rem,1.6rem+2.8vw,4.5rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
                  Xây dựng hệ thống web bền vững và an toàn từ gốc.
                </h1>
                <p className="max-w-[60ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink-2">
                  Tập trung vào kiến trúc gọn nhẹ, kiểm thử bảo mật thực chiến
                  và trải nghiệm tương tác có chủ đích.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#loi-trung-bay"
                    className={buttonClasses({ variant: "primary", size: "lg" })}
                  >
                    Xem dự án
                  </a>
                  <button
                    type="button"
                    onClick={() => setIndexOpen(true)}
                    className={buttonClasses({
                      variant: "secondary",
                      size: "lg",
                    })}
                  >
                    Mục lục nhanh
                  </button>
                </div>
              </div>
            </Container>
          </section>

          <SelectedWorks
            hoveredSlug={
              hoveredKey?.startsWith("project:") ? hoveredKey.slice(8) : null
            }
            onHoverSlug={(slug) =>
              setHoveredKey(slug ? `project:${slug}` : null)
            }
            onSelectProject={(item) =>
              setFocusedExhibit({ kind: "project", item })
            }
          />
          <LabSection />
          <AboutSection />
          <ContactFooter />
        </div>

        <CaseStudyDrawer
          exhibit={focusedExhibit}
          onClose={() => setFocusedExhibit(null)}
          onPrev={() => stepExhibit(-1)}
          onNext={() => stepExhibit(1)}
          positionLabel={positionLabel}
        />

        <QuickIndexModal
          open={indexOpen}
          onClose={() => setIndexOpen(false)}
          onInspectExhibit={(target) => setFocusedExhibit(target)}
        />
      </div>
    );
  }

  const showHud = !focusedExhibit && !indexOpen;

  return (
    <div className="relative">
      <ExhibitionGarden
        hoveredKey={hoveredKey}
        onHoverKey={setHoveredKey}
        focusedExhibit={focusedExhibit}
        onSelectExhibit={selectWithAudio}
        onCloseFocus={() => setFocusedExhibit(null)}
        overlayBlocked={indexOpen}
        specTagRef={specTagRef}
      />

      {/* Projected 3D → 2D Botanical Spec-Tag floating beside hovered generative flower */}
      <div
        ref={specTagRef}
        aria-live="polite"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-30 w-[264px] border border-accent bg-surface px-3.5 py-2.5 transition-opacity duration-[160ms]"
      >
        {hoveredSpecimenMeta && (
          <>
            <div className="flex items-center justify-between font-mono text-[0.6875rem] text-ink-3">
              <span className="text-accent font-medium">
                {hoveredSpecimenMeta.index} · {hoveredSpecimenMeta.botanicalName}
              </span>
              <span>{hoveredSpecimenMeta.meta}</span>
            </div>
            <p className="mt-1 font-display text-[0.9375rem] font-medium leading-[1.25] text-ink">
              {hoveredSpecimenMeta.title}
            </p>
            <p className="mt-1.5 font-mono text-[0.6875rem] text-accent">
              Nhấp để soi hoa & đọc chi tiết →
            </p>
          </>
        )}
      </div>

      {/* Interactive Top-Down Botanical Mini-Map */}
      {showHud && (
        <GardenMiniMap
          activeStageId={activeStageId}
          hoveredKey={hoveredKey}
          onHoverKey={setHoveredKey}
          onSelectExhibit={selectWithAudio}
        />
      )}

      {/* Ambient Web Audio Garden Sound Toggle (OFF by default) */}
      {!indexOpen && (
        <div
          data-html-panel="true"
          className="fixed top-[88px] right-6 z-30 hidden lg:block"
        >
          <button
            type="button"
            aria-pressed={audioOn}
            onClick={handleToggleAudio}
            aria-label={audioOn ? "Tắt âm thanh vườn" : "Bật âm thanh vườn"}
            className={[
              "inline-flex h-10 items-center gap-2 rounded-sm border px-3 font-mono text-[0.75rem] transition-colors duration-[160ms]",
              audioOn
                ? "border-accent bg-accent text-on-accent"
                : "border-line bg-paper/90 text-ink-2 hover:border-ink hover:text-ink",
            ].join(" ")}
          >
            {audioOn ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{audioOn ? "Âm thanh: Bật" : "Âm thanh"}</span>
          </button>
        </div>
      )}

      {/* Fixed Minimal Editorial HUD — leaves center viewport open for the 3D flower meadow */}
      {showHud && (
        <div className="pointer-events-none fixed inset-0 z-20 pt-[72px]">
          {/* STAGE 1: Cổng vườn */}
          {activeStageId === "cong-vuon" && (
            <Container className="flex h-full flex-col justify-between py-10 lg:py-12">
              <div className="flex items-start justify-between">
                <p className="font-mono text-[0.8125rem] tracking-[0.01em] text-ink-3">
                  01 / Cổng vườn · Full-stack Web · Bảo mật · Creative Dev
                </p>
              </div>

              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pr-0 lg:pr-[216px]">
                <div
                  data-html-panel="true"
                  className="pointer-events-auto max-w-[42rem] flex flex-col gap-5"
                >
                  <h1 className="text-balance font-display text-[clamp(2.75rem,1.5rem+4.2vw,5.25rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
                    <span className="reveal-mask">
                      <span className="reveal-line">Xây dựng hệ thống web</span>
                    </span>
                    <span className="reveal-mask">
                      <span
                        className="reveal-line"
                        style={{ animationDelay: "60ms" }}
                      >
                        bền vững và an toàn.
                      </span>
                    </span>
                  </h1>

                  <p className="max-w-[52ch] font-body text-[1.0625rem] leading-[1.6] text-ink-2">
                    Mỗi dự án là một loài hoa điêu khắc giấy 3D mọc dọc lối đá —
                    dạo bước để ngắm hoa nở và khám phá kiến trúc bên trong.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="#loi-trung-bay"
                      className={buttonClasses({
                        variant: "primary",
                        size: "lg",
                      })}
                    >
                      Bước vào vườn hoa
                    </a>
                    <button
                      type="button"
                      onClick={() => setIndexOpen(true)}
                      className={buttonClasses({
                        variant: "secondary",
                        size: "lg",
                        className: "bg-paper/85",
                      })}
                    >
                      <span className="inline-flex items-center gap-2">
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                        Mục lục nhanh
                      </span>
                    </button>
                  </div>
                </div>

                <a
                  href="#loi-trung-bay"
                  data-html-panel="true"
                  className="pointer-events-auto inline-flex items-center gap-2 self-start lg:self-end border border-line bg-paper/85 px-4 py-2.5 font-mono text-[0.8125rem] text-ink-2 transition-colors duration-[160ms] hover:border-ink hover:text-ink"
                >
                  <span>Cuộn để dạo lối hoa</span>
                  <ArrowDown
                    className="h-3.5 w-3.5 text-accent"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </Container>
          )}

          {/* STAGE 2: Lối trưng bày */}
          {activeStageId === "loi-trung-bay" && (
            <Container className="flex h-full flex-col justify-between py-8 lg:py-10">
              <div className="max-w-[27rem]">
                <p className="font-mono text-[0.8125rem] text-ink-3">
                  02 / Lối trưng bày
                </p>
                <h2 className="mt-1 font-display text-[clamp(2rem,1.4rem+2.2vw,3.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink">
                  Bốn loài hoa dự án
                </h2>
                <p className="mt-2 font-body text-[0.9375rem] leading-[1.55] text-ink-2">
                  Chạm chuột vào từng bông hoa hai bên lối đá để hoa bung nở,
                  nhấp để lướt lại gần và xoay 360°.
                </p>
              </div>

              <div
                data-html-panel="true"
                className="pointer-events-auto flex flex-wrap items-center gap-2 max-w-[calc(100%-220px)]"
              >
                {SELECTED_WORKS.map((project, idx) => {
                  const key = `project:${project.slug}`;
                  const active = hoveredKey === key;
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      onMouseEnter={() => {
                        gardenAudio.playHover(idx);
                        setHoveredKey(key);
                      }}
                      onMouseLeave={() => setHoveredKey(null)}
                      onFocus={() => setHoveredKey(key)}
                      onBlur={() => setHoveredKey(null)}
                      onClick={() =>
                        selectWithAudio({ kind: "project", item: project })
                      }
                      className={[
                        "inline-flex min-h-11 items-center gap-2.5 rounded-sm border px-3.5 py-2 text-left transition-colors duration-[160ms]",
                        active
                          ? "border-accent bg-accent text-on-accent"
                          : "border-line bg-paper/90 text-ink hover:border-ink",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "font-mono text-[0.75rem]",
                          active ? "text-on-accent/80" : "text-accent",
                        ].join(" ")}
                      >
                        {project.index}
                      </span>
                      <span className="font-body text-[0.875rem] font-medium">
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Container>
          )}

          {/* STAGE 3: Nhà kính */}
          {activeStageId === "nha-kinh" && (
            <Container className="flex h-full flex-col justify-between py-8 lg:py-10">
              <div className="max-w-[27rem]">
                <p className="font-mono text-[0.8125rem] text-ink-3">
                  03 / Nhà kính
                </p>
                <h2 className="mt-1 font-display text-[clamp(2rem,1.4rem+2.2vw,3.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink">
                  Chồi & mẫu vật Lab
                </h2>
                <p className="mt-2 font-body text-[0.9375rem] leading-[1.55] text-ink-2">
                  Ba mẫu vật tạo sinh đặt trên bàn nghiên cứu về bảo mật HTTP,
                  shader đường đồng mức và khả năng truy cập.
                </p>
              </div>

              <div
                data-html-panel="true"
                className="pointer-events-auto flex flex-wrap items-center gap-2 max-w-[calc(100%-220px)]"
              >
                {LAB_ITEMS.map((lab, idx) => {
                  const key = `lab:${lab.index}`;
                  const active = hoveredKey === key;
                  return (
                    <button
                      key={lab.index}
                      type="button"
                      onMouseEnter={() => {
                        gardenAudio.playHover(idx + 4);
                        setHoveredKey(key);
                      }}
                      onMouseLeave={() => setHoveredKey(null)}
                      onFocus={() => setHoveredKey(key)}
                      onBlur={() => setHoveredKey(null)}
                      onClick={() =>
                        selectWithAudio({ kind: "lab", item: lab })
                      }
                      className={[
                        "inline-flex min-h-11 items-center gap-2.5 rounded-sm border px-3.5 py-2 text-left transition-colors duration-[160ms]",
                        active
                          ? "border-accent bg-accent text-on-accent"
                          : "border-line bg-paper/90 text-ink hover:border-ink",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "font-mono text-[0.75rem]",
                          active ? "text-on-accent/80" : "text-accent",
                        ].join(" ")}
                      >
                        {lab.index}
                      </span>
                      <span className="font-body text-[0.875rem] font-medium">
                        {lab.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Container>
          )}

          {/* STAGE 4: Khoảng trống */}
          {activeStageId === "khoang-trong" && (
            <Container className="flex h-full items-center py-10">
              <div
                data-html-panel="true"
                className="pointer-events-auto max-w-[50rem] flex flex-col gap-8 pr-0 lg:pr-[200px]"
              >
                <div>
                  <p className="font-mono text-[0.8125rem] text-ink-3">
                    04 / Khoảng trống
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(2rem,1.4rem+2.2vw,3.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink">
                    Về cách làm việc
                  </h2>
                </div>

                <p className="max-w-[62ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink">
                  Tôi là lập trình viên full-stack quan tâm đến giao điểm giữa
                  hiệu năng web, bảo mật ứng dụng và thiết kế tương tác tối
                  giản. Ưu tiên hàng đầu là mã nguồn rõ ràng, dễ bảo trì và vận
                  hành ổn định trong thực tế.
                </p>

                <div className="grid grid-cols-3 gap-8 border-t border-line pt-6">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.title} className="flex flex-col gap-3">
                      <h3 className="font-mono text-[0.8125rem] text-ink-3">
                        {group.title}
                      </h3>
                      <ul className="flex flex-col gap-1.5 font-body text-[0.9375rem] leading-[1.55] text-ink-2">
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </Container>
          )}

          {/* STAGE 5: Cổng ra */}
          {activeStageId === "cong-ra" && (
            <Container className="flex h-full flex-col justify-between py-10">
              <div className="pt-4">
                <p className="font-mono text-[0.8125rem] text-ink-3">
                  05 / Cổng ra
                </p>
              </div>

              <div
                data-html-panel="true"
                className="pointer-events-auto max-w-[46rem] flex flex-col gap-6"
              >
                <h2 className="font-display text-[clamp(2.25rem,1.5rem+3vw,4.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
                  Trao đổi công việc
                </h2>
                <p className="max-w-[54ch] font-body text-[1.125rem] leading-[1.6] text-ink-2">
                  Sẵn sàng trao đổi về cơ hội full-stack, rà soát bảo mật ứng
                  dụng hoặc các dự án freelance chọn lọc.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="font-display text-[clamp(1.5rem,1.2rem+0.9vw,2.25rem)] font-medium text-ink underline decoration-line-strong underline-offset-8 transition-colors duration-[160ms] hover:text-accent hover:decoration-accent"
                  >
                    {PROFILE.email}
                  </a>

                  <Button
                    variant="secondary"
                    size="md"
                    onClick={handleCopyEmail}
                    className="bg-paper/85"
                  >
                    <span
                      aria-live="polite"
                      className="inline-flex items-center gap-2"
                    >
                      {copied ? (
                        <>
                          <Check
                            className="h-4 w-4 text-accent"
                            aria-hidden="true"
                          />
                          Đã sao chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Sao chép email
                        </>
                      )}
                    </span>
                  </Button>
                </div>

                {(PROFILE.github || PROFILE.linkedin) && (
                  <div className="flex flex-wrap items-center gap-6 pt-1">
                    {PROFILE.github && (
                      <a
                        href={PROFILE.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    {PROFILE.linkedin && (
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-line pt-4 flex items-center justify-between pr-0 lg:pr-[216px] font-mono text-[0.8125rem] text-ink-3">
                <span>© 2026 {PROFILE.fullName}</span>
                <a
                  href="#cong-vuon"
                  data-html-panel="true"
                  className="pointer-events-auto text-ink-2 hover:text-accent transition-colors duration-[160ms]"
                >
                  Quay lại Cổng vườn ↑
                </a>
              </div>
            </Container>
          )}
        </div>
      )}

      {/* Native scroll chapters driving the 3D camera path cleanly without scroll hijacking */}
      <div aria-hidden="true" className="relative z-10 pointer-events-none">
        <section id="cong-vuon" className="h-[115vh]" />
        <section id="loi-trung-bay" className="h-[175vh]" />
        <section id="nha-kinh" className="h-[120vh]" />
        <section id="khoang-trong" className="h-[95vh]" />
        <section id="cong-ra" className="h-[95vh]" />
      </div>

      {/* Spatial Camera Focus Case Study / Specimen Drawer */}
      <CaseStudyDrawer
        exhibit={focusedExhibit}
        onClose={() => setFocusedExhibit(null)}
        onPrev={() => stepExhibit(-1)}
        onNext={() => stepExhibit(1)}
        positionLabel={positionLabel}
      />

      {/* 10-Second Recruiter Fast Index Overlay */}
      <QuickIndexModal
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        onInspectExhibit={selectWithAudio}
      />
    </div>
  );
}
