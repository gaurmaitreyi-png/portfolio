// ============================================================
//   AMBIENT ENGINE — soothing, per-scene soundscapes
//   Pure Web Audio: a shared reverb + gentle layers built per
//   scene. No audio files needed. Soft, clean, "ear-crisp".
// ============================================================

// short, smooth reverb impulse so everything sits in a little room
function makeImpulse(ctx, seconds = 2.6, decay = 2.4) {
  const rate = ctx.sampleRate
  const len = Math.floor(rate * seconds)
  const buf = ctx.createBuffer(2, len, rate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
    }
  }
  return buf
}

// brown-ish noise — the basis for wind / water beds
function makeNoise(ctx, seconds = 2) {
  const rate = ctx.sampleRate
  const buf = ctx.createBuffer(1, rate * seconds, rate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1
    last = (last + 0.02 * w) / 1.02
    d[i] = last * 3.2
  }
  return buf
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0] // C D E G A — always consonant
// "In" scale on A (Sakura-style) — gives the traditional Japanese koto colour
const JAPAN = [220.0, 233.08, 293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25]

export function createAmbient() {
  let ctx = null
  let master = null
  let noiseBuf = null
  let active = [] // oscillators / sources to stop on scene change
  let timers = [] // interval ids for scheduled events
  let scene = 'forest'
  let enabled = false

  function ensure() {
    if (ctx) return
    const AC = window.AudioContext || window.webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0

    const conv = ctx.createConvolver()
    conv.buffer = makeImpulse(ctx)
    const wet = ctx.createGain(); wet.gain.value = 0.28
    const dry = ctx.createGain(); dry.gain.value = 0.92
    master.connect(dry); dry.connect(ctx.destination)
    master.connect(conv); conv.connect(wet); wet.connect(ctx.destination)

    noiseBuf = makeNoise(ctx)
  }

  // a slowly breathing filtered-noise bed (wind / surf / water)
  function bed(freq, gain, type = 'lowpass', lfoRate = 0.08, lfoDepth = 0.5) {
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf; src.loop = true
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq
    const g = ctx.createGain(); g.gain.value = gain
    const lfo = ctx.createOscillator(); lfo.frequency.value = lfoRate
    const lg = ctx.createGain(); lg.gain.value = gain * lfoDepth
    lfo.connect(lg); lg.connect(g.gain)
    src.connect(f); f.connect(g); g.connect(master)
    src.start(); lfo.start()
    active.push(src, lfo)
  }

  // a warm, detuned sustained pad
  function pad(freqs, gain) {
    freqs.forEach((fr, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr
      const g = ctx.createGain(); g.gain.value = gain / (i + 1)
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.013
      const lg = ctx.createGain(); lg.gain.value = 2.5
      lfo.connect(lg); lg.connect(o.detune)
      o.connect(g); g.connect(master)
      o.start(); lfo.start()
      active.push(o, lfo)
    })
  }

  // a single soft bell / chime / pluck
  function chime(freq, gain = 0.06, dur = 1.8, type = 'sine') {
    const t = ctx.currentTime
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g); g.connect(master)
    o.start(t); o.stop(t + dur + 0.05)
  }

  // a single fire crackle / pop — short filtered noise burst
  function crackle(gain = 0.14) {
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1000 + Math.random() * 2800
    f.Q.value = 0.7 + Math.random() * 1.6
    const g = ctx.createGain()
    const dur = 0.015 + Math.random() * 0.055
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain * (0.4 + Math.random() * 0.9), t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(f); f.connect(g); g.connect(master)
    src.start(t, Math.random() * 1.5)
    src.stop(t + dur + 0.02)
  }

  // a cute rising "bloop" water bubble
  function bubble(at = 0) {
    const t = ctx.currentTime + at
    const o = ctx.createOscillator()
    o.type = 'sine'
    const f0 = 280 + Math.random() * 520
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f0 * (1.8 + Math.random()), t + 0.07 + Math.random() * 0.06)
    const g = ctx.createGain()
    const dur = 0.1 + Math.random() * 0.08
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.055, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g); g.connect(master)
    o.start(t); o.stop(t + dur + 0.02)
  }
  function bubbles(n) {
    let at = 0
    for (let i = 0; i < n; i++) { bubble(at); at += 0.05 + Math.random() * 0.09 }
  }

  // a bright bird chirp — a few quick swept notes
  function birdChirp(high = false) {
    const base = (high ? 2800 : 1900) + Math.random() * 1400
    const n = 2 + Math.floor(Math.random() * 4)
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + i * (0.06 + Math.random() * 0.05)
      const o = ctx.createOscillator(); o.type = 'sine'
      const up = Math.random() < 0.7
      o.frequency.setValueAtTime(base, t)
      o.frequency.exponentialRampToValueAtTime(base * (up ? 1.5 : 0.7), t + 0.05)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
      o.connect(g); g.connect(master)
      o.start(t); o.stop(t + 0.1)
    }
  }

  // a plucked koto-style string note
  function kotoPluck(freq, gain = 0.085, at = 0) {
    const t = ctx.currentTime + at
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 2
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'
    f.frequency.setValueAtTime(4200, t)
    f.frequency.exponentialRampToValueAtTime(700, t + 0.7)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006) // sharp pluck
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7)
    const g2 = ctx.createGain(); g2.gain.value = 0.3
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(master)
    o.start(t); o2.start(t); o.stop(t + 1.8); o2.stop(t + 1.8)
  }
  function kotoPhrase() {
    const n = 2 + Math.floor(Math.random() * 3)
    let at = 0
    for (let i = 0; i < n; i++) {
      kotoPluck(JAPAN[Math.floor(Math.random() * JAPAN.length)], 0.08, at)
      at += 0.28 + Math.random() * 0.22
    }
  }

  // schedule a recurring sparse event
  function every(base, jitter, chance, fn) {
    const id = setInterval(() => {
      if (enabled && Math.random() < chance) fn()
    }, base + Math.random() * jitter)
    timers.push(id)
  }

  function build(loc) {
    if (loc === 'forest') {
      bed(480, 0.13, 'lowpass', 0.08, 0.6)        // soft leafy wind under the birds
      every(800, 700, 0.9, () => birdChirp(false)) // busy low chorus
      every(1200, 1100, 0.8, () => birdChirp(true)) // higher second species
      every(2600, 1800, 0.5, () => { birdChirp(false); birdChirp(true) }) // bursts
    } else if (loc === 'mountain') {
      bed(900, 0.13, 'bandpass', 0.06, 0.7) // airy high wind
      bed(300, 0.05, 'lowpass', 0.05, 0.5)
      every(5000, 4000, 0.4, () => chime(PENTA[(Math.random() * 5) | 0], 0.045, 2.6))
    } else if (loc === 'pond') {
      bed(260, 0.06, 'lowpass', 0.07, 0.5) // gentle water bed
      pad([130.81, 196.0], 0.025) // C3 + G3 warmth
      every(420, 450, 0.85, () => bubbles(1 + Math.floor(Math.random() * 2))) // constant cute bubbling
      every(1500, 1300, 0.55, () => bubbles(3 + Math.floor(Math.random() * 3))) // playful clusters
    } else if (loc === 'snow') {
      bed(220, 0.05, 'lowpass', 0.04, 0.4)        // soft snow hush, kept low
      // dominant bonfire: roaring flicker bed + low warmth + lots of crackles
      bed(520, 0.22, 'lowpass', 0.2, 0.85)        // fire roar / flicker
      bed(150, 0.12, 'lowpass', 0.1, 0.6)         // low body of the flames
      every(110, 200, 0.92, () => crackle(0.15))  // frequent small crackles
      every(450, 650, 0.7, () => crackle(0.3))    // bigger pops, up front
      every(5000, 4000, 0.3, () =>
        chime(PENTA[(Math.random() * 5) | 0] * 2, 0.018, 2.2, 'triangle') // faint distant shimmer
      )
    } else if (loc === 'blossom') {
      bed(420, 0.06, 'lowpass', 0.06, 0.5)    // soft spring breeze
      bed(3000, 0.05, 'bandpass', 0.14, 0.85) // leaves rustling / flowing
      // a flowing river / brook in the background
      bed(640, 0.12, 'bandpass', 0.10, 0.7)   // body of moving water
      bed(1600, 0.05, 'highpass', 0.18, 0.9)  // bright water sparkle / babble
      every(650, 850, 0.6, () => bubble())    // gentle brook droplets
      pad([220.0, 329.63], 0.026)             // warm A3 + E4 pad
      pad([146.83], 0.02)                     // soft low D3 cushion
      // a flowing, more melodious koto line — many overlapping strings, from 1s in
      const MELODY = [
        5, 7, 8, 7, 5, 4, 3, 4, 5, 4, 3, 2, 3, 4, 5, 7,
        8, 7, 5, 4, 5, 7, 8, 7, 5, 4, 3, 2, 3, 4, 3, 2,
      ]
      let step = 0
      const playStep = () => {
        const idx = MELODY[step % MELODY.length]
        kotoPluck(JAPAN[idx % JAPAN.length], 0.07)                            // melody
        if (step % 2 === 1) kotoPluck(JAPAN[(idx + 2) % JAPAN.length], 0.03)  // soft harmony (a third up)
        if (step % 4 === 0) kotoPluck(JAPAN[idx % JAPAN.length] / 2, 0.04)    // low drone
        step++
      }
      playStep()                                  // first note immediately
      const id = setInterval(() => { if (enabled) playStep() }, 300)
      timers.push(id)
    }
  }

  function stopScene() {
    active.forEach((n) => {
      try { n.stop && n.stop() } catch (e) {}
      try { n.disconnect && n.disconnect() } catch (e) {}
    })
    active = []
    timers.forEach((id) => clearInterval(id))
    timers = []
  }

  function fadeMaster(to, time = 0.6) {
    if (!ctx) return
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(to, now + time)
  }

  return {
    setScene(loc) {
      scene = loc
      if (!enabled) return
      ensure()
      stopScene()
      build(loc)
    },
    setEnabled(on) {
      enabled = on
      if (on) {
        ensure()
        if (ctx.state === 'suspended') ctx.resume()
        stopScene()
        build(scene)
        fadeMaster(0.45, 0.8)
      } else {
        fadeMaster(0, 0.5)
        timers.push(setTimeout(stopScene, 600))
      }
    },
    // create + resume the AudioContext inside a user gesture so later
    // (visibility-driven) playback is allowed by the browser
    unlock() {
      ensure()
      if (ctx.state === 'suspended') ctx.resume()
    },
    dispose() {
      stopScene()
      if (ctx) { try { ctx.close() } catch (e) {} ctx = null }
    },
  }
}
