import type { Agent } from '../types';

const STATUS_COLORS: Record<string, string> = {
  online: '#4ade80',
  offline: '#6b7280',
  busy: '#f59e0b',
  typing: '#60a5fa',
};

interface Props {
  agent: Agent;
  size?: number;
  showStatus?: boolean;
}

export function AgentAvatar({ agent, size = 40, showStatus = true }: Props) {
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <img
        src={agent.avatarPath}
        alt={agent.displayName}
        width={size}
        height={size}
        style={{
          imageRendering: 'pixelated',
          borderRadius: 4,
          border: '2px solid #374151',
          background: '#1a1a2e',
          objectFit: 'cover',
        }}
        onError={e => {
          // Fallback: colored square with initials
          const target = e.currentTarget;
          target.style.display = 'none';
          const parent = target.parentElement!;
          if (!parent.querySelector('.avatar-fallback')) {
            const fb = document.createElement('div');
            fb.className = 'avatar-fallback';
            fb.style.cssText = `
              width:${size}px;height:${size}px;border-radius:4px;
              background:#1e3a5f;border:2px solid #374151;
              display:flex;align-items:center;justify-content:center;
              font-size:${Math.floor(size * 0.35)}px;font-weight:bold;color:#93c5fd;
              font-family:'Share Tech Mono',monospace;
            `;
            fb.textContent = agent.displayName.slice(0, 2).toUpperCase();
            parent.appendChild(fb);
          }
        }}
      />
      {showStatus && (
        <span
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: STATUS_COLORS[agent.status] || '#6b7280',
            border: '2px solid #111827',
            boxShadow: agent.status === 'online' ? `0 0 6px ${STATUS_COLORS.online}` : undefined,
          }}
        />
      )}
    </div>
  );
}
