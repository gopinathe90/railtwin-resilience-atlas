import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  Download,
  FileBarChart,
  FileClock,
  FileText,
  GitBranch,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader, SectionHeading } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/reports")({
  head: () =>
    pageHead(
      "Resilience Reports | RailTwin",
      "Preview and export synthetic dependency, incident, readiness, and change-risk reports for Northstar Pay.",
    ),
  component: Reports,
});

interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  icon: typeof GitBranch;
  date: string;
  evidence: string[];
  markdown: string;
}

const reportDefinitions: ReportDefinition[] = [
  {
    id: "dependency-inventory",
    title: "Dependency inventory",
    description: "A complete inventory of the 14 seeded payment journey dependencies.",
    icon: GitBranch,
    date: "29 Dec 2026 · Demo snapshot",
    evidence: ["Dependency graph v0.4", "14 / 14 mapped dependencies"],
    markdown: `# Northstar Pay — Dependency inventory\n\n**DEMO DATA — NOT CONNECTED TO PRODUCTION**\n\nGenerated: 29 Dec 2026 · Demo snapshot\nService: UPI Collect & Pay\nGraph: Dependency graph v0.4\n\n## Coverage\n- Mapped dependencies: 14 / 14\n- Groups: Merchant, Payment Platform, External Providers, Data & Settlement\n- Degraded: Bank Acquirer API, Settlement Queue\n- Unknown external health: Bank Core\n\n## Inventory\nMerchant App, API Gateway, Payment Orchestrator, Risk Engine, Bank Acquirer API, Bank Core, Ledger DB, Webhook Service, Settlement Queue, Reconciliation Worker, Redis Cache, Kafka Event Bus, Observability Agent, Cloud Region.\n\n## Evidence\nDependency graph v0.4 · synthetic seed data\n\n## Limitations\nThis inventory is fictional and does not represent a live service catalog or regulatory assessment.`,
  },
  {
    id: "incident-impact",
    title: "Incident impact",
    description: "Evidence-linked impact estimates for the active and resolved demo incidents.",
    icon: TriangleAlert,
    date: "29 Dec 2026 · Demo snapshot",
    evidence: ["Synthetic telemetry window", "INC-2041, INC-2038, INC-2032"],
    markdown: `# Northstar Pay — Incident impact\n\n**DEMO DATA — NOT CONNECTED TO PRODUCTION**\n\nGenerated: 29 Dec 2026 · Demo snapshot\nService: UPI Collect & Pay\n\n## Open incidents\n- INC-2041 · Bank Acquirer API latency · SEV-2 · investigating · 18m active\n- INC-2038 · Webhook delivery backlog · SEV-3 · monitoring · 46m\n\n## Resolved incident\n- INC-2032 · Settlement queue lag · SEV-2 · resolved · 2h\n\n## Illustrative impact\nINC-2041 estimates 1,240 transactions exposed across UPI collect / intent, merchant confirmation, and ledger posting. This is a demo estimate, not measured production impact.\n\n## Evidence\nSynthetic telemetry window · Demo deployment DEP-771 · Dependency graph v0.4\n\n## Limitations\nHypotheses are uncertain and do not establish actual root cause.`,
  },
  {
    id: "critical-path-readiness",
    title: "Critical path readiness",
    description: "Fallback and recovery-test coverage across five critical paths.",
    icon: ShieldCheck,
    date: "29 Dec 2026 · Demo snapshot",
    evidence: ["Demo resilience controls", "Recovery test register · synthetic"],
    markdown: `# Northstar Pay — Critical path readiness\n\n**DEMO DATA — NOT CONNECTED TO PRODUCTION**\n\nGenerated: 29 Dec 2026 · Demo snapshot\n\n## Control statistics\n- Mapped dependencies: 14 / 14\n- Critical paths with fallback: 2 / 5\n- Recovery tests current: 3 / 5\n- Untested critical paths: 3\n\n## Priority actions\n1. Exercise the Bank Acquirer API fallback in a sandbox.\n2. Validate ledger replay and idempotency evidence.\n3. Refresh recovery-test dates for the remaining critical paths.\n\n## Evidence\nDemo resilience controls · synthetic recovery test register\n\n## Limitations\nReadiness values are seeded demo controls and are not a certification or guarantee of resilience.`,
  },
  {
    id: "change-risk-review",
    title: "Change-risk review",
    description:
      "A fictional review of DEP-771 and its relationship to the acquirer latency signal.",
    icon: FileClock,
    date: "29 Dec 2026 · Demo snapshot",
    evidence: ["Demo deployment DEP-771", "Dependency graph v0.4"],
    markdown: `# Northstar Pay — Change-risk review\n\n**DEMO DATA — NOT CONNECTED TO PRODUCTION**\n\nGenerated: 29 Dec 2026 · Demo snapshot\nChange: Demo deployment DEP-771\n\n## Correlation\nDEP-771 changed Payment Orchestrator retry settings 42 minutes before INC-2041 opened. The timing is a correlation only.\n\n## Hypotheses\n- Acquirer response slowness · 68% illustrative confidence\n- Retry amplification after DEP-771 · 41% illustrative confidence\n- Bank Core constraint · 22% illustrative confidence\n\n## Evidence\nDemo deployment DEP-771 · Synthetic telemetry window · Dependency graph v0.4\n\n## Limitations\nNo real deployment, provider, or production telemetry was inspected. Confidence values are not a root-cause determination.`,
  },
];

