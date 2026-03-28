import { useReducer, useCallback } from "react";
import type { AppState, AppAction, WizardStep, MarbleWorld, DesignOutputs, MissionInputs } from "@/lib/spacecraft-types";
import { generateDesign } from "@/lib/spacecraft-engine";
import { buildMarblePrompt } from "@/lib/marble-prompt";
import { supabase } from "@/integrations/supabase/client";
import { saveToHistory, type RenderHistoryEntry } from "@/lib/render-history";

const initialState: AppState = {
  step: 0,
  inputs: {
    missionType: "earth_observation",
    orbitAltitude: 550,
    payloadType: "optical",
    resolution: 2,
    baseline: "mediumbus",
    referenceImage: null,
  },
  results: null,
  marbleWorld: null,
  marbleStatus: "idle",
  marbleError: null,
  isGenerating: false,
  showResults: false,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.step };
    case "UPDATE_INPUT":
      return { ...state, inputs: { ...state.inputs, [action.field]: action.value } };
    case "START_GENERATING":
      return {
        ...state,
        isGenerating: true,
        showResults: false,
        results: null,
        marbleWorld: null,
        marbleStatus: "generating",
        marbleError: null,
      };
    case "MARBLE_POLLING":
      return { ...state, marbleStatus: "polling" };
    case "GENERATION_COMPLETE":
      return {
        ...state,
        results: action.results,
        marbleWorld: action.world,
        marbleStatus: "done",
        isGenerating: false,
        showResults: true,
      };
    case "GENERATION_FAILED":
      return {
        ...state,
        results: action.results,
        marbleStatus: "error",
        marbleError: action.error,
        isGenerating: false,
        showResults: true,
      };
    case "BACK_TO_INPUT":
      return { ...state, showResults: false, step: 0, marbleStatus: "idle", marbleError: null };
    case "LOAD_FROM_HISTORY":
      return {
        ...state,
        inputs: action.inputs,
        results: action.results,
        marbleWorld: action.world,
        marbleStatus: action.world ? "done" : "idle",
        marbleError: null,
        isGenerating: false,
        showResults: true,
      };
    default:
      return state;
  }
}

async function pollOperation(operationId: string): Promise<MarbleWorld> {
  const maxAttempts = 120;
  for (let i = 0; i < maxAttempts; i++) {
    const { data, error } = await supabase.functions.invoke("marble-generate", {
      body: { action: "poll", operation_id: operationId },
    });

    if (error) throw new Error(error.message || "Poll request failed");
    if (data.error?.message) throw new Error(data.error.message);
    if (data.error && typeof data.error === "string") throw new Error(data.error);

    if (data.done && data.response) {
      return data.response as MarbleWorld;
    }

    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("Generation timed out after 10 minutes");
}

export function useSpacecraftDesigner() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setStep = useCallback((step: WizardStep) => dispatch({ type: "SET_STEP", step }), []);

  const updateInput = useCallback(
    (field: keyof AppState["inputs"], value: any) =>
      dispatch({ type: "UPDATE_INPUT", field, value }),
    []
  );

  const generate = useCallback(async () => {
    dispatch({ type: "START_GENERATING" });

    // 1. Deterministic design computation
    const results = generateDesign(state.inputs);

    // 2. Build prompt from design outputs
    const prompt = buildMarblePrompt(state.inputs, results);
    const displayName = `Spacecraft - ${state.inputs.missionType} - ${state.inputs.baseline}`;

    try {
      // 3. Send prompt to backend API
      const { data, error } = await supabase.functions.invoke("marble-generate", {
        body: { action: "generate", prompt, display_name: displayName },
      });

      if (error) throw new Error(error.message || "Failed to start generation");
      if (data.error) throw new Error(typeof data.error === "string" ? data.error : data.error.message);

      const operationId = data.operation_id;
      if (!operationId) throw new Error("No operation_id returned from API");

      // 4. Await the 3D model response
      dispatch({ type: "MARBLE_POLLING" });
      const world = await pollOperation(operationId);

      // 5. Store both design outputs and model data, then navigate
      dispatch({ type: "GENERATION_COMPLETE", results, world });
      saveToHistory({
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        inputs: state.inputs,
        outputs: results,
        marbleWorld: world,
      });
    } catch (err) {
      console.error("Generation failed:", err);
      // Still store design results so the user sees specs
      dispatch({
        type: "GENERATION_FAILED",
        results,
        error: err instanceof Error ? err.message : "Unknown error",
      });
      saveToHistory({
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        inputs: state.inputs,
        outputs: results,
        marbleWorld: null,
      });
    }
  }, [state.inputs]);

  const backToInput = useCallback(() => dispatch({ type: "BACK_TO_INPUT" }), []);

  const loadFromHistory = useCallback(
    (inputs: AppState["inputs"], results: DesignOutputs, world: MarbleWorld | null) =>
      dispatch({ type: "LOAD_FROM_HISTORY", inputs, results, world }),
    []
  );

  return { state, setStep, updateInput, generate, backToInput, loadFromHistory };
}
