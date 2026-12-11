/**
 * PREVIEW MOCK DATA — NOT THE REFERENCE SIMULATION.
 * Produces plausible-looking sample data so the UI can be previewed before the
 * FastAPI backend exists. Results here must not be used as simulation output;
 * the backend is the only source of truth for simulation results.
 */
import type { PacketRecord, SimulationParams, SimulationResult, TheoryMetrics, TheoryRequest } from "@/types/simulation";

function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mockTheory({ lambda, mu, K }: TheoryRequest): TheoryMetrics {
  const rho = lambda / mu;
  const pn = Array.from({ length: K + 1 }, (_, n) =>
    Math.abs(rho - 1) < 1e-9 ? 1 / (K + 1) : ((1 - rho) * rho ** n) / (1 - rho ** (K + 1)),
  );
  const pk = pn[K] ?? 0;
  const lambdaEff = lambda * (1 - pk);
  const L = pn.reduce((s, p, n) => s + n * p, 0);
  const W = lambdaEff > 0 ? L / lambdaEff : 0;
  const Wq = Math.max(0, W - 1 / mu);
  return { rho, pn, pk, lambdaEff, L, Lq: lambdaEff * Wq, W, Wq, utilization: 1 - (pn[0] ?? 0) };
}

export async function mockSimulate(p: SimulationParams): Promise<SimulationResult> {
  await new Promise((r) => setTimeout(r, 250));
  const rand = rng(p.seed);
  const exp = (rate: number) => -Math.log(1 - rand()) / rate;
  const packets: PacketRecord[] = [];
  const departures: number[] = [];
  let t = 0;
  let lastDep = 0;
  let maxQ = 0;
  for (let id = 1; id <= p.N; id++) {
    t += exp(p.lambda);
    while (departures.length && (departures[0] ?? Infinity) <= t) departures.shift();
    if (departures.length >= p.K) {
      packets.push({ id, arrival: t, status: "rejected", start: null, service: null, departure: null, wait: null });
      continue;
    }
    const start = Math.max(t, lastDep);
    const service = exp(p.mu);
    lastDep = start + service;
    departures.push(lastDep);
    maxQ = Math.max(maxQ, departures.length - 1);
    packets.push({ id, arrival: t, status: "accepted", start, service, departure: lastDep, wait: start - t });
  }
  const acc = packets.filter((x) => x.status === "accepted");
  const duration = Math.max(lastDep, t);
  const events: { t: number; d: number }[] = [];
  acc.forEach((x) => events.push({ t: x.arrival, d: 1 }, { t: x.departure ?? 0, d: -1 }));
  events.sort((a, b) => a.t - b.t);
  let n = 0;
  const timeSeries = [{ t: 0, n: 0 }];
  for (const e of events) { n += e.d; timeSeries.push({ t: e.t, n }); }
  const avgWait = acc.reduce((s, x) => s + (x.wait ?? 0), 0) / (acc.length || 1);
  const avgSystemTime = acc.reduce((s, x) => s + (x.departure ?? 0) - x.arrival, 0) / (acc.length || 1);
  const busy = acc.reduce((s, x) => s + (x.service ?? 0), 0);
  const rejected = packets.length - acc.length;
  const loss = rejected / packets.length;
  return {
    packets,
    accepted: acc.length,
    rejected,
    duration,
    lossProbability: loss,
    avgWait,
    avgSystemTime,
    maxQueueLength: maxQ,
    throughput: acc.length / (duration || 1),
    utilization: busy / (duration || 1),
    timeSeries,
    waitingTimes: packets.map((x) => ({ id: x.id, wait: x.wait, status: x.status })),
    theory: mockTheory(p),
    confidence: {
      loss: { mean: loss, lower: Math.max(0, loss * 0.8), upper: loss * 1.2, level: 0.95 },
      wait: { mean: avgWait, lower: avgWait * 0.85, upper: avgWait * 1.15, level: 0.95 },
    },
    source: "mock",
  };
}
