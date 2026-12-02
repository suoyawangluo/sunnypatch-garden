// Tiny synthesised sounds for Sunnypatch Garden: no audio files, every blip is
// made by the Web Audio API at play time, so the game stays fully offline.
let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function blip(freq, dur, type = 'sine', gain = 0.08) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  plant() { blip(320, 0.12, 'triangle'); blip(480, 0.1, 'triangle', 0.05); },
  water() { blip(900, 0.18, 'sine', 0.05); blip(600, 0.22, 'sine', 0.05); },
  harvest() { blip(523, 0.1, 'triangle'); blip(659, 0.1, 'triangle'); blip(784, 0.16, 'triangle'); },
  coin() { blip(988, 0.1, 'square', 0.04); blip(1319, 0.14, 'square', 0.04); },
  error() { blip(160, 0.15, 'sawtooth', 0.05); },
  day() { blip(392, 0.14, 'sine'); blip(523, 0.2, 'sine'); },
};
