"use client";

import { PROFILE, SELECTED_WORKS } from "@/data/portfolio";

export interface TrailRulerProps {
  stationIndex: number;
  accentColor: string;
  onSelectStation: (index: number) => void;
}

/**
 * Minimal vertical dot navigation along the right edge (no numeric 00–08 prefixes).
 */
export function TrailRuler({
  stationIndex,
  accentColor,
  onSelectStation,
}: TrailRulerProps) {
  const stations = [
    { idx: 0, key: "intro", label: `Mở đầu · ${PROFILE.fullName}` },
    ...SELECTED_WORKS.map((item, i) => ({
      idx: i + 1,
      key: item.slug,
      label: item.horizonTitle,
    })),
    {
      idx: SELECTED_WORKS.length + 1,
      key: "profile",
      label: "Hồ sơ & Liên hệ",
    },
  ];

  return (
    <aside
      data-ui-control="true"
      aria-label="Điều hướng các chặng triển lãm"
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
              key={st.key}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={st.label}
              title={st.label}
              onClick={() => onSelectStation(st.idx)}
              className="group relative flex h-11 w-11 items-center justify-center"
            >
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
                    "block h-1.5 w-1.5 rounded-full transition-all duration-[220ms]",
                    active
                      ? ""
                      : "bg-ink/35 group-hover:scale-125 group-hover:bg-ink",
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
