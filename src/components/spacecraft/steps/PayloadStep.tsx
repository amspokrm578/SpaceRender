import { Camera, Radar, Radio } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import type { PayloadType } from "@/lib/spacecraft-types";
import { cn } from "@/lib/utils";

const PAYLOADS: { type: PayloadType; label: string; desc: string; icon: typeof Camera }[] = [
  { type: "optical", label: "Optical", desc: "Imaging sensor payload", icon: Camera },
  { type: "radar", label: "Radar", desc: "Active sensing, high power", icon: Radar },
  { type: "comms", label: "Communications", desc: "Relay transponder", icon: Radio },
];

interface Props {
  payloadType: PayloadType;
  resolution: number;
  onPayloadChange: (v: PayloadType) => void;
  onResolutionChange: (v: number) => void;
}

export function PayloadStep({ payloadType, resolution, onPayloadChange, onResolutionChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Payload Configuration</h2>
        <p className="text-sm text-muted-foreground mt-1">Select payload type and parameters</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PAYLOADS.map((p) => {
          const Icon = p.icon;
          const selected = payloadType === p.type;
          return (
            <button
              key={p.type}
              onClick={() => onPayloadChange(p.type)}
              className={cn(
                "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer",
                selected
                  ? "border-primary bg-primary/10 shadow-lg shadow-primary/5"
                  : "border-border bg-card hover:border-primary/40"
              )}
            >
              <Icon className={cn("w-8 h-8", selected ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("font-semibold", selected ? "text-foreground" : "text-muted-foreground")}>{p.label}</span>
              <span className="text-xs text-muted-foreground text-center">{p.desc}</span>
            </button>
          );
        })}
      </div>

      {payloadType === "optical" && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Ground Resolution</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-foreground tabular-nums">{resolution}</span>
              <span className="text-sm text-muted-foreground">m</span>
            </div>
          </div>
          <Slider
            min={0.5}
            max={10}
            step={0.5}
            value={[resolution]}
            onValueChange={([v]) => onResolutionChange(v)}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0.5 m (high detail)</span>
            <span>10 m (wide area)</span>
          </div>
        </div>
      )}
    </div>
  );
}
