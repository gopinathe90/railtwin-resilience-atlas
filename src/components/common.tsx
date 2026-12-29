import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { IncidentSeverity, IncidentStatus, NodeStatus } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { incidentStatusLabel } from "@/lib/demo-logic";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function NodeStatusBadge({ status }: { status: NodeStatus }) {
  const labels: Record<NodeStatus, string> = {
    healthy: "Healthy",
    degraded: "Degraded",
    critical: "Critical",
    unknown: "Unknown external",
  };
  const styles: Record<NodeStatus, string> = {
    healthy: "border-success/30 bg-success/10 text-success",
    degraded: "border-warning/30 bg-warning/10 text-warning",
    critical: "border-critical/30 bg-critical/10 text-critical",
    unknown: "border-muted-foreground/20 bg-muted text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", styles[status])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {labels[status]}
    </Badge>
  );
}

export function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  const styles: Record<IncidentSeverity, string> = {
    "SEV-1": "border-critical/30 bg-critical/10 text-critical",
    "SEV-2": "border-warning/30 bg-warning/10 text-warning",
    "SEV-3": "border-info/30 bg-info/10 text-info",
  };
  return (
    <Badge variant="outline" className={cn("font-mono text-[11px]", styles[severity])}>
      {severity}
    </Badge>
  );
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  const styles: Record<IncidentStatus, string> = {
    investigating: "border-critical/30 bg-critical/10 text-critical",
    monitoring: "border-warning/30 bg-warning/10 text-warning",
    resolved: "border-success/30 bg-success/10 text-success",
  };
  return (
    <Badge variant="outline" className={cn("font-medium", styles[status])}>
      {incidentStatusLabel(status)}
    </Badge>
  );
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  tone?: "primary" | "success" | "warning" | "critical";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    critical: "bg-critical/10 text-critical",
  };
  return (
    <Card className="panel-glow border-border/80 bg-card/80 py-0">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground">
              {value}
            </p>
          </div>
          <div className={cn("rounded-lg p-2", tones[tone])}>
            <Icon className="size-4" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description ? <p className="mt-1 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/40 px-6 py-10 text-center">
      <div className="rounded-full bg-muted p-3 text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
