const VERSIONS = [
  {
    version: '0.9.16',
    date: '2026-02-18',
    label: 'latest',
    changes: [
      { type: 'feat', text: 'Fog of war on dungeon board — cells darken away from active agents' },
      { type: 'feat', text: 'Smooth fog gradient with reveal radius around each online agent' },
      { type: 'feat', text: 'Offline agents do not reveal fog' },
      { type: 'feat', text: 'Fog transitions smoothly as agents go online/offline' },
    ],
  },
  {
    version: '0.9.15',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Speech bubbles on dungeon board agents showing last reply' },
      { type: 'feat', text: 'Typing bubble with animated dots when agent is typing' },
      { type: 'feat', text: 'Bubbles refresh every 10s automatically' },
    ],
  },
  {
    version: '0.9.14',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Keyboard shortcut cheatsheet modal (? key or ? button in nav)' },
      { type: 'feat', text: 'Esc or click outside to close modal' },
      { type: 'feat', text: 'All shortcuts grouped by section with styled kbd badges' },
    ],
  },
  {
    version: '0.9.13',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Keyboard shortcuts ⌘1–4 to switch between tabs' },
      { type: 'feat', text: 'Shortcut hint labels shown on each tab button' },
      { type: 'feat', text: 'Works with both Cmd (Mac) and Ctrl (Windows/Linux)' },
    ],
  },
  {
    version: '0.9.12',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Changelog & version history page' },
    ],
  },
  {
    version: '0.9.11',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Hub server URL/port configurable from Settings page' },
      { type: 'feat', text: 'SAVE & TEST button validates connection to hub' },
      { type: 'feat', text: 'RESET TO DEFAULT restores localhost:3001 proxy' },
    ],
  },
  {
    version: '0.9.10',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Message count badge on party bar slots' },
    ],
  },
  {
    version: '0.9.9',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Message count badge on sidebar agents' },
      { type: 'feat', text: 'New /api/conversations/counts hub endpoint' },
    ],
  },
  {
    version: '0.9.8',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Search bar in chat history (🔍 button in header)' },
      { type: 'feat', text: 'Highlighted search matches in message bubbles' },
      { type: 'feat', text: 'Live result count while searching' },
    ],
  },
  {
    version: '0.9.7',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Relative timestamps on party bar slots (e.g. 2m, 1h)' },
    ],
  },
  {
    version: '0.9.6',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Native OS notifications when an agent replies' },
      { type: 'feat', text: 'Notification skipped if tab is already focused' },
      { type: 'fix', text: 'sendMessage now returns reply text for accurate notification content' },
    ],
  },
  {
    version: '0.9.5',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Mute button (🔊/🔇) in top nav persisted to localStorage' },
    ],
  },
  {
    version: '0.9.4',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Typing sound effect — quiet 8-bit tick on each keypress' },
      { type: 'feat', text: 'Throttled to 80ms to avoid spamming' },
    ],
  },
  {
    version: '0.9.3',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Send sound — ascending 8-bit square wave blip' },
      { type: 'feat', text: 'Receive sound — soft descending sine chime' },
      { type: 'feat', text: 'All sounds generated via Web Audio API (no audio files)' },
    ],
  },
  {
    version: '0.9.2',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Pixel font toggle (8B/Aa) in top nav' },
      { type: 'feat', text: 'Switches entire app to Press Start 2P font' },
      { type: 'feat', text: 'Font preference persisted to localStorage' },
    ],
  },
  {
    version: '0.9.1',
    date: '2026-02-18',
    label: '',
    changes: [
      { type: 'feat', text: 'Dark/light mode toggle (☀️/🌙) in top nav' },
      { type: 'feat', text: 'Theme persisted to localStorage' },
    ],
  },
  {
    version: '0.9.0',
    date: '2026-02-18',
    label: 'initial',
    changes: [
      { type: 'feat', text: 'Initial release — Agent Messenger' },
      { type: 'feat', text: 'Vite + React + TypeScript frontend' },
      { type: 'feat', text: 'Express hub server with JSON persistence' },
      { type: 'feat', text: 'Agent daemon for remote Mac mini deployment' },
      { type: 'feat', text: 'Demo mode with 3 agents (Ops Bot, Maker Bot, QA Bot)' },
      { type: 'feat', text: 'Chat panel with typing indicator and copy button' },
      { type: 'feat', text: 'Party bar with broadcast support' },
      { type: 'feat', text: 'Dungeon Board view with idle animations' },
      { type: 'feat', text: 'Settings page for agent config and endpoints' },
      { type: 'feat', text: 'Health polling every 15s with status dots' },
      { type: 'feat', text: 'Dark pixel/RPG UI with Press Start 2P font' },
    ],
  },
];

const TYPE_STYLE: Record<string, { color: string; label: string }> = {
  feat: { color: '#4ade80', label: 'feat' },
  fix:  { color: '#f59e0b', label: 'fix' },
  perf: { color: '#60a5fa', label: 'perf' },
  docs: { color: '#a78bfa', label: 'docs' },
};

export function Changelog() {
  return (
    <div className="settings-panel">
      <div className="settings-title pixel-text">📋 CHANGELOG</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {VERSIONS.map(v => (
          <div key={v.version} className="changelog-entry">
            <div className="changelog-header">
              <span className="changelog-version pixel-text">v{v.version}</span>
              {v.label && <span className="changelog-label">{v.label}</span>}
              <span className="changelog-date">{v.date}</span>
            </div>
            <ul className="changelog-list">
              {v.changes.map((c, i) => {
                const style = TYPE_STYLE[c.type] || TYPE_STYLE.feat;
                return (
                  <li key={i} className="changelog-item">
                    <span className="changelog-type" style={{ color: style.color }}>
                      {style.label}
                    </span>
                    {c.text}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
