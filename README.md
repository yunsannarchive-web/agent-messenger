# ⚔ Agent Messenger

A local-first dark messenger app for managing and chatting with Claude-based bots running on remote Mac minis. Pixel/RPG party vibe — dungeon board included.

---

## Quick Start

```bash
cd agent-messenger
npm install
npm run dev
```

Open **http://localhost:5173** — three demo agents are auto-created on first launch. No API keys needed.

---

## Project Structure

```
agent-messenger/
├── apps/
│   ├── web/          # Vite + React + TypeScript UI (port 5173)
│   ├── hub/          # Express hub server (port 3001)
│   └── agent-daemon/ # Lightweight agent service for Mac minis (port 4001)
├── data/             # Auto-created: agents.json + conversation files
└── README.md
```

---

## Connecting a Real Mac Mini Agent

1. **Copy** `apps/agent-daemon/` to the Mac mini
2. On the Mac mini, run:
   ```bash
   npm install
   npm run dev
   ```
3. Edit `agent-daemon.config.json`:
   ```json
   {
     "name": "My Bot",
     "role": "Specialist",
     "port": 4001,
     "mode": "claude",
     "anthropicApiKey": "sk-ant-...",
     "authToken": "my-secret-token"
   }
   ```
4. In the **Settings** tab of the UI, set the agent's **Endpoint URL** to:
   ```
   http://MAC_MINI_IP:4001
   ```
   And set the **Auth Token** to match.

The hub will start health-polling the endpoint and mark it online automatically.

---

## Replacing Avatars

Place PNG files in `apps/web/public/avatars/`:

| File | Agent |
|------|-------|
| `agent-1.png` | Ops Bot (demo agent 1) |
| `agent-2.png` | Maker Bot (demo agent 2) |
| `agent-3.png` | QA Bot (demo agent 3) |
| `default.png` | Fallback for new agents |

**Recommended size:** 64×64 px pixel art PNG.
If an avatar file is missing, the app shows a colored square with the agent's initials — no crashes.

To generate placeholder PNGs with ImageMagick:
```bash
cd apps/web/public/avatars && bash generate-placeholders.sh
```

---

## Ports

| Service | Port |
|---------|------|
| Web UI | 5173 |
| Hub server | 3001 |
| Agent daemon (each Mac mini) | 4001 (configurable) |

---

## Features

- **Chat** — 1:1 messaging with any agent, full history, copy button
- **Broadcast** — Send one message to multiple agents (📡 button in party bar)
- **Dungeon Board** — Visual grid with agent sprites, click to chat
- **Party Bar** — Bottom bar showing all agents as party members
- **Settings** — Edit agent configs, endpoints, auth tokens, system prompts
- **Quick commands** — `/status`, `/reset`, `/help` in the chat input
- **Health polling** — Hub pings each agent every 15s, updates status dot
- **Demo mode** — Works immediately with zero config, 3 distinct bot personas

---

## Tech Stack

- **Frontend:** Vite + React + TypeScript, pure CSS (no UI framework)
- **Backend:** Node.js + Express + TypeScript
- **Fonts:** Press Start 2P (pixel), Share Tech Mono
- **Storage:** JSON files in `/data` (no database)
- **Monorepo:** npm workspaces + concurrently
