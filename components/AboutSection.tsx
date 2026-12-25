import { Container } from "@/components/Container";
import { SKILL_GROUPS } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="khoang-trong"
      className="min-h-[80vh] py-[clamp(5rem,12vw,10rem)] scroll-mt-20"
    >
      <Container grid className="gap-y-8">
        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col gap-3 self-start border border-line bg-paper/92 p-5 lg:p-6"
        >
          <p className="font-mono text-[0.8125rem] text-ink-3">Khoảng trống</p>
          <h2 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,3rem)] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
            Về cách làm việc
          </h2>
        </div>

        <div
          data-html-panel="true"
          className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-12 border border-line bg-paper/94 p-6 md:p-10"
        >
          <p className="max-w-[65ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink">
            Tôi là lập trình viên full-stack quan tâm đến giao điểm giữa hiệu
            năng web, bảo mật ứng dụng và thiết kế tương tác tối giản. Ưu tiên
            hàng đầu là mã nguồn rõ ràng, dễ bảo trì và hoạt động ổn định trong
            điều kiện thực tế.
          </p>

          <div className="grid grid-cols-1 gap-8 border-t border-line pt-8 md:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-4">
                <h3 className="font-mono text-[0.8125rem] tracking-[0.01em] text-ink-3">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-2 font-body text-[0.9375rem] leading-[1.6] text-ink-2">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
