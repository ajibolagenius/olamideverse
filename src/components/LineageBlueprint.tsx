"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Disc, Folder, TreeStructure } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { INFLUENCE_ROLE_LABEL, type InfluenceGraph } from "@/lib/content-schema";

interface LineageBlueprintProps {
  graph: InfluenceGraph;
}

export default function LineageBlueprint({ graph }: LineageBlueprintProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>("olamide");
  const [activeRoleFilter, setActiveRoleFilter] = useState<string>("all");

  const selectedNode =
    graph.nodes.find((n) => n.id === selectedNodeId) ?? graph.nodes[0];

  const filteredNodes = graph.nodes.filter((node) => {
    if (activeRoleFilter === "all") return true;
    if (activeRoleFilter === "roster") return Boolean(node.signedYear);
    if (activeRoleFilter === "mentor")
      return node.role === "mentor" || node.role === "influence";
    if (activeRoleFilter === "peer")
      return node.role === "peer" || node.role === "collaborator";
    return true;
  });

  const eraHref = selectedNode?.eraSlug
    ? selectedNode.momentAnchor
      ? `/eras/${selectedNode.eraSlug}#${selectedNode.momentAnchor}`
      : `/eras/${selectedNode.eraSlug}`
    : null;

  return (
    <div className="space-y-6">
      {/* Carbon Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-studio-ink bg-studio-ink p-4 text-studio-paper">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-studio-paper/30 bg-studio-spot text-studio-ink">
            <TreeStructure weight={OV_ICON_WEIGHT} className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl uppercase tracking-wide text-studio-paper">
                YBNL Dynasty Matrix
              </span>
              <span className="border border-studio-paper/25 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase text-[var(--color-spot)]">
                ARCHIVAL GRID
              </span>
            </div>
            <p className="text-xs text-studio-paper/70">
              Mentors, foundational YBNL signees, and second-generation breakout stars
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[0.68rem]">
          {[
            { id: "all", label: "All" },
            { id: "roster", label: "Signed Roster" },
            { id: "mentor", label: "Mentors" },
            { id: "peer", label: "Peers" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeRoleFilter === tab.id}
              onClick={() => setActiveRoleFilter(tab.id)}
              className={`border px-3 py-1 font-bold uppercase tracking-wider transition-colors ${
                activeRoleFilter === tab.id
                  ? "border-[var(--color-spot)] bg-studio-spot text-studio-ink"
                  : "border-studio-paper/25 text-studio-paper/75 hover:border-[var(--color-spot)] hover:text-studio-paper"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Matrix + Dossier Split */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="border border-studio-ink bg-studio-ink p-5 text-studio-paper lg:col-span-8 sm:p-6">
          <div className="mb-5 flex items-center justify-between border-b border-studio-paper/18 pb-3 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-studio-paper/65">
            <span>CURATED LINEAGE · CODED TUNES → YBNL → EMPIRE</span>
            <span className="text-[var(--color-spot)]">
              {filteredNodes.length} NODES MAPPED
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isCenter = node.role === "center";
              const isSigned = Boolean(node.signedYear);

              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`group border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--color-spot)] bg-[#1D1B18] ring-1 ring-[var(--color-spot)]"
                      : isCenter
                        ? "border-[var(--color-spot)]/60 bg-[#161412] hover:border-[var(--color-spot)]"
                        : "border-studio-paper/18 bg-[#161412] hover:border-studio-paper/45"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[0.6rem] uppercase tracking-wider text-[var(--color-spot)]">
                      {node.role}
                    </span>
                    {isSigned ? (
                      <span className="border border-studio-paper/25 px-1.5 py-0.2 font-mono text-[0.58rem] text-studio-paper/85">
                        &rsquo;{String(node.signedYear).slice(2)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 font-display text-lg uppercase tracking-wide text-studio-paper group-hover:text-[var(--color-spot)]">
                    {node.name}
                  </div>
                  <div className="mt-1 text-[0.7rem] leading-snug text-studio-paper/68 line-clamp-2">
                    {node.blurb}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Dossier */}
        <div className="lg:col-span-4">
          {selectedNode ? (
            <div className="border border-studio-ink bg-white p-5">
              <div className="border-b border-studio-ink/18 pb-4">
                <div className="flex items-center gap-1.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.14em] text-studio-muted">
                  <Folder weight={OV_ICON_WEIGHT} className="h-4 w-4 text-[var(--color-spot-on-light)]" />
                  <span>RECORD REF: {selectedNode.id.toUpperCase()}</span>
                </div>
                <h3 className="mt-2 font-display text-3xl uppercase leading-none text-studio-ink">
                  {selectedNode.name}
                </h3>
                <span className="mt-2 inline-block border border-studio-ink bg-studio-paper px-2 py-0.5 font-mono text-[0.64rem] font-bold uppercase text-studio-ink">
                  {INFLUENCE_ROLE_LABEL[selectedNode.role]}
                </span>
              </div>

              <div className="space-y-3 py-4 text-xs">
                {selectedNode.signedYear ? (
                  <div className="flex items-baseline justify-between border-b border-studio-ink/12 pb-2">
                    <span className="font-mono uppercase text-studio-muted">
                      Signed to YBNL
                    </span>
                    <span className="font-mono font-bold text-studio-ink">
                      {selectedNode.signedYear}
                    </span>
                  </div>
                ) : null}

                {selectedNode.departedYear ? (
                  <div className="flex items-baseline justify-between border-b border-studio-ink/12 pb-2">
                    <span className="font-mono uppercase text-studio-muted">
                      Departure
                    </span>
                    <span className="font-mono font-bold text-studio-red">
                      {selectedNode.departedYear} (Alumni)
                    </span>
                  </div>
                ) : null}

                <p className="border border-studio-ink/15 bg-studio-paper p-3 leading-relaxed text-studio-ink">
                  {selectedNode.blurb}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-studio-ink/15 pt-4">
                {eraHref ? (
                  <Link
                    href={eraHref}
                    className="ov-btn ov-btn-danfo px-3 py-1.5 font-mono text-[0.68rem]"
                  >
                    Open Chapter
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                ) : null}
                {selectedNode.albumSlug ? (
                  <Link
                    href={`/albums/${selectedNode.albumSlug}`}
                    className="inline-flex items-center gap-1 border border-studio-ink bg-studio-paper px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase text-studio-ink"
                  >
                    <Disc className="h-3.5 w-3.5" aria-hidden />
                    Record
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
