import { Filter, GitBranch, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { BlastRadiusPanel, DependencyDetailDialog } from "@/components/dependency-panels";
import { DependencyGraph } from "@/components/dependency-graph";
import { EmptyState, PageHeader, SectionHeading } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dependencyNodes, type DependencyType, type NodeStatus } from "@/lib/demo-data";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/service-map")({
  head: () =>
    pageHead(
      "Service Map | RailTwin",
      "Explore the 14 synthetic Northstar Pay dependencies, their paths, and the Bank Acquirer API blast radius.",
    ),
  component: ServiceMap,
});

type StatusFilter = "all" | NodeStatus;

function ServiceMap() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNode = dependencyNodes.find((node) => node.id === selectedId) ?? null;
  const types = useMemo(() => [...new Set(dependencyNodes.map((node) => node.type))], []);

  const filteredNodes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return dependencyNodes.filter((node) => {
      const matchesQuery =
        !normalized ||
        [node.name, node.owner, node.type, ...node.capabilities]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const matchesStatus = status === "all" || node.status === status;
      const matchesType = type === "all" || node.type === type;
      return matchesQuery && matchesStatus && matchesType;
    });
  }, [query, status, type]);

  const hasFilters = Boolean(query || status !== "all" || type !== "all");

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setType("all");
  }

  return (
    <>
      <PageHeader
        eyebrow="Topology / Dependency graph v0.4"
        title="Service Map"
        description="Trace how UPI Collect & Pay flows from merchant intent to settlement. Select any node to highlight its upstream and downstream path."
        actions={
          <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
            <GitBranch className="mr-1.5 size-3.5" />
            14 mapped dependencies
          </Badge>
        }
      />

      <Card className="mb-6 border-border/80 bg-card/80 py-0">
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_200px_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search nodes, owners, capabilities…"
                aria-label="Search dependencies"
                className="border-border bg-surface pl-9"
              />
            </div>
            <Select value={status} onValueChange={(value) => setStatus(value as StatusFilter)}>
              <SelectTrigger aria-label="Filter by status" className="border-border bg-surface">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="healthy">Healthy</SelectItem>
                <SelectItem value="degraded">Degraded</SelectItem>
                <SelectItem value="unknown">Unknown external</SelectItem>
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-label="Filter by type" className="border-border bg-surface">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {types.map((nodeType) => (
                  <SelectItem key={nodeType} value={nodeType}>
                    {nodeType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="text-muted-foreground"
            >
              <Filter className="size-4" />
              Clear
            </Button>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
            <SlidersHorizontal className="size-3.5" />
            Showing {filteredNodes.length} of {dependencyNodes.length} nodes
            {hasFilters ? " · filters are local to this demo" : ""}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="min-w-0 border-border/80 bg-card/80 py-0">
          <CardContent className="p-4 sm:p-5">
            <SectionHeading
              title="Dependency topology"
              description="Directional edges show seeded dependency relationships. Dashed edges show Cloud Region parentage."
            />
            {filteredNodes.length > 0 ? (
              <DependencyGraph
                nodes={filteredNodes}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="No dependencies match"
                description="Try a different name, status, or type. The seeded graph has 14 nodes."
                action={
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
        <div className="space-y-6">
          <BlastRadiusPanel />
          <Card className="border-border/80 bg-card/80 py-0">
            <CardContent className="p-4">
              <SectionHeading title="Map reading" />
              <div className="space-y-3 text-xs leading-5 text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">Click a node</span> to isolate its
                  upstream and downstream relationships.
                </p>
                <p>
                  <span className="font-medium text-foreground">Amber nodes</span> are degraded in
                  the synthetic snapshot; external Bank Core health is unknown.
                </p>
                <p>
                  <span className="font-medium text-foreground">Blast radius</span> is an
                  illustrative estimate, not a measured production impact.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <DependencyDetailDialog node={selectedNode} onClose={() => setSelectedId(null)} />
    </>
  );
}
