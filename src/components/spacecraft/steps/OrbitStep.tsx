import { Slider } from "@/components/ui/slider";

interface Props {
  value: number;
  onChange: (v: number) => void;
}

export function OrbitStep({ value, onChange }: Props) {
  const zone = value < 2000 ? "LEO" : "MEO";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Orbit Parameters</h2>
        <p className="text-sm text-muted-foreground mt-1">Configure orbital altitude</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 space-y-8">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Altitude</span>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-foreground tabular-nums">{value}</span>
            <span className="text-sm text-muted-foreground">km</span>
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent text-accent-foreground">
              {zone}
            </span>
          </div>
        </div>

        <Slider
          min={300}
          max={1000}
          step={10}
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          className="py-2"
        />

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>300 km</span>
          <span>1000 km</span>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2">
          {[
            { range: "300–500 km", label: "High detail, low coverage", active: value < 500 },
            { range: "500–800 km", label: "Balanced performance", active: value >= 500 && value <= 800 },
            { range: "800–1000 km", label: "Wide coverage, lower detail", active: value > 800 },
          ].map((z) => (
            <div
              key={z.range}
              className={`rounded-lg p-3 text-center text-xs border transition-colors ${
                z.active
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : "border-border bg-muted/30 text-muted-foreground"
              }`}
            >
              <div className="font-semibold">{z.range}</div>
              <div className="mt-1 opacity-80">{z.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
