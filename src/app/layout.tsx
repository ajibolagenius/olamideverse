import type { Metadata, Viewport } from "next";
import "./globals.css";
import Analytics from "@/components/Analytics";
import AppUpdateNotice from "@/components/AppUpdateNotice";
import FeedbackProvider from "@/components/feedback/FeedbackProvider";
import MotionRoot from "@/components/MotionRoot";
import PWARegister from "@/components/PWARegister";
import SearchShortcut from "@/components/SearchShortcut";
import SeasonalBanner from "@/components/chrome/SeasonalBanner";
import PhosphorProvider from "@/components/ui/PhosphorProvider";
import { getAnalyticsId } from "@/lib/settings";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const DEFAULT_TITLE = "OlamideVerse — the living archive of Olamide's legacy";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: "Ajibola Akelebe", url: "https://ajibolagenius.vercel.app" }],
  creator: "Ajibola Akelebe",
  alternates: { canonical: "/" },
  openGraph: {
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#181410",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analyticsId = await getAnalyticsId();

  return (
    <html lang="en">
      {/* suppressHydrationWarning: browser extensions (e.g. Grammarly) inject
          attributes onto <body> before React hydrates. */}
      <body
        className="flex min-h-screen flex-col antialiased"
        suppressHydrationWarning
      >
        <PhosphorProvider>
          <SeasonalBanner />
          <FeedbackProvider>{children}</FeedbackProvider>
        </PhosphorProvider>
        <MotionRoot />
        <PWARegister />
        <AppUpdateNotice />
        <SearchShortcut />
        <Analytics id={analyticsId} />
      </body>
    </html>
  );
}
