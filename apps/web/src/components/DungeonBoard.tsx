import { useState, useEffect } from 'react';
import type { Agent } from '../types';
import { AgentAvatar } from './AgentAvatar';
import { api } from '../api/client';

interface Props {
  agents: Agent[];
  onSelect: (id: string) => void;
}

// Fixed room positions on the dungeon grid (col, row) — zero indexed
const POSITIONS: [number, number][] = [
  [1, 1],
  [5, 2],
  [3, 4],
  [7, 1],
  [2, 6],
  [6, 5],
];

const COLS = 10;
const ROWS = 8;
const CELL = 72;

const STATUS_GLOW: Record<string, string> = {
  online: '#4ade80',
  busy: '#f59e0b',
  typing: '#60a5fa',
  offline: 'transparent',
};

const REVEAL_RADIUS = 2.8; // cells revealed around each online agent

function getFogOpacity(col: number, row: number, agents: Agent[]): number {
  let minDist = Infinity;
  agents.slice(0, 6).forEach((agent, i) => {
    if (agent.status === 'offline') return;
    const [ac, ar] = POSITIONS[i] ?? [0, 0];
    const dist = Math.sqrt((col - ac) ** 2 + (row - ar) ** 2);
    if (dist < minDist) minDist = dist;
  });
  if (minDist <= REVEAL_RADIUS - 1) return 0;
  if (minDist <= REVEAL_RADIUS) return 0.45;
  if (minDist <= REVEAL_RADIUS + 1) return 0.7;
  return 0.88;
}

export function DungeonBoard({ agents, onSelect }: Props) {
  const [lastMessages, setLastMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchMessages = async () => {
      const entries = await Promise.allSettled(
        agents.map(async agent => {
          const conv = await api.getConversation(agent.id);
          const last = [...conv.messages].reverse().find(m => m.role === 'assistant');
          return { id: agent.id, text: last?.content ?? '' };
        })
      );
      const map: Record<string, string> = {};
      entries.forEach(r => {
        if (r.status === 'fulfilled' && r.value.text) map[r.value.id] = r.value.text;
      });
      setLastMessages(map);
    };

    if (agents.length > 0) fetchMessages();
    const interval = setInterval(fetchMessages, 10_000);
    return () => clearInterval(interval);
  }, [agents]);

  return (
    <div className="dungeon-wrap">
      <div className="dungeon-title pixel-text">⚔ DUNGEON BOARD ⚔</div>
      <div
        className="dungeon-grid"
        style={{
          width: COLS * CELL,
          height: ROWS * CELL,
          position: 'relative',
        }}
      >
        {/* Grid lines + fog overlay */}
        {Array.from({ length: COLS }).map((_, c) =>
          Array.from({ length: ROWS }).map((_, r) => {
            const fog = getFogOpacity(c, r, agents);
            return (
              <div
                key={`${c}-${r}`}
                className="dungeon-cell"
                style={{ left: c * CELL, top: r * CELL, width: CELL, height: CELL }}
              >
                {fog > 0 && (
                  <div
                    className="fog-cell"
                    style={{ opacity: fog }}
                  />
                )}
              </div>
            );
          })
        )}

        {/* Agents */}
        {agents.slice(0, 6).map((agent, i) => {
          const [col, row] = POSITIONS[i] ?? [i, 0];
          const glow = STATUS_GLOW[agent.status] || 'transparent';
          const isOffline = agent.status === 'offline';

          return (
            <button
              key={agent.id}
              className={`dungeon-agent ${isOffline ? 'dungeon-offline' : ''}`}
              style={{
                position: 'absolute',
                left: col * CELL + CELL / 2 - 30,
                top: row * CELL + CELL / 2 - 40,
                boxShadow: glow !== 'transparent' ? `0 0 16px ${glow}, 0 0 32px ${glow}40` : undefined,
              }}
              onClick={() => onSelect(agent.id)}
              title={`${agent.displayName} (${agent.status})`}
            >
              {lastMessages[agent.id] && (
                <div className="speech-bubble">
                  {lastMessages[agent.id].slice(0, 60)}{lastMessages[agent.id].length > 60 ? '…' : ''}
                </div>
              )}
              {agent.status === 'typing' && (
                <div className="speech-bubble speech-bubble-typing">
                  <span /><span /><span />
                </div>
              )}
              <div className={`dungeon-sprite ${agent.status === 'typing' ? 'pulse' : agent.status === 'online' ? 'idle-bob' : ''}`}>
                <AgentAvatar agent={agent} size={48} showStatus={false} />
              </div>
              <div className="dungeon-name pixel-text">{agent.displayName.split(' ')[0]}</div>
              <div className={`dungeon-status-dot dungeon-dot-${agent.status}`} />
            </button>
          );
        })}
      </div>
      <p className="dungeon-hint">Click an agent to open their chat</p>
    </div>
  );
}
