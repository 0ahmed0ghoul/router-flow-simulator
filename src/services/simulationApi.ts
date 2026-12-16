
/**
 * Centralized REST client for the Python FastAPI backend.
 * Converts Python response field names into frontend TypeScript names.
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
    throw new Error(`Backend error ${response.status}: ${message}`);
  }

  return (await response.json()) as T;
}

// Python backend response structure
interface BackendTheory {
  traffic_intensity: number;
  state_probabilities: number[];
  PK: number;
  effective_arrival_rate: number;
  mean_number_in_router: number;
  mean_number_in_queue: number;
  average_system_time: number;
  average_queue_waiting_time: number;
  theoretical_server_utilization: number;
}

interface BackendConfidenceInterval {
  mean: number;
  lower: number;
  upper: number;
}

interface BackendSimulation {
  simulation_duration: number;
  accepted: number;
  rejected: number;
  loss_probability: number;
  average_waiting_time: number;
  average_system_time: number;
  max_queue_length: number;
  throughput: number;
  server_utilization: number;

  packets: SimulationResult["packets"];

  router_timeline?: {
    time: number;
    count: number;
  }[];

  waiting_time_points?: {
    id: number;
    waiting_time: number | null;
    status: "accepted" | "rejected";
  }[];

  theory: BackendTheory;

  confidence?: {
    replications?: number;
    loss_probability?: BackendConfidenceInterval;
    average_queue_waiting_time?: BackendConfidenceInterval;
    note?: string;
  };
}

// Missing interval -> collapse to the point estimate so the UI never crashes
function mapCI(
  ci: BackendConfidenceInterval | undefined,
  fallback: number
): SimulationResult["confidence"]["loss"] {
  return {
    mean: ci?.mean ?? fallback,
    lower: ci?.lower ?? fallback,
    upper: ci?.upper ?? fallback,
    level: 0.95,
  };
}

// Convert Python theory fields into frontend fields
function mapTheory(data: BackendTheory): TheoryMetrics {
  return {
    rho: data.traffic_intensity,
    pn: data.state_probabilities,
    pk: data.PK,
    lambdaEff: data.effective_arrival_rate,
    L: data.mean_number_in_router,
    Lq: data.mean_number_in_queue,
    W: data.average_system_time,
    Wq: data.average_queue_waiting_time,
    utilization: data.theoretical_server_utilization,
  };
}

// Convert Python simulation response into SimulationResult
function mapSimulation(data: BackendSimulation): SimulationResult {
  return {
    packets: data.packets,

    accepted: data.accepted,
    rejected: data.rejected,
    duration: data.simulation_duration,

    lossProbability: data.loss_probability,
    avgWait: data.average_waiting_time,
    avgSystemTime: data.average_system_time,
    maxQueueLength: data.max_queue_length,

    throughput: data.throughput,
    utilization: data.server_utilization,

    timeSeries: (data.router_timeline ?? []).map((point) => ({
      t: point.time,
      n: point.count,
    })),

    waitingTimes: (data.waiting_time_points ?? []).map((point) => ({
      id: point.id,
      wait: point.waiting_time,
      status: point.status,
    })),

    theory: mapTheory(data.theory),

    confidence: {
      loss: mapCI(data.confidence?.loss_probability, data.loss_probability),
      wait: mapCI(
        data.confidence?.average_queue_waiting_time,
        data.average_waiting_time
      ),
    },

    source: "backend",
  };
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

  const response = await post<BackendSimulation>(
    "/api/simulate",
    params
  );

  return mapSimulation(response);
}

export async function fetchTheory(
  req: TheoryRequest
): Promise<TheoryMetrics> {
  if (!isBackendConfigured()) {
    return mockTheory(req);
  }

  const response = await post<BackendTheory>(
    "/api/theory",
    req
  );

  return mapTheory(response);
}
