import { loadAgents, updateAgentStatus } from './store.js';
import { checkAgentHealth } from './agentProxy.js';

const POLL_INTERVAL_MS = 15_000;

export function startHealthPoller(): void {
  const poll = async () => {
    const agents = loadAgents();
    await Promise.allSettled(
      agents.map(async agent => {
        const healthy = await checkAgentHealth(agent);
        const newStatus = healthy ? 'online' : 'offline';
        if (agent.status !== newStatus) {
          updateAgentStatus(agent.id, newStatus);
          console.log(`[health] ${agent.displayName} → ${newStatus}`);
        }
      })
    );
  };

  poll(); // immediate first check
  setInterval(poll, POLL_INTERVAL_MS);
  console.log(`[health] Poller started (every ${POLL_INTERVAL_MS / 1000}s)`);
}
