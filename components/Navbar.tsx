"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LayoutGrid, Menu, X } from "lucide-react";
import { Container } from "@/components/Container";
import { buttonClasses } from "@/components/Button";

const NAV_LINKS = [
  { href: "#loi-trung-bay", id: "loi-trung-bay", label: "Dự án" },
  { href: "#nha-kinh", id: "nha-kinh", label: "Lab" },
  { href: "#khoang-trong", id: "khoang-trong", label: "Giới thiệu" },
] as const;

export function Navbar() {
  const [activeId, setActiveId] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = [...NAV_LINKS.map((l) => l.id), "cong-ra"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const firstFocusable = overlayRef.current?.querySelector<HTMLElement>(
      "a, button"
    );
    firstFocusable?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
      if (e.key === "Tab" && overlayRef.current) {
        const items = Array.from(
          overlayRef.current.querySelectorAll<HTMLElement>("a, button")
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
  }, [open]);

  return (
    <>
      <header
        className={[
          "sticky top-0 z-40 h-16 lg:h-[72px] w-full bg-paper transition-colors duration-[160ms]",
          scrolled ? "border-b border-line" : "border-b border-transparent",
        ].join(" ")}
      >
        <Container className="flex h-full items-center justify-between gap-4">
          <Link
            href="/"
            className="font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink whitespace-nowrap"
          >
            Minh Khoa
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "font-body text-[0.9375rem] font-medium leading-[1.4] transition-colors duration-[160ms]",
                    active
                      ? "text-accent underline decoration-accent underline-offset-8 decoration-1"
                      : "text-ink-2 hover:text-ink",
                  ].join(" ")}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("garden:open-index"))}
              className={buttonClasses({
                variant: "secondary",
                size: "md",
                className: "hidden md:inline-flex gap-2",
              })}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Mục lục</span>
            </button>

            <a
              href="#cong-ra"
              className={buttonClasses({ variant: "primary", size: "md", className: "hidden md:inline-flex" })}
            >
              Liên hệ
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label="Mở menu điều hướng"
              className="inline-flex md:hidden h-11 items-center gap-2 rounded-sm border border-line-strong px-3 font-body text-[0.9375rem] font-medium text-ink"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </Container>
      </header>

      {open && (
        <div
          id="mobile-menu"
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          className="fixed inset-0 z-50 flex flex-col bg-paper md:hidden"
        >
          <Container className="flex h-16 items-center justify-between border-b border-line">
            <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink">
              Minh Khoa
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Đóng menu điều hướng"
              className="inline-flex h-11 items-center gap-2 rounded-sm border border-line-strong px-3 font-body text-[0.9375rem] font-medium text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Đóng</span>
            </button>
          </Container>

          <Container className="flex flex-1 flex-col justify-between py-8 md:py-12">
            <nav aria-label="Điều hướng di động" className="flex flex-col gap-6">
              {NAV_LINKS.map((item) => {
                const active = activeId === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em]",
                      active ? "text-accent underline underline-offset-8" : "text-ink",
                    ].join(" ")}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="pt-8 border-t border-line">
              <a
                href="#cong-ra"
                onClick={() => setOpen(false)}
                className={buttonClasses({ variant: "primary", size: "lg", className: "w-full" })}
              >
                Liên hệ
              </a>
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
