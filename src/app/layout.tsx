import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { SiteContactProvider } from "@/components/SiteContactProvider";
import { RfqProvider } from "@/components/RfqContext";
import { RfqTray } from "@/components/RfqTray";
import { getSiteConfig } from "@/lib/cms";
import { site, buildWaLink } from "@/lib/site";

// Alexandria — single Arabic/Latin typeface; display: optional + adjustFontFallback prevents CLS.
const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "optional",
  adjustFontFallback: true,
});
// IBM Plex Mono — codes, standards, and diameters.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "optional",
  adjustFontFallback: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.fullName}`,
      template: `%s | ${site.name}`,
    },
    description: cfg.description,
    keywords: [
      "نور القدس",
      "أدوات صحية",
      "أنظمة مياه",
      "مواسير نصار",
      "وكيل نصار بني سويف",
      "بانينجر EGIC",
      "سمارت هوم",
      "كيسيل",
      "ديما ثيرم",
      "خلاطات دفن",
      "الواسطى",
    ],
    openGraph: {
      type: "website",
      locale: "ar_EG",
      siteName: site.name,
      title: site.fullName,
      description: cfg.description,
    },
    icons: { icon: "/favicon_256.png" },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cfg = await getSiteConfig();

  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${alexandria.variable} ${plexMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <SiteContactProvider
          value={{
            name: cfg.name,
            fullName: cfg.fullName,
            phone: cfg.phone,
            phoneDisplay: cfg.phoneDisplay,
            whatsapp: cfg.whatsapp,
            waDefaultMessage: cfg.waDefaultMessage,
            location: cfg.location,
          }}
        >
          <RfqProvider>
            <a className="skip-link" href="#main">
              تخطّي إلى المحتوى
            </a>
            <Header site={cfg} />
            {children}
            <Footer />
            <WhatsAppFab href={buildWaLink(cfg.whatsapp, cfg.waDefaultMessage)} />
            <RfqTray />
          </RfqProvider>
        </SiteContactProvider>
      </body>
    </html>
  );
}
