"use client";

import { PROFILE } from "@/data/portfolio";

export type InfoTab = "projects" | "about" | "contact";

export interface EditorialTopBarProps {
  onOpenProjects: () => void;
  onGoProfile: () => void;
  onGoTop: () => void;
}

/**
 * Clean borderless editorial top bar:
 * Left = brand name; Right = unmistakable text links (Dự án (7) · Hồ sơ · Liên hệ).
 */
export function EditorialTopBar({
  onOpenProjects,
  onGoProfile,
  onGoTop,
}: EditorialTopBarProps) {
  return (
    <header
      data-ui-control="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-6 py-5 md:px-10 md:py-6"
    >
      <button
        type="button"
        onClick={onGoTop}
        className="pointer-events-auto inline-flex min-h-11 items-center gap-2.5 px-1 text-left transition-opacity duration-[180ms] hover:opacity-70"
      >
        <span className="font-display text-[1.125rem] font-semibold tracking-[-0.02em] text-ink">
          {PROFILE.fullName}
        </span>
        <span
          className="hidden h-3.5 w-px bg-ink/25 sm:inline-block"
          aria-hidden="true"
        />
        <span className="hidden font-mono text-[0.72rem] tracking-[0.04em] text-ink-2 sm:inline">
          Creative &amp; Full-stack Dev
        </span>
      </button>

      <nav
        aria-label="Điều hướng chính"
        className="pointer-events-auto flex items-center gap-1 sm:gap-2 rounded-full border border-ink/12 bg-[#F7F2E8]/82 px-2 py-1 backdrop-blur-[4px]"
      >
        <button
          type="button"
          onClick={onOpenProjects}
          className="min-h-10 rounded-full px-3 font-body text-[0.8125rem] font-medium text-ink transition-colors duration-[160ms] hover:bg-ink/8"
        >
          Dự án <span className="font-mono text-[0.72rem] text-ink-2">(7)</span>
        </button>

        <button
          type="button"
          onClick={onGoProfile}
          className="min-h-10 rounded-full px-3 font-body text-[0.8125rem] font-medium text-ink transition-colors duration-[160ms] hover:bg-ink/8"
        >
          Hồ sơ
        </button>

        <button
          type="button"
          onClick={onGoProfile}
          className="min-h-10 rounded-full bg-accent px-3.5 font-body text-[0.8125rem] font-medium text-on-accent transition-opacity duration-[160ms] hover:opacity-90"
        >
          Liên hệ
        </button>
      </nav>
    </header>
  );
}
