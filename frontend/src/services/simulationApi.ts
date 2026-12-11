
/**
 * Centralized REST client for the Python FastAPI backend.
 */

import type {
  SimulationParams,
  SimulationResult,
  TheoryMetrics,
  TheoryRequest,
} from "@/types/simulation";

import { mockSimulate, mockTheory } from "./mockData";

const API_BASE_URL = (
  import.meta.env["VITE_API_BASE_URL"] || ""
).replace(/\/+$/, "");

export const isBackendConfigured = (): boolean =>
  API_BASE_URL.length > 0;

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `Backend error ${response.status}: ${message}`
    );
  }

  return (await response.json()) as T;
}

export async function checkBackend(): Promise<boolean> {
  if (!isBackendConfigured()) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}

export async function simulate(
  params: SimulationParams
): Promise<SimulationResult> {
  if (!isBackendConfigured()) {
    return mockSimulate(params);
  }

  const result = await post<SimulationResult>(
    "/api/simulate",
    params
  );

  return {
    ...result,
    source: "backend",
  };
}

export async function fetchTheory(
  req: TheoryRequest
): Promise<TheoryMetrics> {
  if (!isBackendConfigured()) {
    return mockTheory(req);
  }

  return post<TheoryMetrics>("/api/theory", req);
}
