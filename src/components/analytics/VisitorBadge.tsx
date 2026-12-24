"use client";

import { useEffect, useState } from "react";

function formatCount(n: number) {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  if (n < 1_000_000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}

/**
 * Small inline visitor count for the footer bottom line.
 * Counts unique browsers (cookie), not pageviews. Fetched client-side so
 * static pages stay static and the count stays fresh.
 */
export default function VisitorBadge() {
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/analytics/totals", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { visitors?: number } | null) => {
        if (data && typeof data.visitors === "number") {
          setVisitors(data.visitors);
        } else {
          setVisitors(0);
        }
      })
      .catch(() => setVisitors(0));
    return () => controller.abort();
  }, []);

  const label =
    visitors === null
      ? "Loading visitor count"
      : `${visitors.toLocaleString()} unique visitors`;

  return (
    <span title={label} aria-label={label} aria-live="polite">
      <b className="font-normal text-danfo">{visitors === null ? "—" : formatCount(visitors)}</b> visitors
    </span>
  );
}
