import { useState, useEffect, useCallback } from 'react';
import type { Message } from '../types';
import { api } from '../api/client';

export function useConversation(agentId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConversation = useCallback(async () => {
    if (!agentId) return;
    try {
      const conv = await api.getConversation(agentId);
      setMessages(conv.messages);
    } catch (e) {
      setError(String(e));
    }
  }, [agentId]);

  useEffect(() => {
    setMessages([]);
    if (agentId) fetchConversation();
  }, [agentId, fetchConversation]);

  const sendMessage = async (content: string): Promise<string | null> => {
    if (!agentId || !content.trim()) return null;
    setSending(true);
    setError(null);

    // Optimistic user message
    const tempMsg: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const { message } = await api.sendMessage(agentId, content);
      // Refresh full conversation to get accurate state
      const conv = await api.getConversation(agentId);
      setMessages(conv.messages);
      return message.content;
    } catch (e) {
      setError(String(e));
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
      return null;
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    if (!agentId) return;
    await api.clearConversation(agentId);
    setMessages([]);
  };

  return { messages, sending, error, sendMessage, clearHistory, refetch: fetchConversation };
}
