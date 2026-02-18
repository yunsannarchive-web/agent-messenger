import { Router } from 'express';
import { loadAgents, upsertAgent, deleteAgent, getAgent } from '../services/store.js';

const router = Router();

// GET /api/agents
router.get('/', (_req, res) => {
  res.json(loadAgents());
});

// GET /api/agents/:id
router.get('/:id', (req, res) => {
  const agent = getAgent(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });
  return res.json(agent);
});

// POST /api/agents (create or update)
router.post('/', (req, res) => {
  const agent = upsertAgent(req.body);
  res.status(201).json(agent);
});

// PATCH /api/agents/:id
router.patch('/:id', (req, res) => {
  const existing = getAgent(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Agent not found' });
  const updated = upsertAgent({ ...req.body, id: req.params.id });
  return res.json(updated);
});

// DELETE /api/agents/:id
router.delete('/:id', (req, res) => {
  const ok = deleteAgent(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Agent not found' });
  return res.json({ ok: true });
});

export default router;
