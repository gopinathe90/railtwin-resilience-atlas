import { useId } from "react";

import {
  dependencyEdges,
  dependencyGroups,
  dependencyNodes,
  type DependencyNode,
} from "@/lib/demo-data";
import { getRelatedNodeIds } from "@/lib/demo-logic";
import { cn } from "@/lib/utils";

interface DependencyGraphProps {
  selectedId?: string | null;
  onSelect: (id: string) => void;
  nodes?: DependencyNode[];
  compact?: boolean;
  showPlatformEdges?: boolean;
}

const statusColors = {
  healthy: "var(--success)",
  degraded: "var(--warning)",
  critical: "var(--critical)",
  unknown: "var(--muted-foreground)",
};

function edgePath(source: DependencyNode, target: DependencyNode): string {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const bend = Math.max(30, Math.min(150, Math.abs(dx) * 0.35 + Math.abs(dy) * 0.12));
  const direction = dx >= 0 ? 1 : -1;
  return `M ${source.x} ${source.y} C ${source.x + bend * direction} ${source.y}, ${target.x - bend * direction} ${target.y}, ${target.x} ${target.y}`;
}

export function DependencyGraph({
  selectedId = null,
  onSelect,
  nodes = dependencyNodes,
  compact = false,
  showPlatformEdges = true,
}: DependencyGraphProps) {
  const markerId = `railtwin-arrow-${useId().replace(/:/g, "")}`;
  const visibleIds = new Set(nodes.map((node) => node.id));
  const related = selectedId ? getRelatedNodeIds(selectedId) : null;
  const edges = dependencyEdges.filter(
    (edge) =>
      visibleIds.has(edge.source) &&
      visibleIds.has(edge.target) &&
      (showPlatformEdges || edge.kind !== "platform"),
  );

  return (
    <div className="scrollbar-subtle min-w-0 overflow-x-auto" data-testid="dependency-graph">
      <svg
        viewBox="0 0 1200 700"
        className={cn("h-auto w-full", "min-w-[680px] sm:min-w-0")}
        role="img"
        aria-label="Interactive Northstar Pay dependency graph. Select a node to inspect its upstream and downstream path."
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
          </marker>
        </defs>

        {dependencyGroups.map((group) => (
          <g key={group.id}>
            <rect
              x={group.x}
              y={group.y}
              width={group.width}
              height={group.height}
              rx={16}
              className="fill-surface/35 stroke-border/70"
              strokeDasharray="4 7"
            />
            <text
              x={group.x + 16}
              y={group.y + 24}
              className="fill-muted-foreground"
              fontSize="10"
              fontWeight="600"
              letterSpacing="1.5"
            >
              {group.label}
            </text>
          </g>
        ))}

        {edges.map((edge) => {
          const source = dependencyNodes.find((node) => node.id === edge.source);
          const target = dependencyNodes.find((node) => node.id === edge.target);
          if (!source || !target) return null;
          const active = Boolean(
            selectedId && related?.has(edge.source) && related.has(edge.target),
          );
          const degraded = source.status === "degraded" || target.status === "degraded";
          return (
            <path
              key={`${edge.source}-${edge.target}`}
              d={edgePath(source, target)}
              fill="none"
              stroke={active ? "var(--primary)" : degraded ? "var(--warning)" : "var(--border)"}
              strokeWidth={active ? 2.2 : edge.kind === "platform" ? 1 : 1.4}
              strokeDasharray={edge.kind === "platform" ? "4 6" : undefined}
              opacity={selectedId && !active ? 0.12 : edge.kind === "platform" ? 0.38 : 0.72}
              markerEnd={`url(#${markerId})`}
            />
          );
        })}

        {nodes.map((node) => {
          const selected = selectedId === node.id;
          const dimmed = Boolean(related && !related.has(node.id));
          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-label={`View ${node.name} details`}
              className="cursor-pointer outline-none"
              opacity={dimmed ? 0.2 : 1}
              onClick={() => onSelect(node.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(node.id);
                }
              }}
            >
              <title>{`${node.name} — ${node.status}. Activate to inspect dependencies.`}</title>
              <rect
                x={node.x - 75}
                y={node.y - 29}
                width="150"
                height="58"
                rx="10"
                fill="var(--card)"
                stroke={
                  selected
                    ? "var(--primary)"
                    : node.status === "degraded"
                      ? "var(--warning)"
                      : "var(--border)"
                }
                strokeWidth={selected ? 2.5 : node.status === "degraded" ? 1.8 : 1.2}
                className="transition-all"
              />
              {selected ? (
                <rect
                  x={node.x - 75}
                  y={node.y - 29}
                  width="4"
                  height="58"
                  rx="2"
                  fill="var(--primary)"
                />
              ) : null}
              <circle cx={node.x - 58} cy={node.y - 13} r="3.5" fill={statusColors[node.status]} />
              <text
                x={node.x + 4}
                y={node.y - 5}
                textAnchor="middle"
                className="fill-foreground"
                fontSize="11"
                fontWeight="600"
              >
                {node.name}
              </text>
              <text
                x={node.x}
                y={node.y + 14}
                textAnchor="middle"
                className="fill-muted-foreground"
                fontSize="9"
              >
                {node.type}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-success" />
          Healthy
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-warning" />
          Degraded
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-muted-foreground" />
          Unknown external
        </span>
        <span className="ml-auto hidden items-center gap-1.5 sm:flex">
          <span className="h-px w-5 border-t border-dashed border-muted-foreground" />
          Cloud Region parent
        </span>
      </div>
    </div>
  );
}
