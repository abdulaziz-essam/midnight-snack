import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sfx');
const TAU = Math.PI * 2;

let seed = 1337;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;
const saw = (ph) => 2 * (ph - Math.floor(ph + 0.5));

function render(seconds, fn) {
  const n = Math.floor(seconds * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, i);
  return out;
}

function lowpass(buf, cutoff) {
  const a = 1 - Math.exp((-TAU * cutoff) / SR);
  let y = 0;
  return buf.map((x) => (y += a * (x - y)));
}

function resonator(buf, freq, r) {
  const w = (TAU * freq) / SR;
  const c = 2 * r * Math.cos(w);
  let y1 = 0, y2 = 0;
  return buf.map((x) => {
    const y = x + c * y1 - r * r * y2;
    y2 = y1;
    y1 = y;
    return y;
  });
}

function mix(...bufs) {
  const n = Math.max(...bufs.map((b) => b.length));
  const out = new Float32Array(n);
  for (const b of bufs) for (let i = 0; i < b.length; i++) out[i] += b[i];
  return out;
}

function fade(buf, inS = 0.005, outS = 0.03) {
  const fi = inS * SR, fo = outS * SR, n = buf.length;
  return buf.map((x, i) => x * Math.min(1, i / fi, (n - i) / fo));
}

function normalize(buf, peak = 0.85) {
  let m = 0;
  for (const x of buf) m = Math.max(m, Math.abs(x));
  return m ? buf.map((x) => (x / m) * peak) : buf;
}

function writeWav(name, buf) {
  const data = Buffer.alloc(buf.length * 2);
  buf.forEach((x, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(join(OUT, `${name}.wav`), Buffer.concat([h, data]));
  console.log(`${name}.wav  ${(buf.length / SR).toFixed(2)}s`);
}

const thump = (t, t0, freq, decay) => (t < t0 ? 0 : Math.sin(TAU * freq * (t - t0)) * Math.exp(-(t - t0) * decay));

const sounds = {
  step: () => normalize(fade(mix(
    render(0.12, (t) => thump(t, 0, 75, 40)),
    lowpass(render(0.12, (t) => noise() * Math.exp(-t * 70)), 900).map((x) => x * 0.6),
  )), 0.5),

  pickup: () => {
    let ph1 = 0, ph2 = 0;
    return normalize(fade(render(0.9, (t) => {
      ph1 += (620 + Math.sin(TAU * 5 * t) * 8) / SR;
      ph2 += (620 * 1.06) / SR;
      const env = Math.min(1, t * 60) * Math.exp(-t * 4);
      return (Math.sin(TAU * ph1) + Math.sin(TAU * ph2) * 0.6 + Math.sin(TAU * ph1 * 2.76) * 0.25) * env;
    }), 0.002, 0.2), 0.6);
  },

  spotted: () => {
    const freqs = [740, 784, 1046, 1108, 1480];
    const ph = freqs.map(() => 0);
    return normalize(fade(render(1.1, (t) => {
      const wob = 1 + 0.025 * Math.sin(TAU * 9 * t) + 0.06 * t;
      let s = 0;
      freqs.forEach((f, i) => { ph[i] += (f * wob) / SR; s += saw(ph[i]); });
      const env = Math.min(1, t * 120) * Math.exp(-t * 2.6);
      return Math.tanh((s / freqs.length + noise() * 0.35) * env * 2.5);
    }), 0.001, 0.25), 0.9);
  },

  caught: () => {
    let ph = 0, phLow = 0;
    const roar = lowpass(render(1.6, () => noise()), 700);
    return normalize(fade(render(1.6, (t, i) => {
      ph += (320 * Math.exp(-t * 2.2) + 35) / SR;
      phLow += 48 / SR;
      const env = Math.min(1, t * 200) * Math.exp(-t * 1.7);
      return Math.tanh((roar[i] * 3 + saw(ph) * 0.8 + saw(phLow) * 0.6) * env * 2.2);
    }), 0.001, 0.3), 0.95);
  },

  heartbeat: () => normalize(fade(mix(
    render(0.75, (t) => thump(t, 0, 52, 16) + thump(t, 0.24, 46, 18) * 0.75),
    lowpass(render(0.75, (t) => noise() * (Math.exp(-t * 60) + (t > 0.24 ? Math.exp(-(t - 0.24) * 60) * 0.7 : 0))), 300).map((x) => x * 0.8),
  )), 0.8),

  creak: () => {
    let phase = 0;
    const pulses = render(1.4, (t) => {
      const rate = 28 + 22 * Math.sin(TAU * 0.6 * t) + noise() * 6;
      phase += rate / SR;
      if (phase >= 1) { phase -= 1; return 1; }
      return 0;
    });
    const body = mix(resonator(pulses, 380, 0.985), resonator(pulses, 1150, 0.97).map((x) => x * 0.4));
    const env = render(1.4, (t) => Math.sin(Math.PI * Math.min(1, t / 1.4)) ** 1.5);
    return normalize(fade(body.map((x, i) => x * env[i])), 0.45);
  },

  unlock: () => {
    let ph = 0;
    const clunks = lowpass(render(1.1, (t) => noise() * (Math.exp(-t * 45) + (t > 0.32 ? Math.exp(-(t - 0.32) * 45) * 0.9 : 0))), 1400);
    return normalize(fade(mix(
      clunks,
      render(1.1, (t) => thump(t, 0, 110, 30) + thump(t, 0.32, 95, 30)),
      render(1.1, (t) => {
        ph += (60 + t * 40) / SR;
        return t > 0.45 ? Math.sign(Math.sin(TAU * ph)) * 0.12 * Math.min(1, (t - 0.45) * 6) * Math.exp(-(t - 0.45) * 2) : 0;
      }),
    ), 0.001, 0.2), 0.75);
  },

  escape: () => {
    let phase = 0;
    const pulses = render(1.8, (t) => {
      const rate = 60 + 70 * t + noise() * 10;
      phase += rate / SR;
      if (phase >= 1) { phase -= 1; return 1; }
      return 0;
    });
    const creak = resonator(pulses, 520, 0.98);
    const whoosh = lowpass(render(1.8, () => noise()), 500);
    const env = render(1.8, (t) => Math.sin(Math.PI * Math.min(1, t / 1.8)));
    return normalize(fade(creak.map((x, i) => (x * 0.6 + whoosh[i] * 3) * env[i]), 0.01, 0.3), 0.7);
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(sounds)) writeWav(name, make());
