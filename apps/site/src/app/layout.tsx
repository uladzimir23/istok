import type { Metadata } from "next";
import { manrope } from "./fonts";
import { JsonLd } from "@/shared/ui/JsonLd";
import { SmoothScroll } from "@/shared/ui/SmoothScroll";
import { Preloader } from "@/shared/ui/Preloader";
import { PageCurtain } from "@/shared/ui/PageCurtain";
import { CookieBanner } from "@/widgets/CookieBanner";
import { organizationJsonLd } from "@/shared/lib/seo";
import "./globals.scss";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://istokmebel.by"),
  title: {
    default: "Исток-мебель — корпоративная мебель и театральные кресла",
    template: "%s — Исток-мебель",
  },
  description:
    "Мебельная фабрика «Исток-мебель» (Минск/Березино). Театральные кресла, корпусная мебель, мебель для спальни. B2B / госзаказ.",
  openGraph: {
    type: "website",
    locale: "ru_BY",
    siteName: "Исток-мебель",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${manrope.variable} light-theme istok-theme`}>
      <body>
        <a className="skip-link" href="#main-content">
          Перейти к контенту
        </a>
        <JsonLd data={organizationJsonLd()} />
        <Preloader />
        <SmoothScroll />
        <PageCurtain />
        <CookieBanner />
        {children}
      </body>
    </html>
  );
}
