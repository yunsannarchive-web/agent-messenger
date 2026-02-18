let muted = localStorage.getItem('muted') === 'true';

export function isMuted() { return muted; }
export function setMuted(val: boolean) {
  muted = val;
  localStorage.setItem('muted', String(val));
}

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function playTone(frequency: number, duration: number, volume = 0.15, type: OscillatorType = 'square') {
  if (muted) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ac.currentTime);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + duration);
}

export function playSendSound() {
  // Short ascending 8-bit blip
  playTone(440, 0.06);
  setTimeout(() => playTone(660, 0.08), 60);
}

export function playReceiveSound() {
  // Soft descending chime
  playTone(660, 0.07, 0.1, 'sine');
  setTimeout(() => playTone(520, 0.1, 0.08, 'sine'), 70);
}

// Throttle typing sound to avoid firing on every keystroke
let lastTypingSound = 0;
export function playTypingSound() {
  const now = Date.now();
  if (now - lastTypingSound < 80) return;
  lastTypingSound = now;
  // Quiet, short square tick — classic keyboard blip
  const freq = 200 + Math.random() * 60;
  playTone(freq, 0.03, 0.05, 'square');
}
