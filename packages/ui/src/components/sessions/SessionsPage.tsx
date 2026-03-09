import { useApi } from '../../hooks/useApi';
import type { Session } from '../../types';
import { Activity } from 'lucide-react';

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function SessionsPage() {
  const { data, loading } = useApi<{ sessions: Session[]; count: number }>('/sessions', 15000);

  const sessions = data?.sessions || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
        <Activity className="animate-pulse mr-2" size={24} />
        Loading sessions...
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold flex items-center gap-3 mb-6">
        <Activity size={28} />
        Sessions
        <span className="text-sm font-normal text-[var(--claw-text-dim)]">({sessions.length})</span>
      </h1>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--claw-text-dim)] border-b border-[var(--claw-border)]">
              <th className="pb-3 pr-4">Agent</th>
              <th className="pb-3 pr-4">Session</th>
              <th className="pb-3 pr-4">Model</th>
              <th className="pb-3 pr-4 text-right">Context</th>
              <th className="pb-3 pr-4 text-right">Input</th>
              <th className="pb-3 pr-4 text-right">Output</th>
              <th className="pb-3 pr-4 text-right">Cache R</th>
              <th className="pb-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map(session => (
              <tr
                key={session.key}
                className="border-b border-[var(--claw-border)]/50 hover:bg-[var(--claw-surface)] transition-colors"
              >
                <td className="py-3 pr-4">
                  <span className="font-medium text-[var(--claw-accent)]">{session.agentId}</span>
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-[var(--claw-text-dim)] max-w-[200px] truncate">
                  {session.key}
                </td>
                <td className="py-3 pr-4">
                  <span className="font-mono text-xs bg-[var(--claw-surface-2)] px-2 py-0.5 rounded">
                    {session.model.split('/').pop()}
                  </span>
                </td>
                <td className="py-3 pr-4 text-right font-mono">
                  {formatTokens(session.contextTokens)}
                </td>
                <td className="py-3 pr-4 text-right font-mono text-[var(--claw-blue)]">
                  {formatTokens(session.inputTokens)}
                </td>
                <td className="py-3 pr-4 text-right font-mono text-[var(--claw-green)]">
                  {formatTokens(session.outputTokens)}
                </td>
                <td className="py-3 pr-4 text-right font-mono text-[var(--claw-purple)]">
                  {formatTokens(session.cacheRead)}
                </td>
                <td className="py-3 text-right text-[var(--claw-text-dim)]">
                  {session.updatedAt ? timeAgo(session.updatedAt) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
