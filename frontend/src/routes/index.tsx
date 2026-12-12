import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/sim/Header";
import { ParametersPanel } from "@/components/sim/ParametersPanel";
import { PerformanceCards } from "@/components/sim/PerformanceCards";
import { NetworkDiagram, snapshot } from "@/components/sim/NetworkDiagram";
import { SimulationControls } from "@/components/sim/SimulationControls";
import { PacketsInRouterChart } from "@/components/sim/PacketsInRouterChart";
import { WaitingTimeChart } from "@/components/sim/WaitingTimeChart";
import { PacketTable } from "@/components/sim/PacketTable";
import { TheoryPanel } from "@/components/sim/TheoryPanel";
import { Panel } from "@/components/sim/Panel";
import { useSimulation } from "@/hooks/useSimulation";
import { useState } from "react";
import { Compass } from "lucide-react";
import { DASHBOARD_TOUR, SpotlightTour } from "@/components/sim/SpotlightTour";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Router Simulator – M/M/1/K Queueing Model" },
      { name: "description", content: "Interactive M/M/1/K router simulation dashboard: queue, packet loss, waiting times." },
      { property: "og:title", content: "Router Simulator – M/M/1/K Queueing Model" },
      { property: "og:description", content: "Interactive M/M/1/K router simulation dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const s = useSimulation();
  const [tour, setTour] = useState(false);
  const r = s.result;
  const animating = s.status !== "idle";
  const current = r && animating ? snapshot(r.packets, s.simTime).current : null;
  const K = r ? Math.max(...r.packets.map(() => 0), 0) || s.params.K : s.params.K;
  return (
    <div className="flex min-h-screen flex-col">
      <div data-tour="header"><Header status={s.status} onReset={s.resetAll} mock={r?.source === "mock"} /></div>
      <div className="grid flex-1 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div data-tour="params" className="lg:self-stretch"><ParametersPanel params={s.params} setParams={s.setParams} errors={s.errors} valid={s.valid} autoUpdate={s.autoUpdate} setAutoUpdate={s.setAutoUpdate}
          theory={s.theory} loading={s.loading} onRun={s.run} onReset={s.resetAll} /></div>
        <main className="min-w-0 space-y-4 p-5">
          {s.error && <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">{s.error}</div>}
          {!r ? <div className="grid h-64 place-items-center text-muted-foreground">Loading simulation…</div> : (
            <>
              <div data-tour="kpis"><PerformanceCards r={r} /></div>
              <div data-tour="network"><Panel title="Network visualization" right={<span className="font-mono text-[11px] text-muted-foreground">animation replays results · speed never alters them</span>}>
                <div className="space-y-3">
                  <SimulationControls status={s.status} disabled={!r} speed={s.speed} setSpeed={s.setSpeed} onStart={s.start} onPause={s.pause} onReset={s.resetAnim} time={s.simTime} duration={r.duration} />
                  <NetworkDiagram r={r} t={animating ? s.simTime : -1} K={K} lambda={s.params.lambda} />
                </div>
              </Panel></div>
              <div data-tour="charts" className="grid gap-4 xl:grid-cols-2">
                <Panel title="Packets in router N(t)"><PacketsInRouterChart r={r} K={K} t={animating ? s.simTime : null} /></Panel>
                <Panel title="Waiting time per packet"><WaitingTimeChart r={r} /></Panel>
              </div>
              <div data-tour="table"><Panel title="Packet log"><PacketTable packets={r.packets} currentId={current} /></Panel></div>
              <div data-tour="theory"><TheoryPanel theory={s.theory} K={s.params.K} /></div>
            </>
          )}
        </main>
      </div>
      <button onClick={() => setTour(true)} className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-info/50 bg-card px-4 py-2 text-sm font-medium text-info shadow-lg hover:bg-accent">
        <Compass className="size-4" /> Dashboard tour
      </button>
      <SpotlightTour steps={DASHBOARD_TOUR} open={tour} onClose={() => setTour(false)} />
    </div>
  );
}
