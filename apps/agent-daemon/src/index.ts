import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const CONFIG_FILE = path.resolve(process.cwd(), 'agent-daemon.config.json');

interface Config {
  name: string;
  role: string;
  version: string;
  port: number;
  authToken: string;
  mode: 'mock' | 'claude';
  anthropicApiKey: string;
  systemPrompt: string;
}

function loadConfig(): Config {
  if (!fs.existsSync(CONFIG_FILE)) {
    console.warn('[daemon] No config file found, using defaults');
    return {
      name: 'Agent Daemon',
      role: 'Assistant',
      version: '1.0.0',
      port: 4001,
      authToken: '',
      mode: 'mock',
      anthropicApiKey: '',
      systemPrompt: 'You are a helpful assistant.',
    };
  }
  return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
}

const config = loadConfig();
const app = express();

app.use(cors());
app.use(express.json());

// ─── Auth middleware ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
  if (!config.authToken) return next();
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${config.authToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
});

// ─── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ ok: true, name: config.name, role: config.role, version: config.version });
});

// ─── Chat ──────────────────────────────────────────────────────────────────────
app.post('/chat', async (req, res) => {
  const start = Date.now();
  const { messages } = req.body as {
    conversationId: string;
    messages: { role: string; content: string }[];
  };

  if (config.mode === 'claude' && config.anthropicApiKey) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': config.anthropicApiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 1024,
          system: config.systemPrompt,
          messages: messages.filter(m => m.role !== 'system'),
        }),
      });

      if (!response.ok) throw new Error(`Anthropic API error: ${response.status}`);
      const data = await response.json() as { content: { text: string }[]; usage: { input_tokens: number; output_tokens: number } };
      const reply = data.content[0]?.text || '';

      return res.json({
        reply,
        latencyMs: Date.now() - start,
        usage: { inputTokens: data.usage?.input_tokens, outputTokens: data.usage?.output_tokens },
      });
    } catch (err) {
      return res.status(500).json({ error: String(err) });
    }
  }

  // Mock mode
  await new Promise(r => setTimeout(r, 400 + Math.random() * 600));
  const lastMsg = [...messages].reverse().find(m => m.role === 'user');
  const reply = `[${config.name}] I received: "${lastMsg?.content?.slice(0, 80) ?? ''}". This is a mock response — wire me to a real Claude API key to get real answers!`;

  return res.json({ reply, latencyMs: Date.now() - start });
});

app.listen(config.port, () => {
  console.log(`\n🟡 Agent Daemon "${config.name}" running at http://localhost:${config.port}`);
  console.log(`   Mode: ${config.mode} | Auth: ${config.authToken ? 'enabled' : 'disabled'}\n`);
});
