import { Play, RotateCcw } from "lucide-react";
import type { SimulationParams, TheoryMetrics } from "@/types/simulation";
import { fmt } from "./Panel";

interface FieldProps { label: string; unit?: string; value: number; min: number; max: number; step: number; error?: string | undefined; onChange: (v: number) => void }

function Field({ label, unit, value, min, max, step, error, onChange }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium">{label} {unit && <span className="text-muted-foreground">({unit})</span>}</label>
        <input aria-label={label} type="number" value={Number.isNaN(value) ? "" : value} min={min} step={step}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className={`w-20 rounded border bg-background px-2 py-1 text-right font-mono text-xs outline-hidden focus:border-ring ${error ? "border-destructive" : "border-input"}`} />
      </div>
      <input type="range" aria-label={`${label} slider`} min={min} max={max} step={step} value={Number.isNaN(value) ? min : Math.min(value, max)}
        onChange={(e) => onChange(e.target.valueAsNumber)} className="w-full accent-primary" />
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}

interface Props {
  params: SimulationParams; setParams: (p: SimulationParams) => void;
  errors: Partial<Record<keyof SimulationParams, string>>; valid: boolean;
  autoUpdate: boolean; setAutoUpdate: (v: boolean) => void;
  theory: TheoryMetrics | null; loading: boolean; onRun: () => void; onReset: () => void;
}

export function ParametersPanel({ params, setParams, errors, valid, autoUpdate, setAutoUpdate, theory, loading, onRun, onReset }: Props) {
  const set = (k: keyof SimulationParams) => (v: number) => setParams({ ...params, [k]: v });
  const rho = params.lambda / params.mu;
  return (
    <aside className="flex flex-col gap-5 border-r border-border bg-sidebar p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Parameters</h2>
      <Field label="Arrival rate λ" unit="pkt/s" value={params.lambda} min={0.05} max={5} step={0.05} error={errors.lambda} onChange={set("lambda")} />
      <Field label="Service rate μ" unit="pkt/s" value={params.mu} min={0.05} max={5} step={0.05} error={errors.mu} onChange={set("mu")} />
      <Field label="Capacity K" unit="packets" value={params.K} min={1} max={10} step={1} error={errors.K} onChange={set("K")} />
      <Field label="Packets N" value={params.N} min={1} max={500} step={1} error={errors.N} onChange={set("N")} />
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium" htmlFor="seed">Random seed</label>
        <input id="seed" type="number" step={1} value={Number.isNaN(params.seed) ? "" : params.seed} onChange={(e) => set("seed")(e.target.valueAsNumber)}
          className={`w-24 rounded border bg-background px-2 py-1 text-right font-mono text-xs ${errors.seed ? "border-destructive" : "border-input"}`} />
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={autoUpdate} onChange={(e) => setAutoUpdate(e.target.checked)} className="accent-primary" /> Auto-update on change</label>
      <div className="flex gap-2">
        <button onClick={onRun} disabled={!valid || loading} className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Play className="size-4" /> {loading ? "Running…" : "Run simulation"}
        </button>
        <button onClick={onReset} aria-label="Reset parameters" className="rounded-md border border-border px-3 hover:bg-accent"><RotateCcw className="size-4" /></button>
      </div>
      <div className="space-y-2 rounded-md border border-border bg-background/50 p-3 font-mono text-xs">
        <div className="flex justify-between"><span className="text-muted-foreground">ρ = λ / μ</span><span className={rho >= 1 ? "text-warning" : ""}>{valid ? rho.toFixed(3) : "-"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">P<sub>K</sub> (theory)</span><span className="text-destructive">{theory && valid ? `${(theory.pk * 100).toFixed(2)} %` : "-"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">λ<sub>eff</sub></span><span>{theory && valid ? fmt(theory.lambdaEff) : "-"}</span></div>
        {rho >= 1 && valid && <p className="pt-1 font-sans text-[11px] text-warning">ρ ≥ 1: heavy load, the finite buffer will drop many packets.</p>}
      </div>
    </aside>
  );
}
