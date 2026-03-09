import { useApi } from '../../hooks/useApi';
import type { SystemHealth } from '../../types';
import { Heart, Server, Cpu, HardDrive, Clock } from 'lucide-react';

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatBytes(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

export default function HealthPage() {
  const { data, loading } = useApi<SystemHealth>('/health', 10000);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
        <Heart className="animate-pulse mr-2" size={24} />
        Loading health...
      </div>
    );
  }

  const memPercent = Math.round((data.memUsed / data.memTotal) * 100);
  const loadPercent = Math.round(data.loadAvg[0] * 25); // rough for 4 cores

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold flex items-center gap-3 mb-6">
        <Heart size={28} className="text-[var(--claw-green)]" />
        System Health
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {/* Uptime */}
        <div className="bg-[var(--claw-surface)] border border-[var(--claw-border)] rounded-xl p-5">
          <div className="flex items-center gap-2 text-[var(--claw-text-dim)] mb-3">
            <Clock size={16} />
            <span className="text-sm">Uptime</span>
          </div>
          <div className="text-2xl font-bold text-[var(--claw-green)]">{formatUptime(data.uptime)}</div>
          <div className="text-xs text-[var(--claw-text-dim)] mt-1">{data.hostname}</div>
        </div>

        {/* Memory */}
        <div className="bg-[var(--claw-surface)] border border-[var(--claw-border)] rounded-xl p-5">
          <div className="flex items-center gap-2 text-[var(--claw-text-dim)] mb-3">
            <HardDrive size={16} />
            <span className="text-sm">Memory</span>
          </div>
          <div className="text-2xl font-bold">{formatBytes(data.memUsed)}</div>
          <div className="mt-2 h-2 bg-[var(--claw-surface-2)] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                memPercent > 80 ? 'bg-[var(--claw-accent)]' : memPercent > 60 ? 'bg-[var(--claw-accent-2)]' : 'bg-[var(--claw-green)]'
              }`}
              style={{ width: `${memPercent}%` }}
            />
          </div>
          <div className="text-xs text-[var(--claw-text-dim)] mt-1">
            {formatBytes(data.memUsed)} / {formatBytes(data.memTotal)} ({memPercent}%)
          </div>
        </div>

        {/* CPU Load */}
        <div className="bg-[var(--claw-surface)] border border-[var(--claw-border)] rounded-xl p-5">
          <div className="flex items-center gap-2 text-[var(--claw-text-dim)] mb-3">
            <Cpu size={16} />
            <span className="text-sm">CPU Load</span>
          </div>
          <div className="text-2xl font-bold">{data.loadAvg[0].toFixed(2)}</div>
          <div className="mt-2 h-2 bg-[var(--claw-surface-2)] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                loadPercent > 80 ? 'bg-[var(--claw-accent)]' : loadPercent > 60 ? 'bg-[var(--claw-accent-2)]' : 'bg-[var(--claw-blue)]'
              }`}
              style={{ width: `${Math.min(loadPercent, 100)}%` }}
            />
          </div>
          <div className="text-xs text-[var(--claw-text-dim)] mt-1">
            1m: {data.loadAvg[0].toFixed(2)} · 5m: {data.loadAvg[1].toFixed(2)} · 15m: {data.loadAvg[2].toFixed(2)}
          </div>
        </div>

        {/* System Info */}
        <div className="bg-[var(--claw-surface)] border border-[var(--claw-border)] rounded-xl p-5">
          <div className="flex items-center gap-2 text-[var(--claw-text-dim)] mb-3">
            <Server size={16} />
            <span className="text-sm">System</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--claw-text-dim)]">Platform</span>
              <span className="font-mono text-xs">{data.platform.split(' ')[0]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--claw-text-dim)]">Node.js</span>
              <span className="font-mono text-xs">{data.nodeVersion}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--claw-text-dim)]">OpenClaw</span>
              <span className="font-mono text-xs text-[var(--claw-accent)]">{data.openclawVersion || '—'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
