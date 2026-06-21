import { useMemo, useRef, useState } from 'react'
import MiniMe from './MiniMe.jsx'

// Resource apples — each maps to a real resource (rendered in colour).
const FRUIT_META = [
  { id: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com/in/maitreyi-gaur', color: '#0a66c2', label: 'LinkedIn', ax: 175, ay: 300 },
  { id: 'github',   name: 'GitHub',   url: 'https://github.com/gaurmaitreyi-png', color: '#2b3137', label: 'GitHub', ax: 150, ay: 430 },
  { id: 'resume',   name: 'Resume',   url: '/Maitreyi_Gaur.pdf', color: '#c44a2e', label: 'Résumé', ax: 490, ay: 300 },
  { id: 'email',    name: 'Email',    url: 'mailto:gaurmaitreyi2@gmail.com', color: '#d8a13a', label: 'E-mail', ax: 540, ay: 430 },
  { id: 'projects', name: 'Projects', url: 'https://github.com/gaurmaitreyi-png?tab=repositories', color: '#3e7d4f', label: 'Projects', ax: 330, ay: 165 },
  { id: 'hackathon',name: 'Hackathon',url: 'https://github.com/Rohan3280/Touristique', color: '#8a4fb0', label: 'Touristique', ax: 420, ay: 210 },
]

// deterministic RNG so the generated tree is identical every render
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// recursively grow a full tree from the trunk top
function buildTree(seed) {
  const rng = mulberry32(seed)
  const branches = []
  const tips = []
  function grow(x, y, angle, length, width, depth) {
    const x2 = x + Math.cos(angle) * length
    const y2 = y + Math.sin(angle) * length
    branches.push({ x1: x, y1: y, x2, y2, w: width })
    if (depth >= 6 || width < 1.6) {
      tips.push({ x: x2, y: y2 })
      return
    }
    const n = depth < 2 ? 2 : rng() < 0.72 ? 2 : 1
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * (0.5 + rng() * 0.25) + (rng() - 0.5) * 0.35
      const na = angle + spread - 0.05 // slight upward bias
      const nl = length * (0.72 + rng() * 0.14)
      const nw = width * (0.66 + rng() * 0.12)
      grow(x2, y2, na, nl, nw, depth + 1)
    }
  }
  const R = (d) => (d * Math.PI) / 180
  const seeds = [
    { x: 322, y: 472, a: R(-132), len: 92, w: 17 },
    { x: 330, y: 458, a: R(-96), len: 110, w: 20 },
    { x: 340, y: 472, a: R(-50), len: 92, w: 17 },
    { x: 324, y: 506, a: R(-158), len: 72, w: 13 },
    { x: 346, y: 506, a: R(-22), len: 72, w: 13 },
    { x: 333, y: 486, a: R(-90), len: 80, w: 14 },
  ]
  seeds.forEach((s) => grow(s.x, s.y, s.a, s.len, s.w, 0))
  return { branches, tips }
}

