"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowUpRight, Disc, Folder } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import {
  INFLUENCE_ROLE_LABEL,
  type InfluenceGraph,
  type InfluenceNode,
} from "@/lib/content-schema";

type MonographNodeData = {
  node: InfluenceNode;
  selected: boolean;
  dimmed: boolean;
};

type RoleFilter = "all" | "roster" | "mentor" | "peer";

function MonographNode({ data }: NodeProps<Node<MonographNodeData>>) {
  const { node, selected, dimmed } = data;
  const isCenter = node.role === "center";

  return (
    <div
      className={`min-w-[164px] max-w-[196px] border px-3 py-2.5 text-left transition-all ${
        selected
          ? "border-[var(--color-spot)] bg-studio-ink text-studio-paper shadow-[0_0_0_2px_var(--color-spot)]"
          : isCenter
            ? "border-[var(--color-spot)] bg-[#161412] text-studio-paper"
            : "border-studio-ink/45 bg-studio-paper text-studio-ink"
      } ${dimmed ? "opacity-30" : "opacity-100"}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !rounded-none !border !border-studio-ink !bg-studio-spot"
      />
      <div className="flex items-center justify-between gap-2 font-mono text-[0.58rem] uppercase tracking-[0.12em]">
        <span
          className={
            selected || isCenter
              ? "text-[var(--color-spot)]"
              : "text-studio-muted"
          }
        >
          {node.role}
        </span>
        {node.signedYear ? (
          <span
            className={`border px-1 py-0.2 font-bold ${
              selected || isCenter
                ? "border-[var(--color-spot)]/60 text-[var(--color-spot)]"
                : "border-studio-ink/30 bg-white text-studio-ink"
            }`}
          >
            &rsquo;{String(node.signedYear).slice(2)}
          </span>
        ) : null}
      </div>
      <div className="mt-1 font-display text-base uppercase leading-tight">
        {node.name}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !rounded-none !border !border-studio-ink !bg-studio-spot"
      />
    </div>
  );
}

const NODE_TYPES = { monograph: MonographNode };

function matchesFilter(node: InfluenceNode, filter: RoleFilter): boolean {
  if (filter === "all") return true;
  if (node.role === "center") return true;
  if (filter === "roster") return Boolean(node.signedYear);
  if (filter === "mentor") return node.role === "mentor" || node.role === "influence";
  if (filter === "peer") return node.role === "peer" || node.role === "collaborator";
  return true;
}

export default function InfluenceFlowCanvas({
  graph,
}: {
  graph: InfluenceGraph;
}) {
  const [selectedId, setSelectedId] = useState<string>(
    graph.nodes.find((n) => n.role === "center")?.id ?? graph.nodes[0]?.id ?? "",
  );
  const [filter, setFilter] = useState<RoleFilter>("all");

  const selectedNode =
    graph.nodes.find((n) => n.id === selectedId) ?? graph.nodes[0];

  const { flowNodes, flowEdges } = useMemo(() => {
    const nodes: Node<MonographNodeData>[] = graph.nodes.map((n) => ({
      id: n.id,
      type: "monograph",
      position: { x: n.x * 11, y: n.y * 7.2 },
      data: {
        node: n,
        selected: n.id === selectedId,
        dimmed: !matchesFilter(n, filter),
      },
      draggable: false,
    }));

    const edges: Edge[] = graph.edges.map((e, idx) => {
      const touchesSelected = e.from === selectedId || e.to === selectedId;
      return {
        id: `edge-${e.from}-${e.to}-${idx}`,
        source: e.from,
        target: e.to,
        type: "smoothstep",
        label: e.label,
        animated: touchesSelected,
        style: {
          stroke: touchesSelected ? "var(--color-spot, #E8A800)" : "#4A423A",
          strokeWidth: touchesSelected ? 2 : 1.2,
          opacity: touchesSelected ? 1 : 0.45,
        },
        labelStyle: {
          fill: "#0E0D0C",
          fontFamily: "ui-monospace, monospace",
          fontSize: 10,
          fontWeight: 700,
        },
        labelBgStyle: {
          fill: "#F3EFE7",
          fillOpacity: 0.92,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: touchesSelected ? "#E8A800" : "#4A423A",
        },
      };
    });

    return { flowNodes: nodes, flowEdges: edges };
  }, [graph, selectedId, filter]);

  const relatedEdges = useMemo(
    () =>
      graph.edges.filter(
        (e) => e.from === selectedNode?.id || e.to === selectedNode?.id,
      ),
    [graph.edges, selectedNode],
  );

  const eraHref = selectedNode?.eraSlug
    ? selectedNode.momentAnchor
      ? `/eras/${selectedNode.eraSlug}#${selectedNode.momentAnchor}`
      : `/eras/${selectedNode.eraSlug}`
    : null;

  return (
    <div className="space-y-6">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-studio-ink bg-studio-ink p-4 text-studio-paper">
        <div>
          <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[var(--color-spot)]">
            INTERACTIVE REACT FLOW CANVAS
          </span>
          <h2 className="font-display text-2xl uppercase leading-none">
            Coded Tunes → YBNL → EMPIRE Lineage
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter influence lineage"
          className="flex flex-wrap gap-1.5 font-mono text-[0.68rem]"
        >
          {(
            [
              { id: "all", label: "All Nodes" },
              { id: "roster", label: "YBNL Roster" },
              { id: "mentor", label: "Mentors & Roots" },
              { id: "peer", label: "Peers & Collabs" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`border px-2.5 py-1 font-bold uppercase tracking-[0.08em] transition-colors ${
                filter === item.id
                  ? "border-[var(--color-spot)] bg-studio-spot text-studio-ink"
                  : "border-studio-paper/25 text-studio-paper/80 hover:border-[var(--color-spot)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Interactive React Flow Canvas + Archival Dossier */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div
          data-lenis-prevent
          className="ov-react-flow lg:col-span-8 h-[460px] sm:h-[560px] border border-studio-ink bg-[#FAF8F3]"
          aria-label="Interactive YBNL and Lagos hip-hop influence graph"
        >
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={NODE_TYPES}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            fitView
            fitViewOptions={{ padding: 0.16 }}
            minZoom={0.45}
            maxZoom={1.75}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="rgba(14,13,12,0.16)" gap={20} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) => {
                const data = n.data as MonographNodeData | undefined;
                if (data?.selected) return "#E8A800";
                return data?.node.role === "center" ? "#D9381E" : "#F3EFE7";
              }}
              maskColor="rgba(14,13,12,0.65)"
            />
          </ReactFlow>
        </div>

        {/* Selected Node Archival Dossier */}
        <div className="lg:col-span-4">
          {selectedNode ? (
            <div className="border border-studio-ink bg-white p-5">
              <div className="border-b border-studio-ink/18 pb-4">
                <div className="flex items-center gap-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.14em] text-studio-muted">
                  <Folder weight={OV_ICON_WEIGHT} className="h-4 w-4 text-[var(--color-spot-on-light)]" />
                  <span>DOSSIER · {selectedNode.id.toUpperCase()}</span>
                </div>
                <h3 className="mt-1.5 font-display text-3xl uppercase leading-none text-studio-ink">
                  {selectedNode.name}
                </h3>
                <span className="mt-2 inline-block border border-studio-ink bg-studio-paper px-2 py-0.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.08em] text-studio-ink">
                  {INFLUENCE_ROLE_LABEL[selectedNode.role]}
                </span>
              </div>

              <div className="space-y-3 py-4 text-xs">
                {selectedNode.signedYear ? (
                  <div className="flex justify-between border-b border-studio-ink/12 pb-2">
                    <span className="font-mono uppercase text-studio-muted">
                      Signed to YBNL
                    </span>
                    <span className="font-mono font-bold text-studio-ink">
                      {selectedNode.signedYear}
                    </span>
                  </div>
                ) : null}

                {selectedNode.departedYear ? (
                  <div className="flex justify-between border-b border-studio-ink/12 pb-2">
                    <span className="font-mono uppercase text-studio-muted">
                      Tenure Note
                    </span>
                    <span className="font-mono font-bold text-studio-red">
                      Departed {selectedNode.departedYear}
                    </span>
                  </div>
                ) : selectedNode.alumni ? (
                  <div className="flex justify-between border-b border-studio-ink/12 pb-2">
                    <span className="font-mono uppercase text-studio-muted">
                      Status
                    </span>
                    <span className="font-mono font-bold text-studio-muted">
                      YBNL Alumni
                    </span>
                  </div>
                ) : null}

                <p className="border border-studio-ink/15 bg-studio-paper p-3 leading-relaxed text-studio-ink">
                  {selectedNode.blurb}
                </p>

                {relatedEdges.length > 0 ? (
                  <div>
                    <p className="mb-1.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-studio-muted">
                      Direct Connections ({relatedEdges.length})
                    </p>
                    <ul className="space-y-1">
                      {relatedEdges.slice(0, 5).map((e, i) => {
                        const targetId =
                          e.from === selectedNode.id ? e.to : e.from;
                        const peer = graph.nodes.find((n) => n.id === targetId);
                        return (
                          <li key={i}>
                            <button
                              type="button"
                              onClick={() => setSelectedId(targetId)}
                              className="flex w-full items-center justify-between border border-studio-ink/15 px-2.5 py-1.5 text-left font-mono text-[0.66rem] hover:border-studio-ink hover:bg-studio-paper"
                            >
                              <span className="font-bold text-studio-ink">
                                {peer?.name ?? targetId}
                              </span>
                              <span className="text-studio-muted">
                                {e.label ?? "linked"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-studio-ink/15 pt-4">
                {eraHref ? (
                  <Link
                    href={eraHref}
                    className="ov-btn ov-btn-danfo px-3 py-1.5 font-mono text-[0.68rem]"
                  >
                    Open Era Moment
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                ) : null}
                {selectedNode.albumSlug ? (
                  <Link
                    href={`/albums/${selectedNode.albumSlug}`}
                    className="inline-flex items-center gap-1 border border-studio-ink bg-studio-paper px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase text-studio-ink hover:bg-white"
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

      {/* Accessible Keyboard Node Index Bar */}
      <div className="border border-studio-ink/20 bg-white p-4">
        <p className="mb-2.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.14em] text-studio-muted">
          Quick Keyboard Index ({graph.nodes.length} People)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {graph.nodes
            .filter((n) => matchesFilter(n, filter))
            .map((node) => {
              const active = node.id === selectedId;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(node.id)}
                  className={`border px-2.5 py-1 font-mono text-[0.66rem] font-bold uppercase transition-colors ${
                    active
                      ? "border-studio-ink bg-studio-ink text-[var(--color-spot)]"
                      : "border-studio-ink/20 bg-studio-paper text-studio-ink hover:border-studio-ink"
                  }`}
                >
                  {node.name}
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
