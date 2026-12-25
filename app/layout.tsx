import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Be_Vietnam_Pro,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  variable: "--font-display",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hải Anh — Creative & Full-stack Developer",
  description:
    "Khu vườn 7 mùa hoa tương tác 3D trưng bày 7 dự án thực tế: Hướng Tới VPhO, Shi Thái, Glambot Việt Nam, ANSHA Maison, TeamColor Villa, VinFast Huy Hiệu và Mộc An Atelier.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${bricolage.variable} ${beVietnamPro.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-paper font-body text-ink antialiased overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:font-body focus:text-[0.9375rem] focus:font-medium focus:text-on-accent"
        >
          Bỏ qua tới nội dung chính
        </a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
