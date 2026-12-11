import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SimulationResult } from "@/types/simulation";

const tip = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 };

export function PacketsInRouterChart({ r, K, t }: { r: SimulationResult; K: number; t: number | null }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={r.timeSeries} margin={{ top: 10, right: 20, bottom: 24, left: 4 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="t" type="number" domain={[0, "dataMax"]} tickFormatter={(v: number) => v.toFixed(0)} stroke="var(--muted-foreground)" fontSize={11}
          label={{ value: "Time (s)", position: "insideBottom", offset: -12, fill: "var(--muted-foreground)", fontSize: 11 }} />
        <YAxis allowDecimals={false} domain={[0, K + 1]} stroke="var(--muted-foreground)" fontSize={11}
          label={{ value: "Packets", angle: -90, position: "insideLeft", fill: "var(--muted-foreground)", fontSize: 11 }} />
        <Tooltip contentStyle={tip} formatter={(v: number) => [v, "N(t)"]} labelFormatter={(l: number) => `t = ${l.toFixed(3)} s`} />
        <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
        <Line type="stepAfter" dataKey="n" name="N(t) simulated" stroke="var(--info)" dot={false} strokeWidth={1.5} isAnimationActive={false} />
        <Line dataKey="__k" name={`Capacity K = ${K}`} stroke="var(--destructive)" strokeDasharray="6 4" legendType="plainline" />
        <Line dataKey="__l" name={`Theoretical mean N = ${r.theory.L.toFixed(3)}`} stroke="var(--warning)" strokeDasharray="2 3" legendType="plainline" />
        <ReferenceLine y={K} stroke="var(--destructive)" strokeDasharray="6 4" />
        <ReferenceLine y={r.theory.L} stroke="var(--warning)" strokeDasharray="2 3" />
        {t != null && t > 0 && <ReferenceLine x={Math.min(t, r.duration)} stroke="var(--muted-foreground)" />}
      </LineChart>
    </ResponsiveContainer>
  );
}
