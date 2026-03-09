/**
 * OpenClaw Filesystem Reader
 *
 * Reads agent configs, sessions, skills, and system data
 * directly from the OpenClaw data directory.
 */

import fs from 'node:fs';
import path from 'node:path';

export interface AgentConfig {
  id: string;
  name: string;
  emoji: string;
  role: string;
  model: string;
  workspace: string;
  skills: SkillInfo[];
  tools: string[];
  memorySize: number;
  lastActivity: string | null;
}

export interface SkillInfo {
  name: string;
  description: string;
  location: string;
  scope: 'global' | 'agent';
}

export interface SessionInfo {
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

export interface CronJob {
  id: string;
  name: string;
  schedule: Record<string, unknown>;
  payload: Record<string, unknown>;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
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

export class OpenClawReader {
  constructor(private dataDir: string) {}

  /**
   * Read the main OpenClaw config
   */
  readConfig(): Record<string, unknown> | null {
    const configPath = path.join(this.dataDir, 'openclaw.json');
    try {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    } catch {
      return null;
    }
  }

  /**
   * List all agents from config
   */
  getAgents(): AgentConfig[] {
    const config = this.readConfig();
    if (!config || !config.agents) return [];

    const agents = config.agents as Record<string, Record<string, unknown>>;
    return Object.entries(agents).map(([id, agentConf]) => {
      const workspace = this.resolveWorkspace(id, agentConf);
      const identity = this.readIdentity(workspace);
      const skills = this.readSkills(id, workspace);
      const memorySize = this.getFileSize(path.join(workspace, 'MEMORY.md'));
      const lastActivity = this.getLastActivity(workspace);

      return {
        id,
        name: identity.name || id,
        emoji: identity.emoji || '🤖',
        role: identity.role || 'Agent',
        model: (agentConf.model as string) || 'default',
        workspace,
        skills,
        tools: [], // TODO: parse from TOOLS.md
        memorySize,
        lastActivity,
      };
    });
  }

  /**
   * Read sessions for all agents
   */
  getSessions(): SessionInfo[] {
    const agentsDir = path.join(this.dataDir, 'agents');
    if (!fs.existsSync(agentsDir)) return [];

    const sessions: SessionInfo[] = [];
    const agentDirs = fs.readdirSync(agentsDir, { withFileTypes: true })
      .filter(d => d.isDirectory());

    for (const dir of agentDirs) {
      const sessionsFile = path.join(agentsDir, dir.name, 'sessions', 'sessions.json');
      try {
        const data = JSON.parse(fs.readFileSync(sessionsFile, 'utf-8'));
        if (data.sessions) {
          for (const [key, sess] of Object.entries(data.sessions as Record<string, Record<string, unknown>>)) {
            sessions.push({
              key,
              agentId: dir.name,
              model: (sess.model as string) || 'unknown',
              contextTokens: (sess.contextTokens as number) || 0,
              totalTokens: (sess.totalTokens as number) || 0,
              inputTokens: (sess.inputTokens as number) || 0,
              outputTokens: (sess.outputTokens as number) || 0,
              cacheRead: (sess.cacheRead as number) || 0,
              cacheWrite: (sess.cacheWrite as number) || 0,
              updatedAt: (sess.updatedAt as string) || '',
            });
          }
        }
      } catch {
        // skip unreadable
      }
    }

    return sessions.sort((a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  /**
   * Get system health metrics
   */
  getHealth(): SystemHealth {
    const os = require('node:os');
    const memTotal = os.totalmem();
    const memFree = os.freemem();

    let openclawVersion: string | null = null;
    try {
      const pkgPath = require.resolve('openclaw/package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      openclawVersion = pkg.version;
    } catch {
      // not found
    }

    return {
      hostname: os.hostname(),
      uptime: os.uptime(),
      memTotal,
      memUsed: memTotal - memFree,
      memFree,
      loadAvg: os.loadavg(),
      platform: `${os.platform()} ${os.release()}`,
      nodeVersion: process.version,
      openclawVersion,
    };
  }

  /**
   * Read global + agent-specific skills
   */
  private readSkills(agentId: string, workspace: string): SkillInfo[] {
    const skills: SkillInfo[] = [];

    // Global skills
    const globalSkillsDir = path.join(this.dataDir, 'skills');
    if (fs.existsSync(globalSkillsDir)) {
      for (const dir of fs.readdirSync(globalSkillsDir, { withFileTypes: true })) {
        if (!dir.isDirectory()) continue;
        const skillMd = path.join(globalSkillsDir, dir.name, 'SKILL.md');
        if (fs.existsSync(skillMd)) {
          skills.push({
            name: dir.name,
            description: this.extractDescription(skillMd),
            location: skillMd,
            scope: 'global',
          });
        }
      }
    }

    // Agent-specific skills
    const agentSkillsDir = path.join(workspace, 'skills');
    if (fs.existsSync(agentSkillsDir)) {
      for (const dir of fs.readdirSync(agentSkillsDir, { withFileTypes: true })) {
        if (!dir.isDirectory()) continue;
        const skillMd = path.join(agentSkillsDir, dir.name, 'SKILL.md');
        if (fs.existsSync(skillMd)) {
          skills.push({
            name: dir.name,
            description: this.extractDescription(skillMd),
            location: skillMd,
            scope: 'agent',
          });
        }
      }
    }

    return skills;
  }

  private resolveWorkspace(agentId: string, conf: Record<string, unknown>): string {
    if (conf.workspace && typeof conf.workspace === 'string') {
      return conf.workspace.replace('~', process.env.HOME || '/root');
    }
    return path.join(process.env.HOME || '/root', `.openclaw/workspace-${agentId}`);
  }

  private readIdentity(workspace: string): { name: string; emoji: string; role: string } {
    const idPath = path.join(workspace, 'IDENTITY.md');
    try {
      const content = fs.readFileSync(idPath, 'utf-8');
      const name = content.match(/\*\*Name:\*\*\s*(.+)/)?.[1]?.trim() || '';
      const emoji = content.match(/\*\*Emoji:\*\*\s*(.+)/)?.[1]?.trim() || '🤖';
      const role = content.match(/\*\*Role:\*\*\s*(.+)/)?.[1]?.trim() || '';
      return { name, emoji, role };
    } catch {
      return { name: '', emoji: '🤖', role: '' };
    }
  }

  private extractDescription(skillMdPath: string): string {
    try {
      const content = fs.readFileSync(skillMdPath, 'utf-8');
      const lines = content.split('\n');
      for (const line of lines) {
        if (line.startsWith('#')) continue;
        if (line.trim().length > 10) return line.trim().slice(0, 200);
      }
      return '';
    } catch {
      return '';
    }
  }

  private getFileSize(filePath: string): number {
    try {
      return fs.statSync(filePath).size;
    } catch {
      return 0;
    }
  }

  private getLastActivity(workspace: string): string | null {
    const memDir = path.join(workspace, 'memory');
    try {
      const files = fs.readdirSync(memDir)
        .filter(f => f.match(/^\d{4}-\d{2}-\d{2}\.md$/))
        .sort()
        .reverse();
      return files[0]?.replace('.md', '') || null;
    } catch {
      return null;
    }
  }
}
