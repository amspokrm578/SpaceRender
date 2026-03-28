import type { MissionInputs, DesignOutputs, MarbleWorld } from "./spacecraft-types";

export interface RenderHistoryEntry {
  id: string;
  timestamp: number;
  inputs: MissionInputs;
  outputs: DesignOutputs;
  marbleWorld: MarbleWorld | null;
}

const STORAGE_KEY = "spacecraft-render-history";

export function loadHistory(): RenderHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultHistory();
    const parsed = JSON.parse(raw) as RenderHistoryEntry[];
    return parsed.length > 0 ? parsed : getDefaultHistory();
  } catch {
    return getDefaultHistory();
  }
}

export function saveToHistory(entry: RenderHistoryEntry): void {
  const history = loadHistory().filter((e) => e.id !== "example-seed");
  history.unshift(entry);
  // Keep max 20 entries
  if (history.length > 20) history.length = 20;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function removeFromHistory(id: string): void {
  const history = loadHistory().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

function getDefaultHistory(): RenderHistoryEntry[] {
  return [
    {
      id: "example-seed",
      timestamp: Date.now(),
      inputs: {
        missionType: "earth_observation",
        orbitAltitude: 550,
        payloadType: "optical",
        resolution: 2,
        baseline: "mediumbus",
        referenceImage: null,
      },
      outputs: {
        mass: 850,
        power: 1200,
        solarArrayArea: 8.5,
        coverageScore: 78,
        powerMargin: 15,
        status: "feasible",
        insights: [
          "Medium bus provides adequate volume for optical payload at this altitude.",
          "Solar array area is well-matched to power requirements with 15% margin.",
        ],
        busSize: [1.2, 1.0, 0.8],
        solarPanelScale: 1.4,
        costBreakdown: { payloadCost: 15_000_000, busCost: 35_400_000, launchCost: 22_750_000, operationsCost: 7_500_000 },
        totalCost: 80_650_000,
        timeline: { conceptPhase: 4, designPhase: 18, buildPhase: 18, testingPhase: 9, launchPrep: 4, operations: 5, totalMonths: 113 },
      },
      marbleWorld: {
        world_id: "049e8649-50fc-4820-9c63-de164aaa4ea5",
        world_marble_url:
          "https://marble.worldlabs.ai/create/049e8649-50fc-4820-9c63-de164aaa4ea5",
        display_name: "Spacecraft - earth_observation - mediumbus",
        assets: {
          caption: "Example Earth observation spacecraft",
        },
      },
    },
    {
      id: "example-seed-2",
      timestamp: Date.now() - 60000,
      inputs: {
        missionType: "communications",
        orbitAltitude: 800,
        payloadType: "comms",
        resolution: 5,
        baseline: "largebus",
        referenceImage: null,
      },
      outputs: {
        mass: 1450,
        power: 2200,
        solarArrayArea: 14.2,
        coverageScore: 92,
        powerMargin: 12,
        status: "feasible",
        insights: [
          "Large bus accommodates high-power comms payload at 800 km altitude.",
          "Higher orbit provides excellent coverage score of 92%.",
        ],
        busSize: [1.8, 1.4, 1.2],
        solarPanelScale: 2.0,
        costBreakdown: { payloadCost: 10_000_000, busCost: 90_800_000, launchCost: 31_750_000, operationsCost: 21_000_000 },
        totalCost: 153_550_000,
        timeline: { conceptPhase: 6, designPhase: 24, buildPhase: 24, testingPhase: 12, launchPrep: 6, operations: 7, totalMonths: 156 },
      },
      marbleWorld: {
        world_id: "e9e0e601-0d54-4866-93b6-fc94e3670a0d",
        world_marble_url:
          "https://marble.worldlabs.ai/world/e9e0e601-0d54-4866-93b6-fc94e3670a0d",
        display_name: "Spacecraft - communications - largebus",
        assets: {
          caption: "Example communications spacecraft",
        },
      },
    },
  ];
}
