import type { Agent, AgentChatRequest, AgentChatResponse } from '../types.js';
import { demoChat } from './demoAgent.js';

export async function sendToAgent(
  agent: Agent,
  req: AgentChatRequest
): Promise<AgentChatResponse> {
  // No endpoint configured → use demo
  if (!agent.endpointUrl) {
    return demoChat(agent.id, req);
  }

  const url = `${agent.endpointUrl.replace(/\/$/, '')}/chat`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (agent.authToken) headers['Authorization'] = `Bearer ${agent.authToken}`;

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`Agent ${agent.displayName} returned ${response.status}: ${await response.text()}`);
  }

  return response.json() as Promise<AgentChatResponse>;
}

export async function checkAgentHealth(agent: Agent): Promise<boolean> {
  if (!agent.endpointUrl) return true; // demo agents are always "online"
  try {
    const url = `${agent.endpointUrl.replace(/\/$/, '')}/health`;
    const headers: Record<string, string> = {};
    if (agent.authToken) headers['Authorization'] = `Bearer ${agent.authToken}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(5_000) });
    return res.ok;
  } catch {
    return false;
  }
}
