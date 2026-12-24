import { Suspense } from "react";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import TopLine from "@/components/chrome/TopLine";
import SiteFooter from "@/components/chrome/SiteFooter";
import SiteHeader from "@/components/chrome/SiteHeader";
import InstallPrompt from "@/components/InstallPrompt";
import ArchiveExpeditionWidget from "@/components/tours/ArchiveExpeditionWidget";
import ContextualHints from "@/components/tours/ContextualHints";
import PlayerProvider from "@/components/player/PlayerDock";
import { FanProvider } from "@/lib/fanzone/useFan";
import {
  getBlockedEmbeds,
  getDisclaimer,
  getFeatureFlags,
  getFooter,
} from "@/lib/settings";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [disclaimer, footer, flags, blocks] = await Promise.all([
    getDisclaimer(),
    getFooter(),
    getFeatureFlags(),
    // Resolved once, here: the dock outlives every route, so a route that
    // forgot to pass the kill-switch down would be a takedown bypass.
    getBlockedEmbeds(),
  ]);

  if (flags.maintenance) {
    return (
      <main className="flex flex-1 items-center justify-center bg-ink px-6 py-20 text-center text-paper">
        <div>
          <p className="font-display text-4xl uppercase text-danfo">Maintenance</p>
          <p className="mt-4 max-w-md text-ink-muted">
            OlamideVerse is briefly offline for archival updates. Check back soon.
          </p>
        </div>
      </main>
    );
  }

  const needsFanSession = flags.fanzone || flags.comments || flags.polls;
  const shell = (
    <PlayerProvider blocks={blocks}>
      {/* display:contents — only a scope for the studio button styles (prompt 37) */}
      <div className="ov-site contents">
      <a href="#main-content" className="ov-skip-link">
        Skip to content
      </a>
      <TopLine text={disclaimer.text} highlight={disclaimer.highlight} />
      <SiteHeader showFanZone={flags.fanzone} />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <InstallPrompt />
      <ArchiveExpeditionWidget />
      <ContextualHints />
      <SiteFooter blurb={footer.blurb} showFanZone={flags.fanzone} />
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      </div>
    </PlayerProvider>
  );

  return needsFanSession ? <FanProvider>{shell}</FanProvider> : shell;
}
