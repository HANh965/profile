"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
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

export function SelectedWorks() {
  const [activeCategory, setActiveCategory] = useState<
    "Tất cả" | ProjectCategory
  >("Tất cả");
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(
    null
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [isFinePointer, setIsFinePointer] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const filtered =
    activeCategory === "Tất cả"
      ? SELECTED_WORKS
      : SELECTED_WORKS.filter((item) => item.category === activeCategory);

  useEffect(() => {
    setIsFinePointer(window.matchMedia("(pointer: fine)").matches);
  }, []);

  // Smooth lagging preview following pointer on fine-pointer desktop devices
  useEffect(() => {
    if (!isFinePointer || !hoveredProject) {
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
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * ease;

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
  }, [isFinePointer, hoveredProject]);

  // Modal scroll lock & Escape close
  useEffect(() => {
    if (!selectedProject) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        lastTriggerRef.current?.focus();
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
    };
  }, [selectedProject]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer) return;
    targetPos.current = {
      x: e.clientX + 24,
      y: e.clientY - 105,
    };
  };

  return (
    <section
      id="du-an"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoveredProject(null)}
      className="border-t border-line py-[clamp(4rem,10vw,10rem)] scroll-mt-20"
    >
      <Container grid className="gap-y-8">
        <div className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col gap-3">
          <p className="font-mono text-[0.8125rem] text-ink-3">Dự án</p>
          <h2 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
            Dự án tiêu biểu
          </h2>
          <p className="max-w-[32ch] font-body text-[0.9375rem] leading-[1.6] text-ink-2">
            Chọn một dự án để xem bối cảnh, vai trò và kết quả đo được.
          </p>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-8">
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
            <p aria-live="polite" className="font-mono text-[0.8125rem] text-ink-3">
              {filtered.length} dự án
            </p>
          </div>

          <ul className="border-t border-line">
            {filtered.map((project) => (
              <li key={project.slug} className="border-b border-line">
                <button
                  type="button"
                  onClick={(e) => {
                    lastTriggerRef.current = e.currentTarget;
                    setSelectedProject(project);
                  }}
                  onPointerEnter={(e) => {
                    if (!isFinePointer) return;
                    targetPos.current = {
                      x: e.clientX + 24,
                      y: e.clientY - 105,
                    };
                    if (!hoveredProject) {
                      currentPos.current = { ...targetPos.current };
                    }
                    setHoveredProject(project);
                  }}
                  onFocus={() => {
                    if (isFinePointer) setHoveredProject(project);
                  }}
                  onBlur={() => setHoveredProject(null)}
                  className="group w-full rounded-none bg-transparent py-6 text-left transition-colors duration-[160ms] hover:bg-sunken focus-visible:bg-sunken lg:py-10"
                >
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-baseline lg:gap-6 px-2 lg:px-4">
                    <div className="flex items-center justify-between lg:contents">
                      <span className="font-mono text-[0.8125rem] text-ink-3 lg:col-span-1">
                        {project.index}
                      </span>
                      <span className="font-mono text-[0.8125rem] text-ink-3 lg:hidden">
                        {project.year}
                      </span>
                    </div>

                    <div className="lg:col-span-6">
                      <h3 className="font-display text-[clamp(1.25rem,1.1rem+0.5vw,1.625rem)] font-medium leading-[1.25] tracking-[-0.01em] text-ink transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2">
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

                    {/* Static preview for touch / coarse pointer devices */}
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
            ))}
          </ul>
        </div>
      </Container>

      {/* Desktop floating pointer-following preview */}
      {isFinePointer && hoveredProject && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[280px] aspect-[4/3] border border-line bg-surface lg:block"
        >
          <img
            src={hoveredProject.previewImage}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Case study slide-over dialog */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <button
            type="button"
            aria-label="Đóng chi tiết dự án"
            onClick={() => {
              setSelectedProject(null);
              lastTriggerRef.current?.focus();
            }}
            className="fixed inset-0 bg-ink/35"
          />

          <div
            ref={dialogRef}
            className="relative z-10 flex h-full w-full max-w-[640px] flex-col overflow-y-auto border-l border-line bg-paper p-6 md:p-10"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-6">
              <div>
                <p className="font-mono text-[0.8125rem] text-ink-3">
                  {selectedProject.index} / {selectedProject.category} ·{" "}
                  {selectedProject.year}
                </p>
                <h3
                  id="case-study-title"
                  className="mt-2 font-display text-[clamp(1.5rem,1.25rem+1vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.015em] text-ink"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setSelectedProject(null);
                  lastTriggerRef.current?.focus();
                }}
                aria-label="Đóng"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-line-strong text-ink hover:bg-sunken"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 aspect-[4/3] w-full border border-line bg-surface">
              <img
                src={selectedProject.previewImage}
                alt={`Hình minh họa ${selectedProject.title}`}
                className="h-full w-full object-cover"
              />
            </div>

            <dl className="mt-8 flex flex-col gap-6 font-body text-[1rem] leading-[1.7]">
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Vấn đề
                </dt>
                <dd className="mt-1.5 text-ink-2">{selectedProject.problem}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Vai trò
                </dt>
                <dd className="mt-1.5 text-ink-2">{selectedProject.role}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Giải pháp
                </dt>
                <dd className="mt-1.5 text-ink-2">
                  {selectedProject.solution}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.8125rem] text-ink-3">
                  Kết quả đo được
                </dt>
                <dd className="mt-1.5 text-ink">{selectedProject.impact}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
              <a
                href={selectedProject.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-sm bg-accent px-5 font-body text-[0.9375rem] font-medium text-on-accent transition-colors duration-[160ms] hover:bg-accent-hover"
              >
                <span>Xem demo</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {selectedProject.repoUrl &&
                !selectedProject.repoUrl.includes("github.com/example") && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-sm border border-line-strong px-5 font-body text-[0.9375rem] font-medium text-ink transition-colors duration-[160ms] hover:bg-sunken"
                  >
                    <span>Mã nguồn</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
