import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import path from 'node:path';
import { OpenClawReader } from './readers/openclaw.js';
import { createApiRouter } from './routes/api.js';

config(); // Load .env

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '127.0.0.1';
const OPENCLAW_DIR = (process.env.OPENCLAW_DIR || '~/.openclaw')
  .replace('~', process.env.HOME || '/root');

// Validate OpenClaw directory
const fs = require('node:fs');
if (!fs.existsSync(OPENCLAW_DIR)) {
  console.error(`❌ OpenClaw directory not found: ${OPENCLAW_DIR}`);
  console.error('Set OPENCLAW_DIR in .env or environment');
  process.exit(1);
}

console.log(`🦞 ClawBoard Server starting...`);
console.log(`📂 OpenClaw dir: ${OPENCLAW_DIR}`);

const reader = new OpenClawReader(OPENCLAW_DIR);
const app = express();

app.use(cors());
app.use(express.json());

// Basic auth middleware (optional)
const AUTH_USER = process.env.AUTH_USER;
const AUTH_PASS = process.env.AUTH_PASS;
if (AUTH_USER && AUTH_PASS && AUTH_PASS !== 'changeme') {
  app.use((req, res, next) => {
    // Skip auth for health check
    if (req.path === '/api/health') return next();

    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Basic ')) {
      res.setHeader('WWW-Authenticate', 'Basic realm="ClawBoard"');
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const [user, pass] = Buffer.from(auth.slice(6), 'base64').toString().split(':');
    if (user !== AUTH_USER || pass !== AUTH_PASS) {
      res.status(403).json({ error: 'Invalid credentials' });
      return;
    }
    next();
  });
}

// API routes
app.use('/api', createApiRouter(reader));

// Serve frontend in production
const uiDist = path.join(__dirname, '../../ui/dist');
if (fs.existsSync(uiDist)) {
  app.use(express.static(uiDist));
  app.get('*', (_req: express.Request, res: express.Response) => {
    res.sendFile(path.join(uiDist, 'index.html'));
  });
}

app.listen(PORT, HOST, () => {
  console.log(`✅ ClawBoard running at http://${HOST}:${PORT}`);
  console.log(`📊 API: http://${HOST}:${PORT}/api/agents`);
  console.log(`🔄 Flow: http://${HOST}:${PORT}/api/flow`);
});
