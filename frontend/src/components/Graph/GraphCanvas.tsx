import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeMouseHandler,
  type EdgeMouseHandler,
  Handle,
  Position,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Dagre from "@dagrejs/dagre";
import { useAppStore } from "@/store";
import type { GraphData } from "@/types";
import { cn } from "@/lib/utils";

const CLUSTER_COLORS: Record<string, string> = {
  "MET amplification": "#6366f1",
  "EGFR C797S": "#f59e0b",
  "HER2 amplification": "#22c55e",
  "MAPK reactivation": "#ef4444",
  EMT: "#8b5cf6",
  "Small-cell transformation": "#3b82f6",
  center: "#6366f1",
};

function getNodeColor(cluster: string): string {
  return CLUSTER_COLORS[cluster] || "#6366f1";
}

// ── Dagre auto-layout ─────────────────────────────────────────────────
const NODE_WIDTH = 160;
const NODE_HEIGHT = 56;

function applyDagreLayout(nodes: Node[], edges: Edge[]): Node[] {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "TB",
    nodesep: 80,
    ranksep: 120,
    edgesep: 40,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });
  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  Dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
    };
  });
}

function CustomNode({ data }: NodeProps) {
  const color = getNodeColor(data.cluster as string);
  const isCenter = data.nodeType === "drug";

  return (
    <div
      className={cn(
        "relative px-3 py-2 rounded-lg border text-center transition-all duration-200",
        "hover:shadow-lg hover:shadow-accent/10",
        isCenter ? "min-w-[180px]" : "min-w-[120px]"
      )}
      style={{
        background: `${color}15`,
        borderColor: `${color}50`,
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-0 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-0 !w-3 !h-3" />
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-3 !h-3" id="left-target" />
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-3 !h-3" id="right-source" />

      <div
        className={cn(
          "font-medium leading-tight",
          isCenter ? "text-xs" : "text-[11px]"
        )}
        style={{ color }}
      >
        {data.label as string}
      </div>
      {(data.paperCount as number) > 0 && (
        <div className="text-[9px] text-text-muted mt-1">
          {data.paperCount as number} papers
          {(data.contradictionCount as number) > 0 && (
            <span className="text-danger ml-1">
              · {data.contradictionCount as number} conflicts
            </span>
          )}
        </div>
      )}
    </div>
  );
}

const nodeTypes = { custom: CustomNode };

export function GraphCanvas({ graphData }: { graphData: GraphData }) {
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);
  const setSelectedEdge = useAppStore((s) => s.setSelectedEdge);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const selectedEdgeId = useAppStore((s) => s.selectedEdgeId);
  const [legendOpen, setLegendOpen] = useState(true);

  const rawEdges: Edge[] = useMemo(
    () =>
      graphData.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: e.confidence > 0.8,
        selected: e.id === selectedEdgeId,
        style: {
          stroke: getNodeColor(
            graphData.nodes.find((n) => n.id === e.target)?.cluster || ""
          ),
          strokeWidth: Math.max(1, e.confidence * 3),
          opacity: 0.6,
        },
        labelStyle: {
          fontSize: 9,
          fill: "#8b8fa3",
        },
        labelBgStyle: {
          fill: "#161922",
          fillOpacity: 0.9,
        },
      })),
    [graphData.edges, graphData.nodes, selectedEdgeId]
  );

  const rawNodes: Node[] = useMemo(
    () =>
      graphData.nodes.map((n) => ({
        id: n.id,
        type: "custom",
        position: { x: 0, y: 0 },
        data: {
          label: n.label,
          cluster: n.cluster,
          nodeType: n.type,
          paperCount: n.paper_count,
          contradictionCount: n.contradiction_count,
          bestEvidenceType: n.best_evidence_type,
        },
        selected: n.id === selectedNodeId,
      })),
    [graphData.nodes, selectedNodeId]
  );

  const layoutNodes = useMemo(
    () => applyDagreLayout(rawNodes, rawEdges),
    [rawNodes, rawEdges]
  );

  const [nodes, , onNodesChange] = useNodesState(layoutNodes);
  const [edges, , onEdgesChange] = useEdgesState(rawEdges);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_, node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const onEdgeClick: EdgeMouseHandler = useCallback(
    (_, edge) => {
      setSelectedEdge(edge.id);
    },
    [setSelectedEdge]
  );

  const clusterEntries = Object.entries(CLUSTER_COLORS).filter(
    ([key]) => key !== "center"
  );

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#2a2d3e" gap={20} size={1} />
        <Controls
          className="!bg-bg-secondary !border-border !rounded-lg !shadow-none [&>button]:!bg-bg-tertiary [&>button]:!border-border [&>button]:!text-text-secondary [&>button:hover]:!bg-bg-hover"
          showInteractive={false}
        />
        <MiniMap
          nodeColor={(n) => getNodeColor(n.data?.cluster as string || "")}
          maskColor="rgba(15, 17, 23, 0.8)"
          className="!bg-bg-secondary !border-border !rounded-lg"
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Legend */}
      <div className="absolute top-3 right-3 bg-bg-secondary/90 backdrop-blur-sm border border-border rounded-lg pointer-events-auto z-10 max-w-[170px] overflow-hidden">
        <button
          onClick={() => setLegendOpen((v) => !v)}
          className="w-full flex items-center justify-between px-3 py-2 hover:bg-bg-hover/50 transition-colors"
        >
          <span className="text-[9px] uppercase tracking-wider text-text-muted font-semibold">Legend</span>
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className={cn(
              "text-text-muted transition-transform duration-200",
              legendOpen ? "rotate-180" : ""
            )}
          >
            <path d="M2 4 L5 7 L8 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {legendOpen && (
          <div className="px-3 pb-2.5 space-y-2">
            <div className="space-y-1">
              <p className="text-[8px] uppercase tracking-wider text-text-muted">Clusters</p>
              {clusterEntries.map(([label, color]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0 border"
                    style={{ background: `${color}25`, borderColor: `${color}60` }}
                  />
                  <span className="text-[9px] text-text-secondary leading-none truncate">{label}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-1.5 space-y-1">
              <p className="text-[8px] uppercase tracking-wider text-text-muted">Edges</p>
              <div className="flex items-center gap-1.5">
                <svg width="20" height="6" className="shrink-0">
                  <line x1="0" y1="3" x2="20" y2="3" stroke="#8b8fa3" strokeWidth="1.5" strokeDasharray="3 2">
                    <animate attributeName="stroke-dashoffset" from="0" to="-10" dur="0.6s" repeatCount="indefinite" />
                  </line>
                </svg>
                <span className="text-[9px] text-text-secondary leading-none">High confidence (&gt;80%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg width="20" height="6" className="shrink-0">
                  <line x1="0" y1="3" x2="20" y2="3" stroke="#8b8fa3" strokeWidth="1.5" />
                </svg>
                <span className="text-[9px] text-text-secondary leading-none">Lower confidence</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg width="20" height="6" className="shrink-0">
                  <line x1="0" y1="3" x2="20" y2="3" stroke="#8b8fa3" strokeWidth="2.5" />
                </svg>
                <span className="text-[9px] text-text-secondary leading-none">Thicker = stronger</span>
              </div>
            </div>

            <div className="border-t border-border pt-1.5 space-y-1">
              <p className="text-[8px] uppercase tracking-wider text-text-muted">Nodes</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-danger font-medium leading-none">N conflicts</span>
                <span className="text-[9px] text-text-muted leading-none">= contradictions</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
