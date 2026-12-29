import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ExternalLink,
  GitBranch,
  ShieldAlert,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { NodeStatusBadge } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  dependencyEdges,
  dependencyNodes,
  blastRadiusCapabilities,
  type DependencyNode,
} from "@/lib/demo-data";
import { getBlastRadius, getDownstreamIds, getUpstreamIds } from "@/lib/demo-logic";

export function DependencyDetailDialog({
  node,
  onClose,
}: {
  node: DependencyNode | null;
  onClose: () => void;
}) {
  const upstream = node ? [...getUpstreamIds(node.id)] : [];
  const downstream = node ? [...getDownstreamIds(node.id)] : [];
  const directConnections = node
    ? dependencyEdges.filter((edge) => edge.source === node.id || edge.target === node.id).length
    : 0;

  return (
    <Dialog
      open={Boolean(node)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-xl border-border bg-popover text-popover-foreground">
        {node ? (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-xl">{node.name}</DialogTitle>
                <NodeStatusBadge status={node.status} />
              </div>
              <DialogDescription className="pt-2 leading-5">{node.description}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DetailStat label="Type" value={node.type} />
              <DetailStat label="Owner" value={node.owner} />
              <DetailStat label="Connections" value={String(directConnections)} />
              <DetailStat label="Last demo change" value={node.lastChange} small />
            </div>
            <Separator />
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Business capabilities
              </p>
              <div className="flex flex-wrap gap-2">
                {node.capabilities.map((capability) => (
                  <Badge key={capability} variant="secondary">
                    {capability}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <DependencyList title="Upstream dependencies" icon={ArrowUpFromLine} ids={upstream} />
              <DependencyList
                title="Downstream dependencies"
                icon={ArrowDownToLine}
                ids={downstream}
              />
            </div>
            <div className="rounded-lg border border-warning/20 bg-warning/5 p-3 text-xs leading-5 text-muted-foreground">
              Dependency relationships are seeded for this demo. They do not represent a live
              service catalog.
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link to="/service-map">
                Open in Service Map <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DetailStat({
  label,
  value,
  small = false,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-surface/60 p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={
          small
            ? "mt-1 text-[11px] leading-4 text-foreground"
            : "mt-1 truncate text-xs font-medium text-foreground"
        }
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

function DependencyList({
  title,
  icon: Icon,
  ids,
}: {
  title: string;
  icon: typeof GitBranch;
  ids: string[];
}) {
  const names = ids
    .map((id) => dependencyNodes.find((node) => node.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return (
    <div className="rounded-lg border border-border/70 bg-surface/40 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <Icon className="size-3.5 text-primary" />
        {title}
      </p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {names.length > 0 ? names.join(", ") : "None in the seeded graph"}
      </p>
    </div>
  );
}

export function BlastRadiusPanel({ compact = false }: { compact?: boolean }) {
  const blast = getBlastRadius();
  return (
    <div className="rounded-xl border border-warning/25 bg-warning/5 p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-warning/10 p-2 text-warning">
          <ShieldAlert className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">Estimated blast radius</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Degraded dependency • Bank Acquirer API
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3 border-b border-warning/15 pb-4">
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight text-warning">1,240</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            illustrative transactions at risk · last hour
          </p>
        </div>
        <Badge variant="outline" className="border-warning/30 text-warning">
          SEV-2 signal
        </Badge>
      </div>
      <p className="mb-2 mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Affected capabilities
      </p>
      <ul className="space-y-2">
        {blastRadiusCapabilities.map((capability) => (
          <li key={capability} className="flex items-center gap-2 text-xs text-foreground">
            <span className="size-1.5 rounded-full bg-warning" />
            {capability}
          </li>
        ))}
      </ul>
      {!compact ? (
        <div className="mt-4 border-t border-warning/15 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Impacted service path
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {blast.impacted.map((node) => node.name).join(" → ")}
          </p>
        </div>
      ) : null}
    </div>
  );
}
