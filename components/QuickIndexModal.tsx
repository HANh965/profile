"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import {
  LAB_ITEMS,
  PROFILE,
  SELECTED_WORKS,
  SKILL_GROUPS,
  type ProjectCategory,
} from "@/data/portfolio";
import type { FocusedExhibit } from "@/components/ExhibitionGarden";

const CATEGORIES: Array<"Tất cả" | ProjectCategory> = [
  "Tất cả",
  "Web App",
  "Bảo mật",
  "3D / UI",
];

export interface QuickIndexModalProps {
  open: boolean;
  onClose: () => void;
  onInspectExhibit: (target: FocusedExhibit) => void;
}

export function QuickIndexModal({
  open,
  onClose,
  onInspectExhibit,
}: QuickIndexModalProps) {
  const [category, setCategory] = useState<"Tất cả" | ProjectCategory>("Tất cả");
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const filtered =
    category === "Tất cả"
      ? SELECTED_WORKS
      : SELECTED_WORKS.filter((w) => w.category === category);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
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
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-index-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-paper"
    >
      <div className="sticky top-0 z-10 border-b border-line bg-paper">
        <Container className="flex h-16 lg:h-[72px] items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <h2
              id="quick-index-title"
              className="font-display text-[1.125rem] font-semibold text-ink"
            >
              Mục lục triển lãm
            </h2>
            <span className="hidden sm:inline font-mono text-[0.8125rem] text-ink-3">
              {PROFILE.fullName} · Full-stack · Bảo mật · Creative Dev
            </span>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center gap-2 rounded-sm border border-line-strong px-4 font-mono text-[0.8125rem] text-ink transition-colors duration-[160ms] hover:bg-sunken"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại vườn</span>
          </button>
        </Container>
      </div>

      <Container className="py-10 md:py-14 flex flex-col gap-14">
        {/* Fast Contact Strip */}
        <section className="flex flex-col gap-4 border-b border-line pb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-[0.8125rem] text-ink-3">Liên hệ trực tiếp</p>
            <a
              href={`mailto:${PROFILE.email}`}
              className="mt-1 inline-block font-display text-[clamp(1.375rem,1.1rem+0.8vw,1.875rem)] font-medium text-ink underline decoration-line-strong underline-offset-8 hover:text-accent hover:decoration-accent"
            >
              {PROFILE.email}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="md" onClick={handleCopy}>
              <span aria-live="polite" className="inline-flex items-center gap-2">
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Sao chép email
                  </>
                )}
              </span>
            </Button>
            {PROFILE.github && (
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-sm border border-line px-4 font-body text-[0.9375rem] font-medium text-accent hover:border-ink"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {PROFILE.linkedin && (
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-sm border border-line px-4 font-body text-[0.9375rem] font-medium text-accent hover:border-ink"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>

        {/* Filterable Selected Works */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-[1.5rem] font-medium text-ink">
              Dự án tiêu biểu
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((c) => {
                const pressed = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setCategory(c)}
                    className={[
                      "min-h-11 rounded-sm border px-3.5 font-mono text-[0.8125rem] transition-colors duration-[160ms]",
                      pressed
                        ? "border-ink bg-ink text-paper"
                        : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                    ].join(" ")}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="border-t border-line">
            {filtered.map((project) => (
              <li key={project.slug} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectExhibit({ kind: "project", item: project });
                  }}
                  className="group grid w-full grid-cols-1 gap-3 py-5 text-left transition-colors duration-[160ms] hover:bg-sunken lg:grid-cols-12 lg:items-baseline lg:gap-6 px-2"
                >
                  <span className="font-mono text-[0.8125rem] text-ink-3 lg:col-span-1">
                    {project.index}
                  </span>
                  <div className="lg:col-span-6">
                    <span className="block font-display text-[1.25rem] font-medium text-ink transition-transform duration-[320ms] group-hover:translate-x-2">
                      {project.title}
                    </span>
                    <span className="mt-1 block font-body text-[0.9375rem] text-ink-2">
                      {project.summary}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 lg:col-span-3">
                    {project.tags.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-sm border border-line px-2 py-1 font-mono text-[0.8125rem] leading-none text-ink-2"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[0.8125rem] text-ink-3 lg:col-span-2 lg:text-right">
                    {project.year}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Lab & Skills side-by-side */}
        <section className="grid grid-cols-1 gap-10 border-t border-line pt-10 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="font-display text-[1.375rem] font-medium text-ink">
              Nhà kính (Lab)
            </h3>
            <ul className="flex flex-col divide-y divide-line border-t border-b border-line">
              {LAB_ITEMS.map((lab) => (
                <li key={lab.index}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectExhibit({ kind: "lab", item: lab });
                    }}
                    className="flex w-full items-baseline justify-between gap-4 py-3.5 text-left transition-colors duration-[160ms] hover:bg-sunken px-2"
                  >
                    <div>
                      <span className="font-mono text-[0.8125rem] text-ink-3 mr-3">
                        {lab.index}
                      </span>
                      <span className="font-body text-[0.9375rem] font-medium text-ink">
                        {lab.title}
                      </span>
                    </div>
                    <span className="font-mono text-[0.8125rem] text-ink-3 shrink-0">
                      {lab.year}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <h3 className="font-display text-[1.375rem] font-medium text-ink">
              Năng lực cốt lõi
            </h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 border-t border-line pt-4">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="flex flex-col gap-2.5">
                  <h4 className="font-mono text-[0.8125rem] text-ink-3">
                    {group.title}
                  </h4>
                  <ul className="flex flex-col gap-1.5 font-body text-[0.9375rem] text-ink-2">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
