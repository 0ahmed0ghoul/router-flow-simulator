import { useEffect, useRef, useState } from "react";
import type { PacketRecord } from "@/types/simulation";
import { fmt } from "./Panel";

export function PacketTable({ packets, currentId }: { packets: PacketRecord[]; currentId: number | null }) {
  const [filter, setFilter] = useState<"all" | "rejected">("all");
  const rows = filter === "all" ? packets : packets.filter((p) => p.status === "rejected");
  const rej = packets.filter((p) => p.status === "rejected").length;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-id="${currentId}"]`);
    const c = box.current;
    if (el && c) c.scrollTop = el.offsetTop - c.clientHeight / 2;
  }, [currentId]);
  const tab = (v: "all" | "rejected", label: string) => (
    <button onClick={() => setFilter(v)} className={`rounded px-2.5 py-1 text-xs font-medium ${filter === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{label}</button>
  );
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md border border-border p-0.5">{tab("all", "All packets")}{tab("rejected", "Rejected only")}</div>
        <div className="flex gap-4 font-mono text-xs">
          <span>Total <b>{packets.length}</b></span>
          <span className="text-success">Accepted <b>{packets.length - rej}</b></span>
          <span className="text-destructive">Rejected <b>{rej}</b></span>
        </div>
      </div>
      <div ref={box} className="relative max-h-96 overflow-auto rounded-md border border-border">
        <table className="w-full font-mono text-xs">
          <thead className="sticky top-0 bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>{["ID", "Arrival (s)", "Status", "Start (s)", "Service (s)", "Departure (s)", "Waiting (s)"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const r = p.status === "rejected";
              const cur = p.id === currentId;
              return (
                <tr key={p.id} data-id={p.id} className={`border-t border-border ${r ? "bg-destructive/10 text-destructive" : ""} ${cur ? "outline outline-1 -outline-offset-1 outline-info bg-info/15" : ""}`}>
                  <td className="px-3 py-1.5">{p.id}</td>
                  <td className="px-3 py-1.5">{fmt(p.arrival)}</td>
                  <td className="px-3 py-1.5"><span className="inline-flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${r ? "bg-destructive" : "bg-success"}`} />{r ? "Rejected" : "Accepted"}</span></td>
                  <td className="px-3 py-1.5">{fmt(p.start)}</td>
                  <td className="px-3 py-1.5">{fmt(p.service)}</td>
                  <td className="px-3 py-1.5">{fmt(p.departure)}</td>
                  <td className="px-3 py-1.5">{fmt(p.wait)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No packets match this filter.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
