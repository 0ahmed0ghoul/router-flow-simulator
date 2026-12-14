import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";

export interface TourStep { target: string; title: string; body: string }

export const DASHBOARD_TOUR: TourStep[] = [
  { target: "header", title: "Header", body: "App name, model (M/M/1/K), the live animation status (Idle / Running / Paused / Completed) and a global Reset." },
  { target: "params", title: "Parameters", body: "Set λ (arrivals/s), μ (services/s), capacity K, packet count N and the random seed. ρ = λ/μ and the theoretical loss P_K update instantly. Press Run simulation, or enable Auto-update." },
  { target: "kpis", title: "Performance indicators", body: "Simulated results next to M/M/1/K theory: queue wait T_Q, system time T, loss P_K with confidence intervals, rejected packets, max queue, throughput and utilization." },
  { target: "network", title: "Network visualization", body: "Replays the results: packets travel Source → Router → Destination. The router shows K−1 waiting slots plus one server; dropped packets bounce away in red. Speed only changes playback, never results." },
  { target: "charts", title: "Performance graphs", body: "Left: number of packets in the router N(t) with capacity K and theoretical mean. Right: waiting time per packet; rejected packets appear as red crosses." },
  { target: "table", title: "Packet log", body: "Every packet with arrival, start, service, departure and waiting time. Filter to rejected only; the packet being animated is highlighted." },
  { target: "theory", title: "Theory", body: "Expand to see the formulas (ρ, P_n, P_K, λ_eff) and the state probability distribution for the current K." },
];

const PAD = 8;

export function SpotlightTour({ steps, open, onClose }: { steps: TourStep[]; open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = steps[i];

  useEffect(() => { if (open) setI(0); }, [open]);

  useLayoutEffect(() => {
    if (!open || !step) return;
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!el) { setRect(null); return; }
    const fits = el.offsetHeight < window.innerHeight - 260;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const target = fits ? top - (window.innerHeight - el.offsetHeight) / 2 + 100 : top - 16;
    window.scrollTo({ top: Math.max(0, target), behavior: "auto" });
    let frame = 0;
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => setRect(el.getBoundingClientRect())); };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); window.removeEventListener("scroll", update, { capture: true }); window.removeEventListener("resize", update); };
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((v) => Math.min(v + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(v - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, steps.length]);

  if (!open || !step) return null;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
  const r = rect;
  const TIP_H = 200;
  const below = r ? vh - r.bottom - PAD > TIP_H + 16 : true;
  const above = r ? r.top - PAD > TIP_H + 16 : false;
  const right = r ? !below && !above && vw - r.right - PAD > 384 : false;
  const rawTop = !r ? vh / 2 - TIP_H / 2 : below ? r.bottom + PAD + 12 : above ? r.top - PAD - 12 - TIP_H : right ? r.top + 24 : vh - TIP_H - 16;
  const tipTop = Math.min(Math.max(rawTop, 12), vh - TIP_H - 12);
  const tipLeft = r ? (right ? r.right + PAD + 16 : Math.min(Math.max(r.left, 12), vw - 372)) : vw / 2 - 180;
  const last = i === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Dashboard tour">
      <div className="absolute inset-0" onClick={onClose} />
      {r && (
        <div className="pointer-events-none absolute rounded-lg ring-2 ring-info"
          style={{ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2, boxShadow: "0 0 0 9999px color-mix(in oklab, var(--background) 78%, transparent)" }} />
      )}
      <div className="absolute w-[360px] rounded-lg border border-border bg-popover p-4 shadow-2xl" style={{ minHeight: TIP_H - 12, top: tipTop, left: tipLeft }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] text-info">STEP {i + 1} / {steps.length}</div>
            <h3 className="mt-0.5 text-sm font-semibold">{step.title}</h3>
          </div>
          <button onClick={onClose} aria-label="Close tour" className="rounded p-1 text-muted-foreground hover:bg-accent"><X className="size-4" /></button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1">{steps.map((_, k) => <span key={k} className={`h-1.5 w-4 rounded-full ${k === i ? "bg-info" : "bg-muted"}`} />)}</div>
          <div className="flex gap-2">
            <button onClick={() => setI(i - 1)} disabled={i === 0} className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-accent disabled:opacity-40"><ChevronLeft className="size-3.5" /> Back</button>
            <button onClick={() => (last ? onClose() : setI(i + 1))} className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90">{last ? "Finish" : "Next"} {!last && <ChevronRight className="size-3.5" />}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
