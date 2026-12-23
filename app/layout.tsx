import type { Metadata } from "next";
import { Bricolage_Grotesque, Be_Vietnam_Pro, IBM_Plex_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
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
  title: "Nguyễn Minh Khoa — Full-stack · Bảo mật · Creative Dev",
  description:
    "Xây dựng ứng dụng web bền vững, kiểm thử bảo mật và thử nghiệm giao diện tương tác.",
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
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
