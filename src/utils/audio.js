// Singleton Web Audio Synthesizer (Zero Context Leaks + Auto-Resume)
let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }

  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }

  return sharedAudioCtx;
}

function playTone(ctx, { freq, endFreq, type = "sine", startTime = 0, duration = 0.25, peakGain = 0.16 }) {
  const now = ctx.currentTime + startTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.7);
  }

  // Smooth attack & exponential release to prevent speaker pop
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const playNotificationSound = (type = "check") => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (type) {
      case "complete": {
        // Uplifting ascending cyber-chime chord (D5 -> A5 -> D6)
        playTone(ctx, { freq: 587.33, type: "sine", startTime: 0, duration: 0.45, peakGain: 0.15 });
        playTone(ctx, { freq: 880.0, type: "sine", startTime: 0.11, duration: 0.55, peakGain: 0.16 });
        playTone(ctx, { freq: 1174.66, type: "triangle", startTime: 0.22, duration: 0.75, peakGain: 0.12 });
        break;
      }

      case "streak": {
        // Energetic double sparkle chime
        playTone(ctx, { freq: 659.25, type: "triangle", startTime: 0, duration: 0.25, peakGain: 0.15 });
        playTone(ctx, { freq: 987.77, type: "sine", startTime: 0.09, duration: 0.45, peakGain: 0.16 });
        break;
      }

      case "start": {
        // Soft focus initiation pulse
        playTone(ctx, { freq: 392.0, endFreq: 523.25, type: "sine", startTime: 0, duration: 0.22, peakGain: 0.13 });
        break;
      }

      case "error": {
        // Low muted double thud
        playTone(ctx, { freq: 220, endFreq: 165, type: "triangle", startTime: 0, duration: 0.18, peakGain: 0.14 });
        playTone(ctx, { freq: 185, endFreq: 140, type: "triangle", startTime: 0.14, duration: 0.22, peakGain: 0.12 });
        break;
      }

      case "check":
      default: {
        // Crisp tactile task check pop
        playTone(ctx, { freq: 523.25, endFreq: 783.99, type: "triangle", startTime: 0, duration: 0.18, peakGain: 0.14 });
        break;
      }
    }
  } catch (e) {
    console.warn("Audio playback not supported or user blocked", e);
  }
};