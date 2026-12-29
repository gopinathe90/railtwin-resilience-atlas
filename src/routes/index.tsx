import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  GitBranch,
  HeartPulse,
  Play,
  Siren,
  TrendingDown,
} from "lucide-react";
import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";

import { BlastRadiusPanel, DependencyDetailDialog } from "@/components/dependency-panels";
import { DependencyGraph } from "@/components/dependency-graph";
import {
  IncidentStatusBadge,
  MetricCard,
  PageHeader,
  SectionHeading,
  SeverityBadge,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SuccessChart } from "@/components/success-chart";
import { useDemo } from "@/components/demo-provider";
import { dependencyNodes, serviceKpis } from "@/lib/demo-data";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Overview | RailTwin",
      "Monitor the synthetic Northstar Pay payment journey, dependency posture, and incident blast radius.",
    ),
  component: Overview,
});

function Overview() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { incidents } = useDemo();
  const selectedNode = dependencyNodes.find((node) => node.id === selectedId) ?? null;
  const openIncidents = incidents.filter((incident) => incident.status !== "resolved");

  return (
    <>
      <PageHeader
        eyebrow="Northstar Pay / Payment operations"
        title="UPI Collect & Pay"
        description="A live-looking operational twin of the payment journey — every signal, dependency, and estimate on this page is synthetic and designed for exploration."
        actions={
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link to="/simulations">
              <Play className="size-4" />
              Run what-if simulation
            </Link>
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <HeartPulse className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Service operating with two degraded dependencies
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Bank Acquirer API and Settlement Queue require attention in this demo snapshot.
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="w-fit shrink-0 border-success/30 bg-success/10 text-success"
        >
          <span className="mr-1.5 size-1.5 rounded-full bg-success" />
          98.42% demo health
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          icon={HeartPulse}
          label="Service health"
          value={serviceKpis.health}
          detail="Synthetic weighted health score"
          tone="success"
        />
        <MetricCard
          icon={TrendingDown}
          label="Payment success"
          value={serviceKpis.success}
          detail="−1.6 pts vs. comparison window"
          tone="warning"
        />
        <MetricCard
          icon={Siren}
          label="Open incidents"
          value={String(openIncidents.length)}
          detail="Local demo incident queue"
          tone="critical"
        />
        <MetricCard
          icon={GitBranch}
          label="Mapped dependencies"
          value={`${serviceKpis.mappedDependencies}`}
          detail="14 / 14 inventoried in graph v0.4"
        />
        <MetricCard
          icon={Clock3}
          label="Untested critical paths"
          value={`${serviceKpis.untestedCriticalPaths}`}
          detail="Fallback evidence is not current"
          tone="warning"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <Card className="border-border/80 bg-card/80 py-0">
          <CardContent className="p-4 sm:p-5">
            <SectionHeading
              title="Payment success rate"
              description="24-hour synthetic telemetry window · hourly samples"
              action={
                <Badge variant="outline" className="border-primary/25 text-primary">
                  96.8% current
                </Badge>
              }
            />
            <SuccessChart />
            <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-warning" />
              The visible decline coincides with INC-2041; correlation is not causation.
            </div>
          </CardContent>
        </Card>
        <BlastRadiusPanel />
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <Card className="min-w-0 border-border/80 bg-card/80 py-0">
          <CardContent className="p-4 sm:p-5">
            <SectionHeading
              title="Dependency graph preview"
              description="Select a node to highlight its path and inspect the seeded dependency details."
              action={
                <Button asChild variant="ghost" size="sm" className="text-primary">
                  <Link to="/service-map">
                    Open full map <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              }
            />
            <DependencyGraph
              compact
              showPlatformEdges={false}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/80 py-0">
          <CardContent className="p-4 sm:p-5">
            <SectionHeading
              title="Incident queue"
              description="Latest synthetic operational signals"
              action={
                <Button asChild variant="ghost" size="sm" className="text-primary">
                  <Link to="/incidents">
                    View all <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              }
            />
            <div className="space-y-3">
              {incidents.map((incident) => (
                <Link
                  key={incident.id}
                  to="/incidents"
                  className="block rounded-lg border border-border/70 bg-surface/50 p-3 transition-colors hover:border-primary/40 hover:bg-accent/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-primary">{incident.id}</span>
                    <SeverityBadge severity={incident.severity} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-foreground">{incident.title}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <IncidentStatusBadge status={incident.status} />
                    <span className="text-[10px] text-muted-foreground">{incident.duration}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-primary/20 bg-linear-to-r from-primary/10 to-card py-0">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Play className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Practice the next failure before it happens</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Run a deterministic sandbox scenario and save the evidence to demo history.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="border-primary/30 text-primary">
            <Link to="/simulations">
              Open simulation wizard <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <DependencyDetailDialog node={selectedNode} onClose={() => setSelectedId(null)} />
    </>
  );
}
