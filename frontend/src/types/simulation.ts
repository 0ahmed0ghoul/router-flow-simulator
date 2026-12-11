export interface SimulationParams {
  lambda: number;
  mu: number;
  K: number;
  N: number;
  seed: number;
  replications: number;
}

export type TheoryRequest = Pick<SimulationParams, "lambda" | "mu" | "K">;

export type PacketStatus = "accepted" | "rejected";

export interface PacketRecord {
  id: number;
  arrival: number;
  status: PacketStatus;
  /** null for rejected packets */
  start: number | null;
  service: number | null;
  departure: number | null;
  wait: number | null;
}

export interface TheoryMetrics {
  rho: number;
  /** State probabilities P0..PK */
  pn: number[];
  pk: number;
  lambdaEff: number;
  /** Mean number of packets in the router */
  L: number;
  Lq: number;
  /** Mean time in system */
  W: number;
  /** Mean queue waiting time */
  Wq: number;
  utilization: number;
}

export interface ConfidenceInterval {
  mean: number;
  lower: number;
  upper: number;
  level: number;
}

export interface TimePoint {
  t: number;
  n: number;
}

export interface WaitPoint {
  id: number;
  wait: number | null;
  status: PacketStatus;
}

export interface SimulationResult {
  packets: PacketRecord[];
  accepted: number;
  rejected: number;
  duration: number;
  lossProbability: number;
  avgWait: number;
  avgSystemTime: number;
  maxQueueLength: number;
  throughput: number;
  utilization: number;
  timeSeries: TimePoint[];
  waitingTimes: WaitPoint[];
  theory: TheoryMetrics;
  confidence: { loss: ConfidenceInterval; wait: ConfidenceInterval };
  /** "mock" until the FastAPI backend is connected */
  source: "backend" | "mock";
}

export type SimStatus = "idle" | "running" | "paused" | "completed";
