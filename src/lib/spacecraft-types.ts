export type MissionType = "earth_observation" | "communications" | "scientific";
export type PayloadType = "optical" | "radar" | "comms";
export type Baseline = "smallsat" | "mediumbus" | "largebus";
export type FeasibilityStatus = "feasible" | "marginal" | "not_feasible";

export interface MissionInputs {
  missionType: MissionType;
  orbitAltitude: number;
  payloadType: PayloadType;
  resolution: number;
  baseline: Baseline;
  referenceImage: string | null;
}

export interface CostBreakdown {
  payloadCost: number;
  busCost: number;
  launchCost: number;
  operationsCost: number;
}

export interface MissionTimeline {
  conceptPhase: number;
  designPhase: number;
  buildPhase: number;
  testingPhase: number;
  launchPrep: number;
  operations: number; // years
  totalMonths: number;
}

export interface DesignOutputs {
  mass: number;
  power: number;
  solarArrayArea: number;
  coverageScore: number;
  powerMargin: number;
  status: FeasibilityStatus;
  insights: string[];
  busSize: [number, number, number];
  solarPanelScale: number;
  costBreakdown: CostBreakdown;
  totalCost: number;
  timeline: MissionTimeline;
}

export interface MarbleWorld {
  world_id: string;
  world_marble_url: string;
  display_name: string;
  assets: {
    caption?: string;
    imagery?: { pano_url?: string };
    mesh?: { collider_mesh_url?: string };
    splats?: { spz_urls?: Record<string, string> };
  };
}

export type WizardStep = 0 | 1 | 2 | 3;

export interface AppState {
  step: WizardStep;
  inputs: MissionInputs;
  results: DesignOutputs | null;
  marbleWorld: MarbleWorld | null;
  marbleStatus: "idle" | "generating" | "polling" | "done" | "error";
  marbleError: string | null;
  isGenerating: boolean;
  showResults: boolean;
}

export type AppAction =
  | { type: "SET_STEP"; step: WizardStep }
  | { type: "UPDATE_INPUT"; field: keyof MissionInputs; value: any }
  | { type: "START_GENERATING" }
  | { type: "MARBLE_POLLING" }
  | { type: "GENERATION_COMPLETE"; results: DesignOutputs; world: MarbleWorld }
  | { type: "GENERATION_FAILED"; results: DesignOutputs; error: string }
  | { type: "BACK_TO_INPUT" }
  | { type: "LOAD_FROM_HISTORY"; inputs: MissionInputs; results: DesignOutputs; world: MarbleWorld | null };
