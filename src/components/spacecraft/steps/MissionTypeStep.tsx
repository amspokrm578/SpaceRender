import { Satellite, Radio, FlaskConical } from "lucide-react";
import type { MissionType } from "@/lib/spacecraft-types";
import { cn } from "@/lib/utils";

const MISSIONS: { type: MissionType; label: string; desc: string; icon: typeof Satellite }[] = [
  { type: "earth_observation", label: "Earth Observation", desc: "Imaging & remote sensing", icon: Satellite },
  { type: "communications", label: "Communications", desc: "Signal relay & data links", icon: Radio },
  { type: "scientific", label: "Scientific Research", desc: "Instruments & experiments", icon: FlaskConical },
];

interface Props {
  value: MissionType;
  onChange: (v: MissionType) => void;
}

export function MissionTypeStep({ value, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Mission Type</h2>
        <p className="text-sm text-muted-foreground mt-1">Select the primary mission objective</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {MISSIONS.map((m) => {
          const Icon = m.icon;
          const selected = value === m.type;
          return (
            <button
              key={m.type}
              onClick={() => onChange(m.type)}
              className={cn(
                "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer",
                selected
                  ? "border-primary bg-primary/10 shadow-lg shadow-primary/5"
                  : "border-border bg-card hover:border-primary/40 hover:bg-card/80"
              )}
            >
              <Icon className={cn("w-8 h-8", selected ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("font-semibold", selected ? "text-foreground" : "text-muted-foreground")}>{m.label}</span>
              <span className="text-xs text-muted-foreground text-center">{m.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
