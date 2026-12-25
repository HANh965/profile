import Link from "next/link";
import { Container } from "@/components/Container";
import { buttonClasses } from "@/components/Button";

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100vh-4.5rem)] items-center py-16">
      <Container grid className="items-center gap-y-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-6">
          <p className="font-mono text-[0.8125rem] tracking-[0.01em] text-ink-3">
            404 / NGOÀI RANH GIỚI TRIỂN LÃM
          </p>

          <h1 className="text-balance font-display text-[clamp(2.25rem,1.6rem+2.8vw,4.5rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
            Lối mòn này nằm ngoài khu vườn.
          </h1>

          <p className="max-w-[54ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink-2">
            Trang hoặc mẫu vật bạn đang tìm không tồn tại hoặc đã được dời sang
            một luống trưng bày khác.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              Quay về Cổng vườn
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="col-span-4 md:col-span-8 lg:col-span-5 flex justify-center"
        >
          <svg
            viewBox="0 0 320 320"
            className="h-64 w-64 md:h-80 md:w-80 select-none"
            fill="none"
          >
            {/* Fine-line botanical herbarium compass */}
            <circle
              cx="160"
              cy="160"
              r="128"
              stroke="#D6D2C8"
              strokeWidth="1"
            />
            <circle
              cx="160"
              cy="160"
              r="96"
              stroke="#171716"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <line
              x1="160"
              y1="20"
              x2="160"
              y2="300"
              stroke="#D6D2C8"
              strokeWidth="1"
            />
            <line
              x1="20"
              y1="160"
              x2="300"
              y2="160"
              stroke="#D6D2C8"
              strokeWidth="1"
            />

            {/* Wilted / stray botanical sprig */}
            <path
              d="M160 256 C158 205 168 158 196 102"
              stroke="#2F4B39"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M166 196 C140 182 124 166 114 146 C136 148 154 164 166 196 Z"
              fill="#D3DAC6"
              stroke="#2F4B39"
              strokeWidth="1.2"
            />
            <path
              d="M178 152 C204 142 222 128 234 110 C212 110 192 124 178 152 Z"
              fill="#FCFBF8"
              stroke="#2F4B39"
              strokeWidth="1.2"
            />
            <circle cx="196" cy="102" r="4.5" fill="#2F4B39" />
            <circle cx="160" cy="160" r="3" fill="#171716" />
          </svg>
        </div>
      </Container>
    </section>
  );
}
