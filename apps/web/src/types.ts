export type AgentStatus = 'online' | 'offline' | 'busy' | 'typing';

export interface Agent {
  id: string;
  displayName: string;
  roleTitle: string;
  avatarPath: string;
  endpointUrl?: string;
  authToken?: string;
  systemPrompt: string;
  skills: string[];
  status: AgentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  agentId?: string;
}

export interface Conversation {
  id: string;
  agentId: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export type AppView = 'chat' | 'dungeon' | 'settings' | 'changelog';
