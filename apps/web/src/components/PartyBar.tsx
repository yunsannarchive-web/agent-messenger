import { useState, useEffect } from 'react';
import type { Agent } from '../types';
import { AgentAvatar } from './AgentAvatar';
import { api } from '../api/client';

function relativeTime(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

interface Props {
  agents: Agent[];
  activeAgentId: string | null;
  onSelect: (id: string) => void;
  onBroadcastSent: () => void;
}

export function PartyBar({ agents, activeAgentId, onSelect, onBroadcastSent }: Props) {
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [sending, setSending] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchCounts = () => api.getMessageCounts().then(setCounts).catch(() => {});
    fetchCounts();
    const interval = setInterval(fetchCounts, 10_000);
    return () => clearInterval(interval);
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const sendBroadcast = async () => {
    if (!broadcastMsg.trim() || selectedIds.size === 0) return;
    setSending(true);
    try {
      await api.broadcast([...selectedIds], broadcastMsg.trim());
      setBroadcastMsg('');
      setSelectedIds(new Set());
      setShowBroadcast(false);
      onBroadcastSent();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="party-bar">
      <div className="party-bar-inner">
        <div className="party-label pixel-text">PARTY</div>

        <div className="party-slots">
          {agents.slice(0, 6).map(agent => (
            <button
              key={agent.id}
              className={`party-slot ${activeAgentId === agent.id ? 'active' : ''} ${broadcasting && selectedIds.has(agent.id) ? 'selected' : ''}`}
              onClick={() => broadcasting ? toggleSelect(agent.id) : onSelect(agent.id)}
              title={`${agent.displayName} — ${agent.status}`}
            >
              <AgentAvatar agent={agent} size={44} showStatus />
              <div className="party-slot-name">{agent.displayName.split(' ')[0]}</div>
              <div className="party-slot-time">{relativeTime(agent.updatedAt)}</div>
              {counts[agent.id] > 0 && (
                <div className="party-slot-count">{counts[agent.id]}</div>
              )}
              {broadcasting && selectedIds.has(agent.id) && (
                <div className="party-check">✓</div>
              )}
            </button>
          ))}
        </div>

        <div className="party-actions">
          <button
            className={`broadcast-toggle ${broadcasting ? 'active' : ''}`}
            onClick={() => { setBroadcasting(s => !s); setShowBroadcast(s => !s); setSelectedIds(new Set()); }}
            title="Broadcast to multiple agents"
          >
            📡
          </button>
        </div>
      </div>

      {showBroadcast && (
        <div className="broadcast-panel">
          <div className="broadcast-hint">
            Select agents above, then broadcast a message to all selected:
          </div>
          <div className="broadcast-row">
            <input
              className="form-input broadcast-input"
              placeholder="Broadcast message..."
              value={broadcastMsg}
              onChange={e => setBroadcastMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendBroadcast()}
            />
            <button
              className="send-btn"
              onClick={sendBroadcast}
              disabled={sending || selectedIds.size === 0 || !broadcastMsg.trim()}
            >
              {sending ? '…' : '▶'}
            </button>
          </div>
          {selectedIds.size > 0 && (
            <div className="broadcast-selected">
              Targeting: {agents.filter(a => selectedIds.has(a.id)).map(a => a.displayName).join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
