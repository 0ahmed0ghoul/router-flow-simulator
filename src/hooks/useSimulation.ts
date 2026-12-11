import { useCallback, useEffect, useRef, useState } from "react";
import type { SimStatus, SimulationParams, SimulationResult, TheoryMetrics } from "@/types/simulation";
import { fetchTheory, simulate } from "@/services/simulationApi";

export const DEFAULT_PARAMS: SimulationParams = { lambda: 0.5, mu: 1, K: 3, N: 50, seed: 42, replications: 100 };

export function validate(p: SimulationParams): Partial<Record<keyof SimulationParams, string>> {
  const e: Partial<Record<keyof SimulationParams, string>> = {};
  if (!(p.lambda > 0)) e.lambda = "λ must be greater than 0";
  if (!(p.mu > 0)) e.mu = "μ must be greater than 0";
  if (!Number.isInteger(p.K) || p.K < 1) e.K = "K must be an integer ≥ 1";
  if (!Number.isInteger(p.N) || p.N < 1) e.N = "N must be a positive integer";
  if (!Number.isInteger(p.seed)) e.seed = "Seed must be an integer";
  return e;
}

export function useSimulation() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [autoUpdate, setAutoUpdate] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [theory, setTheory] = useState<TheoryMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Animation (visual only — never affects results)
  const [status, setStatus] = useState<SimStatus>("idle");
  const [simTime, setSimTime] = useState(0);
  const [speed, setSpeed] = useState(2);
  const raf = useRef<number | null>(null);
  const errors = validate(params);
  const valid = Object.keys(errors).length === 0;

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    fetchTheory({ lambda: params.lambda, mu: params.mu, K: params.K })
      .then((t) => alive && setTheory(t))
      .catch(() => alive && setTheory(null));
    return () => { alive = false; };
  }, [params.lambda, params.mu, params.K, valid]);

  const run = useCallback(async (p: SimulationParams) => {
    setLoading(true); setError(null);
    try {
      const r = await simulate(p);
      setResult(r); setSimTime(0); setStatus("idle");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulation failed");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void run(DEFAULT_PARAMS); }, [run]);

  useEffect(() => {
    if (!autoUpdate || !valid) return;
    const id = setTimeout(() => void run(params), 400);
    return () => clearTimeout(id);
  }, [params, autoUpdate, valid, run]);

  useEffect(() => {
    if (status !== "running" || !result) return;
    let last = performance.now();
    const end = result.duration + 1;
    const tick = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      setSimTime((t) => {
        const nt = t + dt * speed;
        if (nt >= end) { setStatus("completed"); return end; }
        return nt;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [status, result, speed]);

  const start = () => { if (!result) return; if (status === "completed") setSimTime(0); setStatus("running"); };
  const pause = () => status === "running" && setStatus("paused");
  const resetAnim = () => { setSimTime(0); setStatus("idle"); };
  const resetAll = () => { setParams(DEFAULT_PARAMS); setSimTime(0); setStatus("idle"); void run(DEFAULT_PARAMS); };

  return { params, setParams, errors, valid, autoUpdate, setAutoUpdate, result, theory, loading, error,
    status, simTime, speed, setSpeed, run: () => valid && void run(params), start, pause, resetAnim, resetAll };
}
