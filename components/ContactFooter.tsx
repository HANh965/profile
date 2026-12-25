"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import { PROFILE } from "@/data/portfolio";

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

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
    <footer
      id="cong-ra"
      data-html-panel="true"
      className="border-t border-line bg-paper/94 pt-[clamp(4rem,10vw,8rem)] pb-12 scroll-mt-20"
    >
      <Container grid className="gap-y-8">
        <div className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col gap-3">
          <p className="font-mono text-[0.8125rem] text-ink-3">Cổng ra</p>
          <h2 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
            Trao đổi công việc
          </h2>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-8">
          <p className="max-w-[56ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink-2">
            Sẵn sàng trao đổi về cơ hội full-stack, rà soát bảo mật ứng dụng
            hoặc các dự án freelance chọn lọc.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${PROFILE.email}`}
              className="font-display text-[clamp(1.375rem,1.2rem+0.7vw,2rem)] font-medium leading-[1.25] tracking-[-0.01em] text-ink underline decoration-line-strong underline-offset-8 transition-colors duration-[160ms] hover:text-accent hover:decoration-accent"
            >
              {PROFILE.email}
            </a>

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
          </div>

          {(PROFILE.github || PROFILE.linkedin) && (
            <div className="flex flex-wrap items-center gap-6 pt-2">
              {PROFILE.github && (
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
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
                  className="inline-flex items-center gap-1.5 font-body text-[0.9375rem] font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </Container>

      <Container className="mt-16 border-t border-line pt-6 font-mono text-[0.8125rem] text-ink-3">
        <span>© 2026 {PROFILE.fullName}</span>
      </Container>
    </footer>
  );
}
