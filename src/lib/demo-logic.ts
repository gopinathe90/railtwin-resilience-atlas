import {
  dependencyEdges,
  dependencyNodes,
  type DependencyNode,
  type Incident,
} from "@/lib/demo-data";

export function getNode(id: string): DependencyNode | undefined {
  return dependencyNodes.find((node) => node.id === id);
}

function traverse(startId: string, direction: "upstream" | "downstream"): Set<string> {
  const visited = new Set<string>();
  const queue = [startId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const next = dependencyEdges
      .filter((edge) =>
        direction === "downstream" ? edge.source === current : edge.target === current,
      )
      .map((edge) => (direction === "downstream" ? edge.target : edge.source));

    for (const id of next) {
      if (id === startId || visited.has(id)) continue;
      visited.add(id);
      queue.push(id);
    }
  }

  visited.delete(startId);
  return visited;
}

export function getUpstreamIds(id: string): Set<string> {
  return traverse(id, "upstream");
}

export function getDownstreamIds(id: string): Set<string> {
  return traverse(id, "downstream");
}

export function getRelatedNodeIds(id: string): Set<string> {
  return new Set([id, ...getUpstreamIds(id), ...getDownstreamIds(id)]);
}

export function getBlastRadius(id = "bank-acquirer-api") {
  const upstream = [...getUpstreamIds(id)];
  const downstream = [...getDownstreamIds(id)];
  const impacted = upstream
    .map((nodeId) => getNode(nodeId))
    .filter((node): node is DependencyNode => Boolean(node))
    .filter((node) => node.group !== "platform" || node.id !== "cloud-region");

  return {
    impacted,
    upstream,
    downstream,
    transactionsAtRisk: 1240,
  };
}

export type FailureMode = "unavailable" | "latency-spike" | "packet-loss" | "capacity-saturation";

export interface SimulationInput {
  dependencyId: string;
  failureMode: FailureMode;
  duration: number;
  fallback: boolean;
}

export interface SimulationResult {
  input: SimulationInput;
  propagationChain: string[];
  impactedServices: string[];
  impactedJourneys: string[];
  transactionsExposed: number;
  recoveryObjective: string;
  recommendations: string[];
  summary: string;
}

export interface SimulationHistoryItem extends SimulationResult {
  id: string;
  ranAt: string;
}

interface SimulationProfile {
  chain: string[];
  services: string[];
  journeys: string[];
  baseTransactions: number;
  recovery: string;
  recommendations: string[];
}

