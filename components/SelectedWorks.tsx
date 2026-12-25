"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/Container";
import {
  SELECTED_WORKS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";

const CATEGORIES: Array<"Tất cả" | ProjectCategory> = [
  "Tất cả",
  "Web App",
  "Bảo mật",
  "3D / UI",
];

export interface SelectedWorksProps {
  hoveredSlug: string | null;
  onHoverSlug: (slug: string | null) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function SelectedWorks({
  hoveredSlug,
  onHoverSlug,
  onSelectProject,
}: SelectedWorksProps) {
  const [activeCategory, setActiveCategory] = useState<
    "Tất cả" | ProjectCategory
  >("Tất cả");
  const [rowHoveredProject, setRowHoveredProject] =
    useState<ProjectItem | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const filtered =
    activeCategory === "Tất cả"
      ? SELECTED_WORKS
      : SELECTED_WORKS.filter((item) => item.category === activeCategory);

  useEffect(() => {
    setIsFinePointer(window.matchMedia("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!isFinePointer || !rowHoveredProject) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      return;
    }

    lastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;
      const ease = 1 - Math.exp(-8 * dt);
      currentPos.current.x +=
        (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y +=
        (targetPos.current.y - currentPos.current.y) * ease;

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [isFinePointer, rowHoveredProject]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer) return;
    targetPos.current = {
      x: e.clientX + 24,
      y: e.clientY - 105,
    };
  };

  return (
    <section
      id="loi-trung-bay"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setRowHoveredProject(null);
        onHoverSlug(null);
      }}
      className="min-h-[110vh] py-[clamp(5rem,12vw,10rem)] scroll-mt-20"
    >
      <Container grid className="gap-y-8">
        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col gap-3 self-start border border-line bg-paper/92 p-5 lg:p-6"
        >
          <p className="font-mono text-[0.8125rem] text-ink-3">Lối trưng bày</p>
          <h2 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
            Dự án tiêu biểu
          </h2>
          <p className="max-w-[32ch] font-body text-[0.9375rem] leading-[1.6] text-ink-2">
            Chọn từ danh mục hoặc nhấp trực tiếp vào giá tranh 2.5D dọc lối vườn
            để mở chi tiết.
          </p>
        </div>

        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-6 border border-line bg-paper/94 p-5 md:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Lọc dự án theo danh mục"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const pressed = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setActiveCategory(category)}
                    className={[
                      "min-h-11 rounded-sm border px-4 font-mono text-[0.8125rem] leading-[1.5] tracking-[0.01em]",
                      "transition-colors duration-[160ms]",
                      pressed
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-transparent text-ink-2 hover:border-line-strong hover:text-ink",
                    ].join(" ")}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <p
              aria-live="polite"
              className="font-mono text-[0.8125rem] text-ink-3"
            >
              {filtered.length} dự án
            </p>
          </div>

          <ul className="border-t border-line">
            {filtered.map((project) => {
              const isSyncedHover = hoveredSlug === project.slug;
              return (
                <li key={project.slug} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    onPointerEnter={(e) => {
                      onHoverSlug(project.slug);
                      if (!isFinePointer) return;
                      targetPos.current = {
                        x: e.clientX + 24,
                        y: e.clientY - 105,
                      };
                      if (!rowHoveredProject) {
                        currentPos.current = { ...targetPos.current };
                      }
                      setRowHoveredProject(project);
                    }}
                    onPointerLeave={() => {
                      setRowHoveredProject(null);
                      onHoverSlug(null);
                    }}
                    onFocus={() => {
                      onHoverSlug(project.slug);
                      if (isFinePointer) setRowHoveredProject(project);
                    }}
                    onBlur={() => {
                      setRowHoveredProject(null);
                      onHoverSlug(null);
                    }}
                    className={[
                      "group w-full rounded-none py-6 text-left transition-colors duration-[160ms] hover:bg-sunken focus-visible:bg-sunken lg:py-8",
                      isSyncedHover ? "bg-sunken" : "bg-transparent",
                    ].join(" ")}
                  >
                    <div className="grid grid-cols-1 gap-4 px-2 lg:grid-cols-12 lg:items-baseline lg:gap-6 lg:px-4">
                      <div className="flex items-center justify-between lg:contents">
                        <span
                          className={[
                            "font-mono text-[0.8125rem] lg:col-span-1 transition-colors duration-[160ms]",
                            isSyncedHover ? "text-accent" : "text-ink-3",
                          ].join(" ")}
                        >
                          {project.index}
                        </span>
                        <span className="font-mono text-[0.8125rem] text-ink-3 lg:hidden">
                          {project.year}
                        </span>
                      </div>

                      <div className="lg:col-span-6">
                        <h3
                          className={[
                            "font-display text-[clamp(1.25rem,1.1rem+0.5vw,1.625rem)] font-medium leading-[1.25] tracking-[-0.01em] text-ink transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2",
                            isSyncedHover ? "translate-x-2 text-accent" : "",
                          ].join(" ")}
                        >
                          {project.title}
                        </h3>
                        <p className="mt-1.5 max-w-[56ch] font-body text-[0.9375rem] leading-[1.6] text-ink-2">
                          {project.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 lg:col-span-3">
                        {project.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-sm border border-line px-2 py-1 font-mono text-[0.8125rem] leading-none text-ink-2"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <span className="hidden text-right font-mono text-[0.8125rem] text-ink-3 lg:col-span-2 lg:block">
                        {project.year}
                      </span>

                      <div className="mt-2 aspect-[4/3] w-full md:max-w-[440px] border border-line bg-surface lg:hidden">
                        <img
                          src={project.previewImage}
                          alt={`Xem trước ${project.title}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>

      {isFinePointer && rowHoveredProject && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[280px] aspect-[4/3] border border-line bg-surface lg:block"
        >
          <img
            src={rowHoveredProject.previewImage}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </section>
  );
}
