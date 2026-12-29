import { describe, expect, it } from "vitest";

import { dependencyNodes } from "@/lib/demo-data";
import { buildSimulation, getBlastRadius, getCopilotResponse } from "@/lib/demo-logic";

describe("RailTwin demo logic", () => {
  it("keeps the seeded dependency inventory at 14 nodes", () => {
    expect(dependencyNodes).toHaveLength(14);
  });

  it("maps the acquirer blast radius to the payment path", () => {
    const blast = getBlastRadius("bank-acquirer-api");
    expect(blast.impacted.map((node) => node.name)).toEqual(
      expect.arrayContaining(["Payment Orchestrator", "API Gateway", "Merchant App"]),
    );
    expect(blast.transactionsAtRisk).toBe(1240);
  });

  it("returns the deterministic acquirer latency exposure", () => {
    const result = buildSimulation({
      dependencyId: "bank-acquirer-api",
      failureMode: "latency-spike",
      duration: 15,
      fallback: false,
    });
    expect(result.transactionsExposed).toBe(769);
    expect(result.propagationChain[0]).toBe("Bank Acquirer API");
  });

  it("reduces illustrative exposure when fallback is enabled", () => {
    const input = {
      dependencyId: "bank-acquirer-api",
      failureMode: "unavailable" as const,
      duration: 15,
      fallback: false,
    };
    const withoutFallback = buildSimulation(input);
    const withFallback = buildSimulation({ ...input, fallback: true });
    expect(withFallback.transactionsExposed).toBeLessThan(withoutFallback.transactionsExposed);
    expect(withFallback.transactionsExposed).toBe(434);
  });

  it("answers Copilot prompts with synthetic source cards", () => {
    const response = getCopilotResponse("Summarize INC-2041");
    expect(response.answer).toContain("INC-2041");
    expect(response.sources.some((source) => source.title === "Dependency graph v0.4")).toBe(true);
  });
});
