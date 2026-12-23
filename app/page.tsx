import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import { HeroScene } from "@/components/HeroScene";
import { SelectedWorks } from "@/components/SelectedWorks";
import { LabSection } from "@/components/LabSection";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";

export default function HomePage() {
  return (
    <>
      <section className="py-12 md:py-20 lg:py-24">
        <Container grid className="items-center gap-y-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-6">
            <p className="font-mono text-[0.8125rem] leading-[1.5] tracking-[0.01em] text-ink-3">
              01 / Full-stack Web · Bảo mật thông tin · Creative Dev
            </p>

            <h1 className="text-balance font-display text-[clamp(2.25rem,1.6rem+2.8vw,4.5rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
              Xây dựng hệ thống web bền vững và an toàn từ gốc.
            </h1>

            <p className="max-w-[65ch] font-body text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.6] text-ink-2">
              Tập trung vào kiến trúc gọn nhẹ, kiểm thử bảo mật thực chiến và
              những trải nghiệm tương tác có chủ đích.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a href="#du-an">
                <Button variant="primary" size="lg">
                  Xem dự án
                </Button>
              </a>
              <a href="#lien-he">
                <Button variant="secondary" size="lg">
                  Liên hệ ngay
                </Button>
              </a>
              <a href="#lab">
                <Button variant="text" size="md">
                  Xem thử nghiệm Lab
                </Button>
              </a>
            </div>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <HeroScene />
          </div>
        </Container>
      </section>

      <SelectedWorks />
      <LabSection />
      <AboutSection />
      <ContactFooter />
    </>
  );
}
