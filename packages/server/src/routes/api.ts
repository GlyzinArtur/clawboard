import { Router } from 'express';
import { OpenClawReader } from '../readers/openclaw.js';

export function createApiRouter(reader: OpenClawReader): Router {
  const router = Router();

  // GET /api/agents — all agents with metadata
  router.get('/agents', (_req, res) => {
    try {
      const agents = reader.getAgents();
      res.json({ agents, count: agents.length });
    } catch (err) {
      res.status(500).json({ error: 'Failed to read agents', detail: String(err) });
    }
  });

  // GET /api/sessions — all sessions across agents
  router.get('/sessions', (_req, res) => {
    try {
      const sessions = reader.getSessions();
      res.json({ sessions, count: sessions.length });
    } catch (err) {
      res.status(500).json({ error: 'Failed to read sessions', detail: String(err) });
    }
  });

  // GET /api/health — system health metrics
  router.get('/health', (_req, res) => {
    try {
      const health = reader.getHealth();
      res.json(health);
    } catch (err) {
      res.status(500).json({ error: 'Failed to read health', detail: String(err) });
    }
  });

  // GET /api/config — sanitized config (no secrets)
  router.get('/config', (_req, res) => {
    try {
      const config = reader.readConfig();
      if (!config) {
        res.status(404).json({ error: 'Config not found' });
        return;
      }
      // Strip sensitive fields
      const safe = { ...config };
      delete safe.gateway;
      // Strip tokens from agent configs
      if (safe.agents && typeof safe.agents === 'object') {
        const agents = { ...safe.agents } as Record<string, Record<string, unknown>>;
        for (const [id, agent] of Object.entries(agents)) {
          agents[id] = { ...agent };
          delete agents[id].token;
        }
        safe.agents = agents;
      }
      // Strip channel tokens
      if (safe.channels && typeof safe.channels === 'object') {
        const channels = { ...safe.channels } as Record<string, Record<string, unknown>>;
        for (const [id, ch] of Object.entries(channels)) {
          channels[id] = { ...ch };
          delete channels[id].token;
          delete channels[id].apiKey;
        }
        safe.channels = channels;
      }
      res.json(safe);
    } catch (err) {
      res.status(500).json({ error: 'Failed to read config', detail: String(err) });
    }
  });

  // GET /api/flow — data for flow visualization
  router.get('/flow', (_req, res) => {
    try {
      const config = reader.readConfig();
      const agents = reader.getAgents();
      const sessions = reader.getSessions();

      // Build flow nodes & edges
      const nodes: FlowNode[] = [];
      const edges: FlowEdge[] = [];

      // User node
      nodes.push({ id: 'user', type: 'user', label: '👤 User', x: 0, y: 300 });

      // Channel nodes (from config)
      const channels = (config?.channels || {}) as Record<string, Record<string, unknown>>;
      let channelY = 200;
      for (const [chId, ch] of Object.entries(channels)) {
        nodes.push({
          id: `channel-${chId}`,
          type: 'channel',
          label: `📱 ${chId}`,
          x: 250,
          y: channelY,
          meta: { provider: ch.provider },
        });
        edges.push({ from: 'user', to: `channel-${chId}`, label: 'message' });
        channelY += 100;
      }

      // Gateway node
      nodes.push({ id: 'gateway', type: 'gateway', label: '🦞 Gateway', x: 500, y: 300 });
      for (const [chId] of Object.entries(channels)) {
        edges.push({ from: `channel-${chId}`, to: 'gateway', label: 'route' });
      }

      // Agent nodes
      let agentY = 100;
      for (const agent of agents) {
        const activeSessions = sessions.filter(s => s.agentId === agent.id).length;
        nodes.push({
          id: `agent-${agent.id}`,
          type: 'agent',
          label: `${agent.emoji} ${agent.name}`,
          x: 750,
          y: agentY,
          meta: {
            model: agent.model,
            skills: agent.skills.length,
            sessions: activeSessions,
            role: agent.role,
          },
        });
        edges.push({ from: 'gateway', to: `agent-${agent.id}`, label: 'dispatch' });

        // Skill nodes per agent
        let skillX = 1000;
        for (const skill of agent.skills.slice(0, 5)) {
          const skillNodeId = `skill-${agent.id}-${skill.name}`;
          nodes.push({
            id: skillNodeId,
            type: 'skill',
            label: `📦 ${skill.name}`,
            x: skillX,
            y: agentY,
            meta: { scope: skill.scope },
          });
          edges.push({ from: `agent-${agent.id}`, to: skillNodeId, label: 'use' });
          skillX += 150;
        }

        agentY += 120;
      }

      res.json({ nodes, edges });
    } catch (err) {
      res.status(500).json({ error: 'Failed to build flow', detail: String(err) });
    }
  });

  return router;
}

interface FlowNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  meta?: Record<string, unknown>;
}

interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}
