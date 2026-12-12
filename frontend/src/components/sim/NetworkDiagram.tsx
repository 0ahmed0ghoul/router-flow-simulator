import type { ReactElement, ReactNode } from "react";
import { ArrowRight, Cpu, Radio, Server } from "lucide-react";
import type { PacketRecord, SimulationResult } from "@/types/simulation";
import { PacketAnimation } from "./PacketAnimation";

const T = 0.8; // visual transit window (simulation seconds) — display only
const SRC = 9, IN = 30, OUT = 74, DST = 91, SERVER = 66;
const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

export function snapshot(packets: PacketRecord[], t: number) {
  const queue = packets.filter((p) => p.status === "accepted" && p.arrival <= t && (p.start ?? 0) > t);
  const server = packets.find((p) => p.status === "accepted" && (p.start ?? 0) <= t && (p.departure ?? 0) > t) ?? null;
  const arrived = packets.filter((p) => p.arrival <= t);
  return {
    queue, server,
    sent: arrived.length,
    lost: arrived.filter((p) => p.status === "rejected").length,
    delivered: packets.filter((p) => p.departure != null && p.departure + T <= t).length,
    current: arrived.length ? (arrived[arrived.length - 1]?.id ?? null) : null,
  };
}

export function NetworkDiagram({ r, t, K, lambda }: { r: SimulationResult; t: number; K: number; lambda: number }) {
  const s = snapshot(r.packets, t);
  const inRouter = s.queue.length + (s.server ? 1 : 0);
  const full = inRouter >= K;
  const slots = Math.max(0, K - 1);
  const slotX = (i: number) => (slots <= 1 ? 50 : lerp(38, 58, i / (slots - 1)));
  const flying = r.packets.flatMap((p) => {
    const out: ReactElement[] = [];
    if (t >= p.arrival - T && t < p.arrival)
      out.push(<PacketAnimation key={`in${p.id}`} id={p.id} tone="info" x={lerp(SRC, IN, (t - p.arrival + T) / T)} y={50} />);
    if (p.status === "rejected" && t >= p.arrival && t < p.arrival + T) {
      const q = (t - p.arrival) / T;
      out.push(<PacketAnimation key={`rj${p.id}`} id={p.id} tone="destructive" cross x={lerp(IN, IN - 10, q)} y={50 + Math.sin(q * Math.PI) * -35 + q * 30} opacity={1 - q * 0.6} />);
    }
    if (p.departure != null && t >= p.departure && t < p.departure + T)
      out.push(<PacketAnimation key={`out${p.id}`} id={p.id} tone="success" x={lerp(OUT, DST, (t - p.departure) / T)} y={50} />);
    return out;
  });
  // FIFO: oldest packet sits closest to the server (rightmost slot)
  const queued = [...s.queue].sort((a, b) => a.arrival - b.arrival);

  return (
    <div className="relative h-72 w-full select-none overflow-hidden rounded-md border border-border bg-background/60">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(var(--color-border) 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
      {/* links */}
      <div className="absolute top-1/2 h-px bg-info/50" style={{ left: `${SRC + 5}%`, width: `${IN - SRC - 5}%` }} />
      <div className="absolute top-1/2 h-px bg-info/50" style={{ left: `${OUT}%`, width: `${DST - OUT - 5}%` }} />
      {/* source */}
      <Node x={SRC} icon={<Radio className="size-5 text-info" />} title="SOURCE" lines={[`λ = ${lambda} pkt/s`, `sent ${s.sent}`, <span key="l" className="text-destructive">lost {s.lost}</span>]} />
      {/* router */}
      <div className={`absolute top-1/2 -translate-y-1/2 rounded-lg border-2 bg-card/90 px-3 pb-3 pt-2 ${full ? "border-destructive" : "border-info/60"}`} style={{ left: `${IN}%`, width: `${OUT - IN}%`, height: "58%" }}>
        <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider">
          <span className="flex items-center gap-1.5"><Server className="size-3.5 text-info" /> ROUTER · K = {K}</span>
          <span className={`font-mono ${full ? "text-destructive" : "text-muted-foreground"}`}>{inRouter}/{K} {full ? "· FULL" : ""}</span>
        </div>
        <div className="mt-1 font-mono text-[10px] text-muted-foreground">FIFO queue ({slots} positions) <ArrowRight className="inline size-3" /> server</div>
      </div>
      {Array.from({ length: slots }, (_, i) => (
        <div key={i} className="absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded border border-dashed border-muted-foreground/50" style={{ left: `${(IN + (OUT - IN) * slotX(i) / 100) * 1 + 0}%` }} />
      ))}
      <div className="absolute top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border border-info bg-accent" style={{ left: `${SERVER}%` }}>
        {!s.server && <Cpu className="size-5 text-muted-foreground" />}
      </div>
      <div className="absolute -translate-x-1/2 font-mono text-[10px] text-muted-foreground" style={{ left: `${SERVER}%`, top: "64%" }}>μ server</div>
      {queued.map((p, i) => {
        const slot = slots - queued.length + i;
        return <PacketAnimation key={`q${p.id}`} id={p.id} tone="info" x={IN + (OUT - IN) * slotX(Math.max(0, slot)) / 100} y={50} />;
      })}
      {s.server && <PacketAnimation id={s.server.id} tone="success" x={SERVER} y={50} />}
      {/* destination */}
      <Node x={DST} icon={<ArrowRight className="size-5 text-success" />} title="DESTINATION" lines={[<span key="d" className="text-success">delivered {s.delivered}</span>]} />
      {flying}
    </div>
  );
}

function Node({ x, icon, title, lines }: { x: number; icon: ReactNode; title: string; lines: ReactNode[] }) {
  return (
    <div className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5" style={{ left: `${x}%` }}>
      <div className="grid size-12 place-items-center rounded-full border border-border bg-card">{icon}</div>
      <div className="text-[11px] font-semibold tracking-wider">{title}</div>
      <div className="flex flex-col items-center font-mono text-[10px] text-muted-foreground">{lines.map((l, i) => <span key={i}>{l}</span>)}</div>
    </div>
  );
}
