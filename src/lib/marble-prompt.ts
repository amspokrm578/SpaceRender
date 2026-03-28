import type { MissionInputs, DesignOutputs } from "./spacecraft-types";

/**
 * Builds a descriptive text prompt for the Marble API
 * based on spacecraft design inputs and computed outputs.
 */
export function buildMarblePrompt(inputs: MissionInputs, outputs: DesignOutputs): string {
  const missionLabels: Record<string, string> = {
    earth_observation: "Earth observation",
    communications: "communications relay",
    scientific: "scientific research",
  };

  const payloadLabels: Record<string, string> = {
    optical: "optical imaging sensor",
    radar: "radar antenna array",
    comms: "communications transponder dish",
  };

  const baselineLabels: Record<string, string> = {
    smallsat: "compact small satellite",
    mediumbus: "medium-class satellite bus",
    largebus: "large high-capacity satellite bus",
  };

  const sizeDesc =
    outputs.mass < 300
      ? "compact"
      : outputs.mass < 800
      ? "medium-sized"
      : "large";

  const panelDesc =
    outputs.solarArrayArea < 3
      ? "small solar panels"
      : outputs.solarArrayArea < 8
      ? "medium solar arrays"
      : "large extended solar arrays";

  return [
    `A ${sizeDesc} ${baselineLabels[inputs.baseline]} designed for ${missionLabels[inputs.missionType]} missions`,
    `orbiting Earth at ${inputs.orbitAltitude} km altitude.`,
    `The spacecraft features a ${payloadLabels[inputs.payloadType]} payload module`,
    `and ${panelDesc} (${outputs.solarArrayArea} m²) extending from the main bus.`,
    `Total mass is approximately ${outputs.mass} kg with ${outputs.power}W power requirement.`,
    `The satellite is shown in low Earth orbit with Earth visible in the background,`,
    `rendered in a photorealistic style with detailed surface textures and lighting.`,
  ].join(" ");
}
