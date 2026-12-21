const pads = document.querySelectorAll(".pad");
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playSound(type) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  if (type === "kick") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.35);
    gain.gain.setValueAtTime(1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  } else if (type === "snare" || type === "clap" || type === "hihat") {
    const duration = type === "hihat" ? 0.08 : 0.22;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = type === "hihat" ? "highpass" : "bandpass";
    filter.frequency.value = type === "hihat" ? 7000 : 1200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(type === "hihat" ? 0.4 : 0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  } else if (type === "tom") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.28);
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  } else if (type === "bell") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, now);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }
}

function triggerPad(pad) {
  if (!pad) return;
  playSound(pad.dataset.sound);
  pad.classList.add("active");
  setTimeout(() => pad.classList.remove("active"), 120);
}

pads.forEach((pad) => {
  pad.addEventListener("mousedown", () => triggerPad(pad));
});

document.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const pad = document.querySelector(`.pad[data-key="${e.key.toLowerCase()}"]`);
  triggerPad(pad);
});
