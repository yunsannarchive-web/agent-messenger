import type { AgentChatRequest, AgentChatResponse } from '../types.js';

const PERSONAS: Record<string, { style: (msg: string) => string }> = {
  ops: {
    style: (msg) => {
      const lower = msg.toLowerCase();
      if (lower.includes('status')) return `STATUS REPORT:\n• All systems nominal\n• 3/3 agents online\n• Queue: 0 pending tasks\n• Uptime: 99.8%`;
      if (lower.includes('hello') || lower.includes('hi')) return `OPS BOT ONLINE. Ready for commands.`;
      if (lower.includes('help')) return `AVAILABLE COMMANDS:\n• /status — system status\n• /reset — clear queue\n• /rename — update agent name\nOps Bot handles coordination, routing, and monitoring.`;
      return `ACK. Processing request.\n> Input received: "${msg.slice(0, 60)}${msg.length > 60 ? '…' : ''}"\n> Routing to appropriate subsystem.\n> ETA: immediate.`;
    },
  },
  maker: {
    style: (msg) => {
      const lower = msg.toLowerCase();
      if (lower.includes('hello') || lower.includes('hi')) return `Hey hey! 🛠️ Maker Bot here! Ready to BUILD something awesome. What are we creating today?`;
      if (lower.includes('plan') || lower.includes('task')) return `Great idea! Here's a plan:\n\n1. Define the goal clearly\n2. Break into atomic tasks\n3. Assign owners + deadlines\n4. Build iteratively\n5. Ship and iterate 🚀\n\nWant me to flesh out any step?`;
      if (lower.includes('help')) return `I'm Maker Bot! I love:\n✨ Building plans\n📋 Breaking down tasks\n🎯 Defining milestones\n🔧 Architecting solutions\n\nJust tell me what to build!`;
      return `Oh this is interesting! 🤔 Let me think about "${msg.slice(0, 50)}${msg.length > 50 ? '…' : ''}"\n\nHere's my approach:\n• First, we clarify requirements\n• Then we prototype fast\n• Ship, measure, iterate\n\nWant a detailed breakdown?`;
    },
  },
  qa: {
    style: (msg) => {
      const lower = msg.toLowerCase();
      if (lower.includes('hello') || lower.includes('hi')) return `QA Bot initialized. Running diagnostics... all checks pass. Ready to find problems.`;
      if (lower.includes('test') || lower.includes('check')) return `QA CHECKLIST:\n❌ Edge cases identified: unknown\n❌ Error handling: unverified\n❌ Load testing: pending\n⚠️ Recommend full test suite before deploy.\n\nShall I enumerate failure modes?`;
      if (lower.includes('help')) return `QA Bot responsibilities:\n• Identify edge cases and failure modes\n• Review plans for gaps\n• Stress-test assumptions\n• Flag risks before they become bugs\n\nI will always ask: "What could go wrong?"`;
      return `Noted. Analyzing: "${msg.slice(0, 50)}${msg.length > 50 ? '…' : ''}"\n\nConcerns flagged:\n⚠️ Have edge cases been considered?\n⚠️ What's the rollback plan?\n⚠️ Has this been tested under load?\n\nI'd recommend verifying assumptions before proceeding.`;
    },
  },
};

const AGENT_PERSONA_MAP: Record<string, keyof typeof PERSONAS> = {};

export function registerDemoPersona(agentId: string, persona: keyof typeof PERSONAS): void {
  AGENT_PERSONA_MAP[agentId] = persona;
}

export async function demoChat(
  agentId: string,
  req: AgentChatRequest
): Promise<AgentChatResponse> {
  const start = Date.now();
  // Simulate network delay
  await new Promise(r => setTimeout(r, 300 + Math.random() * 700));

  const persona = AGENT_PERSONA_MAP[agentId] || 'ops';
  const styler = PERSONAS[persona]?.style || PERSONAS.ops.style;

  const lastUserMsg = [...req.messages].reverse().find(m => m.role === 'user');
  const input = lastUserMsg?.content || '';
  const reply = styler(input);

  return {
    reply,
    latencyMs: Date.now() - start,
    usage: { inputTokens: input.length, outputTokens: reply.length },
  };
}
