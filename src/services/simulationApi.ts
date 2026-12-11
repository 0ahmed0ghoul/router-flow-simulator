/**
 * Centralized REST client for the Python FastAPI backend.
 * Set VITE_API_BASE_URL (e.g. http://localhost:8000) to use the real backend.
 * Without it, clearly-labelled PREVIEW MOCK data is returned instead.
 */
import type { SimulationParams, SimulationResult, TheoryMetrics, TheoryRequest } from "@/types/simulation";
import { mockSimulate, mockTheory } from "./mockData";

const API_BASE_URL: string | undefined = import.meta.env["VITE_API_BASE_URL"] as string | undefined;

export const isBackendConfigured = (): boolean => Boolean(API_BASE_URL);

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Backend error ${res.status} on ${path}`);
  return (await res.json()) as T;
}

export async function simulate(params: SimulationParams): Promise<SimulationResult> {
  if (!API_BASE_URL) return mockSimulate(params);
  const r = await post<SimulationResult>("/api/simulate", params);
  return { ...r, source: "backend" };
}

export async function fetchTheory(req: TheoryRequest): Promise<TheoryMetrics> {
  if (!API_BASE_URL) return mockTheory(req);
  return post<TheoryMetrics>("/api/theory", req);
}
