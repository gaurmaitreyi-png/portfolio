// ============================================================
//   SCENE ENGINE — procedural drawing for portal scenes
//   Each scene has init state stored in a state object passed in.
// ============================================================

export function initScene(loc, W, H) {
  if (loc === 'ocean') {
    const gulls = []
    for (let i = 0; i < 4; i++) gulls.push({ x: Math.random() * W, y: 50 + Math.random() * 80, vx: 0.3 + Math.random() * 0.4, phase: Math.random() * 7 })
    const spray = []
    for (let i = 0; i < 20; i++) spray.push({ x: Math.random() * W, y: H * 0.7 + Math.random() * 60, vx: (Math.random() - 0.5) * 0.3, vy: -0.2 - Math.random() * 0.4, life: Math.random() })
    return { gulls, spray }
  }
  if (loc === 'mountain') {
    const clouds = []
    for (let i = 0; i < 4; i++) clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 60, w: 40 + Math.random() * 30, vx: 0.08 + Math.random() * 0.1 })
    const grass = []
    for (let i = 0; i < 40; i++) grass.push({ x: Math.random() * W, h: 6 + Math.random() * 8, phase: Math.random() * 7 })
    return { clouds, grass }
  }
  if (loc === 'rain') {
    const drops = []
    for (let i = 0; i < 18; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, vy: 0.1 + Math.random() * 0.4, len: 2 + Math.random() * 4, paused: Math.random() < 0.3 })
    const bgRain = []
    for (let i = 0; i < 60; i++) bgRain.push({ x: Math.random() * W, y: Math.random() * H, vy: 3 + Math.random() * 2 })
    return { drops, bgRain, lightning: 0 }
  }
  if (loc === 'stars') {
    const stars = []
    for (let i = 0; i < 120; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.4 + Math.random() * 1.4, twinkle: Math.random() * 7,
        speed: 0.4 + Math.random() * 1.2,
        color: Math.random() < 0.1 ? '#ffd8a8' : (Math.random() < 0.15 ? '#a8c8ff' : '#fff'),
      })
    }
    return { stars, shooting: null }
  }
  if (loc === 'blossom') {
    const petals = []
    for (let i = 0; i < 30; i++) {
      petals.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: -0.2 - Math.random() * 0.3, vy: 0.15 + Math.random() * 0.3,
        rot: Math.random() * 7, vrot: (Math.random() - 0.5) * 0.05,
        size: 3 + Math.random() * 3, sway: Math.random() * 7,
      })
    }
    return { petals, ripples: [] }
  }
  return {}
}

// ============================================================
//   OCEAN
// ============================================================
export function drawOcean(ctx, s, t, ms, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#e8a878'); g.addColorStop(0.4, '#f0b890')
  g.addColorStop(0.7, '#c898a8'); g.addColorStop(1, '#5a6890')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // sun
  const sunY = H * 0.55
  const sg = ctx.createRadialGradient(W * 0.7, sunY, 5, W * 0.7, sunY, 50)
  sg.addColorStop(0, 'rgba(255, 220, 160, 1)')
  sg.addColorStop(0.4, 'rgba(255, 180, 120, 0.7)')
  sg.addColorStop(1, 'rgba(255, 180, 120, 0)')
  ctx.fillStyle = sg
  ctx.beginPath(); ctx.arc(W * 0.7, sunY, 50, 0, 7); ctx.fill()
  ctx.fillStyle = '#fff0c0'
  ctx.beginPath(); ctx.arc(W * 0.7, sunY, 18, 0, 7); ctx.fill()

  // ocean
  ctx.fillStyle = '#3a5a7e'
  ctx.fillRect(0, H * 0.6, W, H * 0.4)
  for (let row = 0; row < 6; row++) {
    const y = H * 0.6 + row * 12 + Math.sin(ms * 0.001 + row) * 2
    ctx.strokeStyle = `rgba(255, 220, 180, ${0.15 + row * 0.05})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = 0; x <= W; x += 8) {
      const yo = y + Math.sin(x * 0.05 + ms * 0.002 + row * 0.5) * 3
      if (x === 0) ctx.moveTo(x, yo); else ctx.lineTo(x, yo)
    }
    ctx.stroke()
  }

  // cliff
  ctx.fillStyle = '#3a2818'
  ctx.beginPath()
  ctx.moveTo(0, H * 0.78); ctx.lineTo(W * 0.25, H * 0.72)
  ctx.lineTo(W * 0.3, H * 0.85); ctx.lineTo(0, H); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#4a6a3a'
  ctx.fillRect(W * 0.05, H * 0.76, 4, 8)
  ctx.fillRect(W * 0.13, H * 0.74, 4, 8)

  // gulls
  s.gulls.forEach((gull) => {
    gull.x += gull.vx
    if (gull.x > W + 20) gull.x = -20
    const flap = Math.sin(ms * 0.012 + gull.phase) * 4
    ctx.strokeStyle = 'rgba(40, 40, 50, 0.7)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(gull.x - 6, gull.y + flap)
    ctx.quadraticCurveTo(gull.x, gull.y - 3, gull.x + 6, gull.y + flap)
    ctx.stroke()
  })

  // spray
  s.spray.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.015; p.life -= 0.012
    if (p.life <= 0) {
      p.x = W * 0.2 + Math.random() * W * 0.3
      p.y = H * 0.78; p.vx = (Math.random() - 0.5) * 0.6
      p.vy = -0.4 - Math.random() * 0.6; p.life = 1
    }
    ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.6})`
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 7); ctx.fill()
  })
}

