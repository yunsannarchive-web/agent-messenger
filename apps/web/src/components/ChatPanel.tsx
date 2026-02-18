import { useRef, useEffect, useState } from 'react';
import type { Agent } from '../types';
import { useConversation } from '../hooks/useConversation';
import { MessageBubble, TypingIndicator } from './MessageBubble';
import { AgentAvatar } from './AgentAvatar';
import { playSendSound, playReceiveSound, playTypingSound } from '../api/sounds';
import { requestPermission, notifyReply } from '../api/notifications';

interface Props {
  agent: Agent | null;
}

const QUICK_COMMANDS = ['/status', '/reset', '/help'];

export function ChatPanel({ agent }: Props) {
  const { messages, sending, error, sendMessage, clearHistory } = useConversation(agent?.id ?? null);
  const [input, setInput] = useState('');
  const [showCmds, setShowCmds] = useState(false);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredMessages = search.trim()
    ? messages.filter(m => m.content.toLowerCase().includes(search.toLowerCase()))
    : messages;

  useEffect(() => { requestPermission(); }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async () => {
    const val = input.trim();
    if (!val || !agent || sending) return;

    // Client-side quick commands
    if (val === '/reset') {
      await clearHistory();
      setInput('');
      return;
    }

    setInput('');
    playSendSound();
    const reply = await sendMessage(val);
    if (reply !== null) {
      playReceiveSound();
      if (agent) notifyReply(agent.displayName, reply);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === '/' && input === '') {
      setShowCmds(true);
    } else {
      setShowCmds(false);
    }
  };

  if (!agent) {
    return (
      <div className="chat-panel chat-empty">
        <div className="empty-state">
          <div className="pixel-text" style={{ fontSize: 14, color: '#374151' }}>◈◈◈</div>
          <p>Select an agent to begin</p>
          <p style={{ fontSize: 12, color: '#4b5563' }}>Choose from the party on the left or below</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-panel">
      {/* Agent Header */}
      <div className="chat-header">
        <AgentAvatar agent={agent} size={32} />
        <div className="chat-header-info">
          <div className="chat-agent-name">{agent.displayName}</div>
          <div className="chat-agent-role">{agent.roleTitle}</div>
        </div>
        <div className="chat-header-actions">
          {agent.skills.length > 0 && (
            <div className="skills-wrap">
              {agent.skills.slice(0, 3).map(s => (
                <span key={s} className="skill-tag">{s}</span>
              ))}
            </div>
          )}
          <button
            className={`icon-btn ${showSearch ? 'active-icon' : ''}`}
            onClick={() => { setShowSearch(s => !s); setSearch(''); setTimeout(() => searchRef.current?.focus(), 50); }}
            title="Search messages"
          >🔍</button>
          <button className="icon-btn danger" onClick={clearHistory} title="Clear history">⌫</button>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="chat-search-bar">
          <input
            ref={searchRef}
            className="search-input"
            placeholder="Search messages…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Escape' && (setShowSearch(false), setSearch(''))}
          />
          {search && (
            <span className="search-count">
              {filteredMessages.length} result{filteredMessages.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="messages-area">
        {messages.length === 0 && !sending && (
          <div className="no-messages">
            <p>No messages yet. Say hello to {agent.displayName}!</p>
          </div>
        )}
        {filteredMessages.map(msg => (
          <MessageBubble key={msg.id} message={msg} agentName={agent.displayName} highlight={search} />
        ))}
        {sending && <TypingIndicator agentName={agent.displayName} />}
        {error && (
          <div className="error-msg">
            ⚠ {error}
            <button className="retry-btn" onClick={async () => { const r = await sendMessage(input || 'retry'); if (r !== null) { playReceiveSound(); if (agent) notifyReply(agent.displayName, r); } }}>Retry</button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        {showCmds && (
          <div className="cmd-palette">
            {QUICK_COMMANDS.map(cmd => (
              <button
                key={cmd}
                className="cmd-item"
                onClick={() => { setInput(cmd); setShowCmds(false); textareaRef.current?.focus(); }}
              >
                {cmd}
              </button>
            ))}
          </div>
        )}
        <div className="input-row">
          <textarea
            ref={textareaRef}
            className="chat-input"
            placeholder={`Message ${agent.displayName}… (Enter to send, Shift+Enter for newline)`}
            value={input}
            onChange={e => { setInput(e.target.value); playTypingSound(); }}
            onKeyDown={handleKey}
            rows={1}
            disabled={sending}
          />
          <button
            className={`send-btn ${sending ? 'sending' : ''}`}
            onClick={handleSend}
            disabled={sending || !input.trim()}
          >
            {sending ? '…' : '▶'}
          </button>
        </div>
      </div>
    </div>
  );
}
