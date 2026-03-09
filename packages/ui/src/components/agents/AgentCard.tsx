import type { Agent } from '../../types';

interface AgentCardProps {
  agent: Agent;
  sessionCount: number;
}

export default function AgentCard({ agent, sessionCount }: AgentCardProps) {
  const memoryKB = Math.round(agent.memorySize / 1024);

  return (
    <div className="bg-[var(--claw-surface)] border border-[var(--claw-border)] rounded-xl p-5 hover:border-[var(--claw-accent)]/50 transition-all hover:shadow-lg hover:shadow-[var(--claw-accent)]/5 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{agent.emoji}</span>
          <div>
            <h3 className="font-semibold text-lg">{agent.name}</h3>
            <p className="text-xs text-[var(--claw-text-dim)]">{agent.role}</p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${
          agent.lastActivity
            ? 'bg-[var(--claw-green)]/10 text-[var(--claw-green)]'
            : 'bg-[var(--claw-text-dim)]/10 text-[var(--claw-text-dim)]'
        }`}>
          {agent.lastActivity || 'inactive'}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center">
          <div className="text-lg font-bold text-[var(--claw-blue)]">{sessionCount}</div>
          <div className="text-xs text-[var(--claw-text-dim)]">sessions</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-[var(--claw-purple)]">{agent.skills.length}</div>
          <div className="text-xs text-[var(--claw-text-dim)]">skills</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-[var(--claw-accent-2)]">{memoryKB}KB</div>
          <div className="text-xs text-[var(--claw-text-dim)]">memory</div>
        </div>
      </div>

      {/* Model */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--claw-text-dim)]">Model</span>
        <span className="font-mono bg-[var(--claw-surface-2)] px-2 py-0.5 rounded">
          {agent.model.split('/').pop() || agent.model}
        </span>
      </div>

      {/* Skills tags */}
      {agent.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {agent.skills.slice(0, 4).map(skill => (
            <span
              key={skill.name}
              className={`text-xs px-2 py-0.5 rounded-full ${
                skill.scope === 'global'
                  ? 'bg-[var(--claw-blue)]/10 text-[var(--claw-blue)]'
                  : 'bg-[var(--claw-purple)]/10 text-[var(--claw-purple)]'
              }`}
            >
              {skill.name}
            </span>
          ))}
          {agent.skills.length > 4 && (
            <span className="text-xs text-[var(--claw-text-dim)]">+{agent.skills.length - 4}</span>
          )}
        </div>
      )}
    </div>
  );
}