// ============================================================
//   MOUNTAIN
// ============================================================
export function drawMountain(ctx, s, t, ms, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#7ab8d8'); g.addColorStop(0.6, '#c0d8e8'); g.addColorStop(1, '#e8d8a8')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // far mountains
  ctx.fillStyle = '#7a8aa8'
  ctx.beginPath()
  ctx.moveTo(0, H * 0.5)
  ctx.lineTo(W * 0.15, H * 0.32); ctx.lineTo(W * 0.3, H * 0.42)
  ctx.lineTo(W * 0.5, H * 0.28); ctx.lineTo(W * 0.7, H * 0.38)
  ctx.lineTo(W * 0.85, H * 0.3); ctx.lineTo(W, H * 0.4)
  ctx.lineTo(W, H * 0.6); ctx.lineTo(0, H * 0.6); ctx.closePath(); ctx.fill()

  // snow caps
  ctx.fillStyle = '#fff'
  ;[[W * 0.15, H * 0.32], [W * 0.5, H * 0.28], [W * 0.85, H * 0.3]].forEach(([cx, cy]) => {
    ctx.beginPath()
    ctx.moveTo(cx - 12, cy + 8); ctx.lineTo(cx, cy); ctx.lineTo(cx + 12, cy + 8); ctx.closePath(); ctx.fill()
  })

  // mid mountains
  ctx.fillStyle = '#5a7a5e'
  ctx.beginPath()
  ctx.moveTo(0, H * 0.6); ctx.lineTo(W * 0.2, H * 0.5)
  ctx.lineTo(W * 0.4, H * 0.55); ctx.lineTo(W * 0.65, H * 0.46)
  ctx.lineTo(W, H * 0.55); ctx.lineTo(W, H * 0.7); ctx.lineTo(0, H * 0.7); ctx.closePath(); ctx.fill()

  // river
  ctx.strokeStyle = 'rgba(180, 220, 240, 0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(W * 0.3, H * 0.62)
  ctx.quadraticCurveTo(W * 0.45, H * 0.7, W * 0.6, H * 0.68)
  ctx.stroke()
  if (Math.sin(ms * 0.003) > 0.7) {
    ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.arc(W * 0.45 + Math.sin(ms * 0.001) * 8, H * 0.66, 1.2, 0, 7); ctx.fill()
  }

  // meadow
  const mg = ctx.createLinearGradient(0, H * 0.7, 0, H)
  mg.addColorStop(0, '#7aae5c'); mg.addColorStop(1, '#4a7a3e')
  ctx.fillStyle = mg
  ctx.fillRect(0, H * 0.7, W, H * 0.3)

  // grass blades
  ctx.strokeStyle = '#2e4220'; ctx.lineWidth = 1.2
  s.grass.forEach((b) => {
    const sway = Math.sin(ms * 0.0015 + b.phase) * 2
    ctx.beginPath(); ctx.moveTo(b.x, H); ctx.lineTo(b.x + sway, H - b.h); ctx.stroke()
  })

  // flowers
  ctx.fillStyle = '#ffb0c8'
  for (let i = 0; i < 6; i++) {
    const fx = (i * 47 + 20) % W
    ctx.beginPath(); ctx.arc(fx, H - 8, 1.5, 0, 7); ctx.fill()
  }

  // clouds
  s.clouds.forEach((c) => {
    c.x += c.vx
    if (c.x > W + 50) c.x = -50
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.beginPath()
    ctx.arc(c.x, c.y, c.w * 0.4, 0, 7)
    ctx.arc(c.x + c.w * 0.4, c.y - 4, c.w * 0.35, 0, 7)
    ctx.arc(c.x + c.w * 0.7, c.y, c.w * 0.3, 0, 7)
    ctx.fill()
  })
}

