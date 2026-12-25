"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FileText,
  MonitorPlay,
  X,
} from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";

export interface ProjectDemoModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectDemoModal({
  project,
  onClose,
  onPrev,
  onNext,
}: ProjectDemoModalProps) {
  const [tab, setTab] = useState<"demo" | "case-study">("demo");
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    prevFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const items = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>("a, button")
        ).filter((el) => !el.hasAttribute("disabled"));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  const cannotEmbedIframe =
    project.embedIframe === false || project.demoUrl.includes("example.com");
  const cleanHost = project.demoUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const showRepo =
    Boolean(project.repoUrl) && !project.repoUrl.includes("github.com/example");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-demo-title"
      data-ui-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
    >
      <button
        type="button"
        aria-label="Đóng cửa sổ dự án"
        onClick={onClose}
        className="modal-backdrop-in fixed inset-0 bg-ink/22 backdrop-blur-[6px]"
      />

      <div
        ref={dialogRef}
        className="glass-panel-solid modal-panel-in relative z-10 flex max-h-[90dvh] w-full max-w-[980px] flex-col overflow-hidden rounded-[24px]"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.08] px-5 py-4 md:px-7">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: project.biome.uiAccent }}
              aria-hidden="true"
            />
            <span className="font-mono text-[0.8125rem] text-ink-2">
              {project.category} · {project.year}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Dự án trước"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper/80 text-ink ring-1 ring-ink/10 transition-all duration-[200ms] hover:bg-surface hover:ring-ink/25 active:scale-[0.95]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Dự án tiếp theo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper/80 text-ink ring-1 ring-ink/10 transition-all duration-[200ms] hover:bg-surface hover:ring-ink/25 active:scale-[0.95]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-paper/80 px-4 font-mono text-[0.75rem] text-ink ring-1 ring-ink/10 transition-all duration-[200ms] hover:bg-surface hover:ring-ink/25 active:scale-[0.96]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Đóng</span>
            </button>
          </div>
        </div>

        {/* Title & Mode Switcher */}
        <div className="flex flex-col gap-4 border-b border-ink/[0.08] px-5 py-5 md:flex-row md:items-end md:justify-between md:px-7">
          <div>
            <p className="font-mono text-[0.75rem] text-ink-3">
              {project.category} · {project.year}
            </p>
            <h2
              id="project-demo-title"
              className="mt-1 font-display text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] font-semibold leading-[1.16] tracking-[-0.015em] text-ink"
            >
              {project.title}
            </h2>
            <p className="mt-1 font-body text-[0.9375rem] text-ink-2">
              {project.summary}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ xem dự án"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-paper/85 p-1 ring-1 ring-ink/8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "demo"}
              onClick={() => setTab("demo")}
              className={[
                "inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-[0.75rem] transition-all duration-[200ms]",
                tab === "demo"
                  ? "bg-ink text-paper shadow-xs"
                  : "text-ink-2 hover:text-ink",
              ].join(" ")}
            >
              <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Demo</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "case-study"}
              onClick={() => setTab("case-study")}
              className={[
                "inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-[0.75rem] transition-all duration-[200ms]",
                tab === "case-study"
                  ? "bg-ink text-paper shadow-xs"
                  : "text-ink-2 hover:text-ink",
              ].join(" ")}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Case Study</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-7">
          {tab === "demo" ? (
            <div className="flex flex-col gap-5">
              {/* Interactive Browser Frame */}
              <div className="overflow-hidden rounded-[18px] bg-surface shadow-[0_12px_32px_-16px_rgba(32,26,18,0.16)] ring-1 ring-ink/[0.08]">
                <div className="flex items-center justify-between border-b border-ink/[0.06] bg-paper/65 px-4 py-2.5 font-mono text-[0.75rem] text-ink-3">
                  <span>{cleanHost}</span>
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-ink hover:underline"
                  >
                    <span>Mở tab riêng</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                {cannotEmbedIframe ? (
                  <div className="relative aspect-[16/9] w-full bg-surface">
                    <img
                      src={project.previewImage}
                      alt={`Khung xem thử ${project.title}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="glass-panel-solid absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-4 rounded-[18px] px-5 py-4">
                      <div>
                        <p className="font-mono text-[0.72rem] text-ink-3">
                          BẢO MẬT KHUNG NHÚNG (X-FRAME-OPTIONS) · MỞ TRỰC TIẾP TRÊN TAB MỚI
                        </p>
                        <p className="mt-0.5 font-body text-[0.875rem] text-ink">
                          {project.summary}
                        </p>
                      </div>
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 font-body text-[0.875rem] font-medium text-on-accent transition-all duration-[200ms] hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.97]"
                        style={{ backgroundColor: project.biome.uiAccent }}
                      >
                        <span>Trải nghiệm website trực tiếp</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <iframe
                    src={project.demoUrl}
                    title={`Bản demo trực tiếp: ${project.title}`}
                    className="aspect-[16/9] w-full border-0 bg-surface"
                    loading="lazy"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-paper/90 px-3 py-1 font-mono text-[0.75rem] text-ink-2 ring-1 ring-ink/[0.08]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: project.biome.uiAccent }}
                    className="inline-flex h-11 items-center gap-2 rounded-full px-6 font-body text-[0.9375rem] font-medium text-on-accent shadow-[0_8px_20px_-8px_rgba(32,26,18,0.4)] transition-all duration-[200ms] hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.97]"
                  >
                    <span>Mở Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  {showRepo && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-paper/85 px-5 font-body text-[0.9375rem] font-medium text-ink ring-1 ring-ink/12 transition-all duration-[200ms] hover:-translate-y-0.5 hover:bg-surface hover:ring-ink/25 active:scale-[0.97]"
                    >
                      <span>Mã nguồn</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="flex flex-col gap-6 font-body text-[0.96875rem] leading-[1.7]">
                <div>
                  <h3 className="font-mono text-[0.75rem] text-ink-3">
                    VẤN ĐỀ
                  </h3>
                  <p className="mt-1.5 text-ink-2">{project.problem}</p>
                </div>
                <div>
                  <h3 className="font-mono text-[0.75rem] text-ink-3">
                    VAI TRÒ
                  </h3>
                  <p className="mt-1.5 text-ink-2">{project.role}</p>
                </div>
              </div>

              <div className="flex flex-col gap-6 font-body text-[0.96875rem] leading-[1.7]">
                <div>
                  <h3 className="font-mono text-[0.75rem] text-ink-3">
                    GIẢI PHÁP KỸ THUẬT
                  </h3>
                  <p className="mt-1.5 text-ink-2">{project.solution}</p>
                </div>
                <div className="rounded-[18px] bg-paper/80 p-5 ring-1 ring-ink/[0.06]">
                  <h3 className="font-mono text-[0.75rem] text-ink-3">
                    KẾT QUẢ ĐO ĐƯỢC
                  </h3>
                  <p className="mt-1.5 font-medium text-ink">{project.impact}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
