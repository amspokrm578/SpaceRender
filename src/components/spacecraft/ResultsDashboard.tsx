import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Weight, Zap, Sun, Globe, BatteryCharging, Lightbulb, ExternalLink, Loader2, DollarSign, Calendar } from "lucide-react";
import type { DesignOutputs, MissionInputs, MarbleWorld } from "@/lib/spacecraft-types";
import { SpacecraftViewer } from "./SpacecraftViewer";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  feasible: { label: "Feasible", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  marginal: { label: "Marginal", className: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  not_feasible: { label: "Not Feasible", className: "bg-red-500/20 text-red-400 border-red-500/30" },
};

interface Props {
  outputs: DesignOutputs;
  inputs: MissionInputs;
  marbleWorld: MarbleWorld | null;
  marbleStatus: "idle" | "generating" | "polling" | "done" | "error";
  marbleError: string | null;
  onBack: () => void;
}

export function ResultsDashboard({ outputs, inputs, marbleWorld, marbleStatus, marbleError, onBack }: Props) {
  const statusCfg = STATUS_CONFIG[outputs.status];

  const specs = [
    { label: "Estimated Mass", value: `${outputs.mass}`, unit: "kg", icon: Weight },
    { label: "Power Requirement", value: `${outputs.power}`, unit: "W", icon: Zap },
    { label: "Solar Array Size", value: `${outputs.solarArrayArea}`, unit: "m²", icon: Sun },
    { label: "Orbit Altitude", value: `${inputs.orbitAltitude}`, unit: "km", icon: Globe },
    { label: "Power Margin", value: `${outputs.powerMargin}`, unit: "%", icon: BatteryCharging },
  ];

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Design Results</h1>
            <p className="text-sm text-muted-foreground">Generated spacecraft configuration</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={cn("text-sm px-3 py-1 border", statusCfg.className)}>
              {statusCfg.label}
            </Badge>
            <Button variant="outline" onClick={onBack} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Modify Design
            </Button>
          </div>
        </div>

        {/* 3D Viewer (procedural) */}
        <SpacecraftViewer outputs={outputs} payloadType={inputs.payloadType} />

        {/* Marble World Section */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Marble 3D World</h2>
            {marbleWorld?.world_marble_url && (
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a href={marbleWorld.world_marble_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" /> Open in Marble
                </a>
              </Button>
            )}
          </div>

          {(marbleStatus === "generating" || marbleStatus === "polling") && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {marbleStatus === "generating" ? "Starting world generation..." : "Generating 3D world..."}
                </p>
                <p className="text-xs text-muted-foreground">
                  This typically takes about 5 minutes. You can review specs below while waiting.
                </p>
              </div>
            </div>
          )}

          {marbleStatus === "error" && (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-sm text-red-400">
                Failed to generate Marble world: {marbleError || "Unknown error"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                The spacecraft specs above are still valid. You can view them or try again.
              </p>
            </div>
          )}

          {marbleStatus === "done" && marbleWorld && (
            <div className="space-y-3">
              {marbleWorld.assets?.imagery?.pano_url && (
                <div className="rounded-lg overflow-hidden border border-border">
                  <img
                    src={marbleWorld.assets.imagery.pano_url}
                    alt="Marble generated spacecraft world panorama"
                    className="w-full h-[300px] object-cover"
                  />
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>World ID: {marbleWorld.world_id}</span>
                {marbleWorld.assets?.caption && (
                  <span className="text-foreground/70">{marbleWorld.assets.caption}</span>
                )}
              </div>
            </div>
          )}

          {marbleStatus === "idle" && (
            <p className="text-sm text-muted-foreground">
              Marble world generation has not been started yet.
            </p>
          )}
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {specs.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card border border-border rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{s.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-foreground tabular-nums">{s.value}</span>
                  <span className="text-sm text-muted-foreground">{s.unit}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cost Breakdown */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold text-foreground">Cost Estimate</h2>
            </div>
            <span className="text-xl font-bold text-foreground tabular-nums">
              ${(outputs.totalCost / 1_000_000).toFixed(1)}M
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Payload", value: outputs.costBreakdown.payloadCost },
              { label: "Bus & Integration", value: outputs.costBreakdown.busCost },
              { label: "Launch", value: outputs.costBreakdown.launchCost },
              { label: "Operations", value: outputs.costBreakdown.operationsCost },
            ].map((c) => (
              <div key={c.label} className="bg-muted/30 rounded-lg p-3 space-y-1">
                <span className="text-xs text-muted-foreground">{c.label}</span>
                <p className="text-sm font-semibold text-foreground tabular-nums">
                  ${(c.value / 1_000_000).toFixed(1)}M
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        {(() => {
          const tl = outputs.timeline;
          const timelinePhases = [
            { name: "Concept", months: tl.conceptPhase },
            { name: "Design", months: tl.designPhase },
            { name: "Build & Integration", months: tl.buildPhase },
            { name: "Testing", months: tl.testingPhase },
            { name: "Launch Prep", months: tl.launchPrep },
            { name: "Operations", months: tl.operations * 12 },
          ];
          const colors = [
            "bg-primary", "bg-primary/70", "bg-accent", "bg-accent/70", "bg-secondary", "bg-muted-foreground/40",
          ];
          return (
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-accent" />
                  <h2 className="text-lg font-semibold text-foreground">Mission Timeline</h2>
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {tl.totalMonths} months total
                </span>
              </div>
              <div className="flex gap-1 h-6 rounded-full overflow-hidden">
                {timelinePhases.map((phase, i) => {
                  const pct = (phase.months / tl.totalMonths) * 100;
                  return (
                    <div
                      key={phase.name}
                      className={cn("h-full", colors[i % colors.length])}
                      style={{ width: `${pct}%` }}
                      title={`${phase.name}: ${phase.months}mo`}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {timelinePhases.map((phase, i) => (
                  <div key={phase.name} className="flex items-center gap-2 text-xs">
                    <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", colors[i % colors.length])} />
                    <span className="text-muted-foreground">{phase.name}</span>
                    <span className="font-medium text-foreground ml-auto tabular-nums">
                      {phase.name === "Operations" ? `${tl.operations}yr` : `${phase.months}mo`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Insights */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-foreground">Tradeoff Insights</h2>
          </div>
          <div className="space-y-3">
            {outputs.insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
