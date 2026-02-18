import type { Agent, Conversation, Message } from '../types';

const DEFAULT_HUB = '/api';

export function getHubBase(): string {
  const stored = localStorage.getItem('hubUrl');
  if (stored) return `${stored.replace(/\/$/, '')}/api`;
  return DEFAULT_HUB;
}

export function setHubUrl(url: string) {
  if (!url.trim()) {
    localStorage.removeItem('hubUrl');
  } else {
    localStorage.setItem('hubUrl', url.trim());
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${getHubBase()}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Agents
  getAgents: () => request<Agent[]>('/agents'),
  createAgent: (data: Partial<Agent>) =>
    request<Agent>('/agents', { method: 'POST', body: JSON.stringify(data) }),
  updateAgent: (id: string, data: Partial<Agent>) =>
    request<Agent>(`/agents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteAgent: (id: string) =>
    request<{ ok: boolean }>(`/agents/${id}`, { method: 'DELETE' }),

  // Message counts
  getMessageCounts: () => request<Record<string, number>>('/conversations/counts'),

  // Conversations
  getConversation: (agentId: string) =>
    request<Conversation>(`/conversations?agentId=${agentId}`),
  clearConversation: (agentId: string) =>
    request<{ ok: boolean }>(`/conversations?agentId=${agentId}`, { method: 'DELETE' }),
  sendMessage: (agentId: string, content: string) =>
    request<{ message: Message; latencyMs?: number }>('/conversations/message', {
      method: 'POST',
      body: JSON.stringify({ agentId, content }),
    }),
  broadcast: (agentIds: string[], content: string) =>
    request<{ responses: { agentId: string; agent?: string; message?: Message; error?: string }[] }>(
      '/conversations/broadcast',
      { method: 'POST', body: JSON.stringify({ agentIds, content }) }
    ),
};
