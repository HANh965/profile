"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { PROFILE, SKILL_GROUPS } from "@/data/portfolio";

export interface SanctuaryBookingSectionProps {
  opacity: number;
  onOpenProjects: () => void;
  onGoTop: () => void;
}

type ServiceId = "project" | "consult" | "role";
type BookingStep = 1 | 2 | 3;

interface ServiceOption {
  id: ServiceId;
  title: string;
  meta: string;
}

const SERVICE_OPTIONS: ServiceOption[] = [
  { id: "project", title: "Dự án Freelance", meta: "Web · 3D · Full-stack" },
  { id: "consult", title: "Tư vấn 30 phút", meta: "Online · Miễn phí" },
  { id: "role", title: "Vị trí Chính thức", meta: "Full-time · Remote / HN" },
];

const BUDGET_OPTIONS = [
  "< 15 triệu",
  "15 – 40 triệu",
  "> 40 triệu",
  "Thỏa thuận / Full-time",
] as const;

const TIME_SLOTS = [
  { id: "09:30", label: "09:30", period: "Sáng" },
  { id: "14:30", label: "14:30", period: "Chiều" },
  { id: "20:00", label: "20:00", period: "Tối" },
] as const;

const WEEKDAYS_HEADER = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatViDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getStartOfWeekMonday(base: Date): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Private Sanctuary revealed after the 3D walnut double doors open:
 * - Left: Minimal editorial Profile, live Hanoi time & hairline skill list
 * - Right: 2-step Boutique Hotel / Studio Concierge Booking (interactive calendar,
 *          service & budget curation, Mộc An-style editorial underline inputs, reservation pass)
 */
