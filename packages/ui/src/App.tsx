import { useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import FlowPage from './components/flow/FlowPage';
import AgentsPage from './components/agents/AgentsPage';
import SessionsPage from './components/sessions/SessionsPage';
import HealthPage from './components/health/HealthPage';

export default function App() {
  const [page, setPage] = useState('flow');

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active={page} onNavigate={setPage} />
      <main className="flex-1 overflow-auto">
        {page === 'flow' && <FlowPage />}
        {page === 'agents' && <AgentsPage />}
        {page === 'sessions' && <SessionsPage />}
        {page === 'health' && <HealthPage />}
        {page === 'crons' && (
          <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
            ⏰ Crons — coming in v0.2
          </div>
        )}
        {page === 'settings' && (
          <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
            ⚙️ Settings — coming soon
          </div>
        )}
      </main>
    </div>
  );
}
