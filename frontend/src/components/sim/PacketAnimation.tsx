import { X } from "lucide-react";

/** A single packet square positioned in % coordinates of the diagram. */
export function PacketAnimation({ x, y, tone, id, cross = false, opacity = 1 }: { x: number; y: number; tone: "info" | "success" | "destructive"; id: number; cross?: boolean; opacity?: number }) {
  const bg = tone === "info" ? "bg-info" : tone === "success" ? "bg-success" : "bg-destructive";
  return (
    <div title={`Packet #${id}`} className={`absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[3px] ${bg} font-mono text-[8px] font-bold text-primary-foreground`}
      style={{ left: `${x}%`, top: `${y}%`, opacity }}>
      {cross ? <X className="size-4 text-destructive-foreground" strokeWidth={3} /> : id}
    </div>
  );
}
