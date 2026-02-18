import { useState, useEffect } from 'react';
import type { Agent } from '../types';
import { AgentAvatar } from './AgentAvatar';
import { api } from '../api/client';

interface Props {
  agents: Agent[];
  activeAgentId: string | null;
  onSelect: (id: string) => void;
  onAgentsChange: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  online: 'ONLINE',
  offline: 'OFFLINE',
  busy: 'BUSY',
  typing: 'TYPING...',
};

export function Sidebar({ agents, activeAgentId, onSelect, onAgentsChange }: Props) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newAgent, setNewAgent] = useState({ displayName: '', roleTitle: '', endpointUrl: '' });
  const [saving, setSaving] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchCounts = () => api.getMessageCounts().then(setCounts).catch(() => {});
    fetchCounts();
    const interval = setInterval(fetchCounts, 10_000);
    return () => clearInterval(interval);
  }, []);

  const filtered = agents.filter(a =>
    a.displayName.toLowerCase().includes(search.toLowerCase()) ||
    a.roleTitle.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newAgent.displayName) return;
    setSaving(true);
    try {
      await api.createAgent({
        displayName: newAgent.displayName,
        roleTitle: newAgent.roleTitle || 'Assistant',
        endpointUrl: newAgent.endpointUrl || undefined,
        avatarPath: '/avatars/default.png',
        systemPrompt: 'You are a helpful assistant.',
        skills: [],
        status: 'offline',
      });
      setNewAgent({ displayName: '', roleTitle: '', endpointUrl: '' });
      setShowAdd(false);
      onAgentsChange();
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="pixel-text" style={{ fontSize: 10, color: '#60a5fa' }}>◈ PARTY</span>
        <button className="icon-btn" onClick={() => setShowAdd(s => !s)} title="Add Agent">＋</button>
      </div>

      <div className="search-wrap">
        <input
          className="search-input"
          placeholder="Search agents..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {showAdd && (
        <div className="add-agent-form">
          <input
            placeholder="Name *"
            value={newAgent.displayName}
            onChange={e => setNewAgent(s => ({ ...s, displayName: e.target.value }))}
            className="form-input"
          />
          <input
            placeholder="Role (e.g. Planner)"
            value={newAgent.roleTitle}
            onChange={e => setNewAgent(s => ({ ...s, roleTitle: e.target.value }))}
            className="form-input"
          />
          <input
            placeholder="Endpoint URL (optional)"
            value={newAgent.endpointUrl}
            onChange={e => setNewAgent(s => ({ ...s, endpointUrl: e.target.value }))}
            className="form-input"
          />
          <button className="btn-primary" onClick={handleAdd} disabled={saving}>
            {saving ? 'ADDING...' : 'ADD AGENT'}
          </button>
        </div>
      )}

      <ul className="agent-list">
        {filtered.map(agent => (
          <li
            key={agent.id}
            className={`agent-item ${activeAgentId === agent.id ? 'active' : ''}`}
            onClick={() => onSelect(agent.id)}
          >
            <AgentAvatar agent={agent} size={36} />
            <div className="agent-info">
              <div className="agent-name">{agent.displayName}</div>
              <div className="agent-role">{agent.roleTitle}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <div className={`status-badge status-${agent.status}`}>
                {STATUS_LABEL[agent.status] || 'OFFLINE'}
              </div>
              {counts[agent.id] > 0 && (
                <div className="msg-count-badge">{counts[agent.id]}</div>
              )}
            </div>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="agent-empty">No agents found</li>
        )}
      </ul>
    </aside>
  );
}
