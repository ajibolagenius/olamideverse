"use client";

import { useState } from "react";
import DanfoTransitMap from "@/components/DanfoTransitMap";
import ImpactMap from "@/components/ImpactMap";
import { Bus, GlobeHemisphereWest } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import type { ImpactPlace } from "@/lib/content-schema";

interface ImpactViewSwitcherProps {
  places: ImpactPlace[];
}

export default function ImpactViewSwitcher({ places }: ImpactViewSwitcherProps) {
  const [view, setView] = useState<"transit" | "map">("transit");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-studio-ink/20 pb-4">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-studio-muted">
          MAP PERSPECTIVE
        </span>
        <div
          role="group"
          data-tour="transit-switcher"
          id="ov-transit-switcher"
          aria-label="Impact map view"
          className="flex items-center border border-studio-ink bg-white p-0.5"
        >
          <button
            type="button"
            aria-pressed={view === "transit"}
            onClick={() => setView("transit")}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              view === "transit"
                ? "bg-studio-spot text-studio-ink"
                : "text-studio-muted hover:bg-studio-paper hover:text-studio-ink"
            }`}
          >
            <Bus weight={OV_ICON_WEIGHT} className="h-4 w-4" />
            <span>Danfo Route Map</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "map"}
            onClick={() => setView("map")}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              view === "map"
                ? "bg-studio-ink text-studio-paper"
                : "text-studio-muted hover:bg-studio-paper hover:text-studio-ink"
            }`}
          >
            <GlobeHemisphereWest weight={OV_ICON_WEIGHT} className="h-4 w-4" />
            <span>Geographic Map</span>
          </button>
        </div>
      </div>

      {view === "transit" ? (
        <DanfoTransitMap places={places} />
      ) : (
        <ImpactMap places={places} />
      )}
    </div>
  );
}
