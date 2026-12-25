"use client";

import { useEffect, useState } from "react";
import { Map, Minimize2 } from "lucide-react";
import {
  EXHIBITION_STAGES,
  LAB_ITEMS,
  SELECTED_WORKS,
} from "@/data/portfolio";
import type { FocusedExhibit } from "@/components/ExhibitionGarden";

export interface GardenMiniMapProps {
  activeStageId: string;
  hoveredKey: string | null;
  onHoverKey: (key: string | null) => void;
  onSelectExhibit: (target: FocusedExhibit) => void;
}

/**
 * Maps world Z ∈ [+10 .. -56] onto the SVG mini-map coordinate frame (160 × 248).
 */
function worldToMap(z: number, sideOffset = 0): { x: number; y: number } {
  const t = Math.min(1, Math.max(0, (10 - z) / 66));
  const y = 216 - t * 188; // Bottom = Cổng vườn (+10), Top = Cổng ra (-56)
  // Gentle S-curve matching CatmullRomCurve3
  const curveX = 80 + Math.sin(t * Math.PI * 2.1) * -14;
  return { x: curveX + sideOffset, y };
}

export function GardenMiniMap({
  activeStageId,
  hoveredKey,
  onHoverKey,
  onSelectExhibit,
}: GardenMiniMapProps) {
  const [expanded, setExpanded] = useState(true);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeStage =
    EXHIBITION_STAGES.find((s) => s.id === activeStageId) ??
    EXHIBITION_STAGES[0];

  // Live visitor coordinates along the garden S-curve
  const visitorZ = 10 - scrollPct * 63.2;
  const visitorPt = worldToMap(visitorZ, 0);

  // Build smooth SVG path string for the garden stepping-stone trail
  const pathSamples = Array.from({ length: 24 }, (_, idx) => {
    const z = 10 - (idx / 23) * 66;
    const p = worldToMap(z, 0);
    return `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");

  const scrollToWorldZ = (z: number) => {
    const t = Math.min(1, Math.max(0, (10 - z) / 63.2));
    const max = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: t * max, behavior: "smooth" });
  };

  if (!expanded) {
    return (
      <div
        data-html-panel="true"
        className="fixed bottom-6 right-6 z-30 hidden lg:block"
      >
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Mở bản đồ vườn"
          className="inline-flex h-11 items-center gap-2.5 rounded-sm border border-line bg-paper/92 px-3.5 font-mono text-[0.75rem] text-ink transition-colors duration-[160ms] hover:border-ink"
        >
          <Map className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>
            {activeStage.index}/05 · {activeStage.title}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Bản đồ thực vật học tương tác"
      data-html-panel="true"
      className="fixed bottom-6 right-6 z-30 hidden lg:flex w-[196px] flex-col border border-line bg-paper/92 p-3"
    >
      <div className="flex items-center justify-between border-b border-line pb-2">
        <div>
          <p className="font-mono text-[0.6875rem] text-ink-3">
            BẢN ĐỒ VƯỜN · {activeStage.index}/05
          </p>
          <p className="font-body text-[0.8125rem] font-medium text-ink">
            {activeStage.title}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          aria-label="Thu gọn bản đồ vườn"
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 hover:bg-sunken hover:text-ink"
        >
          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative mt-2">
        <svg
          viewBox="0 0 160 236"
          className="h-[224px] w-full select-none"
          fill="none"
        >
          {/* Glasshouse wireframe zone box (Stage 3: z -28..-42) */}
          {(() => {
            const top = worldToMap(-42, 0).y;
            const bot = worldToMap(-28, 0).y;
            return (
              <rect
                x="34"
                y={top}
                width="92"
                height={bot - top}
                stroke="#D6D2C8"
                strokeDasharray="2 2"
                strokeWidth="1"
              />
            );
          })()}

          {/* Open clearing circle (Stage 4: z -47) */}
          {(() => {
            const c = worldToMap(-47, 0);
            return (
              <circle
                cx={c.x}
                cy={c.y}
                r="14"
                stroke="#D6D2C8"
                strokeWidth="1"
              />
            );
          })()}

          {/* Meandering stepping-stone garden path */}
          <path
            d={pathSamples}
            stroke="#8A867D"
            strokeOpacity="0.55"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />

          {/* Entrance & Exit gate hairlines */}
          {(() => {
            const g1 = worldToMap(3.6, 0);
            const g5 = worldToMap(-56.5, 0);
            return (
              <g stroke="#171716" strokeOpacity="0.45" strokeWidth="1.2">
                <line x1={g1.x - 14} y1={g1.y} x2={g1.x + 14} y2={g1.y} />
                <line x1={g5.x - 12} y1={g5.y} x2={g5.x + 12} y2={g5.y} />
              </g>
            );
          })()}

          {/* 4 Generative Project Flowers */}
          {SELECTED_WORKS.map((project) => {
            const key = `project:${project.slug}`;
            const active = hoveredKey === key;
            const pt = worldToMap(
              project.exhibitZ,
              project.side === "left" ? -24 : 24
            );
            return (
              <g
                key={project.slug}
                role="button"
                tabIndex={0}
                aria-label={`Hoa dự án ${project.index}: ${project.title}`}
                onMouseEnter={() => onHoverKey(key)}
                onMouseLeave={() => onHoverKey(null)}
                onFocus={() => onHoverKey(key)}
                onBlur={() => onHoverKey(null)}
                onClick={() => {
                  scrollToWorldZ(project.exhibitZ);
                  onSelectExhibit({ kind: "project", item: project });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    scrollToWorldZ(project.exhibitZ);
                    onSelectExhibit({ kind: "project", item: project });
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 5.2 : 3.8}
                  fill={active ? "#2F4B39" : "#FCFBF8"}
                  stroke="#2F4B39"
                  strokeWidth="1.4"
                />
                <text
                  x={project.side === "left" ? pt.x - 8 : pt.x + 8}
                  y={pt.y + 3}
                  textAnchor={project.side === "left" ? "end" : "start"}
                  className="font-mono text-[8.5px]"
                  fill={active ? "#2F4B39" : "#66635C"}
                >
                  {project.index}
                </text>
              </g>
            );
          })}

          {/* 3 Glasshouse Lab Specimens */}
          {LAB_ITEMS.map((lab) => {
            const key = `lab:${lab.index}`;
            const active = hoveredKey === key;
            const pt = worldToMap(
              lab.exhibitZ,
              lab.side === "left" ? -20 : 20
            );
            return (
              <g
                key={lab.index}
                role="button"
                tabIndex={0}
                aria-label={`Mẫu vật ${lab.index}: ${lab.title}`}
                onMouseEnter={() => onHoverKey(key)}
                onMouseLeave={() => onHoverKey(null)}
                onFocus={() => onHoverKey(key)}
                onBlur={() => onHoverKey(null)}
                onClick={() => {
                  scrollToWorldZ(lab.exhibitZ);
                  onSelectExhibit({ kind: "lab", item: lab });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    scrollToWorldZ(lab.exhibitZ);
                    onSelectExhibit({ kind: "lab", item: lab });
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={pt.x} cy={pt.y} r="9" fill="transparent" />
                <rect
                  x={pt.x - (active ? 4 : 3)}
                  y={pt.y - (active ? 4 : 3)}
                  width={active ? 8 : 6}
                  height={active ? 8 : 6}
                  fill={active ? "#2F4B39" : "#EBE8E1"}
                  stroke="#2F4B39"
                  strokeWidth="1.2"
                />
                <text
                  x={lab.side === "left" ? pt.x - 7 : pt.x + 7}
                  y={pt.y + 3}
                  textAnchor={lab.side === "left" ? "end" : "start"}
                  className="font-mono text-[7.5px]"
                  fill={active ? "#2F4B39" : "#66635C"}
                >
                  {lab.index}
                </text>
              </g>
            );
          })}

          {/* Live Visitor Marker along the curved path */}
          <g aria-hidden="true">
            <circle
              cx={visitorPt.x}
              cy={visitorPt.y}
              r="6.5"
              stroke="#2F4B39"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <circle cx={visitorPt.x} cy={visitorPt.y} r="3" fill="#2F4B39" />
          </g>
        </svg>
      </div>

      {/* Quick 5-stage jump row */}
      <div className="mt-1 flex items-center justify-between border-t border-line pt-2">
        {EXHIBITION_STAGES.map((stage) => {
          const active = stage.id === activeStageId;
          return (
            <a
              key={stage.id}
              href={`#${stage.id}`}
              title={stage.title}
              aria-current={active ? "location" : undefined}
              className={[
                "px-1.5 py-0.5 font-mono text-[0.6875rem] transition-colors duration-[160ms]",
                active
                  ? "bg-accent text-on-accent"
                  : "text-ink-3 hover:text-ink",
              ].join(" ")}
            >
              {stage.index}
            </a>
          );
        })}
      </div>
    </aside>
  );
}
