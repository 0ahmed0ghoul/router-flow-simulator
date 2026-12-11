
import {
  Clock,
  Gauge,
  Layers,
  PackageCheck,
  PackageX,
  Timer,
  TrendingDown,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import type { SimulationResult } from "@/types/simulation";
import { fmt } from "./Panel";

function Kpi({
  icon,
  label,
  value,
  sub,
  tone = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>

      <div className={`mt-1.5 font-mono text-xl font-semibold ${tone}`}>
        {value}
      </div>

      {sub && (
        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          {sub}
        </div>
      )}
    </div>
  );
}

export function PerformanceCards({ r }: { r: SimulationResult }) {
  const i = "size-3.5";

  const waitCI = r.confidence.wait;
  const lossCI = r.confidence.loss;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          icon={<Clock className={i} />}
          label="Avg wait T_Q"
          value={`${fmt(r.avgWait)} s`}
          sub={`theory ${fmt(r.theory.Wq)} s · CI [${fmt(waitCI.lower)}, ${fmt(waitCI.upper)}]`}
        />

        <Kpi
          icon={<Timer className={i} />}
          label="Avg system time T"
          value={`${fmt(r.avgSystemTime)} s`}
          sub={`theory ${fmt(r.theory.W)} s`}
        />

        <Kpi
          icon={<TrendingDown className={i} />}
          label="Loss prob. P_K"
          value={`${(r.lossProbability * 100).toFixed(2)} %`}
          tone="text-destructive"
          sub={`theory ${(r.theory.pk * 100).toFixed(2)} % · CI [${(lossCI.lower * 100).toFixed(1)}, ${(lossCI.upper * 100).toFixed(1)}]`}
        />

        <Kpi
          icon={<PackageX className={i} />}
          label="Rejected / total"
          value={`${r.rejected} / ${r.packets.length}`}
          tone="text-destructive"
        />

        <Kpi
          icon={<Layers className={i} />}
          label="Max queue length"
          value={`${r.maxQueueLength}`}
          sub="waiting positions"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          icon={<PackageCheck className={i} />}
          label="Accepted"
          value={`${r.accepted}`}
          tone="text-success"
        />

        <Kpi
          icon={<PackageX className={i} />}
          label="Rejected"
          value={`${r.rejected}`}
          tone="text-destructive"
        />

        <Kpi
          icon={<Zap className={i} />}
          label="Throughput"
          value={`${fmt(r.throughput)} pkt/s`}
          sub={`λ_eff theory ${fmt(r.theory.lambdaEff)}`}
        />

        <Kpi
          icon={<Gauge className={i} />}
          label="Server utilization"
          value={`${(r.utilization * 100).toFixed(1)} %`}
          sub={`theory ${(r.theory.utilization * 100).toFixed(1)} %`}
        />
      </div>
    </div>
  );
}
