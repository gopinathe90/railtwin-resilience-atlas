import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  FileSearch,
  Search,
  Siren,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

import {
  EmptyState,
  IncidentStatusBadge,
  PageHeader,
  SectionHeading,
  SeverityBadge,
} from "@/components/common";
import { useDemo } from "@/components/demo-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  dependencyNodes,
  type Incident,
  type IncidentSeverity,
  type IncidentStatus,
} from "@/lib/demo-data";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/incidents")({
  head: () =>
    pageHead(
      "Incidents | RailTwin",
      "Investigate synthetic Northstar Pay incidents with evidence, hypotheses, impact estimates, and local runbook actions.",
    ),
  component: Incidents,
});

type SeverityFilter = "all" | IncidentSeverity;
type StatusFilter = "all" | IncidentStatus;

function Incidents() {
  const { incidents, updateIncidentStatus, acknowledgeIncident } = useDemo();
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [service, setService] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = incidents.find((incident) => incident.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return incidents.filter((incident) => {
      const matchesQuery =
        !normalized ||
        `${incident.id} ${incident.title} ${incident.summary}`.toLowerCase().includes(normalized);
      return (
        matchesQuery &&
        (severity === "all" || incident.severity === severity) &&
        (status === "all" || incident.status === status) &&
        (service === "all" || incident.service === service)
      );
    });
  }, [incidents, query, severity, status, service]);

  function updateStatus(id: string, nextStatus: IncidentStatus) {
    updateIncidentStatus(id, nextStatus);
    toast.success(`${id} updated`, { description: `Local demo status is now ${nextStatus}.` });
  }

  return (
    <>
      <PageHeader
        eyebrow="Operations / Incident response"
        title="Incidents"
        description="Correlate synthetic signals with dependencies, review evidence-linked hypotheses, and practice response actions without touching production."
        actions={
          <Badge variant="outline" className="border-critical/30 bg-critical/10 text-critical">
            <Siren className="mr-1.5 size-3.5" />
            {incidents.filter((incident) => incident.status !== "resolved").length} open incidents
          </Badge>
        }
      />

      <Card className="mb-6 border-border/80 bg-card/80 py-0">
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_150px_180px_190px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search incidents"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search ID, title, or summary…"
                className="border-border bg-surface pl-9"
              />
            </div>
            <Select
              value={severity}
              onValueChange={(value) => setSeverity(value as SeverityFilter)}
            >
              <SelectTrigger
                aria-label="Filter incidents by severity"
                className="border-border bg-surface"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                <SelectItem value="SEV-1">SEV-1</SelectItem>
                <SelectItem value="SEV-2">SEV-2</SelectItem>
                <SelectItem value="SEV-3">SEV-3</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={(value) => setStatus(value as StatusFilter)}>
              <SelectTrigger
                aria-label="Filter incidents by status"
                className="border-border bg-surface"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="monitoring">Monitoring</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
            <Select value={service} onValueChange={setService}>
              <SelectTrigger
                aria-label="Filter incidents by service"
                className="border-border bg-surface"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All services</SelectItem>
                <SelectItem value="UPI Collect & Pay">UPI Collect & Pay</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/80 py-0">
        <CardContent className="p-0">
          {filtered.length > 0 ? (
            <>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="pl-5">Incident</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead className="pr-5 text-right">Detail</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((incident) => (
                      <TableRow key={incident.id} className="border-border/70 hover:bg-accent/20">
                        <TableCell className="max-w-[300px] py-4 pl-5">
                          <p className="font-mono text-[11px] text-primary">{incident.id}</p>
                          <p
                            className="mt-1 truncate text-sm font-medium text-foreground"
                            title={incident.title}
                          >
                            {incident.title}
                          </p>
                        </TableCell>
                        <TableCell>
                          <SeverityBadge severity={incident.severity} />
                        </TableCell>
                        <TableCell>
                          <IncidentStatusBadge status={incident.status} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {incident.service}
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                          {incident.duration}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedId(incident.id)}
                            aria-label={`Open ${incident.id}`}
                          >
                            Open <ChevronRight className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="space-y-3 p-4 md:hidden">
                {filtered.map((incident) => (
                  <button
                    key={incident.id}
                    type="button"
                    onClick={() => setSelectedId(incident.id)}
                    className="w-full rounded-lg border border-border bg-surface/50 p-4 text-left transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-primary">{incident.id}</span>
                      <SeverityBadge severity={incident.severity} />
                    </div>
                    <p className="mt-2 text-sm font-medium">{incident.title}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <IncidentStatusBadge status={incident.status} />
                      <span className="text-xs text-muted-foreground">{incident.duration}</span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="p-5">
              <EmptyState
                icon={FileSearch}
                title="No incidents match these filters"
                description="Clear a filter or search for INC-2041, INC-2038, or INC-2032."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setSeverity("all");
                      setStatus("all");
                      setService("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      <IncidentDetail
        incident={selected}
        onClose={() => setSelectedId(null)}
        onStatusChange={updateStatus}
        onAcknowledge={(id) => {
          acknowledgeIncident(id);
          toast.success(`${id} acknowledged`, {
            description: "The acknowledgement is stored only in this demo.",
          });
        }}
      />
    </>
  );
}

function IncidentDetail({
  incident,
  onClose,
  onStatusChange,
  onAcknowledge,
}: {
  incident: Incident | null;
  onClose: () => void;
  onStatusChange: (id: string, status: IncidentStatus) => void;
  onAcknowledge: (id: string) => void;
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const affectedNames =
    incident?.nodeIds
      .map((id) => dependencyNodes.find((node) => node.id === id)?.name)
      .filter((name): name is string => Boolean(name)) ?? [];

  return (
    <Dialog
      open={Boolean(incident)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-border bg-popover text-popover-foreground">
        {incident ? (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-primary">{incident.id}</span>
                <SeverityBadge severity={incident.severity} />
                <IncidentStatusBadge status={incident.status} />
              </div>
              <DialogTitle className="pt-1 text-xl">{incident.title}</DialogTitle>
              <DialogDescription className="leading-5">{incident.summary}</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={incident.acknowledged}
                onClick={() => onAcknowledge(incident.id)}
              >
                <UserCheck className="size-3.5" />
                {incident.acknowledged ? "Acknowledged" : "Acknowledge"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={incident.status === "investigating"}
                onClick={() => onStatusChange(incident.id, "investigating")}
              >
                <CircleDot className="size-3.5" />
                Mark investigating
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={incident.status === "resolved"}
                onClick={() => onStatusChange(incident.id, "resolved")}
              >
                <CheckCircle2 className="size-3.5" />
                Resolve incident
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {incident.impact.map((item) => (
                <div key={item.label} className="rounded-lg border border-border bg-surface/60 p-3">
                  <p className="text-[10px] text-muted-foreground">{item.label}</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <section>
                <SectionHeading title="Timeline" description={`Started ${incident.started}`} />
                <div className="space-y-4">
                  {incident.timeline.map((event, index) => (
                    <div key={`${event.time}-${event.title}`} className="relative flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="mt-1 size-2 rounded-full bg-primary" />
                        {index < incident.timeline.length - 1 ? (
                          <span className="mt-1 h-full w-px bg-border" />
                        ) : null}
                      </div>
                      <div>
                        <p className="font-mono text-[10px] text-primary">{event.time} UTC</p>
                        <p className="mt-1 text-xs font-semibold">{event.title}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {event.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <SectionHeading title="Affected nodes" />
                <div className="flex flex-wrap gap-2">
                  {affectedNames.map((name) => (
                    <Badge key={name} variant="secondary">
                      {name}
                    </Badge>
                  ))}
                </div>
                <div className="mt-5">
                  <SectionHeading title="Sample evidence" />
                </div>
                <div className="space-y-2">
                  {incident.evidence.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-border bg-surface/50 p-3"
                    >
                      <p className="text-xs font-medium">{item.label}</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</p>
                      <p className="mt-2 font-mono text-[10px] text-primary">{item.source}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <Separator />
            <section>
              <SectionHeading
                title="Contributing hypotheses"
                description="Confidence values are illustrative heuristics, not root-cause conclusions."
              />
              <div className="space-y-3">
                {incident.hypotheses.map((hypothesis) => (
                  <div
                    key={hypothesis.title}
                    className="rounded-lg border border-border bg-surface/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-medium">{hypothesis.title}</p>
                      <span className="font-mono text-xs text-warning">
                        {hypothesis.confidence}%
                      </span>
                    </div>
                    <Progress value={hypothesis.confidence} className="mt-2 h-1.5" />
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      {hypothesis.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <SectionHeading
                title="Runbook checklist"
                description="Checklist progress is local to this open demo detail."
              />
              <div className="space-y-2">
                {incident.runbook.map((step, index) => {
                  const key = `${incident.id}-${index}`;
                  return (
                    <label
                      key={key}
                      htmlFor={key}
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-3 text-xs leading-5 hover:bg-accent/20"
                    >
                      <Checkbox
                        id={key}
                        checked={Boolean(checked[key])}
                        onCheckedChange={(value) =>
                          setChecked((current) => ({ ...current, [key]: value === true }))
                        }
                      />
                      <span
                        className={
                          checked[key] ? "text-muted-foreground line-through" : "text-foreground"
                        }
                      >
                        {step}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
            <div className="flex items-start gap-2 rounded-lg border border-warning/20 bg-warning/5 p-3 text-xs leading-5 text-muted-foreground">
              <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-warning" />
              All evidence, hypotheses, impact values, and actions on this screen are synthetic demo
              material. No incident is being monitored in production.
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
