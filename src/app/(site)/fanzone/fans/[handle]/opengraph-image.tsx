import { BADGES } from "@/lib/fanzone/badges";
import { getFanByHandle, getFanStats } from "@/lib/fanzone/queries";
import { renderDefaultOgImage } from "@/lib/og-default";

export const alt = "Public fan profile — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const fan = await getFanByHandle(decodeURIComponent((await params).handle));
  if (!fan) return renderDefaultOgImage();
  const stats = await getFanStats(fan.id);
  const earned = BADGES.filter((b) => b.earned(stats)).length;
  return renderDefaultOgImage({
    eyebrow: "Fan Zone · Profile",
    title: `@${fan.handle}`,
    spotLine: "On the wall",
    tagline: "A fan of the archive. Favourites, playlists and stamps, kept in the Fan Zone.",
    stats: [
      { label: "Longest streak", value: `${stats.longestStreak} days` },
      { label: "Badges", value: `${earned}/${BADGES.length}` },
    ],
  });
}
