# 🦞 ClawBoard

**Visual monitoring dashboard for OpenClaw AI agent systems.**

Real-time visualization of agent flows, sessions, tools, skills, and system health — designed for operators who want to **see** how their multi-agent system works.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Status: Alpha](https://img.shields.io/badge/Status-Alpha-orange.svg)

## ✨ Features

### 🔄 Flow Visualization
- Interactive flow diagrams showing how requests move through the system
- User → Channel → Gateway → Agent → Tools/Skills → Response
- Real-time animation of active sessions

### 🤖 Agent Overview
- All agents with roles, models, memory size, last activity
- Per-agent tools, skills, and configuration at a glance
- Session history with token usage breakdown

### 📊 Session Monitor
- Active sessions with context utilization bars
- Token usage: input / output / cache read / cache write
- Model distribution and cost estimation

### ⏰ Cron Dashboard
- All scheduled jobs with status (enabled/disabled)
- Run history and next execution time
- Quick enable/disable toggle

### 💚 System Health
- Server metrics: RAM, CPU, disk, uptime
- Gateway status and version
- Agent heartbeat monitoring

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/GlyzinArtur/clawboard.git
cd clawboard

# Install dependencies
npm install

# Configure (point to your OpenClaw data directory)
cp .env.example .env
# Edit .env: OPENCLAW_DIR=~/.openclaw

# Start development
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🏗️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | React 19 + TypeScript | Component-based, type-safe UI |
| **Bundler** | Vite | Fast HMR, modern builds |
| **Flow Diagrams** | React Flow | Interactive node-based diagrams |
| **Styling** | Tailwind CSS 4 | Rapid, consistent styling |
| **Charts** | Recharts | Lightweight data visualization |
| **Backend** | Node.js + Express | Reads OpenClaw filesystem |
| **Real-time** | WebSocket | Live session & health updates |
| **Auth** | Basic Auth / Token | Simple, secure access |

## 📁 Project Structure

```
clawboard/
├── packages/
│   ├── server/          # Express backend (API + WebSocket)
│   │   ├── src/
│   │   │   ├── routes/  # REST API endpoints
│   │   │   ├── readers/ # OpenClaw filesystem readers
│   │   │   ├── ws/      # WebSocket handlers
│   │   │   └── index.ts
│   │   └── package.json
│   └── ui/              # React frontend
│       ├── src/
│       │   ├── components/
│       │   │   ├── flow/     # Flow diagram components
│       │   │   ├── agents/   # Agent cards & details
│       │   │   ├── sessions/ # Session monitor
│       │   │   ├── crons/    # Cron dashboard
│       │   │   ├── health/   # System health
│       │   │   └── layout/   # Shell, nav, sidebar
│       │   ├── hooks/        # Custom React hooks
│       │   ├── stores/       # State management
│       │   ├── types/        # TypeScript types
│       │   └── App.tsx
│       └── package.json
├── package.json          # Workspace root
├── .env.example
└── README.md
```

## 🔧 Configuration

ClawBoard reads data directly from the OpenClaw filesystem:

| Source | Data |
|--------|------|
| `openclaw.json` | Agent configs, models, channels |
| `agents/*/sessions/sessions.json` | Session data, token usage |
| `workspace-*/IDENTITY.md` | Agent emoji, name, role |
| `workspace-*/SOUL.md` | Agent personality & mission |
| `workspace-*/MEMORY.md` | Long-term memory |
| `workspace-*/memory/*.md` | Daily notes |
| `skills/*/SKILL.md` | Global skills |
| `workspace-*/skills/*/SKILL.md` | Agent-specific skills |

## 🗺️ Roadmap

- [x] Project setup & architecture
- [ ] v0.1 — Agent overview + system health
- [ ] v0.2 — Flow visualization (React Flow)
- [ ] v0.3 — Session monitor with real-time updates
- [ ] v0.4 — Cron dashboard
- [ ] v0.5 — Skills & tools browser
- [ ] v0.6 — Interactive configuration editor
- [ ] v1.0 — Stable release with auth & deployment

## 🤝 Contributing

Contributions welcome! Please open an issue first to discuss what you'd like to change.

## 📄 License

[MIT](LICENSE) — use it, fork it, build on it.

---

Built with 🦞 for the [OpenClaw](https://github.com/openclaw/openclaw) community.
