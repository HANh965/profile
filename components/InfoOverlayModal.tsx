"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Button } from "@/components/Button";
import type { InfoTab } from "@/components/EditorialTopBar";
import {
  PROFILE,
  SELECTED_WORKS,
  SKILL_GROUPS,
  type ProjectCategory,
} from "@/data/portfolio";

const CATEGORIES: Array<"Tất cả" | ProjectCategory> = [
  "Tất cả",
  "Brand & Editorial",
  "Interactive & Media",
  "Platform & Showroom",
];

export interface InfoOverlayModalProps {
  tab: InfoTab | null;
  activeIndex: number;
  onChangeTab: (tab: InfoTab) => void;
  onClose: () => void;
  onJumpToProject: (index: number, openDemo?: boolean) => void;
}

export function InfoOverlayModal({
  tab,
  activeIndex,
  onChangeTab,
  onClose,
  onJumpToProject,
}: InfoOverlayModalProps) {
  const [category, setCategory] = useState<"Tất cả" | ProjectCategory>("Tất cả");
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tab) return;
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
  }, [tab, onClose]);

  if (!tab) return null;

  const filtered =
    category === "Tất cả"
      ? SELECTED_WORKS
      : SELECTED_WORKS.filter((w) => w.category === category);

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
      role="dialog"
      aria-modal="true"
      aria-label="Thông tin hồ sơ & danh mục 7 dự án"
      data-ui-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
    >
      <button
        type="button"
        aria-label="Đóng bảng thông tin"
        onClick={onClose}
        className="fixed inset-0 bg-ink/30"
      />

      <div
        ref={dialogRef}
        className="relative z-10 flex max-h-[88dvh] w-full max-w-[920px] flex-col overflow-hidden border border-line bg-paper"
      >
        {/* Modal Header with Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-5 py-4 md:px-8">
          <div className="flex items-center gap-2">
            {(
              [
                ["projects", "Dự án (7)"],
                ["about", "Giới thiệu"],
                ["contact", "Liên hệ"],
              ] as const
            ).map(([key, label]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeTab(key)}
                  className={[
                    "min-h-10 rounded-sm border px-3.5 font-body text-[0.875rem] font-medium transition-colors duration-[160ms]",
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line text-ink-2 hover:border-ink hover:text-ink",
                  ].join(" ")}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-line-strong px-3.5 font-mono text-[0.75rem] text-ink hover:bg-sunken"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại vườn</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 md:p-8">
          {tab === "projects" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-[0.9375rem] text-ink-2">
                  Chọn một dự án để lướt khu vườn tới loài hoa tương ứng hoặc mở
                  thẳng Live Demo.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => {
                    const pressed = category === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={pressed}
                        onClick={() => setCategory(c)}
                        className={[
                          "min-h-9 rounded-sm border px-3 font-mono text-[0.75rem] transition-colors duration-[160ms]",
                          pressed
                            ? "border-ink bg-ink text-paper"
                            : "border-line text-ink-2 hover:border-ink hover:text-ink",
                        ].join(" ")}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ul className="border-t border-line">
                {filtered.map((project) => {
                  const fullIdx = SELECTED_WORKS.findIndex(
                    (w) => w.slug === project.slug
                  );
                  const isCurrent = fullIdx === activeIndex;
                  return (
                    <li
                      key={project.slug}
                      className="flex flex-col justify-between gap-3 border-b border-line py-4 sm:flex-row sm:items-center"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToProject(fullIdx, false);
                          onClose();
                        }}
                        className="group flex flex-1 items-start gap-4 text-left"
                      >
                        <span
                          className="mt-1.5 h-3 w-3 shrink-0 rounded-full border border-ink/20"
                          style={{
                            backgroundColor: project.biome.petalPrimary,
                          }}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.75rem] text-ink-3">
                            <span>{project.index}</span>
                            <span>·</span>
                            <span style={{ color: project.biome.uiAccent }}>
                              {project.biome.flowerVi}
                            </span>
                            <span>·</span>
                            <span>
                              {project.category} ({project.year})
                            </span>
                            {isCurrent && (
                              <span className="border border-line bg-sunken px-1.5 py-0.5 text-[0.6875rem] text-ink">
                                Đang ngắm
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-[1.1875rem] font-medium text-ink transition-transform duration-[240ms] group-hover:translate-x-1.5">
                            {project.title}
                          </h3>
                          <p className="mt-0.5 font-body text-[0.875rem] text-ink-2">
                            {project.summary}
                          </p>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToProject(fullIdx, true);
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-line-strong px-3.5 font-mono text-[0.75rem] text-ink hover:bg-sunken"
                        >
                          <span>Mở Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {tab === "about" && (
            <div className="flex flex-col gap-10">
              <div className="max-w-[62ch] flex flex-col gap-4">
                <p className="font-mono text-[0.75rem] text-ink-3">
                  {PROFILE.fullName} · {PROFILE.role}
                </p>
                <h3 className="font-display text-[clamp(1.625rem,1.3rem+1.2vw,2.25rem)] font-medium leading-[1.18] text-ink">
                  Kết hợp kỹ thuật hệ thống vững chắc, tư duy bảo mật và trải
                  nghiệm thị giác giàu cảm xúc.
                </h3>
                <p className="font-body text-[1rem] leading-[1.7] text-ink-2">
                  Tôi tập trung xây dựng các ứng dụng web nhanh, rõ ràng từ
                  schema dữ liệu và phân quyền API cho tới từng chuyển động
                  shader 60fps trên trình duyệt. Mỗi khu vườn trong portfolio
                  này đại diện cho một bài toán thực tế đã giải quyết.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-3">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.title} className="flex flex-col gap-3">
                    <h4 className="font-mono text-[0.75rem] text-ink-3">
                      {group.title}
                    </h4>
                    <ul className="flex flex-col gap-2 font-body text-[0.9375rem] text-ink-2">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "contact" && (
            <div className="flex flex-col gap-8 py-4">
              <div>
                <p className="font-mono text-[0.75rem] text-ink-3">
                  TRẠNG THÁI HIỆN TẠI
                </p>
                <p className="mt-1 font-body text-[1.0625rem] text-ink">
                  {PROFILE.availability}
                </p>
              </div>

              <div className="border-t border-b border-line py-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-[0.75rem] text-ink-3">
                    EMAIL TRỰC TIẾP
                  </p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="mt-1 inline-block font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-medium text-ink underline decoration-line-strong underline-offset-8 hover:text-accent"
                  >
                    {PROFILE.email}
                  </a>
                </div>

                <Button variant="secondary" size="lg" onClick={handleCopy}>
                  <span
                    aria-live="polite"
                    className="inline-flex items-center gap-2"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-4 w-4 text-accent"
                          aria-hidden="true"
                        />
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
              </div>

              <div className="flex flex-wrap items-center gap-6">
                {PROFILE.github && (
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-ink underline underline-offset-4 hover:opacity-70"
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
                    className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-ink underline underline-offset-4 hover:opacity-70"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
