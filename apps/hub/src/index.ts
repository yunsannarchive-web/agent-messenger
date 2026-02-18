import express from 'express';
import cors from 'cors';
import { loadAgents, upsertAgent } from './services/store.js';
import { registerDemoPersona } from './services/demoAgent.js';
import { startHealthPoller } from './services/healthPoller.js';
import agentsRouter from './routes/agents.js';
import conversationsRouter from './routes/conversations.js';
import healthRouter from './routes/health.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/agents', agentsRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/health', healthRouter);

// ─── Seed demo agents on first run ────────────────────────────────────────────
function seedDemoAgents() {
  const existing = loadAgents();
  if (existing.length > 0) {
    // Register personas for existing demo agents
    existing.forEach(agent => {
      const persona = agent.displayName.toLowerCase().includes('ops')
        ? 'ops'
        : agent.displayName.toLowerCase().includes('maker')
        ? 'maker'
        : 'qa';
      registerDemoPersona(agent.id, persona as 'ops' | 'maker' | 'qa');
    });
    return;
  }

  console.log('[seed] No agents found — seeding 3 demo agents...');

  const demos: Array<{ name: string; role: string; persona: 'ops' | 'maker' | 'qa'; prompt: string; skills: string[] }> = [
    {
      name: 'Ops Bot',
      role: 'Operations & Coordination',
      persona: 'ops',
      prompt: 'You are Ops Bot, a terse, efficient operations coordinator. Use bullet points. Be concise.',
      skills: ['monitoring', 'routing', 'status-check', 'coordination'],
    },
    {
      name: 'Maker Bot',
      role: 'Builder & Planner',
      persona: 'maker',
      prompt: 'You are Maker Bot, an enthusiastic builder. You love creating plans, tasks, and architectures.',
      skills: ['planning', 'task-breakdown', 'architecture', 'prototyping'],
    },
    {
      name: 'QA Bot',
      role: 'Quality Assurance',
      persona: 'qa',
      prompt: 'You are QA Bot, a skeptical quality engineer. Always look for failure modes and edge cases.',
      skills: ['testing', 'edge-cases', 'risk-analysis', 'review'],
    },
  ];

  demos.forEach((d, i) => {
    const agent = upsertAgent({
      displayName: d.name,
      roleTitle: d.role,
      avatarPath: `/avatars/agent-${i + 1}.png`,
      systemPrompt: d.prompt,
      skills: d.skills,
      status: 'online',
    });
    registerDemoPersona(agent.id, d.persona);
    console.log(`[seed] Created ${d.name} (${agent.id})`);
  });
}

seedDemoAgents();
startHealthPoller();

app.listen(PORT, () => {
  console.log(`\n🟢 Hub server running at http://localhost:${PORT}`);
  console.log(`   API: http://localhost:${PORT}/api/health\n`);
});
