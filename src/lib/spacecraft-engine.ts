import type { MissionInputs, DesignOutputs, FeasibilityStatus, CostBreakdown, MissionTimeline } from "./spacecraft-types";

const BASELINE_SPECS = {
  smallsat: { mass: 120, power: 200 },
  mediumbus: { mass: 500, power: 800 },
  largebus: { mass: 1500, power: 2500 },
} as const;

const SOLAR_FLUX = 1361; // W/m²
const CELL_EFFICIENCY = 0.30;
const PACKING_FACTOR = 0.85;

export function generateDesign(inputs: MissionInputs): DesignOutputs {
  const { missionType, orbitAltitude, payloadType, resolution, baseline } = inputs;

  const base = BASELINE_SPECS[baseline];
  let mass: number = base.mass;
  let power: number = base.power;
  const insights: string[] = [];

  // --- Payload effects ---
  if (payloadType === "optical") {
    const resFactor = Math.max(0.25, 1 - (resolution - 0.5) / 10);
    const payloadMass = 40 + 80 * resFactor;
    const payloadPower = 100 + 200 * resFactor;
    mass += payloadMass;
    power += payloadPower;
    insights.push(
      resolution <= 1
        ? "High-resolution optical payload significantly increases mass and power demands."
        : "Moderate-resolution optical payload adds reasonable mass and power overhead."
    );
  } else if (payloadType === "radar") {
    mass += 180;
    power += 600;
    insights.push("Radar payload requires substantial power for active transmission, increasing total system demand.");
  } else {
    mass += 60;
    power += 250;
    insights.push("Communications relay payload adds moderate mass and continuous power draw for transponders.");
  }

  // --- Orbit effects ---
  let coverageScore: number;
  if (orbitAltitude < 500) {
    coverageScore = 35 + (orbitAltitude - 300) * 0.15;
    insights.push("Lower orbit improves imaging resolution but limits ground coverage per pass.");
  } else if (orbitAltitude > 800) {
    coverageScore = 70 + (orbitAltitude - 800) * 0.15;
    insights.push("Higher orbit extends coverage area but reduces spatial resolution for imaging payloads.");
  } else {
    coverageScore = 50 + (orbitAltitude - 500) * (20 / 300);
    insights.push("Mid-range orbit balances coverage area and resolution performance.");
  }

  // Altitude affects power (longer eclipses at lower orbits)
  const eclipseFraction = 0.35 - (orbitAltitude - 300) * 0.0001;
  const powerWithMargin = power / (1 - eclipseFraction);

  // --- Solar array sizing ---
  const effectiveFlux = SOLAR_FLUX * CELL_EFFICIENCY * PACKING_FACTOR;
  const solarArrayArea = Math.round((powerWithMargin / effectiveFlux) * 100) / 100;

  // Solar array mass contribution
  mass += solarArrayArea * 4.5; // ~4.5 kg/m²

  mass = Math.round(mass);
  power = Math.round(power);

  // --- Power margin ---
  const generatedPower = Math.round(solarArrayArea * effectiveFlux);
  const powerMargin = Math.round(((generatedPower - power) / power) * 100);

  // Power margin insight
  if (powerMargin < 0) {
    insights.push("⚠ Power budget is negative — solar arrays cannot meet demand. Consider reducing payload power or upsizing the bus.");
  } else if (powerMargin < 20) {
    insights.push("Power margin is thin, indicating risk during eclipse periods or off-nominal conditions.");
  } else {
    insights.push("Healthy power margin provides buffer for eclipse operations and contingency modes.");
  }

  // Mission-type specific insight
  if (missionType === "earth_observation" && payloadType !== "optical") {
    insights.push("Earth observation missions typically use optical payloads for best imaging performance.");
  }
  if (missionType === "communications" && payloadType !== "comms") {
    insights.push("Communications missions are optimized with dedicated relay transponders.");
  }

  // --- Feasibility ---
  let status: FeasibilityStatus;
  if (powerMargin < 0) {
    status = "not_feasible";
  } else if (powerMargin < 20) {
    status = "marginal";
  } else {
    status = "feasible";
  }

  // --- 3D model parameters ---
  const busScale = mass < 300 ? 0.6 : mass < 800 ? 1.0 : 1.5;
  const busSize: [number, number, number] = [busScale, busScale * 0.6, busScale * 0.8];
  const solarPanelScale = Math.max(0.5, Math.min(3, solarArrayArea / 2));

  // --- Cost estimation (deterministic, order-of-magnitude realistic) ---

  // Bus platform cost: scales with mass class
  const busPlatformCost = baseline === "smallsat" ? 5_000_000
    : baseline === "mediumbus" ? 30_000_000
    : 80_000_000;

  // Payload cost: optical (precision optics) < comms (moderate) < radar (power + complexity)
  const payloadCostMap = { optical: 15_000_000, radar: 35_000_000, comms: 10_000_000 } as const;
  const payloadCost = payloadCostMap[payloadType];

  // Launch cost: mass-tiered (rideshare / medium / heavy)
  let launchCost: number;
  if (mass < 500) {
    // Rideshare: $5M base + $10k/kg
    launchCost = 5_000_000 + mass * 10_000;
  } else if (mass <= 1500) {
    // Medium launch: $10M base + $15k/kg
    launchCost = 10_000_000 + mass * 15_000;
  } else {
    // Heavy launch: $50M base + $12k/kg above 1500
    launchCost = 50_000_000 + (mass - 1500) * 12_000;
  }
  launchCost = Math.round(launchCost);

  // Integration & test: ~10-15% of bus + payload
  const integrationCost = Math.round((busPlatformCost + payloadCost) * 0.12);

  // Operations: ground stations + maintenance, scales with mission complexity
  // Comms missions need 24/7 ops; EO/scientific are lighter
  const annualOpsCost = missionType === "communications" ? 3_000_000 : 1_500_000;
  const missionDurationYears = baseline === "smallsat" ? 3 : baseline === "mediumbus" ? 5 : 7;
  const operationsCost = annualOpsCost * missionDurationYears;

  const costBreakdown: CostBreakdown = {
    payloadCost,
    busCost: busPlatformCost + integrationCost,
    launchCost,
    operationsCost,
  };
  const totalCost = costBreakdown.payloadCost + costBreakdown.busCost + costBreakdown.launchCost + costBreakdown.operationsCost;

  // --- Mission timeline (months, deterministic by baseline, payload, mission type) ---
  // 1. Concept Phase: simpler missions are faster
  const conceptPhase = baseline === "smallsat" ? 3 : baseline === "mediumbus" ? 4 : 6;

  // 2. Preliminary Design Review (PDR)
  const pdrPhase = baseline === "smallsat" ? 6 : baseline === "mediumbus" ? 9 : 12;

  // 3. Critical Design Review (CDR): radar adds complexity
  const cdrBase = baseline === "smallsat" ? 6 : baseline === "mediumbus" ? 9 : 12;
  const cdrPhase = payloadType === "radar" ? cdrBase + 2 : cdrBase;

  // 4. Build & Integration: scales with bus size
  const buildPhase = baseline === "smallsat" ? 12 : baseline === "mediumbus" ? 18 : 24;

  // 5. Testing & Validation: larger/complex systems need more testing
  const testPhase = baseline === "smallsat" ? 6 : baseline === "mediumbus" ? 9 : 12;

  // 6. Launch Preparation
  const launchPrepPhase = baseline === "smallsat" ? 3 : baseline === "mediumbus" ? 4 : 6;

  // 7. Operations Phase: comms missions run longer
  const opsYears = baseline === "smallsat" ? 3 : baseline === "mediumbus" ? 5 : 7;

  const timeline: MissionTimeline = {
    conceptPhase,
    designPhase: pdrPhase + cdrPhase,
    buildPhase,
    testingPhase: testPhase,
    launchPrep: launchPrepPhase,
    operations: opsYears,
    totalMonths: conceptPhase + pdrPhase + cdrPhase + buildPhase + testPhase + launchPrepPhase + opsYears * 12,
  };

  return {
    mass,
    power,
    solarArrayArea,
    coverageScore: Math.round(coverageScore),
    powerMargin,
    status,
    insights,
    busSize,
    solarPanelScale,
    costBreakdown,
    totalCost,
    timeline,
  };
}
