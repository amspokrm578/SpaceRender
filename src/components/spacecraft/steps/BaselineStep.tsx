import { Box } from "lucide-react";
import type { Baseline } from "@/lib/spacecraft-types";
import { cn } from "@/lib/utils";

const BASELINES: { type: Baseline; label: string; mass: string; desc: string }[] = [
  { type: "smallsat", label: "SmallSat", mass: "50–300 kg", desc: "Compact, cost-efficient platform" },
  { type: "mediumbus", label: "Medium Bus", mass: "300–1000 kg", desc: "Versatile standard platform" },
  { type: "largebus", label: "Large Bus", mass: "1000–3000 kg", desc: "High-capability platform" },
];

interface Props {
  value: Baseline;
  onChange: (v: Baseline) => void;
}

export function BaselineStep({ value, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Baseline Architecture</h2>
        <p className="text-sm text-muted-foreground mt-1">Select the spacecraft bus platform</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {BASELINES.map((b) => {
          const selected = value === b.type;
          return (
            <button
              key={b.type}
              onClick={() => onChange(b.type)}
              className={cn(
                "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer",
                selected
                  ? "border-primary bg-primary/10 shadow-lg shadow-primary/5"
                  : "border-border bg-card hover:border-primary/40"
              )}
            >
              <Box className={cn("w-8 h-8", selected ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("font-semibold", selected ? "text-foreground" : "text-muted-foreground")}>{b.label}</span>
              <span className="text-xs text-muted-foreground">{b.mass}</span>
              <span className="text-xs text-muted-foreground text-center">{b.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
