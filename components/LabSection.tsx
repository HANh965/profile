import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { LAB_ITEMS } from "@/data/portfolio";

export function LabSection() {
  return (
    <section
      id="nha-kinh"
      className="min-h-[95vh] py-[clamp(5rem,12vw,10rem)] scroll-mt-20"
    >
      <Container grid className="gap-y-8">
        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col gap-3 self-start border border-line bg-paper/92 p-5 lg:p-6"
        >
          <p className="font-mono text-[0.8125rem] text-ink-3">Nhà kính</p>
          <h2 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
            Thử nghiệm nhỏ
          </h2>
          <p className="max-w-[32ch] font-body text-[0.9375rem] leading-[1.6] text-ink-2">
            Các mẫu vật nghiên cứu về shader, bảo mật HTTP và khả năng truy cập.
          </p>
        </div>

        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-9"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LAB_ITEMS.map((item) => {
              const showLink =
                Boolean(item.url) && !item.url.includes("github.com/example");
              const content = (
                <>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-line bg-sunken">
                    <img
                      src={item.previewImage}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between font-mono text-[0.8125rem] text-ink-3">
                    <span>{item.index}</span>
                    <span className="inline-flex items-center gap-1">
                      {item.year}
                      {showLink && (
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-[1.25rem] font-medium leading-[1.25] tracking-[-0.01em] text-ink">
                    {item.title}
                  </h3>

                  <p className="mt-2 font-body text-[0.9375rem] leading-[1.6] text-ink-2">
                    {item.summary}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-line px-2 py-1 font-mono text-[0.8125rem] leading-none text-ink-2"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </>
              );

              return showLink ? (
                <a
                  key={item.index}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col border border-line bg-surface p-5 transition-colors duration-[160ms] hover:border-ink lg:p-6"
                >
                  {content}
                </a>
              ) : (
                <article
                  key={item.index}
                  className="flex flex-col border border-line bg-surface p-5 lg:p-6"
                >
                  {content}
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
