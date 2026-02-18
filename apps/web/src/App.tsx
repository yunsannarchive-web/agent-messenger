import { useState, useEffect } from 'react';
import type { AppView } from './types';
import { useAgents } from './hooks/useAgents';
import { isMuted, setMuted } from './api/sounds';
import { Sidebar } from './components/Sidebar';
import { ChatPanel } from './components/ChatPanel';
import { PartyBar } from './components/PartyBar';
import { DungeonBoard } from './components/DungeonBoard';
import { Settings } from './components/Settings';
import { Changelog } from './components/Changelog';
import { ShortcutModal } from './components/ShortcutModal';
import './styles/global.css';

export default function App() {
  const { agents, loading, error, refetch } = useAgents();
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('chat');
  const [lightMode, setLightMode] = useState(() => localStorage.getItem('theme') === 'light');
  const [pixelFont, setPixelFont] = useState(() => localStorage.getItem('font') === 'pixel');
  const [muted, setMutedState] = useState(() => isMuted());
  const [showShortcuts, setShowShortcuts] = useState(false);

  const toggleTheme = () => {
    setLightMode(prev => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'light' : 'dark');
      return next;
    });
  };

  const toggleFont = () => {
    setPixelFont(prev => {
      const next = !prev;
      localStorage.setItem('font', next ? 'pixel' : 'mono');
      return next;
    });
  };

  const VIEWS: AppView[] = ['chat', 'dungeon', 'settings', 'changelog'];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < VIEWS.length) {
        e.preventDefault();
        setView(VIEWS[idx]);
      }
      if (e.key === '?' && !mod) setShowShortcuts(s => !s);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const activeAgent = agents.find(a => a.id === activeAgentId) ?? null;

  const handleSelectAgent = (id: string) => {
    setActiveAgentId(id);
    setView('chat');
  };

  return (
    <div className={`app-shell${lightMode ? ' light-mode' : ''}${pixelFont ? ' pixel-mode' : ''}`}>
      {/* Top Nav */}
      <nav className="top-nav">
        <div className="nav-brand pixel-text">⚔ AGENT MESSENGER</div>
        <div className="nav-tabs">
          {VIEWS.map((v, i) => (
            <button
              key={v}
              className={`nav-tab ${view === v ? 'active' : ''}`}
              onClick={() => setView(v)}
              title={`Switch to ${v} (⌘${i + 1})`}
            >
              {v === 'chat' && '💬 CHAT'}
              {v === 'dungeon' && '⚔ DUNGEON'}
              {v === 'settings' && '⚙ SETTINGS'}
              {v === 'changelog' && '📋 LOG'}
              <span className="tab-shortcut">⌘{i + 1}</span>
            </button>
          ))}
        </div>
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {lightMode ? '🌙' : '☀️'}
        </button>
        <button className="icon-btn" onClick={toggleFont} title="Toggle pixel font" style={{ fontSize: 11 }}>
          {pixelFont ? 'Aa' : '8B'}
        </button>
        <button
          className="icon-btn"
          onClick={() => { setMuted(!muted); setMutedState(!muted); }}
          title={muted ? 'Unmute sounds' : 'Mute sounds'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button className="icon-btn" onClick={() => setShowShortcuts(s => !s)} title="Keyboard shortcuts (?)">?</button>
        <div className="nav-status">
          {loading && <span className="status-pill loading">LOADING…</span>}
          {error && <span className="status-pill error">HUB OFFLINE</span>}
          {!loading && !error && <span className="status-pill ok">HUB ONLINE</span>}
        </div>
      </nav>

      {/* Main content */}
      <div className="main-area">
        {view === 'chat' && (
          <>
            <Sidebar
              agents={agents}
              activeAgentId={activeAgentId}
              onSelect={handleSelectAgent}
              onAgentsChange={refetch}
            />
            <ChatPanel agent={activeAgent} />
          </>
        )}
        {view === 'dungeon' && (
          <div className="dungeon-container">
            <DungeonBoard agents={agents} onSelect={handleSelectAgent} />
          </div>
        )}
        {view === 'settings' && (
          <Settings agents={agents} onAgentsChange={refetch} />
        )}
        {view === 'changelog' && <Changelog />}
      </div>

      {showShortcuts && <ShortcutModal onClose={() => setShowShortcuts(false)} />}

      {/* Bottom Party Bar */}
      <PartyBar
        agents={agents}
        activeAgentId={activeAgentId}
        onSelect={handleSelectAgent}
        onBroadcastSent={refetch}
      />
    </div>
  );
}
