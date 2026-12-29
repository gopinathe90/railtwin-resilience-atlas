# RailTwin

RailTwin is a polished, clickable MVP for **“The live digital twin for financial infrastructure.”** It presents a fictional Northstar Pay tenant and its **UPI Collect & Pay** service as an interactive operations command center.

## Run locally

This project uses the Lovable TanStack Start + React + TypeScript + Tailwind CSS + shadcn stack.

```sh
bun install
bun run dev
```

Open the local URL printed by Vite. To create a production build:

```sh
bun run build
```

Run the focused tests with:

```sh
bunx vitest run
```

## Demo workflows

- **Overview:** KPIs, synthetic 24-hour success-rate chart, dependency graph preview, incident queue, and blast-radius summary.
- **Service Map:** Search and filter 14 dependencies, select SVG nodes, and inspect upstream/downstream relationships.
- **Incidents:** Filter incidents, open evidence and hypotheses, complete runbook items, acknowledge, investigate, or resolve locally.
- **Simulations:** Run deterministic what-if scenarios for five dependencies, four failure modes, durations, and fallback settings. Results are saved to demo history in browser storage.
- **Copilot:** Use prompt chips or typed keywords. Responses are deterministic local rules with source cards; no language model is used.
- **Resilience Reports:** Preview four report templates and download Markdown or plain-text files.
- **Reset demo:** Restore the seeded incidents and clear saved simulation history.

## Prototype limitations

- All tenants, services, dependencies, metrics, incidents, deployments, evidence, hypotheses, and impact values are **synthetic**.
- Every page visibly states **“DEMO DATA — NOT CONNECTED TO PRODUCTION.”**
- There is no external API, credential, database, production connection, live monitoring, or third-party integration.
- Simulations are deterministic calculations over seeded data. They do not inject faults or predict real-world outcomes.
- Copilot is a rule-based local assistant, not an LLM or a real root-cause engine. Confidence values are illustrative heuristics.
- Reports are demo exports, not regulatory certifications, compliance attestations, or evidence of actual resilience.
- Incident changes and simulation history are stored only in the current browser's local storage. Clearing browser storage or using Reset demo removes that local state.
- The service selector contains the single seeded service, UPI Collect & Pay.
