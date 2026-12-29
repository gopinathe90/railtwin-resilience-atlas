export type NodeStatus = "healthy" | "degraded" | "critical" | "unknown";
export type DependencyGroup = "merchant" | "platform" | "external" | "data";
export type DependencyType =
  | "Application"
  | "API"
  | "Service"
  | "Database"
  | "External provider"
  | "Queue"
  | "Cache"
  | "Event bus"
  | "Platform";

export interface DependencyNode {
  id: string;
  name: string;
  type: DependencyType;
  owner: string;
  status: NodeStatus;
  group: DependencyGroup;
  lastChange: string;
  capabilities: string[];
  description: string;
  x: number;
  y: number;
}

export interface DependencyEdge {
  source: string;
  target: string;
  kind: "dependency" | "platform";
}

export const dependencyNodes: DependencyNode[] = [
  {
    id: "merchant-app",
    name: "Merchant App",
    type: "Application",
    owner: "Merchant Experience",
    status: "healthy",
    group: "merchant",
    lastChange: "DEP-770 • 28 Dec 2026",
    capabilities: ["UPI collect", "UPI intent", "Payment status"],
    description: "Customer-facing merchant payment initiation and status experience.",
    x: 125,
    y: 305,
  },
  {
    id: "api-gateway",
    name: "API Gateway",
    type: "API",
    owner: "Platform Edge",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-768 • 27 Dec 2026",
    capabilities: ["Request routing", "Rate policy", "Authentication"],
    description: "Synthetic edge layer routing merchant calls into the payment platform.",
    x: 360,
    y: 160,
  },
  {
    id: "payment-orchestrator",
    name: "Payment Orchestrator",
    type: "Service",
    owner: "Payments Core",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-771 • 29 Dec 2026",
    capabilities: ["UPI collect", "UPI intent", "Ledger posting"],
    description: "Coordinates risk, acquirer, ledger, and confirmation steps for a payment.",
    x: 600,
    y: 260,
  },
  {
    id: "risk-engine",
    name: "Risk Engine",
    type: "Service",
    owner: "Risk Operations",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-764 • 23 Dec 2026",
    capabilities: ["Risk decisioning", "Velocity checks"],
    description: "Evaluates synthetic risk signals before an acquirer request is attempted.",
    x: 360,
    y: 300,
  },
  {
    id: "bank-acquirer-api",
    name: "Bank Acquirer API",
    type: "External provider",
    owner: "Banking Partnerships",
    status: "degraded",
    group: "external",
    lastChange: "DEP-771 • 29 Dec 2026",
    capabilities: ["UPI collect", "UPI intent", "Merchant confirmation"],
    description: "Fictional external acquirer endpoint with elevated demo latency.",
    x: 900,
    y: 160,
  },
  {
    id: "bank-core",
    name: "Bank Core",
    type: "External provider",
    owner: "Partner bank",
    status: "unknown",
    group: "external",
    lastChange: "External • no demo change feed",
    capabilities: ["Funds movement", "Acquirer processing"],
    description: "External dependency; Northstar Pay has no synthetic visibility into its health.",
    x: 900,
    y: 340,
  },
  {
    id: "ledger-db",
    name: "Ledger DB",
    type: "Database",
    owner: "Financial Systems",
    status: "healthy",
    group: "data",
    lastChange: "DEP-759 • 19 Dec 2026",
    capabilities: ["Ledger posting", "Balance history"],
    description: "Synthetic double-entry ledger store for payment movements.",
    x: 340,
    y: 580,
  },
  {
    id: "webhook-service",
    name: "Webhook Service",
    type: "Service",
    owner: "Merchant Experience",
    status: "healthy",
    group: "data",
    lastChange: "DEP-766 • 26 Dec 2026",
    capabilities: ["Merchant confirmation", "Delivery retries"],
    description: "Delays and retries synthetic merchant callback notifications.",
    x: 530,
    y: 580,
  },
  {
    id: "settlement-queue",
    name: "Settlement Queue",
    type: "Queue",
    owner: "Settlement Operations",
    status: "degraded",
    group: "data",
    lastChange: "DEP-762 • 21 Dec 2026",
    capabilities: ["Settlement batching", "Reconciliation"],
    description: "Buffers synthetic settlement instructions for downstream processing.",
    x: 910,
    y: 580,
  },
  {
    id: "reconciliation-worker",
    name: "Reconciliation Worker",
    type: "Service",
    owner: "Settlement Operations",
    status: "healthy",
    group: "data",
    lastChange: "DEP-760 • 20 Dec 2026",
    capabilities: ["Reconciliation", "Exception handling"],
    description: "Compares synthetic ledger and settlement records and raises exceptions.",
    x: 1100,
    y: 580,
  },
  {
    id: "redis-cache",
    name: "Redis Cache",
    type: "Cache",
    owner: "Platform Edge",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-755 • 16 Dec 2026",
    capabilities: ["Idempotency", "Session cache"],
    description: "Synthetic cache for idempotency keys and short-lived payment state.",
    x: 360,
    y: 410,
  },
  {
    id: "kafka-event-bus",
    name: "Kafka Event Bus",
    type: "Event bus",
    owner: "Data Platform",
    status: "healthy",
    group: "data",
    lastChange: "DEP-757 • 18 Dec 2026",
    capabilities: ["Payment events", "Settlement events"],
    description: "Synthetic event backbone connecting ledger, webhooks, and settlement.",
    x: 720,
    y: 580,
  },
  {
    id: "observability-agent",
    name: "Observability Agent",
    type: "Platform",
    owner: "Reliability Engineering",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-754 • 15 Dec 2026",
    capabilities: ["Synthetic telemetry", "Evidence links"],
    description: "Produces the fictional telemetry snippets used by this demo.",
    x: 600,
    y: 410,
  },
  {
    id: "cloud-region",
    name: "Cloud Region",
    type: "Platform",
    owner: "Infrastructure",
    status: "healthy",
    group: "platform",
    lastChange: "DEP-750 • 12 Dec 2026",
    capabilities: ["Compute", "Networking", "Runtime"],
    description: "Fictional cloud region hosting Northstar Pay platform components.",
    x: 600,
    y: 120,
  },
];

