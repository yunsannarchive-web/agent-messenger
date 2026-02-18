import { Router } from 'express';
import {
  loadConversation,
  loadAgents,
  appendMessage,
  clearConversation,
  getAgent,
  updateAgentStatus,
} from '../services/store.js';
import { sendToAgent } from '../services/agentProxy.js';

const router = Router();

// GET /api/conversations/counts  (message count per agent)
router.get('/counts', (_req, res) => {
  const agents = loadAgents();
  const counts: Record<string, number> = {};
  agents.forEach(agent => {
    const conv = loadConversation(agent.id);
    counts[agent.id] = conv.messages.length;
  });
  return res.json(counts);
});

// GET /api/conversations?agentId=xxx
router.get('/', (req, res) => {
  const agentId = req.query.agentId as string;
  if (!agentId) return res.status(400).json({ error: 'agentId required' });
  return res.json(loadConversation(agentId));
});

// DELETE /api/conversations?agentId=xxx  (clear history)
router.delete('/', (req, res) => {
  const agentId = req.query.agentId as string;
  if (!agentId) return res.status(400).json({ error: 'agentId required' });
  clearConversation(agentId);
  return res.json({ ok: true });
});

// POST /api/conversations/message  (send a message)
router.post('/message', async (req, res) => {
  const { agentId, content } = req.body as { agentId: string; content: string };
  if (!agentId || !content) return res.status(400).json({ error: 'agentId and content required' });

  const agent = getAgent(agentId);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });

  // Save user message
  appendMessage(agentId, { role: 'user', content });

  // Mark agent as typing
  updateAgentStatus(agentId, 'typing');

  try {
    const conv = loadConversation(agentId);
    const chatReq = {
      conversationId: conv.id,
      messages: conv.messages.map(m => ({ role: m.role, content: m.content })),
    };

    const result = await sendToAgent(agent, chatReq);

    // Save assistant reply
    const assistantMsg = appendMessage(agentId, {
      role: 'assistant',
      content: result.reply,
      agentId,
    });

    updateAgentStatus(agentId, 'online');

    return res.json({
      message: assistantMsg,
      latencyMs: result.latencyMs,
      usage: result.usage,
    });
  } catch (err) {
    updateAgentStatus(agentId, 'offline');
    return res.status(502).json({ error: String(err) });
  }
});

// POST /api/conversations/broadcast  (send to multiple agents)
router.post('/broadcast', async (req, res) => {
  const { agentIds, content } = req.body as { agentIds: string[]; content: string };
  if (!agentIds?.length || !content) return res.status(400).json({ error: 'agentIds and content required' });

  const results = await Promise.allSettled(
    agentIds.map(async agentId => {
      const agent = getAgent(agentId);
      if (!agent) throw new Error(`Agent ${agentId} not found`);

      appendMessage(agentId, { role: 'user', content });
      updateAgentStatus(agentId, 'typing');

      const conv = loadConversation(agentId);
      const result = await sendToAgent(agent, {
        conversationId: conv.id,
        messages: conv.messages.map(m => ({ role: m.role, content: m.content })),
      });

      const msg = appendMessage(agentId, { role: 'assistant', content: result.reply, agentId });
      updateAgentStatus(agentId, 'online');
      return { agentId, agent: agent.displayName, message: msg };
    })
  );

  const responses = results.map((r, i) =>
    r.status === 'fulfilled'
      ? r.value
      : { agentId: agentIds[i], error: String((r as PromiseRejectedResult).reason) }
  );

  return res.json({ responses });
});

export default router;