// ============================================================
//   RAIN
// ============================================================
export function drawRain(ctx, s, t, ms, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#1a2440'); g.addColorStop(0.6, '#2a3858'); g.addColorStop(1, '#3a4868')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // city bokeh
  const lights = [
    { x: W * 0.15, y: H * 0.55, c: '#ffd87a' },
    { x: W * 0.25, y: H * 0.52, c: '#ff9a6a' },
    { x: W * 0.4, y: H * 0.6, c: '#ffd87a' },
    { x: W * 0.55, y: H * 0.5, c: '#a8e8ff' },
    { x: W * 0.7, y: H * 0.58, c: '#ffd87a' },
    { x: W * 0.85, y: H * 0.54, c: '#ff9a6a' },
  ]
  lights.forEach((l) => {
    const flicker = 0.7 + Math.sin(ms * 0.002 + l.x) * 0.15
    const lg = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 14)
    lg.addColorStop(0, l.c); lg.addColorStop(0.4, l.c + 'aa'); lg.addColorStop(1, 'transparent')
    ctx.fillStyle = lg
    ctx.globalAlpha = flicker
    ctx.beginPath(); ctx.arc(l.x, l.y, 14, 0, 7); ctx.fill()
  })
  ctx.globalAlpha = 1

  // lightning
  if (Math.random() < 0.005) s.lightning = 1
  if (s.lightning > 0) {
    ctx.fillStyle = `rgba(255, 240, 200, ${s.lightning * 0.35})`
    ctx.fillRect(0, 0, W, H)
    s.lightning -= 0.05
  }

  // background rain
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.4)'; ctx.lineWidth = 1
  s.bgRain.forEach((r) => {
    r.y += r.vy
    if (r.y > H) { r.y = 0; r.x = Math.random() * W }
    ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 1, r.y - 8); ctx.stroke()
  })

  // glass blur
  ctx.fillStyle = 'rgba(120, 140, 170, 0.08)'
  ctx.fillRect(0, 0, W, H)

  // droplets crawling down the glass
  s.drops.forEach((d) => {
    if (!d.paused) {
      d.y += d.vy
      if (Math.random() < 0.005) d.paused = true
    } else {
      if (Math.random() < 0.01) d.paused = false
    }
    if (d.y > H + 5) {
      d.y = -5; d.x = Math.random() * W
      d.vy = 0.1 + Math.random() * 0.4; d.paused = Math.random() < 0.3
    }
    const grad = ctx.createRadialGradient(d.x - 1, d.y - 1, 0, d.x, d.y, 4)
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
    grad.addColorStop(0.5, 'rgba(180, 200, 230, 0.6)')
    grad.addColorStop(1, 'rgba(180, 200, 230, 0)')
    ctx.fillStyle = grad
    ctx.beginPath(); ctx.arc(d.x, d.y, 3 + d.len * 0.3, 0, 7); ctx.fill()
    ctx.strokeStyle = 'rgba(180, 200, 230, 0.3)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 0.5, d.y - d.len * 2); ctx.stroke()
  })
}

// ============================================================
//   STARS
// ============================================================
export function drawStars(ctx, s, t, ms, W, H) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7)
  g.addColorStop(0, '#0a0a1e'); g.addColorStop(0.5, '#050518'); g.addColorStop(1, '#000005')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // nebula glows
  const ng = ctx.createRadialGradient(W * 0.3, H * 0.3, 0, W * 0.3, H * 0.3, W * 0.5)
  ng.addColorStop(0, 'rgba(120, 60, 180, 0.12)'); ng.addColorStop(1, 'transparent')
  ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H)
  const ng2 = ctx.createRadialGradient(W * 0.75, H * 0.7, 0, W * 0.75, H * 0.7, W * 0.4)
  ng2.addColorStop(0, 'rgba(60, 120, 200, 0.1)'); ng2.addColorStop(1, 'transparent')
  ctx.fillStyle = ng2; ctx.fillRect(0, 0, W, H)

  s.stars.forEach((st) => {
    st.x -= st.speed * 0.05
    if (st.x < -2) st.x = W + 2
    const twinkle = (Math.sin(ms * 0.001 * st.speed + st.twinkle) + 1) / 2
    ctx.globalAlpha = 0.4 + twinkle * 0.6
    ctx.fillStyle = st.color
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill()
    if (st.r > 1.1 && twinkle > 0.8) {
      ctx.strokeStyle = st.color
      ctx.globalAlpha = (twinkle - 0.8) * 3
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(st.x - st.r * 3, st.y); ctx.lineTo(st.x + st.r * 3, st.y)
      ctx.moveTo(st.x, st.y - st.r * 3); ctx.lineTo(st.x, st.y + st.r * 3)
      ctx.stroke()
    }
  })
  ctx.globalAlpha = 1

  if (!s.shooting && Math.random() < 0.005) {
    s.shooting = {
      x: Math.random() * W * 0.5, y: Math.random() * H * 0.5,
      vx: 4 + Math.random() * 3, vy: 2 + Math.random() * 2, life: 1,
    }
  }
  if (s.shooting) {
    s.shooting.x += s.shooting.vx
    s.shooting.y += s.shooting.vy
    s.shooting.life -= 0.02
    ctx.strokeStyle = `rgba(255, 240, 200, ${s.shooting.life})`
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(s.shooting.x, s.shooting.y)
    ctx.lineTo(s.shooting.x - s.shooting.vx * 6, s.shooting.y - s.shooting.vy * 6)
    ctx.stroke()
    ctx.fillStyle = `rgba(255, 240, 200, ${s.shooting.life})`
    ctx.beginPath(); ctx.arc(s.shooting.x, s.shooting.y, 1.8, 0, 7); ctx.fill()
    if (s.shooting.life <= 0 || s.shooting.x > W || s.shooting.y > H) s.shooting = null
  }
}

