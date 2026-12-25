"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCw, X } from "lucide-react";
import type { FocusedExhibit } from "@/components/ExhibitionGarden";

export interface CaseStudyDrawerProps {
  exhibit: FocusedExhibit | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
}

export function CaseStudyDrawer({
  exhibit,
  onClose,
  onPrev,
  onNext,
  positionLabel,
}: CaseStudyDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!exhibit) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
        return;
      }
      if (e.key === "ArrowRight" && onNext) {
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
      previousFocusRef.current?.focus();
    };
  }, [exhibit, onClose, onPrev, onNext]);

  if (!exhibit) return null;

  const isProject = exhibit.kind === "project";
  const project = isProject ? exhibit.item : null;
  const lab = !isProject ? exhibit.item : null;

  const showRepo =
    project &&
    Boolean(project.repoUrl) &&
    !project.repoUrl.includes("github.com/example");

  const showLabUrl =
    lab && Boolean(lab.url) && !lab.url.includes("github.com/example");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex justify-end pointer-events-none"
    >
      {/* Subtle 360° flower inspection hint on the open left half (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-6 left-6 z-10 hidden lg:inline-flex items-center gap-2 border border-line bg-paper/90 px-3.5 py-2 font-mono text-[0.75rem] text-ink-2"
      >
        <RotateCw className="h-3.5 w-3.5 text-accent" />
        <span>Kéo để xoay hoa 360° · Nhấp nền trống để quay lại</span>
      </div>

      <div
        ref={dialogRef}
        data-html-panel="true"
        className="pointer-events-auto relative z-10 flex h-full w-full max-w-[560px] flex-col overflow-y-auto border-l border-line bg-paper p-6 md:p-10"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center gap-2 rounded-sm border border-line-strong px-3.5 font-mono text-[0.8125rem] text-ink transition-colors duration-[160ms] hover:bg-sunken"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại lối đi</span>
          </button>

          {(onPrev || onNext) && (
            <div className="flex items-center gap-2">
              {positionLabel && (
                <span className="mr-1 font-mono text-[0.8125rem] text-ink-3">
                  {positionLabel}
                </span>
              )}
              <button
                type="button"
                onClick={onPrev}
                aria-label="Mẫu vật trước"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors duration-[160ms] hover:bg-sunken"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Mẫu vật tiếp theo"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors duration-[160ms] hover:bg-sunken"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-6">
          <p className="font-mono text-[0.8125rem] text-ink-3">
            {project
              ? `${project.index} · ${project.botanicalName} · ${project.category} (${project.year})`
              : `${lab!.index} · ${lab!.botanicalName} · Nhà kính (${lab!.year})`}
          </p>
          <h3
            id="case-study-title"
            className="mt-2 font-display text-[clamp(1.5rem,1.25rem+1vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.015em] text-ink"
          >
            {project ? project.title : lab!.title}
          </h3>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(project ? project.tags : lab!.tags).slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-line px-2 py-1 font-mono text-[0.8125rem] leading-none text-ink-2"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-6 aspect-[4/3] w-full border border-line bg-surface lg:hidden">
          <img
            src={project ? project.previewImage : lab!.previewImage}
            alt={`Hình minh họa ${project ? project.title : lab!.title}`}
            className="h-full w-full object-cover"
          />
        </div>

        {project ? (
          <>
            <dl className="mt-8 flex flex-col gap-6 font-body text-[1rem] leading-[1.7]">
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">Vấn đề</dt>
                <dd className="mt-1.5 text-ink-2">{project.problem}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">Vai trò</dt>
                <dd className="mt-1.5 text-ink-2">{project.role}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Giải pháp
                </dt>
                <dd className="mt-1.5 text-ink-2">{project.solution}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Kết quả đo được
                </dt>
                <dd className="mt-1.5 text-ink">{project.impact}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-sm bg-accent px-5 font-body text-[0.9375rem] font-medium text-on-accent transition-colors duration-[160ms] hover:bg-accent-hover"
              >
                <span>Xem demo</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {showRepo && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-sm border border-line-strong px-5 font-body text-[0.9375rem] font-medium text-ink transition-colors duration-[160ms] hover:bg-sunken"
                >
                  <span>Mã nguồn</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </>
        ) : (
          <div className="mt-8 flex flex-col gap-6 font-body text-[1rem] leading-[1.7]">
            <div>
              <p className="font-mono text-[0.8125rem] text-ink-3">
                Ghi chú mẫu vật
              </p>
              <p className="mt-2 text-ink-2">{lab!.summary}</p>
            </div>
            <p className="text-ink-2">
              Mẫu vật thử nghiệm độc lập được đặt trong Nhà kính nhằm kiểm chứng
              ý tưởng kỹ thuật gọn nhẹ trước khi đưa vào sản phẩm thực tế.
            </p>
            {showLabUrl && (
              <div className="border-t border-line pt-6">
                <a
                  href={lab!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-sm bg-accent px-5 font-body text-[0.9375rem] font-medium text-on-accent transition-colors duration-[160ms] hover:bg-accent-hover"
                >
                  <span>Mở ghi chép</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