const platformChildren = [
  "merchant-app",
  "api-gateway",
  "payment-orchestrator",
  "risk-engine",
  "ledger-db",
  "webhook-service",
  "settlement-queue",
  "reconciliation-worker",
  "redis-cache",
  "kafka-event-bus",
  "observability-agent",
];

export const dependencyEdges: DependencyEdge[] = [
  { source: "merchant-app", target: "api-gateway", kind: "dependency" },
  { source: "api-gateway", target: "payment-orchestrator", kind: "dependency" },
  { source: "payment-orchestrator", target: "risk-engine", kind: "dependency" },
  { source: "payment-orchestrator", target: "bank-acquirer-api", kind: "dependency" },
  { source: "payment-orchestrator", target: "ledger-db", kind: "dependency" },
  { source: "payment-orchestrator", target: "webhook-service", kind: "dependency" },
  { source: "bank-acquirer-api", target: "bank-core", kind: "dependency" },
  { source: "ledger-db", target: "kafka-event-bus", kind: "dependency" },
  { source: "webhook-service", target: "kafka-event-bus", kind: "dependency" },
  { source: "kafka-event-bus", target: "settlement-queue", kind: "dependency" },
  { source: "settlement-queue", target: "reconciliation-worker", kind: "dependency" },
  ...platformChildren.map((target) => ({
    source: "cloud-region",
    target,
    kind: "platform" as const,
  })),
];

export const dependencyGroups: Array<{
  id: DependencyGroup;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}> = [
  { id: "merchant", label: "MERCHANT", x: 30, y: 220, width: 190, height: 170 },
  { id: "platform", label: "PAYMENT PLATFORM", x: 250, y: 50, width: 460, height: 400 },
  { id: "external", label: "EXTERNAL PROVIDERS", x: 740, y: 50, width: 430, height: 400 },
  { id: "data", label: "DATA & SETTLEMENT", x: 250, y: 480, width: 920, height: 180 },
];

