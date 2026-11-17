// Builds the feedback-press demo's looping audio from scratch: sine partials and envelopes, no
// recordings, nothing to credit. Run it after changing anything here: node scripts/build-loops.mjs
//
// - music-calm.wav and music-lively.wav: two 8 second tracks in C major for useMusic, the calm one
//   a slow Cmaj7 to Fmaj7 pad with a few soft high notes, the lively one the same key at 120 BPM
//   (C, Am, F, G) with a bass pulse, an arpeggio, a soft kick and a tick. Sharing a key and a length
//   is what lets the demo crossfade between them.
// - engine.wav: a one second hum for useGatedLoopingAudio, whose rate the demo raises as it revs.
//
// Each loop repeats seamlessly. Every pitch and every swell is a whole number of cycles a loop,
// notes are laid into a loop-long buffer with their tails wrapped round to the start, and the echo
// is run round the loop until it settles, so the end flows into the start. Built from sine partials
// below the Nyquist frequency, so nothing aliases, and written at 22.05 kHz mono to keep them small.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds')
const RATE = 22050
const NYQUIST = RATE / 2
const TAU = 2 * Math.PI

const midi = (note) => 440 * 2 ** ((note - 69) / 12)

// A deterministic noise source, so the files come out the same every run
let seed = 1
const noise = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 1073741824 - 1
}

// Adds a note to a loop-long buffer, its tail wrapped to the start. `partials` are
// [harmonic, amplitude] pairs; `env` maps seconds since the onset to a gain.
function addNote(buf, { start, length, freq, partials, env, gain }) {
  const n = buf.length
  const from = Math.round(start * RATE)
  const count = Math.round(length * RATE)
  for (let i = 0; i < count; i++) {
    const t = i / RATE
    let v = 0
    for (const [harmonic, amp] of partials) {
      if (freq * harmonic >= NYQUIST) continue
      v += amp * Math.sin(TAU * freq * harmonic * t)
    }
    buf[(from + i) % n] += v * env(t) * gain
  }
}

// An attack, then an exponential decay with time constant `decay`
const pluck = (attack, decay) => (t) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay))
// A slow swell up over `attack`, held, and down over `release` at the end of `length`
const swell = (attack, release, length) => (t) => Math.min(1, t / attack) * Math.min(1, Math.max(0, (length - t) / release))

// A feedback echo `delay` seconds back, run round the loop until its tail has settled
function echo(dry, delay, feedback, mix) {
  const n = dry.length
  const d = Math.round(delay * RATE)
  let wet = new Float64Array(n)
  for (let pass = 0; pass < 12; pass++) {
    const next = new Float64Array(n)
    for (let i = 0; i < n; i++) next[i] = dry[i] + feedback * wet[(i - d + n) % n]
    wet = next
  }
  const out = new Float64Array(n)
  for (let i = 0; i < n; i++) out[i] = dry[i] + mix * (wet[i] - dry[i])
  return out
}

function mix(...layers) {
  const out = new Float64Array(layers[0].length)
  for (const layer of layers) for (let i = 0; i < out.length; i++) out[i] += layer[i]
  return out
}

function writeWav(name, samples, peak = 0.8) {
  let max = 0
  for (const s of samples) max = Math.max(max, Math.abs(s))
  const scale = max > 0 ? peak / max : 0
  const data = Buffer.alloc(samples.length * 2)
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * scale)) * 32767), i * 2))
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(RATE, 24)
  header.writeUInt32LE(RATE * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  mkdirSync(OUT, { recursive: true })
  writeFileSync(join(OUT, name), Buffer.concat([header, data]))
  console.log(`${name}: ${(samples.length / RATE).toFixed(2)} s, ${Math.round((44 + data.length) / 1024)} KB`)
}

const PAD = [
  [1, 1],
  [2, 0.25],
  [3, 0.08]
]
const BELL = [
  [1, 1],
  [2, 0.15],
  [4, 0.05]
]

