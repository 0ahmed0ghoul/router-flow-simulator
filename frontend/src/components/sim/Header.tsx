import { RotateCcw, Router } from "lucide-react";
import type { SimStatus } from "@/types/simulation";

const styles: Record<SimStatus, string> = {
  idle: "bg-muted-foreground",
  running: "bg-success animate-pulse",
  paused: "bg-warning",
  completed: "bg-info",
};

export function Header({ status, onReset, mock }: { status: SimStatus; onReset: () => void; mock: boolean }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border bg-sidebar px-6 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-accent text-info"><Router className="size-5" /></div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight">Router Simulator</h1>
          <p className="truncate font-mono text-xs text-muted-foreground">Source → Router → Destination (M/M/1/K)</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {mock && <span className="rounded border border-warning/40 bg-warning/10 px-2 py-1 font-mono text-[11px] text-warning">PREVIEW MOCK DATA · backend not connected</span>}
        <span className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium capitalize">
          <span className={`size-2 rounded-full ${styles[status]}`} /> {status}
        </span>
        <button onClick={onReset} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent">
          <RotateCcw className="size-3.5" /> Reset
        </button>
      </div>
    </header>
  );
}
