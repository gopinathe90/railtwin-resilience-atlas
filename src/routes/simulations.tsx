import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FlaskConical,
  History,
  Play,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { EmptyState, PageHeader, SectionHeading } from "@/components/common";
import { useDemo } from "@/components/demo-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { dependencyNodes } from "@/lib/demo-data";
import { buildSimulation, failureModeLabels, type FailureMode } from "@/lib/demo-logic";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/simulations")({
  head: () =>
    pageHead(
      "Simulations | RailTwin",
      "Run deterministic sandbox failure scenarios for Northstar Pay dependencies and save illustrative results to demo history.",
    ),
  component: Simulations,
});

const simulationDependencies = [
  "bank-acquirer-api",
  "ledger-db",
  "api-gateway",
  "webhook-service",
  "settlement-queue",
];

function Simulations() {
  const { simulations, saveSimulation } = useDemo();
  const [dependencyId, setDependencyId] = useState("bank-acquirer-api");
  const [failureMode, setFailureMode] = useState<FailureMode>("latency-spike");
  const [duration, setDuration] = useState("15");
  const [fallback, setFallback] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const current = simulations.find((item) => item.id === selectedId) ?? simulations[0] ?? null;
  const selectedDependency = dependencyNodes.find((node) => node.id === dependencyId);

  function runScenario(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildSimulation({
      dependencyId,
      failureMode,
      duration: Number(duration),
      fallback,
    });
    const saved = saveSimulation(result);
    setSelectedId(saved.id);
    toast.success("Sandbox scenario saved", {
      description: `${saved.id} is available in demo history. No production system was touched.`,
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="Resilience / Sandbox what-if"
        title="Simulations"
        description="Model a dependency failure, trace its propagation, and estimate business exposure using deterministic rules over the seeded graph."
        actions={
          <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
            <FlaskConical className="mr-1.5 size-3.5" />
            Deterministic sandbox
          </Badge>
        }
      />

      <Alert className="mb-6 border-warning/30 bg-warning/10 text-warning">
        <TriangleAlert className="size-4" />
        <AlertTitle>Simulation does not touch production</AlertTitle>
        <AlertDescription className="text-warning/80">
          This wizard runs locally against synthetic dependencies. It does not inject faults, call
          providers, change infrastructure, or perform live monitoring.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
        <Card className="border-border/80 bg-card/80 py-0">
          <CardContent className="p-5">
            <SectionHeading
              title="Scenario wizard"
              description="Three inputs produce a repeatable demo outcome."
            />
            <form onSubmit={runScenario} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="simulation-dependency" className="flex items-center gap-2 text-xs">
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] text-primary">
                    1
                  </span>
                  Dependency to fail
                </Label>
                <Select value={dependencyId} onValueChange={setDependencyId}>
                  <SelectTrigger
                    id="simulation-dependency"
                    aria-label="Dependency to fail"
                    className="w-full border-border bg-surface"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {simulationDependencies.map((id) => {
                      const node = dependencyNodes.find((item) => item.id === id);
                      return node ? (
                        <SelectItem key={id} value={id}>
                          {node.name}
                        </SelectItem>
                      ) : null;
                    })}
                  </SelectContent>
                </Select>
                {selectedDependency ? (
                  <p className="text-[11px] text-muted-foreground">
                    {selectedDependency.owner} · currently {selectedDependency.status} in the demo
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="failure-mode" className="flex items-center gap-2 text-xs">
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] text-primary">
                    2
                  </span>
                  Failure mode
                </Label>
                <Select
                  value={failureMode}
                  onValueChange={(value) => setFailureMode(value as FailureMode)}
                >
                  <SelectTrigger
                    id="failure-mode"
                    aria-label="Failure mode"
                    className="w-full border-border bg-surface"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(failureModeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="simulation-duration" className="flex items-center gap-2 text-xs">
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] text-primary">
                    3
                  </span>
                  Duration
                </Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger
                    id="simulation-duration"
                    aria-label="Simulation duration"
                    className="w-full border-border bg-surface"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 minutes</SelectItem>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface/50 p-3">
                <div>
                  <Label htmlFor="fallback-enabled" className="text-xs">
                    Fallback enabled
                  </Label>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Apply an illustrative 65% exposure reduction.
                  </p>
                </div>
                <Switch
                  id="fallback-enabled"
                  checked={fallback}
                  onCheckedChange={setFallback}
                  aria-label="Enable fallback"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Play className="size-4" />
                Run sandbox simulation
              </Button>
              <p className="text-center text-[10px] text-muted-foreground">
                Running saves the result to local demo history.
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="min-w-0">
          {current ? (
            <Card className="border-primary/25 bg-card/80 py-0 panel-glow">
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                      Sandbox result
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {dependencyNodes.find((node) => node.id === current.input.dependencyId)?.name}{" "}
                      · {failureModeLabels[current.input.failureMode]}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {current.id} · {current.ranAt} · synthetic scenario
                    </p>
                  </div>
                  <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                    <CheckCircle2 className="mr-1.5 size-3.5" />
                    Completed locally
                  </Badge>
                </div>
                <p className="mt-4 rounded-lg border border-border bg-surface/60 p-3 text-sm leading-6 text-foreground">
                  {current.summary}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <ResultStat
                    label="Estimated transactions exposed"
                    value={current.transactionsExposed.toLocaleString("en-US")}
                    tone="warning"
                  />
                  <ResultStat label="Duration" value={`${current.input.duration} min`} />
                  <ResultStat
                    label="Fallback"
                    value={current.input.fallback ? "Enabled" : "Not enabled"}
                    tone={current.input.fallback ? "success" : "critical"}
                  />
                </div>
                <div className="mt-6">
                  <SectionHeading
                    title="Propagation chain"
                    description="Illustrative dependency path, not a live trace."
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    {current.propagationChain.map((step, index) => (
                      <div key={step} className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary">
                          {step}
                        </Badge>
                        {index < current.propagationChain.length - 1 ? (
                          <ArrowRight className="size-3.5 text-muted-foreground" />
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <SectionHeading title="Impacted services" />
                    <ul className="space-y-2">
                      {current.impactedServices.map((service) => (
                        <li
                          key={service}
                          className="flex items-center gap-2 text-xs text-muted-foreground"
                        >
                          <span className="size-1.5 rounded-full bg-warning" />
                          {service}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <SectionHeading title="Impacted journeys" />
                    <ul className="space-y-2">
                      {current.impactedJourneys.map((journey) => (
                        <li
                          key={journey}
                          className="flex items-center gap-2 text-xs text-muted-foreground"
                        >
                          <span className="size-1.5 rounded-full bg-primary" />
                          {journey}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-6 rounded-lg border border-border bg-surface/50 p-4">
                  <div className="flex items-start gap-2">
                    <Clock3 className="mt-0.5 size-4 text-primary" />
                    <div>
                      <p className="text-xs font-semibold">Recovery objective</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {current.recoveryObjective}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <SectionHeading title="Recommendations" />
                  <ol className="space-y-2">
                    {current.recommendations.map((recommendation, index) => (
                      <li
                        key={recommendation}
                        className="flex gap-3 text-xs leading-5 text-muted-foreground"
                      >
                        <span className="font-mono text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {recommendation}
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={FlaskConical}
              title="No scenario run yet"
              description="Choose a dependency and failure mode, then run the wizard to see propagation, exposure, and recovery guidance."
            />
          )}
        </div>
      </div>

      <Card className="mt-6 border-border/80 bg-card/80 py-0">
        <CardContent className="p-5">
          <SectionHeading
            title="Demo history"
            description="Saved scenarios remain in this browser until Reset demo is used."
            action={
              <Badge variant="outline">
                <History className="mr-1.5 size-3.5" />
                {simulations.length} saved
              </Badge>
            }
          />
          {simulations.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {simulations.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`rounded-lg border p-4 text-left transition-colors ${current?.id === item.id ? "border-primary/50 bg-primary/5" : "border-border bg-surface/40 hover:border-primary/30"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-primary">{item.id}</span>
                    <span className="text-[10px] text-muted-foreground">{item.ranAt}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">
                    {dependencyNodes.find((node) => node.id === item.input.dependencyId)?.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {failureModeLabels[item.input.failureMode]} · {item.input.duration} min ·{" "}
                    {item.transactionsExposed.toLocaleString("en-US")} exposed
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={History}
              title="History is empty"
              description="Your first sandbox run will appear here."
            />
          )}
        </CardContent>
      </Card>
    </>
  );
}

function ResultStat({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: string;
  tone?: "primary" | "warning" | "success" | "critical";
}) {
  const colors = {
    primary: "text-primary",
    warning: "text-warning",
    success: "text-success",
    critical: "text-critical",
  };
  return (
    <div className="rounded-lg border border-border bg-surface/50 p-3">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={`mt-1 font-mono text-lg font-semibold ${colors[tone]}`}>{value}</p>
    </div>
  );
}
