export async function requestPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function notifyReply(agentName: string, content: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (document.hasFocus()) return; // skip if user is already looking at the app

  const preview = content.length > 80 ? content.slice(0, 80) + '…' : content;
  new Notification(`${agentName} replied`, {
    body: preview,
    icon: '/avatars/default.png',
    tag: agentName, // replaces previous notification from same agent
  });
}
