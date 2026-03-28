import { useSpacecraftDesigner } from "@/hooks/useSpacecraftDesigner";
import { MissionWizard } from "@/components/spacecraft/MissionWizard";
import { ResultsDashboard } from "@/components/spacecraft/ResultsDashboard";
import { RenderHistory } from "@/components/spacecraft/RenderHistory";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { RenderHistoryEntry } from "@/lib/render-history";

const LOADING_MESSAGES: Record<string, { title: string; subtitle: string }> = {
  generating: { title: "Computing Design", subtitle: "Running spacecraft parameter calculations..." },
  polling: { title: "Generating 3D World", subtitle: "Marble is building your spacecraft model — this may take a few minutes..." },
};

const Index = () => {
  const { state, setStep, updateInput, generate, backToInput, loadFromHistory } = useSpacecraftDesigner();

  const handleHistorySelect = (entry: RenderHistoryEntry) => {
    loadFromHistory(entry.inputs, entry.outputs, entry.marbleWorld);
  };

  if (state.isGenerating) {
    const msg = LOADING_MESSAGES[state.marbleStatus] || LOADING_MESSAGES.generating;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <div className="text-center space-y-1">
          <p className="text-lg font-semibold text-foreground">{msg.title}</p>
          <p className="text-sm text-muted-foreground">{msg.subtitle}</p>
        </div>
      </div>
    );
  }

  if (state.showResults && state.results) {
    return (
      <ResultsDashboard
        outputs={state.results}
        inputs={state.inputs}
        marbleWorld={state.marbleWorld}
        marbleStatus={state.marbleStatus}
        marbleError={state.marbleError}
        onBack={backToInput}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <Tabs defaultValue="design" className="w-full max-w-3xl">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="design">New Design</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="design">
          <MissionWizard state={state} setStep={setStep} updateInput={updateInput} generate={generate} />
        </TabsContent>
        <TabsContent value="history">
          <RenderHistory onSelect={handleHistorySelect} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
