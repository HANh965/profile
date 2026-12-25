"use client";

import { SELECTED_WORKS } from "@/data/portfolio";

export interface TrailRulerProps {
  stationIndex: number;
  accentColor: string;
  onSelectStation: (index: number) => void;
}

/**
 * Minimal vertical chapter indicator on the right edge:
 * 00 (Mở đầu) -> 01..07 (7 Dự án) -> 08 (Hồ sơ & Liên hệ).
 */
export function TrailRuler({
  stationIndex,
  accentColor,
  onSelectStation,
}: TrailRulerProps) {
  const stations = [
    { idx: 0, code: "00", label: "Mở đầu · Hải Anh" },
    ...SELECTED_WORKS.map((item, i) => ({
      idx: i + 1,
      code: item.index,
      label: `Dự án ${item.index}: ${item.title}`,
    })),
    { idx: SELECTED_WORKS.length + 1, code: "08", label: "Hồ sơ & Liên hệ" },
  ];

  return (
    <aside
      data-ui-control="true"
      aria-label="Điều hướng 9 chặng: Mở đầu, 7 dự án và Hồ sơ"
      className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center sm:bottom-auto sm:left-auto sm:right-5 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2 sm:flex-col md:right-9"
    >
      <div
        role="tablist"
        aria-label="Chọn chặng triển lãm"
        className="flex items-center sm:flex-col"
      >
        {stations.map((st) => {
          const active = stationIndex === st.idx;
          return (
            <button
              key={st.code}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={st.label}
              title={st.label}
              onClick={() => onSelectStation(st.idx)}
              className="group relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center"
            >
              <span
                style={{ color: active ? accentColor : undefined }}
                className={[
                  "hidden sm:block absolute right-10 font-mono text-[0.7rem] tracking-[0.06em] transition-opacity duration-[200ms]",
                  active
                    ? "opacity-95 font-medium"
                    : "opacity-0 text-ink-2 group-hover:opacity-80",
                ].join(" ")}
              >
                {st.code}
              </span>

              <span className="relative flex h-5 w-5 items-center justify-center">
                {active && (
                  <span
                    style={{ borderColor: accentColor }}
                    className="absolute inset-0 rounded-full border opacity-80"
                  />
                )}
                <span
                  style={{
                    backgroundColor: active ? accentColor : undefined,
                  }}
                  className={[
                    "block rounded-full transition-all duration-[220ms]",
                    active
                      ? "h-1.5 w-1.5"
                      : "h-1.5 w-1.5 bg-ink/35 group-hover:scale-125 group-hover:bg-ink",
                  ].join(" ")}
                />
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
