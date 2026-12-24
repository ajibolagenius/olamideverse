"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import LineageBlueprint from "@/components/LineageBlueprint";
import { Graph, TreeStructure } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import type { InfluenceGraph as InfluenceGraphType } from "@/lib/content-schema";

const InfluenceFlowCanvas = dynamic(
  () => import("@/components/InfluenceFlowCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[460px] place-items-center border border-studio-ink bg-studio-paper font-mono text-xs uppercase tracking-[0.14em] text-studio-muted">
        Loading interactive React Flow lineage canvas…
      </div>
    ),
  },
);

interface InfluenceViewSwitcherProps {
  graph: InfluenceGraphType;
}

export default function InfluenceViewSwitcher({
  graph,
}: InfluenceViewSwitcherProps) {
  const [view, setView] = useState<"flow" | "blueprint">("flow");

  return (
    <div className="space-y-6">
      {/* Top View Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-studio-ink/25 pb-4">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-studio-muted">
          GRAPH PERSPECTIVE
        </span>
        <div
          role="group"
          id="ov-influence-switcher"
          data-tour="influence-switcher"
          aria-label="Influence graph view"
          className="flex items-center border border-studio-ink bg-white p-0.5"
        >
          <button
            type="button"
            aria-pressed={view === "flow"}
            onClick={() => setView("flow")}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              view === "flow"
                ? "bg-studio-spot text-studio-ink"
                : "text-studio-muted hover:bg-studio-paper hover:text-studio-ink"
            }`}
          >
            <Graph weight={OV_ICON_WEIGHT} className="h-4 w-4" />
            <span>Interactive Flow</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "blueprint"}
            onClick={() => setView("blueprint")}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              view === "blueprint"
                ? "bg-studio-ink text-studio-paper"
                : "text-studio-muted hover:bg-studio-paper hover:text-studio-ink"
            }`}
          >
            <TreeStructure weight={OV_ICON_WEIGHT} className="h-4 w-4" />
            <span>Dynasty Matrix</span>
          </button>
        </div>
      </div>

      {view === "flow" ? (
        <InfluenceFlowCanvas graph={graph} />
      ) : (
        <LineageBlueprint graph={graph} />
      )}
    </div>
  );
}
