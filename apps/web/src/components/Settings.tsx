import { useState } from 'react';
import type { Agent } from '../types';
import { AgentAvatar } from './AgentAvatar';
import { api, getHubBase, setHubUrl } from '../api/client';

interface Props {
  agents: Agent[];
  onAgentsChange: () => void;
}

export function Settings({ agents, onAgentsChange }: Props) {
  const [editing, setEditing] = useState<Agent | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleted, setDeleted] = useState<string | null>(null);
  const [hubUrl, setHubUrlState] = useState(() => localStorage.getItem('hubUrl') || '');
  const [hubStatus, setHubStatus] = useState<'idle' | 'ok' | 'error'>('idle');

  const testAndSave = async () => {
    setHubUrl(hubUrl);
    setHubStatus('idle');
    try {
      await api.getAgents();
      setHubStatus('ok');
      onAgentsChange();
    } catch {
      setHubStatus('error');
    }
  };

  const resetHubUrl = () => {
    setHubUrl('');
    setHubUrlState('');
    setHubStatus('idle');
    onAgentsChange();
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await api.updateAgent(editing.id, editing);
      setEditing(null);
      onAgentsChange();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this agent and all their history?')) return;
    await api.deleteAgent(id);
    setDeleted(id);
    onAgentsChange();
    setTimeout(() => setDeleted(null), 2000);
  };

  return (
    <div className="settings-panel">
      <div className="settings-title pixel-text">⚙ SETTINGS</div>

      <section className="settings-section">
        <h3 className="settings-heading">Hub Connection</h3>
        <div className="agent-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="form-row">
            <label>Hub URL <span style={{ color: 'var(--text-dim)', fontWeight: 'normal' }}>(leave blank for default localhost:3001)</span></label>
            <input
              className="form-input"
              placeholder="http://localhost:3001"
              value={hubUrl}
              onChange={e => { setHubUrlState(e.target.value); setHubStatus('idle'); }}
              onKeyDown={e => e.key === 'Enter' && testAndSave()}
            />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
            Active: <code style={{ color: 'var(--cyan)' }}>{getHubBase()}</code>
          </div>
          <div className="btn-row">
            <button className="btn-primary" onClick={testAndSave}>SAVE & TEST</button>
            <button className="btn-secondary" onClick={resetHubUrl}>RESET TO DEFAULT</button>
            {hubStatus === 'ok' && <span style={{ color: 'var(--green)', fontSize: 12 }}>✓ Connected</span>}
            {hubStatus === 'error' && <span style={{ color: 'var(--red)', fontSize: 12 }}>✗ Failed to connect</span>}
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-heading">Agents</h3>
        <div className="agent-cards">
          {agents.map(agent => (
            <div key={agent.id} className={`agent-card ${deleted === agent.id ? 'agent-deleted' : ''}`}>
              {editing?.id === agent.id ? (
                <div className="agent-edit-form">
                  <div className="form-row">
                    <label>Name</label>
                    <input
                      className="form-input"
                      value={editing.displayName}
                      onChange={e => setEditing(s => s && ({ ...s, displayName: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <label>Role</label>
                    <input
                      className="form-input"
                      value={editing.roleTitle}
                      onChange={e => setEditing(s => s && ({ ...s, roleTitle: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <label>Endpoint URL</label>
                    <input
                      className="form-input"
                      placeholder="http://mac-mini-ip:4001"
                      value={editing.endpointUrl || ''}
                      onChange={e => setEditing(s => s && ({ ...s, endpointUrl: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <label>Auth Token</label>
                    <input
                      className="form-input"
                      type="password"
                      placeholder="Leave blank if none"
                      value={editing.authToken || ''}
                      onChange={e => setEditing(s => s && ({ ...s, authToken: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <label>System Prompt</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      value={editing.systemPrompt}
                      onChange={e => setEditing(s => s && ({ ...s, systemPrompt: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <label>Skills (comma separated)</label>
                    <input
                      className="form-input"
                      value={editing.skills.join(', ')}
                      onChange={e => setEditing(s => s && ({ ...s, skills: e.target.value.split(',').map(x => x.trim()).filter(Boolean) }))}
                    />
                  </div>
                  <div className="btn-row">
                    <button className="btn-primary" onClick={handleSave} disabled={saving}>
                      {saving ? 'SAVING...' : 'SAVE'}
                    </button>
                    <button className="btn-secondary" onClick={() => setEditing(null)}>CANCEL</button>
                  </div>
                </div>
              ) : (
                <div className="agent-card-view">
                  <AgentAvatar agent={agent} size={40} />
                  <div className="agent-card-info">
                    <div className="agent-name">{agent.displayName}</div>
                    <div className="agent-role">{agent.roleTitle}</div>
                    {agent.endpointUrl && (
                      <div className="agent-endpoint">{agent.endpointUrl}</div>
                    )}
                    {agent.skills.length > 0 && (
                      <div className="skills-wrap" style={{ marginTop: 4 }}>
                        {agent.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="btn-row" style={{ flexDirection: 'column', gap: 4 }}>
                    <button className="btn-secondary" onClick={() => setEditing(agent)}>EDIT</button>
                    <button className="btn-danger" onClick={() => handleDelete(agent.id)}>DEL</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-heading">How to connect a Mac mini</h3>
        <div className="settings-info">
          <ol>
            <li>Copy <code>apps/agent-daemon</code> to the Mac mini</li>
            <li>Run <code>npm install && npm run dev</code> (default port 4001)</li>
            <li>Edit <code>agent-daemon.config.json</code> to set name, role, and optional API key</li>
            <li>In Settings here, set the agent's Endpoint URL to <code>http://MAC_MINI_IP:4001</code></li>
          </ol>
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-heading">Avatar replacement</h3>
        <div className="settings-info">
          <p>Place PNG files in <code>apps/web/public/avatars/</code>:</p>
          <ul>
            <li><code>agent-1.png</code> — Ops Bot</li>
            <li><code>agent-2.png</code> — Maker Bot</li>
            <li><code>agent-3.png</code> — QA Bot</li>
            <li><code>default.png</code> — fallback for new agents</li>
          </ul>
          <p>Recommended size: <strong>64×64 px</strong> pixel art PNG.</p>
        </div>
      </section>
    </div>
  );
}