function Reports() {
  const [selected, setSelected] = useState<ReportDefinition | null>(null);

  function downloadReport(report: ReportDefinition, format: "markdown" | "text") {
    const content = format === "markdown" ? report.markdown : report.markdown.replace(/[#*`]/g, "");
    const blob = new Blob([content], {
      type: format === "markdown" ? "text/markdown" : "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `railtwin-${report.id}.${format === "markdown" ? "md" : "txt"}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded", { description: `${report.title} · synthetic demo export` });
  }

  return (
    <>
      <PageHeader
        eyebrow="Assurance / Evidence exports"
        title="Resilience Reports"
        description="Turn the seeded graph, incidents, and control statistics into reviewable demo artifacts. Every preview and export carries a visible synthetic-data watermark."
        actions={
          <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
            <FileBarChart className="mr-1.5 size-3.5" />4 report templates
          </Badge>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <ControlStat
          label="Mapped dependencies"
          value="14 / 14"
          detail="Complete seeded inventory"
          icon={GitBranch}
        />
        <ControlStat
          label="Critical paths with fallback"
          value="2 / 5"
          detail="Three paths need current evidence"
          icon={ShieldCheck}
          tone="warning"
        />
        <ControlStat
          label="Recovery tests current"
          value="3 / 5"
          detail="Synthetic control register"
          icon={CheckCircle2}
          tone="warning"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reportDefinitions.map((report) => {
          const Icon = report.icon;
          return (
            <Card
              key={report.id}
              className="border-border/80 bg-card/80 py-0 transition-colors hover:border-primary/30"
            >
              <CardContent className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <Badge
                    variant="outline"
                    className="border-border text-[10px] text-muted-foreground"
                  >
                    DEMO REPORT
                  </Badge>
                </div>
                <h2 className="mt-4 text-base font-semibold">{report.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {report.description}
                </p>
                <div className="mt-4 space-y-1 text-[11px] text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <FileClock className="size-3.5" />
                    {report.date}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <FileText className="size-3.5" />
                    {report.evidence.join(" · ")}
                  </p>
                </div>
                <Button
                  className="mt-5 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => setSelected(report)}
                >
                  Generate & preview
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-border bg-popover text-popover-foreground">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>
                  {selected.date} · Evidence-linked demo preview
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-lg border-2 border-dashed border-warning/40 bg-warning/5 p-3 text-center text-xs font-semibold tracking-[0.15em] text-warning">
                DEMO DATA — NOT CONNECTED TO PRODUCTION
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.evidence.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </div>
              <pre className="scrollbar-subtle max-h-[45vh] overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 font-mono text-xs leading-5 text-foreground">
                {selected.markdown}
              </pre>
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" onClick={() => downloadReport(selected, "text")}>
                  <Download className="size-4" />
                  Download text
                </Button>
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => downloadReport(selected, "markdown")}
                >
                  <Download className="size-4" />
                  Download Markdown
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ControlStat({
  label,
  value,
  detail,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof GitBranch;
  tone?: "primary" | "warning";
}) {
  return (
    <Card className="border-border/80 bg-card/80 py-0">
      <CardContent className="flex items-center gap-3 p-4">
        <div
          className={`rounded-lg p-2 ${tone === "warning" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}
        >
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 font-mono text-xl font-semibold">{value}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}
