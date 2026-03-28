import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ExternalLink, Trash2, Eye } from "lucide-react";
import { loadHistory, removeFromHistory, type RenderHistoryEntry } from "@/lib/render-history";
import { cn } from "@/lib/utils";

const MISSION_LABELS: Record<string, string> = {
  earth_observation: "Earth Observation",
  communications: "Communications",
  scientific: "Scientific",
};

interface Props {
  onSelect: (entry: RenderHistoryEntry) => void;
}

export function RenderHistory({ onSelect }: Props) {
  const [history, setHistory] = useState<RenderHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const handleRemove = (id: string) => {
    removeFromHistory(id);
    setHistory(loadHistory());
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <Clock className="w-10 h-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No renders yet. Generate your first design!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((entry) => (
        <div
          key={entry.id}
          className="group bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm text-foreground">
                  {MISSION_LABELS[entry.inputs.missionType] || entry.inputs.missionType}
                </span>
                <Badge variant="outline" className="text-xs">
                  {entry.inputs.baseline}
                </Badge>
                <Badge
                  className={cn(
                    "text-xs border",
                    entry.outputs.status === "feasible"
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : entry.outputs.status === "marginal"
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  )}
                >
                  {entry.outputs.status}
                </Badge>
                {entry.id === "example-seed" && (
                  <Badge className="text-xs bg-primary/20 text-primary border-primary/30 border">
                    Example
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span>{entry.inputs.orbitAltitude} km</span>
                <span>·</span>
                <span>{entry.inputs.payloadType}</span>
                <span>·</span>
                <span>{entry.outputs.mass} kg</span>
                <span>·</span>
                <span>{entry.outputs.power} W</span>
              </div>
              <p className="text-xs text-muted-foreground/70">
                {new Date(entry.timestamp).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onSelect(entry)}
                title="View results"
              >
                <Eye className="w-4 h-4" />
              </Button>
              {entry.marbleWorld?.world_marble_url && (
                <Button variant="ghost" size="icon" className="h-8 w-8" asChild title="Open in Marble">
                  <a href={entry.marbleWorld.world_marble_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
              {entry.id !== "example-seed" && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-red-400"
                  onClick={() => handleRemove(entry.id)}
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
