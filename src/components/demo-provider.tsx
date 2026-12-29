import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { incidentSeed, type Incident, type IncidentStatus } from "@/lib/demo-data";
import type { SimulationHistoryItem, SimulationResult } from "@/lib/demo-logic";

const STORAGE_KEY = "railtwin-demo-state-v1";

interface DemoContextValue {
  incidents: Incident[];
  simulations: SimulationHistoryItem[];
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;
  acknowledgeIncident: (id: string) => void;
  saveSimulation: (result: SimulationResult) => SimulationHistoryItem;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function freshIncidents(): Incident[] {
  return incidentSeed.map((incident) => ({ ...incident }));
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>(freshIncidents);
  const [simulations, setSimulations] = useState<SimulationHistoryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as {
          incidents?: Incident[];
          simulations?: SimulationHistoryItem[];
        };
        if (Array.isArray(parsed.incidents)) setIncidents(parsed.incidents);
        if (Array.isArray(parsed.simulations)) setSimulations(parsed.simulations);
      }
    } catch {
      // A malformed or unavailable local store should never block the demo.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ incidents, simulations }));
    } catch {
      // The demo remains usable when browser storage is disabled.
    }
  }, [hydrated, incidents, simulations]);

  function updateIncidentStatus(id: string, status: IncidentStatus) {
    setIncidents((current) =>
      current.map((incident) =>
        incident.id === id ? { ...incident, status, acknowledged: true } : incident,
      ),
    );
  }

  function acknowledgeIncident(id: string) {
    setIncidents((current) =>
      current.map((incident) =>
        incident.id === id ? { ...incident, acknowledged: true } : incident,
      ),
    );
  }

  function saveSimulation(result: SimulationResult): SimulationHistoryItem {
    const item: SimulationHistoryItem = {
      ...result,
      id: `SIM-${String(simulations.length + 1).padStart(3, "0")}`,
      ranAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    };
    setSimulations((current) => [item, ...current]);
    return item;
  }

  function resetDemo() {
    setIncidents(freshIncidents());
    setSimulations([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions in private browsing contexts.
    }
  }

  return (
    <DemoContext.Provider
      value={{
        incidents,
        simulations,
        updateIncidentStatus,
        acknowledgeIncident,
        saveSimulation,
        resetDemo,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}
