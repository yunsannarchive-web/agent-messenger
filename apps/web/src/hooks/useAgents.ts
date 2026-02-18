import { useState, useEffect, useCallback } from 'react';
import type { Agent } from '../types';
import { api } from '../api/client';

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAgents = useCallback(async () => {
    try {
      const data = await api.getAgents();
      setAgents(data);
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
    const interval = setInterval(fetchAgents, 10_000); // refresh every 10s
    return () => clearInterval(interval);
  }, [fetchAgents]);

  const deleteAgent = async (id: string) => {
    await api.deleteAgent(id);
    setAgents(prev => prev.filter(a => a.id !== id));
  };

  const updateAgent = async (id: string, data: Partial<Agent>) => {
    const updated = await api.updateAgent(id, data);
    setAgents(prev => prev.map(a => (a.id === id ? updated : a)));
    return updated;
  };

  const createAgent = async (data: Partial<Agent>) => {
    const created = await api.createAgent(data);
    setAgents(prev => [...prev, created]);
    return created;
  };

  return { agents, loading, error, refetch: fetchAgents, deleteAgent, updateAgent, createAgent };
}