const simulationProfiles: Record<string, SimulationProfile> = {
  "bank-acquirer-api": {
    chain: ["Bank Acquirer API", "Payment Orchestrator", "API Gateway", "Merchant App"],
    services: ["Payment Orchestrator", "API Gateway", "Merchant App"],
    journeys: ["UPI collect", "UPI intent", "Merchant payment confirmation"],
    baseTransactions: 1240,
    recovery: "Restore acquirer latency below 800 ms within 15 minutes",
    recommendations: [
      "Verify the acquirer timeout and retry budget before enabling more traffic.",
      "Exercise a tested acquirer fallback and confirm merchant timeout messaging.",
      "Watch ledger posting for duplicate or delayed entries during recovery.",
    ],
  },
  "ledger-db": {
    chain: ["Ledger DB", "Payment Orchestrator", "Kafka Event Bus", "Settlement Queue"],
    services: [
      "Payment Orchestrator",
      "Kafka Event Bus",
      "Settlement Queue",
      "Reconciliation Worker",
    ],
    journeys: ["Ledger posting", "Payment completion", "Settlement reconciliation"],
    baseTransactions: 860,
    recovery: "Restore ledger writes within 10 minutes and replay queued events",
    recommendations: [
      "Pause non-critical ledger writes while preserving payment state.",
      "Validate idempotency before replaying Kafka events.",
      "Reconcile ledger and settlement records after recovery.",
    ],
  },
  "api-gateway": {
    chain: ["API Gateway", "Payment Orchestrator", "Merchant App"],
    services: ["Merchant App", "Payment Orchestrator", "Risk Engine"],
    journeys: ["UPI collect", "UPI intent", "Payment status"],
    baseTransactions: 2140,
    recovery: "Restore gateway routing within 5 minutes",
    recommendations: [
      "Shift synthetic traffic to the secondary gateway route.",
      "Preserve idempotency keys during route recovery.",
      "Confirm merchant clients receive a clear retry response.",
    ],
  },
  "webhook-service": {
    chain: ["Webhook Service", "Kafka Event Bus", "Settlement Queue", "Reconciliation Worker"],
    services: ["Webhook Service", "Kafka Event Bus", "Reconciliation Worker"],
    journeys: ["Merchant confirmation", "Delivery retries", "Reconciliation"],
    baseTransactions: 640,
    recovery: "Drain the callback backlog within 30 minutes",
    recommendations: [
      "Separate new callbacks from the retry backlog.",
      "Confirm Kafka consumer throughput before increasing retry volume.",
      "Sample merchant callbacks after the queue drains.",
    ],
  },
  "settlement-queue": {
    chain: ["Settlement Queue", "Reconciliation Worker"],
    services: ["Settlement Queue", "Reconciliation Worker"],
    journeys: ["Settlement batching", "Reconciliation", "Exception handling"],
    baseTransactions: 420,
    recovery: "Reduce settlement lag below 30 seconds within 30 minutes",
    recommendations: [
      "Scale the synthetic reconciliation consumer cautiously.",
      "Check event ordering before releasing the backlog.",
      "Review exceptions created during the lag window.",
    ],
  },
};

const modeMultipliers: Record<FailureMode, number> = {
  unavailable: 1,
  "latency-spike": 0.62,
  "packet-loss": 0.45,
  "capacity-saturation": 0.78,
};

export const failureModeLabels: Record<FailureMode, string> = {
  unavailable: "Unavailable",
  "latency-spike": "Latency spike",
  "packet-loss": "Packet loss",
  "capacity-saturation": "Capacity saturation",
};

export function buildSimulation(input: SimulationInput): SimulationResult {
  const profile = simulationProfiles[input.dependencyId] ?? simulationProfiles["bank-acquirer-api"];
  if (!profile) throw new Error("No simulation profile is configured.");

  const dependency = getNode(input.dependencyId);
  const modeMultiplier = modeMultipliers[input.failureMode];
  const durationMultiplier = Math.max(0.25, input.duration / 15);
  const fallbackMultiplier = input.fallback ? 0.35 : 1;
  const transactionsExposed = Math.max(
    1,
    Math.round(profile.baseTransactions * modeMultiplier * durationMultiplier * fallbackMultiplier),
  );
  const recommendations = input.fallback
    ? [
        "Confirm the fallback was exercised in a current sandbox recovery test.",
        ...profile.recommendations,
      ]
    : [
        "No fallback is enabled in this scenario; expect the full illustrative exposure.",
        ...profile.recommendations,
      ];

  return {
    input,
    propagationChain: profile.chain,
    impactedServices: profile.services,
    impactedJourneys: profile.journeys,
    transactionsExposed,
    recoveryObjective: profile.recovery,
    recommendations,
    summary: `${dependency?.name ?? "Selected dependency"} ${failureModeLabels[input.failureMode].toLowerCase()} for ${input.duration} minutes exposes an estimated ${transactionsExposed.toLocaleString("en-US")} synthetic transactions${input.fallback ? " with fallback enabled" : " without fallback"}.`,
  };
}

export interface CopilotSource {
  title: string;
  detail: string;
}

export interface CopilotResponse {
  answer: string;
  bullets: string[];
  sources: CopilotSource[];
}