// ============================================================
//   BLOSSOM
// ============================================================
export function drawBlossom(ctx, s, t, ms, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#f8d8e0'); g.addColorStop(0.5, '#f0c8d0')
  g.addColorStop(0.7, '#d8b8b8'); g.addColorStop(1, '#7a8a98')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // branch
  ctx.strokeStyle = '#3a2818'; ctx.lineWidth = 6; ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-10, H * 0.3)
  ctx.quadraticCurveTo(W * 0.3, H * 0.25, W * 0.55, H * 0.35)
  ctx.stroke()
  ctx.lineWidth = 2
  ;[[0.15, 0.27], [0.3, 0.26], [0.42, 0.3], [0.5, 0.33]].forEach(([px, py]) => {
    ctx.beginPath(); ctx.moveTo(W * px, H * py); ctx.lineTo(W * px - 8, H * py - 14); ctx.stroke()
  })

  // blossoms
  const blossoms = [[0.1, 0.27], [0.18, 0.24], [0.25, 0.27], [0.33, 0.24], [0.42, 0.27], [0.5, 0.3]]
  blossoms.forEach(([px, py]) => {
    const cx = W * px, cy = H * py
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5
      ctx.fillStyle = '#ff9ab8'
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, 3.5, 0, 7); ctx.fill()
    }
    ctx.fillStyle = '#ffd87a'
    ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, 7); ctx.fill()
  })

  // pond
  ctx.fillStyle = '#4a6878'
  ctx.fillRect(0, H * 0.7, W, H * 0.3)
  const pg = ctx.createLinearGradient(0, H * 0.7, 0, H)
  pg.addColorStop(0, 'rgba(248, 216, 224, 0.4)'); pg.addColorStop(1, 'rgba(74, 104, 120, 0)')
  ctx.fillStyle = pg
  ctx.fillRect(0, H * 0.7, W, H * 0.3)

  // ripples
  if (Math.random() < 0.01) {
    s.ripples.push({ x: Math.random() * W, y: H * 0.75 + Math.random() * H * 0.2, r: 2, life: 1 })
  }
  for (let i = s.ripples.length - 1; i >= 0; i--) {
    const r = s.ripples[i]
    r.r += 0.4; r.life -= 0.012
    if (r.life <= 0) { s.ripples.splice(i, 1); continue }
    ctx.strokeStyle = `rgba(255, 255, 255, ${r.life * 0.5})`
    ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.5, 0, 0, 7); ctx.stroke()
  }

  // koi
  const koiX = (ms * 0.02) % (W + 40) - 20
  const koiY = H * 0.85 + Math.sin(ms * 0.0008) * 6
  ctx.fillStyle = 'rgba(255, 140, 80, 0.7)'
  ctx.beginPath(); ctx.ellipse(koiX, koiY, 8, 4, 0.1, 0, 7); ctx.fill()
  ctx.fillStyle = 'rgba(255, 200, 100, 0.6)'
  ctx.beginPath(); ctx.ellipse(koiX - 8, koiY, 4, 2, 0.1, 0, 7); ctx.fill()

  // petals
  s.petals.forEach((p) => {
    p.x += p.vx + Math.sin(ms * 0.001 + p.sway) * 0.3
    p.y += p.vy
    p.rot += p.vrot
    if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W + 50 }
    if (p.x < -5) p.x = W + 5
    ctx.save()
    ctx.translate(p.x, p.y); ctx.rotate(p.rot)
    ctx.fillStyle = '#ffb8c8'
    ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, 7); ctx.fill()
    ctx.fillStyle = '#ff9ab8'
    ctx.beginPath(); ctx.ellipse(0, p.size * 0.2, p.size * 0.4, p.size * 0.3, 0, 0, 7); ctx.fill()
    ctx.restore()
  })
}