export default function Tree() {
  const wrapRef = useRef(null)
  const swayRef = useRef(null)
  const audioCtxRef = useRef(null)
  const [falling, setFalling] = useState({})
  const [shaking, setShaking] = useState({})
  const [leaves, setLeaves] = useState([])

  // generate the tree + place fruits/leaves once
  const { branches, fruits, decor, windLeaves } = useMemo(() => {
    const { branches, tips } = buildTree(20260619)
    const used = new Set()
    const nearest = (tx, ty) => {
      let best = -1, bd = Infinity
      tips.forEach((t, i) => {
        if (used.has(i)) return
        const d = (t.x - tx) ** 2 + (t.y - ty) ** 2
        if (d < bd) { bd = d; best = i }
      })
      if (best >= 0) used.add(best)
      return tips[best] || { x: tx, y: ty }
    }
    const fruits = FRUIT_META.map((f) => {
      const p = nearest(f.ax, f.ay)
      return { ...f, x: p.x, y: p.y }
    })
    // decorative apples — lots, spread across the canopy
    const decorAnchors = [
      [260, 240], [400, 250], [220, 360], [470, 360], [330, 290], [350, 430],
      [180, 300], [510, 300], [290, 200], [420, 185], [250, 440], [475, 450],
      [200, 250], [430, 320], [310, 360], [380, 360],
    ]
    const decor = decorAnchors.map(([tx, ty]) => nearest(tx, ty))
    // leaves on a sample of the remaining outer tips — mostly green, a few warm splashes
    const GREENS = ['#5a8a3e', '#6e9c5e', '#4a7a3a', '#3e6b3a', '#7aae5c', '#4f8540']
    const WARMS = ['#c9863a', '#c44a2e', '#d8a13a', '#b86a2e']
    const rng = mulberry32(7)
    const windLeaves = []
    tips.forEach((t, i) => {
      if (used.has(i)) return
      if (rng() < 0.5) {
        const color = rng() < 0.8 ? GREENS[Math.floor(rng() * GREENS.length)] : WARMS[Math.floor(rng() * WARMS.length)]
        windLeaves.push({ x: t.x, y: t.y, rot: (rng() - 0.5) * 120, d: rng() * 0.8, color })
      }
    })
    return { branches, fruits, decor, windLeaves }
  }, [])

  function pluckSound() {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const ac = audioCtxRef.current
      const t = ac.currentTime
      ;[330, 440, 587].forEach((freq, i) => {
        const o = ac.createOscillator()
        const g = ac.createGain()
        o.connect(g); g.connect(ac.destination)
        o.type = i === 0 ? 'sine' : 'triangle'
        o.frequency.setValueAtTime(freq, t + i * 0.04)
        o.frequency.exponentialRampToValueAtTime(freq * 0.7, t + i * 0.04 + 0.3)
        g.gain.setValueAtTime(0.001, t + i * 0.04)
        g.gain.linearRampToValueAtTime(0.05, t + i * 0.04 + 0.01)
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.35)
        o.start(t + i * 0.04)
        o.stop(t + i * 0.04 + 0.4)
      })
    } catch (e) {}
  }

  function dropLeaves(originX, originY) {
    const newLeaves = []
    for (let i = 0; i < 5; i++) {
      newLeaves.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}-${i}`,
        x: originX, y: originY, delay: i * 0.08,
        lx: (Math.random() - 0.5) * 260, rot: (Math.random() - 0.5) * 720,
      })
    }
    setLeaves((prev) => [...prev, ...newLeaves])
    setTimeout(() => setLeaves((prev) => prev.filter((l) => !newLeaves.find((n) => n.id === l.id))), 3200)
  }

  function handleClick(fruit, e) {
    if (falling[fruit.id]) return
    if (swayRef.current) {
      swayRef.current.classList.add('violent')
      setTimeout(() => swayRef.current?.classList.remove('violent'), 500)
    }
    setShaking((s) => ({ ...s, [fruit.id]: true }))
    pluckSound()
    const rect = e.currentTarget.getBoundingClientRect()
    const wrap = wrapRef.current.getBoundingClientRect()
    dropLeaves(rect.left - wrap.left + rect.width / 2, rect.top - wrap.top + rect.height / 2)
    setTimeout(() => {
      setShaking((s) => ({ ...s, [fruit.id]: false }))
      setFalling((s) => ({ ...s, [fruit.id]: true }))
    }, 420)
    setTimeout(() => {
      if (fruit.url.startsWith('mailto:')) window.location.href = fruit.url
      else window.open(fruit.url, '_blank', 'noopener')
      setTimeout(() => setFalling((s) => ({ ...s, [fruit.id]: false })), 1800)
    }, 900)
  }

  const Leaf = ({ x, y, rot, cls = '', style, fill = '#5a8a3e' }) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className={cls} style={style}>
        <path d="M0,0 C 8,-7 20,-6 27,2 C 20,7 8,9 0,0 Z" fill={fill} stroke="#244018" strokeWidth="1.1" />
        <path d="M2,0 L 24,2" stroke="#244018" strokeWidth="0.9" fill="none" opacity="0.8" />
        <path d="M8,-2 l 3,2 M14,-2 l 3,2 M19,-1 l 3,2 M8,3 l 3,-2 M14,3 l 3,-2" stroke="#244018" strokeWidth="0.55" fill="none" opacity="0.55" />
      </g>
    </g>
  )

  const Apple = ({ x, y, r = 18, color }) => (
    <>
      <path d={`M ${x} ${y - r - 4} q 3 -6 9 -7`} stroke="#3a2a14" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d={`M ${x + 5} ${y - r - 6} q 11 -5 17 3 q -10 4 -17 -3 Z`} fill={color ? '#3e7d4f' : 'var(--paper)'} stroke="#2a2418" strokeWidth="1.2" />
      <path
        d={`M ${x} ${y - r}
            C ${x - r * 1.05} ${y - r}, ${x - r * 1.15} ${y + r * 0.7}, ${x - r * 0.45} ${y + r}
            C ${x - r * 0.15} ${y + r * 1.12}, ${x + r * 0.15} ${y + r * 1.12}, ${x + r * 0.45} ${y + r}
            C ${x + r * 1.15} ${y + r * 0.7}, ${x + r * 1.05} ${y - r}, ${x} ${y - r}
            C ${x - r * 0.18} ${y - r * 1.15}, ${x + r * 0.18} ${y - r * 1.15}, ${x} ${y - r} Z`}
        fill={color || 'var(--paper)'} stroke="#2a2418" strokeWidth="1.8"
      />
      <path d={`M ${x + r * 0.5} ${y - r * 0.7} C ${x + r * 1.1} ${y - r * 0.1}, ${x + r} ${y + r * 0.7}, ${x + r * 0.35} ${y + r}`}
        fill="none" stroke={color ? 'rgba(0,0,0,0.35)' : '#2a2418'} strokeWidth={color ? 3 : 1} opacity={color ? 0.5 : 0.55} />
      {!color && (
        <g stroke="#2a2418" strokeWidth="0.7" opacity="0.5" fill="none">
          <path d={`M ${x + r * 0.3} ${y - r * 0.5} q ${r * 0.5} ${r * 0.5} ${r * 0.2} ${r * 1.2}`} />
          <path d={`M ${x + r * 0.55} ${y - r * 0.3} q ${r * 0.4} ${r * 0.5} ${r * 0.1} ${r * 1.0}`} />
        </g>
      )}
      <ellipse cx={x - r * 0.35} cy={y - r * 0.35} rx={r * 0.22} ry={r * 0.14} fill="#fff" opacity={color ? 0.4 : 0.7} />
    </>
  )

  return (
    <div className="tree-frame">
      <div className="tree-caption">Figure 1.1 — Resource Tree (interactive)</div>

      <div className="tree-svg-wrap" ref={wrapRef}>
        {[{ top: 14, d: 0, dur: 3.4 }, { top: 28, d: 1.1, dur: 4.2 }, { top: 48, d: 2.0, dur: 3.0 }, { top: 10, d: 2.7, dur: 4.8 }].map((b, i) => (
          <span key={i} className="blow-leaf" style={{ top: b.top + '%', animationDelay: b.d + 's', animationDuration: b.dur + 's' }} />
        ))}

        <svg className="tree" viewBox="0 0 660 820" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="rough" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="3" seed="7" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
            </filter>
          </defs>

          {/* ground line + hatching */}
          <g filter="url(#rough)">
            <line x1="60" y1="766" x2="610" y2="766" stroke="#2a2418" strokeWidth="1.6" />
            <g stroke="#2a2418" strokeWidth="0.7" opacity="0.55">
              {Array.from({ length: 28 }).map((_, i) => (
                <line key={i} x1={80 + i * 19} y1="768" x2={74 + i * 19} y2="778" />
              ))}
            </g>
          </g>

          <g ref={swayRef} className="tree-sway" filter="url(#rough)">
            {/* ===== TRUNK — thick, solid, detailed brown bark (the hero) ===== */}
            {/* root buttresses (behind trunk) */}
            <g stroke="#2a2418" strokeWidth="2.2" fill="#6f4f30" strokeLinejoin="round">
              <path d="M 286 758 C 256 760, 232 772, 210 762 C 240 748, 268 750, 296 752 Z" />
              <path d="M 374 758 C 404 760, 430 772, 452 762 C 420 748, 392 750, 364 752 Z" />
              <path d="M 312 760 C 298 770, 284 780, 270 776 C 288 758, 304 756, 320 758 Z" />
              <path d="M 348 760 C 362 770, 376 780, 390 776 C 372 758, 356 756, 340 758 Z" />
            </g>
            {/* trunk body */}
            <path
              d="M 266 768 C 262 698, 290 636, 302 556 C 308 514, 303 484, 306 456 L 354 456 C 357 484, 352 514, 358 556 C 370 636, 398 698, 394 768 C 358 757, 302 757, 266 768 Z"
              fill="#7a5836" stroke="#2a2418" strokeWidth="2.6"
            />
            {/* left highlight side */}
            <path d="M 266 768 C 262 698, 290 636, 302 556 C 308 514, 303 484, 306 456 L 320 456 C 316 486, 320 516, 314 556 C 302 636, 296 700, 298 768 Z" fill="#9b774a" opacity="0.55" />
            {/* right shadow side */}
            <path d="M 340 456 L 354 456 C 357 484, 352 514, 358 556 C 370 636, 398 698, 394 768 C 372 760, 356 758, 344 757 C 350 700, 346 636, 344 556 C 342 516, 344 486, 340 456 Z" fill="#43301c" opacity="0.5" />
            {/* vertical bark striations */}
            <g fill="none" strokeLinecap="round" filter="url(#rough)">
              <g stroke="#43301c" opacity="0.85">
                <path d="M 298 760 C 304 680, 298 600, 306 518 C 310 490, 307 470, 309 458" strokeWidth="1.6" />
                <path d="M 316 764 C 320 680, 316 600, 320 518 C 323 490, 321 472, 322 458" strokeWidth="1.4" />
                <path d="M 330 766 C 330 680, 330 600, 330 518 C 330 490, 330 472, 330 458" strokeWidth="1.7" />
                <path d="M 346 764 C 344 680, 348 600, 342 518 C 339 490, 340 472, 341 458" strokeWidth="1.4" />
                <path d="M 362 760 C 358 680, 364 600, 356 518 C 352 490, 353 472, 351 458" strokeWidth="1.6" />
              </g>
              <g stroke="#b58a55" opacity="0.7" strokeWidth="1">
                <path d="M 308 744 C 312 664, 308 584, 314 510" />
                <path d="M 324 752 C 324 664, 324 584, 324 510" />
                <path d="M 354 744 C 350 664, 356 584, 348 512" />
              </g>
              {/* fissures / cracks */}
              <g stroke="#241608" strokeWidth="1.1" opacity="0.8">
                <path d="M 312 706 c 9 9 7 24 13 35" />
                <path d="M 350 664 c -9 9 -7 24 -13 33" />
                <path d="M 330 596 c 9 11 9 26 5 40" />
                <path d="M 300 620 c 7 8 6 18 4 30" />
              </g>
              {/* a knot */}
              <g stroke="#241608" strokeWidth="1.2" opacity="0.85">
                <ellipse cx="320" cy="566" rx="8" ry="12" />
                <ellipse cx="320" cy="566" rx="4" ry="6.5" />
              </g>
            </g>

            {/* generated branches — thick to thin, brown like the trunk */}
            <g stroke="#4a3520" fill="none" strokeLinecap="round">
              {branches.map((b, i) => (
                <line key={i} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} strokeWidth={Math.max(1, b.w)} />
              ))}
            </g>

            {/* leaves fluttering in the wind */}
            {windLeaves.map((l, i) => (
              <Leaf key={i} x={l.x} y={l.y} rot={l.rot} fill={l.color} cls="wind-leaf" style={{ animationDelay: l.d + 's' }} />
            ))}

            {/* plain sketched apples */}
            {decor.map((d, i) => (
              <g key={i} className="decor-apple"><Apple x={d.x} y={d.y} r={18} /></g>
            ))}

            {/* resource apples — coloured + interactive */}
            {fruits.map((f) => (
              <g key={f.id} className="fruit-group" onClick={(e) => handleClick(f, e)} style={{ cursor: 'pointer' }}>
                <g className={`fruit ${shaking[f.id] ? 'shaking' : ''} ${falling[f.id] ? 'falling' : ''}`}>
                  <Apple x={f.x} y={f.y} r={27} color={f.color} />
                  {f.id === 'linkedin' && <text x={f.x} y={f.y + 6} textAnchor="middle" fontFamily="Arial Black" fontSize="16" fill="#fff" fontWeight="900">in</text>}
                  {f.id === 'github' && <text x={f.x} y={f.y + 6} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="15" fill="#fff" fontWeight="700">gh</text>}
                  {f.id === 'resume' && (
                    <g stroke="#fff" strokeWidth="1.7" fill="none">
                      <line x1={f.x - 9} y1={f.y - 5} x2={f.x + 9} y2={f.y - 5} />
                      <line x1={f.x - 9} y1={f.y + 1} x2={f.x + 9} y2={f.y + 1} />
                      <line x1={f.x - 9} y1={f.y + 7} x2={f.x + 3} y2={f.y + 7} />
                    </g>
                  )}
                  {f.id === 'email' && (
                    <g stroke="#3a2a14" strokeWidth="1.6" fill="none">
                      <rect x={f.x - 10} y={f.y - 7} width="20" height="14" rx="2" fill="#fff" />
                      <polyline points={`${f.x - 10},${f.y - 7} ${f.x},${f.y + 2} ${f.x + 10},${f.y - 7}`} />
                    </g>
                  )}
                  {f.id === 'projects' && <text x={f.x} y={f.y + 6} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="16" fill="#fff" fontWeight="700">{'{ }'}</text>}
                  {f.id === 'hackathon' && <text x={f.x} y={f.y + 8} textAnchor="middle" fontSize="22">⚡</text>}
                </g>
                <text className="fruit-label" x={f.x} y={f.y - 46} textAnchor="middle">{f.label}</text>
              </g>
            ))}
          </g>

          <g fontFamily="Caveat, cursive" fontSize="15" fill="#8a3a1f" opacity="0.85">
            <text x="610" y="150" textAnchor="end">click an apple to harvest →</text>
          </g>
        </svg>

        <MiniMe />

        {leaves.map((leaf) => (
          <div key={leaf.id} className="leaf-fall"
            style={{ left: leaf.x + 'px', top: leaf.y + 'px', animationDelay: leaf.delay + 's', '--lx': leaf.lx + 'px', '--lr': leaf.rot + 'deg' }} />
        ))}
      </div>

      <div className="fig-cap">
        <b>Figure 1.1</b>
        <br />
        An engraved apple tree, drawn in the wind. Each coloured apple is one
        external resource — hover for its label, click to shake the branch and
        harvest it (the link opens in a new tab). The plain apples are just
        fruit. Maitreyi rests at the trunk; say hello.
        <span className="hint">Try it: click any coloured apple.</span>
      </div>
    </div>
  )
}