// The calm track: two 4 second chords, each note swelling in and fading under the next
function calm() {
  const L = 8
  const pad = new Float64Array(L * RATE)
  const chords = [
    [48, 52, 55, 59], // Cmaj7
    [53, 57, 60, 64] // Fmaj7
  ]
  chords.forEach((chord, c) => {
    for (const note of chord) addNote(pad, { start: c * 4, length: 5.5, freq: midi(note), partials: PAD, env: swell(1.5, 2, 5.5), gain: 0.18 })
  })
  const bells = new Float64Array(L * RATE)
  const melody = [76, 79, 74, 79, 77, 81, 79, 76] // E5 G5 D5 G5 F5 A5 G5 E5, one a second
  melody.forEach((note, i) => addNote(bells, { start: i, length: 1.6, freq: midi(note), partials: BELL, env: pluck(0.01, 0.35), gain: 0.12 }))
  return mix(pad, echo(bells, 0.5, 0.4, 0.6))
}

// The lively track: 120 BPM, a bar (2 seconds) each of C, Am, F and G
function lively() {
  const L = 8
  const n = L * RATE
  const beat = 0.5
  const bars = [
    { root: 36, tones: [60, 64, 67, 72] }, // C
    { root: 33, tones: [57, 60, 64, 69] }, // Am
    { root: 41, tones: [57, 60, 65, 69] }, // F
    { root: 43, tones: [55, 59, 62, 67] } // G
  ]
  const pad = new Float64Array(n)
  const bass = new Float64Array(n)
  const arp = new Float64Array(n)
  const drums = new Float64Array(n)
  bars.forEach(({ root, tones }, b) => {
    const barStart = b * 4 * beat
    for (const note of tones.slice(0, 3)) addNote(pad, { start: barStart, length: 2.4, freq: midi(note - 12), partials: PAD, env: swell(0.3, 0.6, 2.4), gain: 0.07 })
    for (let e = 0; e < 8; e++) {
      addNote(bass, {
        start: barStart + e * (beat / 2),
        length: 0.3,
        freq: midi(root),
        partials: [
          [1, 1],
          [2, 0.5],
          [3, 0.2]
        ],
        env: pluck(0.005, 0.09),
        gain: e % 2 === 0 ? 0.3 : 0.2
      })
    }
    for (let s = 0; s < 16; s++) {
      const note = tones[[0, 1, 2, 3, 2, 1][s % 6]]
      addNote(arp, { start: barStart + s * (beat / 4), length: 0.3, freq: midi(note + 12), partials: BELL, env: pluck(0.003, 0.06), gain: 0.08 })
    }
  })
  // A soft kick on beats 1 and 3, and a short noise tick on every off-beat
  for (let k = 0; k < L / (2 * beat); k++) {
    const from = Math.round(k * 2 * beat * RATE)
    let phase = 0
    for (let i = 0; i < 0.3 * RATE; i++) {
      const t = i / RATE
      phase += (45 + 75 * Math.exp(-t / 0.03)) / RATE
      drums[(from + i) % n] += Math.sin(TAU * phase) * Math.exp(-t / 0.09) * 0.45
    }
  }
  for (let h = 0; h < L / beat; h++) {
    const from = Math.round((h + 0.5) * beat * RATE)
    let last = 0
    for (let i = 0; i < 0.05 * RATE; i++) {
      const white = noise()
      // A first difference tips the noise towards the top end, so it reads as a tick, not a hiss
      drums[(from + i) % n] += (white - last) * Math.exp(-i / RATE / 0.012) * 0.05
      last = white
    }
  }
  return mix(pad, bass, echo(arp, 0.5, 0.3, 0.35), drums)
}

// The engine: a 50 Hz buzz, its harmonics falling off like a sawtooth's, pulsing 25 times a second
// with a slower 2 Hz wobble, a 1 second loop
function engine() {
  const n = RATE
  const out = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    let v = 0
    for (let k = 1; 50 * k < NYQUIST && k <= 40; k++) v += Math.sin(TAU * 50 * k * t) / k ** 1.3
    v += 0.3 * Math.sin(TAU * 51 * t)
    const pulse = 0.75 + 0.25 * Math.sin(TAU * 25 * t)
    const wobble = 0.9 + 0.1 * Math.sin(TAU * 2 * t)
    out[i] = v * pulse * wobble
  }
  return out
}

writeWav('music-calm.wav', calm(), 0.6)
writeWav('music-lively.wav', lively())
writeWav('engine.wav', engine(), 0.7)