export function SanctuaryBookingSection({
  opacity,
  onOpenProjects,
  onGoTop,
}: SanctuaryBookingSectionProps) {
  const todayBase = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const minSelectableIso = useMemo(() => {
    const tmr = new Date(todayBase);
    tmr.setDate(tmr.getDate() + 1);
    return toIsoDate(tmr);
  }, [todayBase]);

  const [step, setStep] = useState<BookingStep>(1);
  const [weekOffset, setWeekOffset] = useState(0);
  const [service, setService] = useState<ServiceId>("project");
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[1]);
  const [dateIso, setDateIso] = useState<string>(minSelectableIso);
  const [slot, setSlot] = useState<string>("14:30");
  const [guestName, setGuestName] = useState("");
  const [guestContact, setGuestContact] = useState("");
  const [brief, setBrief] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hanoiClock, setHanoiClock] = useState("");

  // Live Hanoi studio clock (signature Awwwards detail, client-only to avoid SSR mismatch)
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("vi-VN", {
          timeZone: "Asia/Ho_Chi_Minh",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setHanoiClock(formatted);
      } catch {
        setHanoiClock("");
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Real 2-week (14-day) Mon-Sun interactive hotel calendar grid
  const calendarDays = useMemo(() => {
    const monday = getStartOfWeekMonday(todayBase);
    monday.setDate(monday.getDate() + weekOffset * 7);
    return Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const iso = toIsoDate(d);
      return {
        iso,
        dayNum: d.getDate(),
        month: d.getMonth() + 1,
        year: d.getFullYear(),
        disabled: iso < minSelectableIso,
      };
    });
  }, [minSelectableIso, todayBase, weekOffset]);

  const calendarHeading = useMemo(() => {
    const first = calendarDays[0];
    const last = calendarDays[calendarDays.length - 1];
    if (!first || !last) return "";
    if (first.month === last.month) {
      return `Tháng ${first.month}, ${first.year}`;
    }
    return `Tháng ${first.month} – ${last.month}, ${last.year}`;
  }, [calendarDays]);

  const selectedService =
    SERVICE_OPTIONS.find((s) => s.id === service) ?? SERVICE_OPTIONS[0];

  const reservationCode = useMemo(() => {
    const parts = dateIso.split("-");
    const ddmm = parts.length === 3 ? `${parts[2]}${parts[1]}` : "0000";
    return `HA-${ddmm}-${slot.replace(":", "")}`;
  }, [dateIso, slot]);

  const bookingSummaryText = useMemo(() => {
    const lines = [
      `PHIẾU ĐẶT LỊCH [${reservationCode}] — ${PROFILE.fullName}`,
      `• Hình thức: ${selectedService.title} (${selectedService.meta})`,
      `• Ngân sách: ${budget}`,
      `• Check-in lịch hẹn: ${slot} ngày ${formatViDate(dateIso)}`,
      `• Khách hàng: ${guestName.trim() || "(Chưa nhập)"}`,
      `• Email / Zalo: ${guestContact.trim() || "(Chưa nhập)"}`,
      brief.trim() ? `• Nội dung: ${brief.trim()}` : null,
    ].filter(Boolean);
    return lines.join("\n");
  }, [brief, budget, dateIso, guestContact, guestName, reservationCode, selectedService, slot]);

  const mailtoHref = useMemo(() => {
    const subject = `[${reservationCode}] ${selectedService.title} — ${guestName.trim() || "Khách"}`;
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bookingSummaryText)}`;
  }, [bookingSummaryText, guestName, reservationCode, selectedService.title]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const name = guestName.trim();
    const contact = guestContact.trim();
    if (!name) {
      setError("Vui lòng nhập họ tên hoặc tên đơn vị của bạn.");
      return;
    }
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const digits = contact.replace(/\D/g, "");
    const isPhone = digits.length >= 9 && digits.length <= 12;
    if (!isEmail && !isPhone) {
      setError("Vui lòng nhập email hợp lệ hoặc số Zalo / điện thoại (9–12 số).");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(bookingSummaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleOpenZaloWithCopy = () => {
    navigator.clipboard?.writeText(bookingSummaryText).catch(() => {});
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2600);
  };

  return (
    <section
      id="ho-so"
      aria-label={`Hồ sơ ${PROFILE.fullName} và đặt lịch trao đổi`}
      style={{
        opacity,
        transform: `translate3d(0, ${(1 - opacity) * 20}px, 0) scale(${0.97 + opacity * 0.03})`,
        pointerEvents: opacity > 0.35 ? "auto" : "none",
      }}
      className="fixed inset-0 z-20 flex items-center justify-center px-4 pt-24 pb-7 sm:px-8"
    >
      <div
        data-ui-control="true"
        className="glass-panel-solid grid max-h-[calc(100dvh-7.25rem)] w-full max-w-[1060px] grid-cols-1 gap-7 overflow-y-auto rounded-[28px] p-6 text-left sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10"
      >
        {/* LEFT COLUMN (5 cols): Editorial Profile, Live Hanoi Clock & Hairline Skill List */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.07em] text-accent uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>
                  Hà Nội{hanoiClock ? ` · ${hanoiClock}` : ""} · Mở lịch
                </span>
              </div>

              <button
                type="button"
                onClick={onGoTop}
                className="inline-flex h-11 items-center px-1 font-mono text-[0.72rem] text-ink-3 transition-colors hover:text-ink"
              >
                ↑ Đầu trang
              </button>
            </div>

            <h2 className="mt-2 font-display text-[clamp(1.85rem,1.25rem+1.8vw,2.55rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
              Cùng trò chuyện.
            </h2>
            <p className="mt-2.5 font-body text-[0.9375rem] leading-[1.62] text-ink-2">
              <strong className="font-medium text-ink">{PROFILE.fullName}</strong>{" "}
              — Creative &amp; Full-stack Developer. Thiết kế &amp; lập trình web
              Next.js, đồ họa 3D WebGL 60fps và hệ thống bảo mật trọn gói.
            </p>

            {/* Clean Hairline Capability List (airy editorial layout, zero boxed clutter) */}
            <div className="mt-6 divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="py-3">
                  <h3 className="font-mono text-[0.68rem] font-medium tracking-[0.08em] text-accent uppercase">
                    {group.title}
                  </h3>
                  <p className="mt-1 font-body text-[0.8125rem] leading-[1.55] text-ink-2">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Studio Contact Channels: Email, Phone, Zalo, GitHub, Projects */}
          <div className="flex flex-col gap-2.5 border-t border-ink/[0.08] pt-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.76rem] text-ink">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-11 items-center gap-1.5 text-ink transition-colors hover:text-accent"
              >
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-ink-3" aria-hidden="true" />
                )}
                <span>{copiedEmail ? "Đã copy email" : PROFILE.email}</span>
              </button>

              <a
                href={`tel:${PROFILE.phone}`}
                className="inline-flex min-h-11 items-center gap-1.5 text-ink transition-colors hover:text-accent"
              >
                <Phone className="h-3.5 w-3.5 text-ink-3" aria-hidden="true" />
                <span>{PROFILE.phoneDisplay}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={PROFILE.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent/10 px-4 font-body text-[0.8125rem] font-medium text-accent transition-all duration-[200ms] hover:bg-accent hover:text-on-accent active:scale-[0.97]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Zalo</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenProjects}
                className="inline-flex h-11 items-center gap-1 rounded-full bg-paper/85 px-4 font-body text-[0.8125rem] font-medium text-ink ring-1 ring-ink/12 transition-all duration-[200ms] hover:bg-surface hover:ring-ink/25 active:scale-[0.97]"
              >
                <span>Xem dự án</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {PROFILE.github && (
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1 px-2.5 font-mono text-[0.75rem] text-ink-2 transition-colors hover:text-ink"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (7 cols): Boutique Hotel Concierge Reservation Flow */}
        <div className="flex flex-col justify-between rounded-[22px] bg-surface/95 p-5 shadow-[0_14px_36px_-20px_rgba(32,26,18,0.16)] ring-1 ring-ink/[0.08] sm:p-7 lg:col-span-7">
          {/* Hairline Hotel Reservation Progress Tabs */}
          <div className="flex items-center justify-between gap-2 border-b border-ink/[0.08] pb-3.5">
            <div className="flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] uppercase">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={[
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 transition-colors",
                  step === 1
                    ? "bg-accent/10 font-medium text-accent"
                    : "text-ink-3 hover:text-ink",
                ].join(" ")}
              >
                Lịch &amp; Gói
              </button>
              <span className="text-ink-3/50" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={[
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 transition-colors",
                  step === 2
                    ? "bg-accent/10 font-medium text-accent"
                    : "text-ink-3 hover:text-ink",
                ].join(" ")}
              >
                Thông tin
              </button>
              {step === 3 && (
                <>
                  <span className="text-ink-3/50" aria-hidden="true">
                    /
                  </span>
                  <span className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-accent/10 px-3 font-medium text-accent">
                    Phiếu hẹn
                  </span>
                </>
              )}
            </div>

            {step !== 3 && (
              <span className="hidden whitespace-nowrap font-mono text-[0.7rem] text-ink-3 sm:inline">
                Phản hồi trong 24h
              </span>
            )}
          </div>

          {/* STEP 1: Hotel-Style Suite/Scope + Budget + Interactive Calendar & Time Slot */}
          {step === 1 && (
            <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
              <div className="space-y-5">
                {/* Service Cards (Mộc An Atelier thin-border warm style) */}
                <div>
                  <p className="font-mono text-[0.68rem] tracking-[0.08em] text-ink-3 uppercase">
                    Hình thức hợp tác
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Chọn hình thức hợp tác"
                    className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
                  >
                    {SERVICE_OPTIONS.map((opt) => {
                      const active = service === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setService(opt.id)}
                          className={[
                            "flex min-h-[60px] flex-col justify-center rounded-[14px] border px-3.5 py-2.5 text-left transition-all duration-[200ms] active:scale-[0.98]",
                            active
                              ? "border-accent bg-accent/[0.07] text-accent"
                              : "border-ink/[0.1] bg-paper/55 text-ink hover:border-ink/25 hover:bg-paper",
                          ].join(" ")}
                        >
                          <span className="font-body text-[0.8125rem] font-medium leading-tight">
                            {opt.title}
                          </span>
                          <span
                            className={[
                              "mt-1 font-mono text-[0.67rem]",
                              active ? "text-accent/80" : "text-ink-3",
                            ].join(" ")}
                          >
                            {opt.meta}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Scope Pills (Standard Awwwards Studio Qualifier) */}
                <div>
                  <p className="font-mono text-[0.68rem] tracking-[0.08em] text-ink-3 uppercase">
                    Ngân sách dự kiến
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BUDGET_OPTIONS.map((b) => {
                      const active = budget === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBudget(b)}
                          className={[
                            "inline-flex h-11 items-center rounded-full border px-3.5 font-body text-[0.8rem] transition-all duration-[180ms] active:scale-[0.97]",
                            active
                              ? "border-ink bg-ink font-medium text-paper"
                              : "border-ink/[0.1] bg-paper/55 text-ink-2 hover:border-ink/25 hover:text-ink",
                          ].join(" ")}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Boutique Hotel Interactive 2-Week Calendar + Time Slots */}
                <div className="rounded-[18px] bg-paper/60 p-4 ring-1 ring-ink/[0.06]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[0.7rem] font-medium tracking-[0.06em] text-ink uppercase">
                      Check-in lịch hẹn · {calendarHeading}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={weekOffset === 0}
                        onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                        aria-label="Tuần trước"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={weekOffset >= 6}
                        onClick={() => setWeekOffset((w) => Math.min(6, w + 1))}
                        aria-label="Tuần sau"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Weekday Header */}
                  <div className="mt-1 grid grid-cols-7 gap-1 text-center font-mono text-[0.65rem] text-ink-3">
                    {WEEKDAYS_HEADER.map((w) => (
                      <span key={w} className="py-1">
                        {w}
                      </span>
                    ))}
                  </div>

                  {/* 14-Day Grid */}
                  <div className="mt-0.5 grid grid-cols-7 gap-1">
                    {calendarDays.map((d) => {
                      const active = dateIso === d.iso;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          disabled={d.disabled}
                          aria-pressed={active}
                          aria-label={`Ngày ${d.dayNum} tháng ${d.month}`}
                          onClick={() => setDateIso(d.iso)}
                          className={[
                            "inline-flex h-11 w-full items-center justify-center rounded-full font-body text-[0.8125rem] transition-all duration-[160ms]",
                            active
                              ? "bg-accent font-semibold text-on-accent shadow-[0_6px_14px_-6px_rgba(47,75,57,0.65)]"
                              : d.disabled
                                ? "cursor-not-allowed text-ink-3/35"
                                : "text-ink hover:bg-surface active:scale-[0.95]",
                          ].join(" ")}
                        >
                          {d.dayNum}
                        </button>
                      );
                    })}
                  </div>

                  {/* Clean Time Slot Row */}
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-ink/[0.07] pt-3">
                    {TIME_SLOTS.map((t) => {
                      const active = slot === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSlot(t.id)}
                          className={[
                            "inline-flex h-11 items-center justify-center gap-1.5 rounded-full border font-mono text-[0.76rem] transition-all duration-[180ms] active:scale-[0.97]",
                            active
                              ? "border-ink bg-ink font-medium text-paper"
                              : "border-ink/[0.1] bg-surface/80 text-ink hover:border-ink/25",
                          ].join(" ")}
                        >
                          <span>{t.label}</span>
                          <span className="font-body text-[0.72rem] opacity-75">
                            {t.period}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Floating Hotel Reservation Summary Strip -> Continue to Guest Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/[0.08] pt-4">
                <div className="font-mono text-[0.72rem] text-ink-2">
                  <span className="font-medium text-ink">
                    {formatViDate(dateIso)} · {slot}
                  </span>
                  <span className="mx-1.5 text-ink-3">/</span>
                  <span>{selectedService.title}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(2);
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 font-body text-[0.875rem] font-medium text-paper transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-accent active:scale-[0.97]"
                >
                  <span>Điền thông tin</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Mộc An Atelier & Luxury Hotel Minimalist Underline Guest Check-in */}
          {step === 2 && (
            <form
              onSubmit={handleConfirm}
              noValidate
              className="mt-5 flex flex-1 flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                {/* Selected Stay Summary Pill */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-paper/75 px-4 py-2.5 ring-1 ring-ink/[0.06]">
                  <div className="font-mono text-[0.73rem] text-ink-2">
                    <span className="font-medium text-accent">
                      {slot} · {formatViDate(dateIso)}
                    </span>
                    <span className="mx-2 text-ink-3">|</span>
                    <span className="text-ink">{selectedService.title}</span>
                    <span className="mx-2 text-ink-3">·</span>
                    <span>{budget}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex min-h-11 items-center font-mono text-[0.7rem] text-accent underline underline-offset-4 hover:text-ink"
                  >
                    Đổi lịch
                  </button>
                </div>

                {/* Editorial Underline Inputs (Zero Boxy SaaS Borders!) */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block font-mono text-[0.68rem] tracking-[0.08em] text-ink-3 uppercase"
                    >
                      Họ và tên / Đơn vị *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Nguyễn Minh Khang"
                      className="mt-1.5 h-11 w-full border-b border-ink/20 bg-transparent font-body text-[0.95rem] text-ink placeholder:text-ink-3/60 transition-colors focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-contact"
                      className="block font-mono text-[0.68rem] tracking-[0.08em] text-ink-3 uppercase"
                    >
                      Email hoặc Số Zalo *
                    </label>
                    <input
                      id="booking-contact"
                      type="text"
                      required
                      value={guestContact}
                      onChange={(e) => setGuestContact(e.target.value)}
                      placeholder="0912 345 678 hoặc email"
                      className="mt-1.5 h-11 w-full border-b border-ink/20 bg-transparent font-body text-[0.95rem] text-ink placeholder:text-ink-3/60 transition-colors focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-brief"
                    className="block font-mono text-[0.68rem] tracking-[0.08em] text-ink-3 uppercase"
                  >
                    Chia sẻ ngắn về dự án hoặc yêu cầu (tuỳ chọn)
                  </label>
                  <textarea
                    id="booking-brief"
                    rows={3}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Mục tiêu website, thời điểm ra mắt mong muốn hoặc vị trí bạn đang tuyển..."
                    className="mt-1.5 w-full resize-none border-b border-ink/20 bg-transparent py-2 font-body text-[0.9375rem] leading-[1.6] text-ink placeholder:text-ink-3/60 transition-colors focus:border-accent focus:outline-none"
                  />
                </div>

                <p className="font-body text-[0.78rem] leading-[1.5] text-ink-3">
                  Bước tiếp theo sẽ tạo phiếu hẹn sẵn sàng gửi qua ứng dụng Email
                  hoặc sao chép gửi nhanh Zalo — dữ liệu không lưu trên máy chủ.
                </p>

                {error && (
                  <p role="alert" className="font-body text-[0.8125rem] text-danger">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-ink/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(1);
                  }}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 font-mono text-[0.76rem] text-ink-2 transition-colors hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quay lại</span>
                </button>

                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 font-body text-[0.875rem] font-medium text-on-accent shadow-[0_8px_22px_-8px_rgba(47,75,57,0.55)] transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-accent-hover active:scale-[0.97]"
                >
                  <span>Xác nhận phiếu hẹn</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Boutique Hotel Reservation Slip / Welcome Confirmation */}
          {step === 3 && (
            <div className="mt-5 flex flex-1 flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 font-mono text-[0.7rem] font-medium text-accent">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PHIẾU ĐẶT LỊCH SẴN SÀNG</span>
                  </div>
                  <span className="font-mono text-[0.75rem] font-medium tracking-[0.06em] text-ink-3">
                    #{reservationCode}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[1.45rem] font-semibold leading-[1.2] text-ink">
                  Hẹn gặp {guestName.trim()} lúc {slot}, ngày {formatViDate(dateIso)}.
                </h3>
                <p className="mt-1.5 font-body text-[0.875rem] text-ink-2">
                  Gửi trực tiếp qua Email hoặc mở Zalo (phiếu tự động sao chép để
                  dán nhanh) — {PROFILE.fullName} sẽ phản hồi trong 24 giờ.
                </p>

                {/* Editorial Hotel Reservation Receipt */}
                <dl className="mt-5 divide-y divide-ink/[0.08] rounded-[18px] bg-paper/75 px-4 py-1 font-body text-[0.85rem] ring-1 ring-ink/[0.06]">
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="font-mono text-[0.7rem] tracking-[0.06em] text-ink-3 uppercase">
                      Hình thức
                    </dt>
                    <dd className="font-medium text-ink">
                      {selectedService.title} · {budget}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="font-mono text-[0.7rem] tracking-[0.06em] text-ink-3 uppercase">
                      Check-in
                    </dt>
                    <dd className="font-mono text-[0.8rem] font-medium text-accent">
                      {slot} · {formatViDate(dateIso)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="font-mono text-[0.7rem] tracking-[0.06em] text-ink-3 uppercase">
                      Khách hàng
                    </dt>
                    <dd className="text-right font-medium text-ink">
                      {guestName.trim()} ({guestContact.trim()})
                    </dd>
                  </div>
                  {brief.trim() && (
                    <div className="py-2.5 text-ink-2">{brief.trim()}</div>
                  )}
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={PROFILE.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleOpenZaloWithCopy}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 font-body text-[0.875rem] font-medium text-on-accent shadow-[0_8px_20px_-8px_rgba(47,75,57,0.5)] transition-all duration-[200ms] hover:-translate-y-0.5 hover:bg-accent-hover active:scale-[0.97]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi qua Zalo</span>
                </a>

                <a
                  href={mailtoHref}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 font-body text-[0.875rem] font-medium text-paper transition-all duration-[200ms] hover:-translate-y-0.5 hover:bg-ink/90 active:scale-[0.97]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi qua Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-paper px-4 font-body text-[0.875rem] font-medium text-ink ring-1 ring-ink/12 transition-all duration-[200ms] hover:-translate-y-0.5 hover:bg-surface hover:ring-ink/25 active:scale-[0.97]"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-11 w-full items-center justify-center font-mono text-[0.74rem] text-ink-3 transition-colors hover:text-ink"
                >
                  ← Chỉnh sửa lịch hẹn hoặc thông tin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
