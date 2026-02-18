import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { Agent, Conversation, Message } from '../types.js';

const DATA_DIR = path.resolve(process.cwd(), '../../data');
const AGENTS_FILE = path.join(DATA_DIR, 'agents.json');
const CONVERSATIONS_DIR = path.join(DATA_DIR, 'conversations');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CONVERSATIONS_DIR)) fs.mkdirSync(CONVERSATIONS_DIR, { recursive: true });
}

// ─── Agents ───────────────────────────────────────────────────────────────────

export function loadAgents(): Agent[] {
  ensureDirs();
  if (!fs.existsSync(AGENTS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(AGENTS_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

export function saveAgents(agents: Agent[]): void {
  ensureDirs();
  fs.writeFileSync(AGENTS_FILE, JSON.stringify(agents, null, 2));
}

export function getAgent(id: string): Agent | undefined {
  return loadAgents().find(a => a.id === id);
}

export function upsertAgent(data: Partial<Agent> & { id?: string }): Agent {
  const agents = loadAgents();
  const now = new Date().toISOString();
  const idx = agents.findIndex(a => a.id === data.id);
  if (idx !== -1) {
    agents[idx] = { ...agents[idx], ...data, updatedAt: now };
    saveAgents(agents);
    return agents[idx];
  }
  const agent: Agent = {
    id: data.id || uuidv4(),
    displayName: data.displayName || 'Agent',
    roleTitle: data.roleTitle || 'Assistant',
    avatarPath: data.avatarPath || '/avatars/default.png',
    endpointUrl: data.endpointUrl,
    authToken: data.authToken,
    systemPrompt: data.systemPrompt || 'You are a helpful assistant.',
    skills: data.skills || [],
    status: data.status || 'offline',
    createdAt: now,
    updatedAt: now,
  };
  agents.push(agent);
  saveAgents(agents);
  return agent;
}

export function deleteAgent(id: string): boolean {
  const agents = loadAgents();
  const filtered = agents.filter(a => a.id !== id);
  if (filtered.length === agents.length) return false;
  saveAgents(filtered);
  return true;
}

export function updateAgentStatus(id: string, status: Agent['status']): void {
  const agents = loadAgents();
  const idx = agents.findIndex(a => a.id === id);
  if (idx !== -1) {
    agents[idx].status = status;
    agents[idx].updatedAt = new Date().toISOString();
    saveAgents(agents);
  }
}

// ─── Conversations ─────────────────────────────────────────────────────────────

function convFile(agentId: string): string {
  ensureDirs();
  return path.join(CONVERSATIONS_DIR, `${agentId}.json`);
}

export function loadConversation(agentId: string): Conversation {
  const file = convFile(agentId);
  if (!fs.existsSync(file)) {
    return {
      id: uuidv4(),
      agentId,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return {
      id: uuidv4(),
      agentId,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export function saveConversation(conv: Conversation): void {
  ensureDirs();
  fs.writeFileSync(convFile(conv.agentId), JSON.stringify(conv, null, 2));
}

export function appendMessage(agentId: string, message: Omit<Message, 'id' | 'timestamp'>): Message {
  const conv = loadConversation(agentId);
  const msg: Message = {
    ...message,
    id: uuidv4(),
    timestamp: new Date().toISOString(),
  };
  conv.messages.push(msg);
  conv.updatedAt = new Date().toISOString();
  saveConversation(conv);
  return msg;
}

export function clearConversation(agentId: string): void {
  const conv = loadConversation(agentId);
  conv.messages = [];
  conv.updatedAt = new Date().toISOString();
  saveConversation(conv);
}
