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
 * Left = brand name; Right = unmistakable text links (Dự án · Hồ sơ · Liên hệ).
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
        className="glass-panel pointer-events-auto flex items-center gap-1 sm:gap-1.5 rounded-full p-1.5"
      >
        <button
          type="button"
          onClick={onOpenProjects}
          className="min-h-11 rounded-full px-3.5 font-body text-[0.8125rem] font-medium text-ink transition-all duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-ink/[0.06] active:scale-[0.97]"
        >
          Dự án
        </button>

        <button
          type="button"
          onClick={onGoProfile}
          className="min-h-11 rounded-full px-3.5 font-body text-[0.8125rem] font-medium text-ink transition-all duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-ink/[0.06] active:scale-[0.97]"
        >
          Hồ sơ
        </button>

        <button
          type="button"
          onClick={onGoProfile}
          className="min-h-11 rounded-full bg-accent px-4 font-body text-[0.8125rem] font-medium text-on-accent shadow-[0_6px_16px_-6px_rgba(47,75,57,0.45)] transition-all duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-accent-hover active:translate-y-0 active:scale-[0.97]"
        >
          Liên hệ
        </button>
      </nav>
    </header>
  );
}
