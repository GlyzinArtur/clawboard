import { Activity, Bot, GitBranch, Clock, Heart, Settings } from 'lucide-react';

interface SidebarProps {
  active: string;
  onNavigate: (page: string) => void;
}

const navItems = [
  { id: 'flow', icon: GitBranch, label: 'Flow' },
  { id: 'agents', icon: Bot, label: 'Agents' },
  { id: 'sessions', icon: Activity, label: 'Sessions' },
  { id: 'crons', icon: Clock, label: 'Crons' },
  { id: 'health', icon: Heart, label: 'Health' },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="w-16 lg:w-56 bg-[var(--claw-surface)] border-r border-[var(--claw-border)] flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-4 border-b border-[var(--claw-border)]">
        <span className="text-2xl">🦞</span>
        <span className="hidden lg:inline ml-2 font-bold text-lg">ClawBoard</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center justify-center lg:justify-start px-4 py-3 transition-colors
              ${active === item.id
                ? 'bg-[var(--claw-accent)]/10 text-[var(--claw-accent)] border-r-2 border-[var(--claw-accent)]'
                : 'text-[var(--claw-text-dim)] hover:text-[var(--claw-text)] hover:bg-[var(--claw-surface-2)]'
              }`}
          >
            <item.icon size={20} />
            <span className="hidden lg:inline ml-3 text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--claw-border)]">
        <button
          onClick={() => onNavigate('settings')}
          className="w-full flex items-center justify-center lg:justify-start text-[var(--claw-text-dim)] hover:text-[var(--claw-text)] transition-colors"
        >
          <Settings size={18} />
          <span className="hidden lg:inline ml-3 text-xs">v0.1.0</span>
        </button>
      </div>
    </aside>
  );
}
