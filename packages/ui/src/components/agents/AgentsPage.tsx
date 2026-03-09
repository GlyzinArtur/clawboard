import { useApi } from '../../hooks/useApi';
import type { Agent, Session } from '../../types';
import AgentCard from './AgentCard';
import { Bot } from 'lucide-react';

export default function AgentsPage() {
  const { data: agentsData, loading: loadingAgents } = useApi<{ agents: Agent[] }>('/agents', 30000);
  const { data: sessionsData } = useApi<{ sessions: Session[] }>('/sessions', 30000);

  const agents = agentsData?.agents || [];
  const sessions = sessionsData?.sessions || [];

  if (loadingAgents) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
        <Bot className="animate-pulse mr-2" size={24} />
        Loading agents...
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <Bot size={28} />
          Agents
          <span className="text-sm font-normal text-[var(--claw-text-dim)]">({agents.length})</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {agents.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            sessionCount={sessions.filter(s => s.agentId === agent.id).length}
          />
        ))}
      </div>
    </div>
  );
}