export function getCopilotResponse(rawPrompt: string): CopilotResponse {
  const prompt = rawPrompt.toLowerCase();

  if (prompt.includes("inc-2041") || prompt.includes("summarize")) {
    return {
      answer:
        "INC-2041 is a SEV-2 synthetic incident investigating elevated Bank Acquirer API latency for 18 minutes. The evidence supports correlation, not a confirmed root cause.",
      bullets: [
        "Estimated demo exposure: 1,240 transactions and three capabilities.",
        "DEP-771 is a timing correlation; retry amplification remains a 41% confidence hypothesis.",
        "Next runbook step: review timeout and retry settings, then verify fallback test evidence.",
      ],
      sources: [
        {
          title: "Synthetic telemetry window",
          detail: "p95 2,340 ms versus a 420 ms demo baseline",
        },
        {
          title: "Demo deployment DEP-771",
          detail: "Orchestrator retry settings changed 42 minutes before alert",
        },
        {
          title: "Dependency graph v0.4",
          detail: "Four correlated nodes in the incident snapshot",
        },
      ],
    };
  }

  if (prompt.includes("blast") || prompt.includes("bank acquirer")) {
    return {
      answer:
        "The illustrative Bank Acquirer API blast radius reaches the payment initiation and confirmation journey. This is a topology-based estimate, not observed production impact.",
      bullets: [
        "Affected capabilities: UPI collect / intent, merchant confirmation, and ledger posting.",
        "Estimated exposure: 1,240 synthetic transactions in the last hour.",
        "Bank Core health is unknown because it is an external dependency in this demo.",
      ],
      sources: [
        {
          title: "Dependency graph v0.4",
          detail: "Payment Orchestrator → Bank Acquirer API → Bank Core",
        },
        {
          title: "Synthetic telemetry window",
          detail: "Last-hour transaction exposure is an illustrative estimate",
        },
      ],
    };
  }

  if (prompt.includes("success") || prompt.includes("rate change")) {
    return {
      answer:
        "The demo success rate is 96.8%, down an illustrative 1.6 percentage points from the seeded 98.4% comparison window. The change coincides with INC-2041 but does not prove causation.",
      bullets: [
        "The 24-hour chart is synthetic and uses a 94–100% display scale.",
        "The largest visible decline aligns with the acquirer latency incident window.",
        "Confirm with real payment outcome and acquirer telemetry before operational use.",
      ],
      sources: [
        {
          title: "Synthetic telemetry window",
          detail: "24 hourly success-rate samples ending at 96.8%",
        },
        {
          title: "Dependency graph v0.4",
          detail: "Acquirer dependency is linked to the payment journey",
        },
      ],
    };
  }

  if (prompt.includes("untested") || prompt.includes("fallback")) {
    return {
      answer:
        "Three of five critical paths lack a current tested fallback in the demo controls. The acquirer and ledger paths are the highest-priority sandbox candidates.",
      bullets: [
        "Critical paths with fallback: 2 of 5.",
        "Recovery tests current: 3 of 5.",
        "Run a sandbox simulation before recording any readiness decision.",
      ],
      sources: [
        { title: "Demo resilience controls", detail: "Fallback coverage 2/5 • recovery tests 3/5" },
        {
          title: "Dependency graph v0.4",
          detail: "Five seeded critical paths across the payment journey",
        },
      ],
    };
  }

  return {
    answer:
      "I can explain the seeded Northstar Pay demo using deterministic rules. Try asking about blast radius, success rate change, untested fallback, INC-2041, or Bank Acquirer API.",
    bullets: [
      "No language model, live telemetry, or production system is used.",
      "Answers are derived from the synthetic graph, incidents, and resilience controls.",
    ],
    sources: [
      { title: "RailTwin demo rules", detail: "Local keyword matching over the seeded dataset" },
      { title: "Dependency graph v0.4", detail: "14 synthetic dependencies for UPI Collect & Pay" },
    ],
  };
}

export function incidentStatusLabel(status: Incident["status"]): string {
  if (status === "resolved") return "Resolved";
  if (status === "monitoring") return "Monitoring";
  return "Investigating";
}
