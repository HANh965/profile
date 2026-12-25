"use client";

import { PROFILE } from "@/data/portfolio";

export type InfoTab = "projects" | "about" | "contact";

export interface KatiaTopBarProps {
  audioOn: boolean;
  onToggleAudio: () => void;
  onOpenInfo: (tab: InfoTab) => void;
  accentColor: string;
}

export function KatiaTopBar({
  audioOn,
  onToggleAudio,
  onOpenInfo,
  accentColor,
}: KatiaTopBarProps) {
  return (
    <header
      data-ui-control="true"
      className="fixed inset-x-0 top-0 z-30 px-5 py-4 md:px-9 md:py-5"
    >
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 text-[0.8125rem] leading-none text-ink">
        {/* Left: Availability status (Katia Smet editorial style) */}
        <p className="hidden lg:block font-body tracking-[-0.005em]">
          <span className="font-medium text-ink">
            Sẵn sàng cho vị trí chính thức
          </span>{" "}
          <span className="text-ink-2">&amp; dự án freelance</span>
        </p>

        {/* Center: Brand ✻ Role */}
        <div className="flex items-center gap-2 font-display text-[0.8125rem] font-semibold tracking-[0.04em] text-ink">
          <span>{PROFILE.name}</span>
          <span style={{ color: accentColor }} aria-hidden="true">
            ✻
          </span>
          <span className="hidden sm:inline font-medium">{PROFILE.role}</span>
        </div>

        {/* Right: dự án (7) ✻ giới thiệu ✻ liên hệ ✻ [sound wave] */}
        <nav
          aria-label="Điều hướng chính"
          className="flex items-center gap-2.5 sm:gap-3.5 font-body text-[0.8125rem] text-ink"
        >
          <button
            type="button"
            onClick={() => onOpenInfo("projects")}
            className="min-h-9 px-1 font-medium transition-opacity duration-[160ms] hover:opacity-65"
          >
            dự án (7)
          </button>

          <span
            className="text-[0.6875rem] opacity-55"
            style={{ color: accentColor }}
            aria-hidden="true"
          >
            ✻
          </span>

          <button
            type="button"
            onClick={() => onOpenInfo("about")}
            className="min-h-9 px-1 font-medium transition-opacity duration-[160ms] hover:opacity-65"
          >
            giới thiệu
          </button>

          <span
            className="text-[0.6875rem] opacity-55"
            style={{ color: accentColor }}
            aria-hidden="true"
          >
            ✻
          </span>

          <button
            type="button"
            onClick={() => onOpenInfo("contact")}
            className="min-h-9 px-1 font-medium transition-opacity duration-[160ms] hover:opacity-65"
          >
            liên hệ
          </button>

          <span
            className="text-[0.6875rem] opacity-55"
            style={{ color: accentColor }}
            aria-hidden="true"
          >
            ✻
          </span>

          <button
            type="button"
            aria-pressed={audioOn}
            aria-label={audioOn ? "Tắt âm thanh vườn" : "Bật âm thanh vườn"}
            title={audioOn ? "Tắt âm thanh vườn" : "Bật âm thanh vườn"}
            onClick={onToggleAudio}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm transition-opacity duration-[160ms] hover:opacity-65"
          >
            <svg
              viewBox="0 0 24 14"
              className="h-3.5 w-5"
              fill="none"
              aria-hidden="true"
            >
              {audioOn ? (
                <path
                  d="M1 7 C4 1.5, 7 1.5, 9.5 7 C12 12.5, 15 12.5, 17.5 7 C19.5 2.5, 21.5 3.5, 23 7"
                  stroke={accentColor}
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M2 7 C6 5.5, 10 8.5, 14 7 C17.5 5.8, 20 7, 22 7"
                  stroke="#66635C"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}
