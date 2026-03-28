import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Rocket } from "lucide-react";
import type { AppState, WizardStep, MissionInputs } from "@/lib/spacecraft-types";
import { MissionTypeStep } from "./steps/MissionTypeStep";
import { OrbitStep } from "./steps/OrbitStep";
import { PayloadStep } from "./steps/PayloadStep";
import { BaselineStep } from "./steps/BaselineStep";
import { cn } from "@/lib/utils";

const STEP_LABELS = ["Mission", "Orbit", "Payload", "Architecture"];

interface Props {
  state: AppState;
  setStep: (s: WizardStep) => void;
  updateInput: (field: keyof MissionInputs, value: any) => void;
  generate: () => void;
}

export function MissionWizard({ state, setStep, updateInput, generate }: Props) {
  const { step, inputs, isGenerating } = state;

  return (
    <div className="w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Rocket className="w-3.5 h-3.5" /> SPACECRAFT DESIGNER
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Mission Configuration
          </h1>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Define your mission parameters to generate an optimized spacecraft design
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-1">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-1">
              <button
                onClick={() => setStep(i as WizardStep)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                  i === step
                    ? "bg-primary text-primary-foreground"
                    : i < step
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-current/10">
                  {i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
              {i < 3 && <div className={cn("w-6 h-px", i < step ? "bg-primary" : "bg-border")} />}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="min-h-[320px]">
          {step === 0 && (
            <MissionTypeStep value={inputs.missionType} onChange={(v) => updateInput("missionType", v)} />
          )}
          {step === 1 && (
            <OrbitStep value={inputs.orbitAltitude} onChange={(v) => updateInput("orbitAltitude", v)} />
          )}
          {step === 2 && (
            <PayloadStep
              payloadType={inputs.payloadType}
              resolution={inputs.resolution}
              onPayloadChange={(v) => updateInput("payloadType", v)}
              onResolutionChange={(v) => updateInput("resolution", v)}
            />
          )}
          {step === 3 && (
            <BaselineStep value={inputs.baseline} onChange={(v) => updateInput("baseline", v)} />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4">
          <Button
            variant="ghost"
            onClick={() => setStep((step - 1) as WizardStep)}
            disabled={step === 0}
            className="gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>

          {step < 3 ? (
            <Button onClick={() => setStep((step + 1) as WizardStep)} className="gap-1">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={generate} disabled={isGenerating} className="gap-2 px-6">
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" /> Generate Design
                </>
              )}
            </Button>
          )}
        </div>
    </div>
  );
}
