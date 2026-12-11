import { Pause, Play, RotateCcw } from "lucide-react";
import type { SimStatus } from "@/types/simulation";

interface Props { status: SimStatus; disabled: boolean; speed: number; setSpeed: (v: number) => void; onStart: () => void; onPause: () => void; onReset: () => void; time: number; duration: number }

export function SimulationControls({ status, disabled, speed, setSpeed, onStart, onPause, onReset, time, duration }: Props) {
  const btn = "flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "running"
        ? <button className={btn} onClick={onPause}><Pause className="size-3.5" /> Pause</button>
        : <button className={`${btn} border-primary/50 text-info`} onClick={onStart} disabled={disabled}><Play className="size-3.5" /> Start</button>}
      <button className={btn} onClick={onReset} disabled={disabled}><RotateCcw className="size-3.5" /> Reset</button>
      <label className="ml-2 flex items-center gap-2 text-xs text-muted-foreground">
        Speed
        <input type="range" aria-label="Animation speed" min={0.5} max={20} step={0.5} value={speed} onChange={(e) => setSpeed(e.target.valueAsNumber)} className="w-24 accent-primary" />
        <span className="w-10 font-mono text-foreground">{speed}×</span>
      </label>
      <span className="ml-auto font-mono text-xs text-muted-foreground">t = {time.toFixed(2)} / {duration.toFixed(2)} s</span>
    </div>
  );
}
