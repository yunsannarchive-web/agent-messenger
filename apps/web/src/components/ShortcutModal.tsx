import { useEffect } from 'react';

interface Props {
  onClose: () => void;
}

const SHORTCUTS = [
  { section: 'Navigation' },
  { keys: ['⌘', '1'], desc: 'Switch to Chat' },
  { keys: ['⌘', '2'], desc: 'Switch to Dungeon Board' },
  { keys: ['⌘', '3'], desc: 'Switch to Settings' },
  { keys: ['⌘', '4'], desc: 'Switch to Changelog' },
  { section: 'Chat' },
  { keys: ['Enter'], desc: 'Send message' },
  { keys: ['Shift', 'Enter'], desc: 'New line in message' },
  { keys: ['/'], desc: 'Open quick command palette' },
  { keys: ['Esc'], desc: 'Close search bar' },
  { section: 'UI' },
  { keys: ['?'], desc: 'Toggle this cheatsheet' },
];

export function ShortcutModal({ onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="pixel-text" style={{ fontSize: 9, color: 'var(--cyan)' }}>⌨ KEYBOARD SHORTCUTS</span>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <div className="shortcut-list">
          {SHORTCUTS.map((item, i) =>
            'section' in item ? (
              <div key={i} className="shortcut-section">{item.section}</div>
            ) : (
              <div key={i} className="shortcut-row">
                <div className="shortcut-keys">
                  {item.keys.map((k, j) => (
                    <span key={j}>
                      <kbd className="kbd">{k}</kbd>
                      {j < item.keys.length - 1 && <span className="kbd-plus">+</span>}
                    </span>
                  ))}
                </div>
                <div className="shortcut-desc">{item.desc}</div>
              </div>
            )
          )}
        </div>
        <div className="modal-footer">Press <kbd className="kbd">Esc</kbd> or click outside to close</div>
      </div>
    </div>
  );
}
