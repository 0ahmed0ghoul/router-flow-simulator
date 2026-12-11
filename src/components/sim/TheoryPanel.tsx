import { ChevronDown, Sigma } from "lucide-react";
import { useState } from "react";
import type { TheoryMetrics } from "@/types/simulation";
import { fmt } from "./Panel";

export function TheoryPanel({ theory, K }: { theory: TheoryMetrics | null; K: number }) {
  const [open, setOpen] = useState(false);
  const f = "rounded border border-border bg-background/60 px-3 py-2 font-mono text-sm";
  return (
    <section className="rounded-lg border border-border bg-card">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between px-4 py-2.5 text-left">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><Sigma className="size-4 text-info" /> Theory · M/M/1/K model</span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-4 border-t border-border p-4 text-sm lg:grid-cols-2">
          <div className="space-y-3 text-muted-foreground">
            <p>Poisson arrivals (rate λ), exponential service (rate μ), one server and a FIFO buffer holding at most K packets in total (K−1 waiting + 1 in service). An arrival that finds K packets is dropped.</p>
            <div className={f}>Traffic intensity: ρ = λ / μ</div>
            <div className={f}>ρ ≠ 1: P<sub>n</sub> = ((1 − ρ) · ρ<sup>n</sup>) / (1 − ρ<sup>K+1</sup>)</div>
            <div className={f}>ρ = 1: P<sub>n</sub> = 1 / (K + 1)</div>
            <div className={f}>Loss: P<sub>K</sub> = P(router holds K packets)</div>
            <div className={f}>Effective arrival rate: λ<sub>eff</sub> = λ · (1 − P<sub>K</sub>)</div>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">State probabilities (K = {K})</h3>
            {theory ? (
              <div className="space-y-1.5">
                {theory.pn.map((p, n) => (
                  <div key={n} className="grid grid-cols-[3rem_minmax(0,1fr)_4.5rem] items-center gap-2 font-mono text-xs">
                    <span>P{n}</span>
                    <div className="h-2 rounded bg-muted"><div className={`h-2 rounded ${n === K ? "bg-destructive" : "bg-info"}`} style={{ width: `${p * 100}%` }} /></div>
                    <span className="text-right">{fmt(p, 4)}</span>
                  </div>
                ))}
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                  <span>L = {fmt(theory.L)}</span><span>L<sub>q</sub> = {fmt(theory.Lq)}</span>
                  <span>W = {fmt(theory.W)} s</span><span>W<sub>q</sub> = {fmt(theory.Wq)} s</span>
                </div>
              </div>
            ) : <p className="text-muted-foreground">Enter valid parameters to see theoretical values.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
