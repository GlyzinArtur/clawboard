export interface Agent {
  id: string;
  name: string;
  emoji: string;
  role: string;
  model: string;
  workspace: string;
  skills: Skill[];
  tools: string[];
  memorySize: number;
  lastActivity: string | null;
}

export interface Skill {
  name: string;
  description: string;
  location: string;
  scope: 'global' | 'agent';
}

export interface Session {
  key: string;
  agentId: string;
  model: string;
  contextTokens: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  cacheRead: number;
  cacheWrite: number;
  updatedAt: string;
}

export interface SystemHealth {
  hostname: string;
  uptime: number;
  memTotal: number;
  memUsed: number;
  memFree: number;
  loadAvg: number[];
  platform: string;
  nodeVersion: string;
  openclawVersion: string | null;
}

export interface FlowNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  meta?: Record<string, unknown>;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

export interface FlowData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}
