import { useState } from 'react';
import type { Message } from '../types';
import React from 'react';

interface Props {
  message: Message;
  agentName?: string;
  highlight?: string;
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className="search-highlight">{part}</mark>
      : part
  );
}

function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, agentName, highlight }: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`message-row ${isUser ? 'message-user' : 'message-agent'}`}>
      <div className="message-bubble">
        {!isUser && (
          <div className="message-sender">{agentName || 'Agent'}</div>
        )}
        <div className="message-content">{highlightText(message.content, highlight || '')}</div>
        <div className="message-footer">
          <span className="message-time">{formatTime(message.timestamp)}</span>
          <button className="copy-btn" onClick={copy} title="Copy">
            {copied ? '✓' : '⎘'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator({ agentName }: { agentName: string }) {
  return (
    <div className="message-row message-agent">
      <div className="message-bubble typing-bubble">
        <div className="message-sender">{agentName}</div>
        <div className="typing-dots">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}