const successValues = [
  98.1, 98.4, 98.6, 98.3, 98.7, 98.8, 98.5, 98.2, 97.9, 98.0, 97.7, 97.4, 97.1, 96.9, 96.6, 96.8,
  96.5, 96.7, 96.8, 96.9, 96.8, 96.7, 96.8, 96.8,
];

export const successTrend = successValues.map((value, index) => ({
  time: `${String(index).padStart(2, "0")}:00`,
  value,
}));

export type IncidentSeverity = "SEV-1" | "SEV-2" | "SEV-3";
export type IncidentStatus = "investigating" | "monitoring" | "resolved";

export interface Incident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  service: string;
  started: string;
  duration: string;
  acknowledged: boolean;
  summary: string;
  nodeIds: string[];
  impact: { label: string; value: string }[];
  timeline: Array<{ time: string; title: string; detail: string }>;
  evidence: Array<{ label: string; detail: string; source: string }>;
  hypotheses: Array<{ title: string; confidence: number; detail: string }>;
  runbook: string[];
}

export const incidentSeed: Incident[] = [
  {
    id: "INC-2041",
    title: "Bank Acquirer API latency",
    severity: "SEV-2",
    status: "investigating",
    service: "UPI Collect & Pay",
    started: "29 Dec 2026 • 09:24 UTC",
    duration: "18m active",
    acknowledged: false,
    summary:
      "Synthetic acquirer responses are exceeding the demo latency budget. The payment orchestrator remains available, but confirmation times are elevated.",
    nodeIds: ["bank-acquirer-api", "payment-orchestrator", "api-gateway", "merchant-app"],
    impact: [
      { label: "Demo transactions exposed", value: "1,240" },
      { label: "Estimated success-rate change", value: "−1.6 pts" },
      { label: "Affected capabilities", value: "3" },
    ],
    timeline: [
      {
        time: "09:24",
        title: "Demo alert opened",
        detail: "Synthetic p95 latency crossed the 1,800 ms threshold.",
      },
      {
        time: "09:29",
        title: "Dependency correlation",
        detail: "RailTwin linked the signal to Payment Orchestrator and Merchant App.",
      },
      {
        time: "09:36",
        title: "Fallback review",
        detail: "No acquirer fallback is marked as tested in this demo snapshot.",
      },
      {
        time: "09:42",
        title: "Investigation ongoing",
        detail: "Operators are reviewing synthetic evidence; no root cause is confirmed.",
      },
    ],
    evidence: [
      {
        label: "Latency window",
        detail: "p95 2,340 ms • baseline 420 ms • 15-minute synthetic window",
        source: "Synthetic telemetry window",
      },
      {
        label: "Deployment correlation",
        detail: "DEP-771 changed orchestrator retry settings 42 minutes before the alert.",
        source: "Demo deployment DEP-771",
      },
      {
        label: "Topology snapshot",
        detail: "4 nodes and 3 business capabilities are inside the estimated blast radius.",
        source: "Dependency graph v0.4",
      },
    ],
    hypotheses: [
      {
        title: "Acquirer response slowness",
        confidence: 68,
        detail: "Consistent with the synthetic latency signal; not a confirmed root cause.",
      },
      {
        title: "Retry amplification after DEP-771",
        confidence: 41,
        detail: "A plausible contributor requiring real traces and deployment evidence.",
      },
      {
        title: "Bank Core constraint",
        confidence: 22,
        detail: "External health is unknown, so this remains a low-confidence hypothesis.",
      },
    ],
    runbook: [
      "Compare synthetic acquirer latency with the previous 24-hour window.",
      "Review DEP-771 retry settings and timeout configuration.",
      "Confirm whether the acquirer fallback has a current recovery test.",
      "Prepare merchant communication if demo impact persists.",
    ],
  },
  {
    id: "INC-2038",
    title: "Webhook delivery backlog",
    severity: "SEV-3",
    status: "monitoring",
    service: "UPI Collect & Pay",
    started: "29 Dec 2026 • 08:56 UTC",
    duration: "46m",
    acknowledged: true,
    summary:
      "Synthetic merchant callbacks are queuing behind a delivery backlog. Payment processing is not shown as unavailable in this snapshot.",
    nodeIds: ["webhook-service", "kafka-event-bus", "merchant-app"],
    impact: [
      { label: "Demo callbacks delayed", value: "384" },
      { label: "Oldest synthetic callback", value: "7m" },
      { label: "Affected capabilities", value: "1" },
    ],
    timeline: [
      {
        time: "08:56",
        title: "Backlog detected",
        detail: "Synthetic webhook queue depth exceeded its demo threshold.",
      },
      {
        time: "09:08",
        title: "Retry policy checked",
        detail: "Retry configuration matches the seeded demo baseline.",
      },
      {
        time: "09:32",
        title: "Monitoring",
        detail: "Backlog is draining slowly in the synthetic telemetry window.",
      },
    ],
    evidence: [
      {
        label: "Queue sample",
        detail: "384 callbacks pending • 7-minute oldest age",
        source: "Synthetic telemetry window",
      },
      {
        label: "Topology snapshot",
        detail: "Webhook Service publishes events to Kafka Event Bus.",
        source: "Dependency graph v0.4",
      },
    ],
    hypotheses: [
      {
        title: "Downstream callback timeouts",
        confidence: 54,
        detail: "A demo hypothesis only; merchant endpoint evidence is not available.",
      },
      {
        title: "Retry burst",
        confidence: 35,
        detail: "Could explain queue growth, but no causal claim is made.",
      },
    ],
    runbook: [
      "Inspect synthetic delivery latency and retry counts.",
      "Confirm Kafka Event Bus consumer health.",
      "Verify backlog is draining before closing the incident.",
    ],
  },
  {
    id: "INC-2032",
    title: "Settlement queue lag",
    severity: "SEV-2",
    status: "resolved",
    service: "UPI Collect & Pay",
    started: "29 Dec 2026 • 06:10 UTC",
    duration: "2h",
    acknowledged: true,
    summary:
      "A synthetic settlement backlog was cleared after consumer capacity was restored in the demo scenario.",
    nodeIds: ["settlement-queue", "reconciliation-worker", "kafka-event-bus"],
    impact: [
      { label: "Demo records delayed", value: "712" },
      { label: "Recovery duration", value: "2h" },
      { label: "Affected capabilities", value: "2" },
    ],
    timeline: [
      {
        time: "06:10",
        title: "Lag detected",
        detail: "Synthetic settlement lag crossed the warning threshold.",
      },
      {
        time: "07:05",
        title: "Capacity adjusted",
        detail: "Demo consumer capacity was increased.",
      },
      {
        time: "08:10",
        title: "Resolved",
        detail: "Synthetic lag returned to the seeded baseline.",
      },
    ],
    evidence: [
      {
        label: "Recovery sample",
        detail: "Lag returned below 30 seconds at 08:10 UTC.",
        source: "Synthetic telemetry window",
      },
      {
        label: "Topology snapshot",
        detail: "Settlement Queue feeds Reconciliation Worker.",
        source: "Dependency graph v0.4",
      },
    ],
    hypotheses: [
      {
        title: "Consumer capacity saturation",
        confidence: 76,
        detail: "Matches the demo recovery narrative; not production evidence.",
      },
    ],
    runbook: [
      "Confirm synthetic lag remains below threshold.",
      "Review reconciliation exceptions.",
      "Record the recovery test evidence.",
    ],
  },
];

export const serviceKpis = {
  health: "98.42%",
  success: "96.8%",
  openIncidents: 2,
  mappedDependencies: 14,
  untestedCriticalPaths: 3,
};

export const blastRadiusCapabilities = [
  "UPI collect / intent",
  "Merchant confirmation",
  "Ledger posting",
];
