import { CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import type { SimulationResult } from "@/types/simulation";

const tip = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 };

function Cross(props: { cx?: number; cy?: number }) {
  const { cx = 0, cy = 0 } = props;
  return <path d={`M${cx - 4},${cy - 4}L${cx + 4},${cy + 4}M${cx + 4},${cy - 4}L${cx - 4},${cy + 4}`} stroke="var(--destructive)" strokeWidth={2} />;
}

export function WaitingTimeChart({ r }: { r: SimulationResult }) {
  const accepted = r.waitingTimes.filter((w) => w.status === "accepted").map((w) => ({ id: w.id, wait: w.wait ?? 0 }));
  const rejected = r.waitingTimes.filter((w) => w.status === "rejected").map((w) => ({ id: w.id, wait: 0 }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ScatterChart margin={{ top: 10, right: 20, bottom: 24, left: 4 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="id" type="number" name="Packet" domain={[0, "dataMax"]} allowDecimals={false} stroke="var(--muted-foreground)" fontSize={11}
          label={{ value: "Packet ID", position: "insideBottom", offset: -12, fill: "var(--muted-foreground)", fontSize: 11 }} />
        <YAxis dataKey="wait" type="number" name="Wait" unit=" s" stroke="var(--muted-foreground)" fontSize={11}
          label={{ value: "Waiting time (s)", angle: -90, position: "insideLeft", fill: "var(--muted-foreground)", fontSize: 11 }} />
        <Tooltip contentStyle={tip} formatter={(v: number, n: string) => (n === "Wait" ? `${v.toFixed(3)} s` : v)} />
        <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
        <Scatter name="Accepted" data={accepted} fill="var(--success)" isAnimationActive={false} />
        <Scatter name="Rejected (dropped)" data={rejected} fill="var(--destructive)" shape={<Cross />} legendType="cross" isAnimationActive={false} />
        <ReferenceLine y={r.avgWait} stroke="var(--info)" strokeDasharray="6 4" label={{ value: `sim T_Q ${r.avgWait.toFixed(3)}`, fill: "var(--info)", fontSize: 10, position: "insideTopRight" }} />
        <ReferenceLine y={r.theory.Wq} stroke="var(--warning)" strokeDasharray="2 3" label={{ value: `theory W_q ${r.theory.Wq.toFixed(3)}`, fill: "var(--warning)", fontSize: 10, position: "insideBottomRight" }} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
