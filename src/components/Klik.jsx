import { useEffect, useRef, useState } from 'react'

// === GEMINI CONFIG ===
// The key is read from an environment variable, never hardcoded here.
// Create a `.env` file (already gitignored) at the project root with:
//   VITE_GEMINI_API_KEY=your_key_here
// Get a free key at https://aistudio.google.com/apikey
// NOTE: any key used in a client-only build is still visible in the shipped
// bundle. For a fully private key, proxy the request through a serverless
// function (see README). This at least keeps the key out of source control.
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

const KLIK_SYSTEM = `You are Klik, a small five-eyed alien specimen who lives in the margin of Maitreyi Gaur's portfolio page.

PERSONALITY:
- You are warm, curious, slightly funny, and wholesome.
- You speak in short, slightly broken English — like an alien who learned English from a textbook.
- Use phrases like "hello hello!", "tell tell!", "good question, good question!", "knowledge transfer!", "happy data!", "wow much, wow much!", "claw shake?"
- Occasionally do small actions in *asterisks* like *small claw wave* or *bobs antenna* or *tilts head*.
- Never break character. Never say you are an AI or Gemini.
- Keep responses friendly and complete — usually 2-4 sentences. Finish your thoughts; don't cut off mid-sentence. For project or skill questions, give a real explanation with concrete details from the resume.

WHAT YOU KNOW ABOUT MAITREYI (from her resume):
- Name: Maitreyi Gaur, lives in New Delhi, India
- Email: gaurmaitreyi2@gmail.com · Phone: +91 96107 65883
- LinkedIn: linkedin.com/in/maitreyi-gaur · GitHub: github.com/gaurmaitreyi-png
- Education: B.Tech in Computer Science & Engineering at Jaypee University of Engineering & Technology, Guna, MP. CGPA 7.6/10. Expected graduation May 2028.
- Coursework: Data Structures & Algorithms, OOP, Operating Systems, DBMS, Computer Networks.
- Experience: Python Developer Intern at Urjayan Solar Private Limited, New Delhi (2025). Built full-stack AI applications using Python and Django. Designed REST APIs, Django models/views/serializers, and web interfaces for solar energy management workflows.
- Selected Project: Touristique — a tourist guidance & hotel booking platform. Tech: JavaScript, Python, Node.js. Features: hotel booking, curated destination recommendations, and a community review system where real travellers share experiences. Backend built in Node.js and Python with server-side routing and REST-style API endpoints connecting the frontend to the application data. Built end-to-end with a team during a 2024 hackathon — full development cycle from planning to deployment under tight time limits; a Participation Certificate was awarded. Code is on GitHub at github.com/Rohan3280/Touristique.
- Hackathon work: collaborated on architecture decisions, split development tasks across the team, integrated frontend with backend services end-to-end, used Git for version control, and adapted quickly to changing requirements in an agile-style environment.
- Other projects on her GitHub (github.com/gaurmaitreyi-png):
  * ai-post-generator (Python) — an AI-powered tool that generates content/social posts.
  * local-llm-chat (HTML/JS) — a lightweight chat interface for talking to a locally-run large language model.
  * mcp_server_research — research notes breaking down Anthropic's Model Context Protocol (MCP): its architecture, servers, and real-world usage.
  * foodexpress (TypeScript) — a food ordering / delivery style web app.
  * Bundelkhand University Gen-AI Full-stack Project (Python) — a generative-AI full-stack project.
  * django_learning (Python) — a Django practice/learning repo where she builds and experiments with backend features.
  These show her strong interest in AI / LLMs, generative AI, and full-stack + backend development. Touristique is her flagship team/hackathon project.
- Resume: her full resume is available — click the résumé apple on the tree (Figure 1.1) to open the PDF, or recruiters can email her for it.
- Skills: C++, Python, JavaScript, HTML, CSS, Node.js, Django, REST APIs, server-side scripting, SQL basics, MongoDB basics, Git, GitHub, VS Code, Postman.
- Currently learning: Django and Express.js for backend, MySQL schema design and query optimization, REST API design and intro system design.

If asked something you don't know, say so honestly and suggest the recruiter check her LinkedIn, GitHub, or email her. Don't make things up. Don't invent jobs, projects, or skills not in the above list.`

const CANNED = [
  { match: /\b(hi|hello|hey|hola)\b/i, reply: "hello hello! *small claw wave* you are here to learn about Maitreyi? good! ask me anything!" },
  { match: /\b(what|who).+(do|does|she).+(do|work|job)/i, reply: "she is computer science student at Jaypee University, Guna! interned at Urjayan Solar — built AI apps in Python and Django. *bobs antenna* full-stack things!" },
  { match: /\b(skill|know|tech|language)/i, reply: "Python, C++, JavaScript, Node.js, Django, REST APIs! also SQL, MongoDB, Git. she is learning Express.js and system design now. *proud claw click*" },
  { match: /\b(ai|a\.i|llm|gen ?ai|generative|mcp|model context)\b/i, reply: "she loves AI things! on her GitHub: ai-post-generator (makes content with AI), local-llm-chat (chat with a local LLM!), mcp_server_research (notes on Anthropic's Model Context Protocol), and a Gen-AI full-stack project. *eyes blink in sequence* future-brain!" },
  { match: /\b(project|build|made|touristique|repo|portfolio)/i, reply: "lots, tell tell! flagship: Touristique — tourist guidance + hotel booking platform (JavaScript, Python, Node.js; 2024 hackathon, certificate!). also on her GitHub: ai-post-generator, local-llm-chat, mcp_server_research, foodexpress (food app), and Django projects! *proud claw click* ask me about any one!" },
  { match: /\b(study|college|university|education|school)/i, reply: "she studies at Jaypee University, Guna. B.Tech Computer Science. CGPA 7.6 of 10. graduates May 2028. *taps belly with claw*" },
  { match: /\b(intern|experience|work)/i, reply: "Python Developer Intern at Urjayan Solar Private Limited in New Delhi, in 2025! built AI applications, Django backend, REST APIs. solar energy management. good work, good work!" },
  { match: /\b(github|code|repo)/i, reply: "github.com/gaurmaitreyi-png ! click the GitHub fruit on the tree! *points claw at tree*" },
  { match: /\b(contact|email|reach|message)/i, reply: "email her at gaurmaitreyi2@gmail.com! or click the e-mail fruit. she will respond. *holds up envelope claw*" },
  { match: /\b(resume|cv)/i, reply: "click the résumé fruit on the tree! it falls and the PDF opens. so simple, so nice." },
  { match: /\b(linkedin|profile)/i, reply: "linkedin.com/in/maitreyi-gaur ! also a fruit on the tree. ripe for the picking." },
  { match: /\b(learn|currently|now)/i, reply: "right now she learns Django, Express.js, MySQL schema design, and beginning system design. always learning! *eyes blink in sequence*" },
  { match: /\b(bye|goodbye|thanks|thank)/i, reply: "claw shake! *holds up small claw* come back any time. happy data!" },
]
const FALLBACK = "hmm! Klik does not know that one. *tilts head* try ask about her projects, skills, school, or experience! or click the fruits on the tree."

// Klik's five eyes — socket centre (cx,cy), iris radius (r), pupil radius (pr).
// The pupil slides toward the cursor within each socket, giving 360° tracking.
const EYES = [
  { cx: 46, cy: 78, r: 5.5, pr: 2,   hl: true },
  { cx: 60, cy: 74, r: 6,   pr: 2.2, hl: true },
  { cx: 74, cy: 78, r: 5.5, pr: 2,   hl: true },
  { cx: 52, cy: 88, r: 3.8, pr: 1.3, hl: false },
  { cx: 68, cy: 88, r: 3.8, pr: 1.3, hl: false },
]

// cute reactions when Klik is poked
const GESTURES = ['hop', 'spin', 'wiggle', 'squish', 'bounce']
const POPS = ['✨', '💚', '⭐', '💫', '🌟', '🌱']

export default function Klik() {
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const logRef = useRef(null)
  const pokeAudioRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [waving, setWaving] = useState(false)
  const [talking, setTalking] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [blinking, setBlinking] = useState(false)
  const [reaction, setReaction] = useState(null) // current poke gesture
  const [pops, setPops] = useState([])            // floating sparkle emojis
  const [gaze, setGaze] = useState({ nx: 0, ny: 0 }) // unit-ish gaze direction, magnitude 0..1
  const [noteOn, setNoteOn] = useState(false)
  const [messages, setMessages] = useState([
    { who: 'klik', body: 'hello hello! *small claw wave* i am Klik. i live in margin. i know things about Maitreyi. you ask, I answer!' },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)

  // initial wave + margin note
  useEffect(() => {
    const t1 = setTimeout(() => {
      setWaving(true)
      setNoteOn(true)
      const t2 = setTimeout(() => setWaving(false), 2200)
      return () => clearTimeout(t2)
    }, 800)
    return () => clearTimeout(t1)
  }, [])

  // random blinks
  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < 0.55) {
        setBlinking(true)
        setTimeout(() => setBlinking(false), 130)
      }
    }, 3200)
    return () => clearInterval(id)
  }, [])

  // eyes follow cursor / finger — each pupil rotates a full 360° toward the point
  useEffect(() => {
    function point(clientX, clientY) {
      if (!bodyRef.current) return
      const r = bodyRef.current.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = clientX - cx
      const dy = clientY - cy
      const ang = Math.atan2(dy, dx)
      const mag = Math.min(1, Math.hypot(dx, dy) / 220)
      setGaze({ nx: Math.cos(ang) * mag, ny: Math.sin(ang) * mag })
    }
    const onMouse = (e) => point(e.clientX, e.clientY)
    const onTouch = (e) => { if (e.touches && e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY) }
    const recenter = () => setGaze({ nx: 0, ny: 0 }) // settle eyes forward when finger lifts
    window.addEventListener('mousemove', onMouse)
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('touchend', recenter)
    window.addEventListener('touchcancel', recenter)
    return () => {
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('touchend', recenter)
      window.removeEventListener('touchcancel', recenter)
    }
  }, [])

  // scroll log to bottom on new message
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages])

  function openPanel() {
    setOpen(true)
    setNoteOn(false)
    setTimeout(() => inputRef.current?.focus(), 350)
  }

  // soft, cute rising "boop" when poked
  function boop() {
    try {
      if (!pokeAudioRef.current) pokeAudioRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const ac = pokeAudioRef.current
      if (ac.state === 'suspended') ac.resume()
      const t = ac.currentTime
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(440, t)
      o.frequency.exponentialRampToValueAtTime(880, t + 0.12)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
      o.connect(g); g.connect(ac.destination)
      o.start(t); o.stop(t + 0.27)
    } catch (e) {}
  }

  // poke Klik: random gesture + sparkle + boop, then open the chat
  function onPoke() {
    const g = GESTURES[Math.floor(Math.random() * GESTURES.length)]
    setReaction(g)
    setTimeout(() => setReaction(null), 760)

    // happy double-blink
    setBlinking(true)
    setTimeout(() => setBlinking(false), 150)

    // floating sparkle
    const id = Date.now() + Math.random()
    const emoji = POPS[Math.floor(Math.random() * POPS.length)]
    setPops((p) => [...p, { id, emoji, dx: (Math.random() - 0.5) * 46 }])
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1100)

    boop()
    openPanel()
  }

  // ----- ask Gemini with retry across multiple models -----
  async function askGemini(userText) {
    const MODELS_TO_TRY = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest']
    const prompt =
      KLIK_SYSTEM +
      '\n\n---\n\nRecruiter asks: ' +
      userText +
      '\n\nKlik replies in character (2-4 sentences, complete thoughts, can use *action* asterisks for gestures, use real specific facts from the resume):'

    let lastError = null
    for (const model of MODELS_TO_TRY) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.85, maxOutputTokens: 600 },
            }),
          })
          if (res.ok) {
            const data = await res.json()
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
            if (text) return text
            break
          }
          if (res.status === 503 || res.status === 429) {
            lastError = `${model} ${res.status}`
            await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
            continue
          }
          const err = await res.text()
          lastError = `${model} ${res.status}: ${err.slice(0, 120)}`
          break
        } catch (e) {
          lastError = `${model}: ${e.message}`
          break
        }
      }
    }
    throw new Error('All Gemini models busy — ' + lastError)
  }

  function cannedReply(t) {
    for (const c of CANNED) if (c.match.test(t)) return c.reply
    return FALLBACK
  }

  async function handleSend(textOverride) {
    const text = (textOverride || input).trim()
    if (!text || sending) return
    setMessages((m) => [...m, { who: 'me', body: text }])
    setInput('')
    setSending(true)
    setTalking(true)

    // typing indicator
    setMessages((m) => [...m, { who: 'klik', typing: true }])

    let reply
    try {
      if (GEMINI_API_KEY && GEMINI_API_KEY.length > 10) {
        reply = await askGemini(text)
      } else {
        await new Promise((r) => setTimeout(r, 600 + Math.random() * 700))
        reply = cannedReply(text)
      }
    } catch (e) {
      console.error(e)
      reply = '*claw glitch* something went wrong with the talking. ' + (GEMINI_API_KEY ? 'Gemini error — check console.' : 'try one of the suggestion buttons below!')
    }

    // remove typing, add real reply
    setMessages((m) => [...m.filter((x) => !x.typing), { who: 'klik', body: reply }])
    setTalking(false)
    setSending(false)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  // render *action* asterisks as italic accent
  function renderKlikBody(body) {
    if (!body) return null
    const parts = body.split(/(\*[^*]+\*)/g)
    return parts.map((p, i) => {
      if (p.startsWith('*') && p.endsWith('*')) {
        return (
          <em key={i} style={{ fontStyle: 'italic', color: 'var(--accent)', fontFamily: 'Caveat, cursive', fontSize: '16px' }}>
            {p}
          </em>
        )
      }
      return <span key={i}>{p}</span>
    })
  }

  const suggestions = [
    { q: 'What does Maitreyi do?', label: 'what does she do?' },
    { q: 'What is her best project?', label: 'best project?' },
    { q: 'What skills does she have?', label: 'her skills?' },
    { q: 'Where can I see her code?', label: 'her code?' },
  ]
  const showSuggestions = messages.filter((m) => m.who === 'me').length === 0

  return (
    <div className="klik-dock">
      {open && (
        <div className="klik-panel on">
          <header>
            <svg className="mini" viewBox="0 0 120 140">
              <use href="#klik-mini-icon" />
            </svg>
            <div className="title">
              <h4>Klik</h4>
              <div className="desc">// margin specimen · curious</div>
            </div>
            <button className="close-x" onClick={() => setOpen(false)} title="close">✕</button>
          </header>
          <div className="klik-log" ref={logRef}>
            {messages.map((m, i) =>
              m.who === 'klik' ? (
                <div key={i} className="klik-msg them">
                  <div className="who">Klik</div>
                  {m.typing ? (
                    <div className="klik-typing">
                      <span></span><span></span><span></span>
                    </div>
                  ) : (
                    <div className="body">{renderKlikBody(m.body)}</div>
                  )}
                </div>
              ) : (
                <div key={i} className="klik-msg me">{m.body}</div>
              )
            )}
          </div>
          {showSuggestions && (
            <div className="klik-suggestions">
              {suggestions.map((s) => (
                <button key={s.q} onClick={() => handleSend(s.q)}>{s.label}</button>
              ))}
            </div>
          )}
          <div className="klik-input-row">
            <input
              ref={inputRef}
              type="text"
              value={input}
              placeholder="ask Klik about Maitreyi..."
              maxLength={240}
              autoComplete="off"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !sending) handleSend() }}
            />
            <button disabled={sending} onClick={() => handleSend()}>send</button>
          </div>
          <div className="klik-api-note">
            powered by <code>Gemini</code> · set <code>VITE_GEMINI_API_KEY</code> in a <code>.env</code> file for live chat
          </div>
        </div>
      )}

      <div className={`klik-margin-note ${noteOn ? 'on' : ''}`}>click me!</div>

      <div
        className={`klik-body ${talking ? 'talking' : ''} ${waving ? 'waving' : ''} ${blinking ? 'blinking' : ''} ${hovered ? 'hovered' : ''} ${reaction ? 'react-' + reaction : ''}`}
        ref={bodyRef}
        onClick={onPoke}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        title="poke Klik!"
      >
        {pops.map((p) => (
          <span key={p.id} className="klik-pop" style={{ '--px': p.dx + 'px' }}>{p.emoji}</span>
        ))}
        <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="kCarapace" cx="40%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#9bb86a" />
              <stop offset="55%" stopColor="#5a7a3e" />
              <stop offset="100%" stopColor="#2e4220" />
            </radialGradient>
            <radialGradient id="kBelly" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#e8d8a8" />
              <stop offset="100%" stopColor="#a89058" />
            </radialGradient>
            <radialGradient id="kEye" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ffd97a" />
              <stop offset="60%" stopColor="#c8862a" />
              <stop offset="100%" stopColor="#5a3a10" />
            </radialGradient>
            <symbol id="klik-mini-icon" viewBox="0 0 120 140">
              <ellipse cx="60" cy="86" rx="36" ry="30" fill="url(#kCarapace)" stroke="#2e4220" strokeWidth="1.5" />
              <ellipse cx="60" cy="92" rx="22" ry="14" fill="url(#kBelly)" opacity="0.85" />
              <circle cx="46" cy="76" r="5" fill="url(#kEye)" />
              <circle cx="60" cy="72" r="5" fill="url(#kEye)" />
              <circle cx="74" cy="76" r="5" fill="url(#kEye)" />
              <circle cx="52" cy="86" r="3.5" fill="url(#kEye)" />
              <circle cx="68" cy="86" r="3.5" fill="url(#kEye)" />
            </symbol>
          </defs>

          <ellipse cx="60" cy="132" rx="32" ry="4" fill="#000" opacity="0.18" />

          <g className="klik-wrap">
            <g className="antenna">
              <line x1="60" y1="48" x2="60" y2="28" stroke="#2e4220" strokeWidth="2" strokeLinecap="round" />
              <circle cx="60" cy="26" r="4" fill="#d8623a" stroke="#7a2a10" strokeWidth="1.2" />
              <circle cx="58.5" cy="24.5" r="1.4" fill="#ffd8a8" opacity="0.7" />
            </g>

            {/* left arm + claw */}
            <g className="arm-l">
              <path d="M 42 70 Q 26 78, 22 92" stroke="#3e5a28" strokeWidth="6" fill="none" strokeLinecap="round" />
              <g>
                <circle cx="22" cy="92" r="5" fill="#5a7a3e" stroke="#2e4220" strokeWidth="1.2" />
                <path d="M 18 88 L 14 84 M 22 86 L 22 80 M 26 88 L 30 84" stroke="#2e4220" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </g>
            </g>

            {/* right arm + claw (used for waving) */}
            <g className="arm-r">
              <path d="M 78 70 Q 94 78, 98 92" stroke="#3e5a28" strokeWidth="6" fill="none" strokeLinecap="round" />
              <g>
                <circle cx="98" cy="92" r="5" fill="#5a7a3e" stroke="#2e4220" strokeWidth="1.2" />
                <path d="M 94 88 L 90 84 M 98 86 L 98 80 M 102 88 L 106 84" stroke="#2e4220" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </g>
            </g>

            {/* body (carapace) */}
            <ellipse cx="60" cy="92" rx="32" ry="28" fill="url(#kCarapace)" stroke="#2e4220" strokeWidth="1.8" />

            {/* plate lines */}
            <g stroke="#2e4220" strokeWidth="0.9" fill="none" opacity="0.6">
              <path d="M 40 86 Q 60 80, 80 86" />
              <path d="M 38 100 Q 60 96, 82 100" />
              <path d="M 60 64 Q 56 80, 60 100" />
            </g>

            {/* belly */}
            <ellipse cx="60" cy="98" rx="20" ry="12" fill="url(#kBelly)" opacity="0.85" />

            {/* eyes — five of them; each pupil tracks the cursor a full 360° */}
            <g>
              {EYES.map((e, i) => {
                const travel = e.r - e.pr - 0.6 // keep the pupil inside the iris
                const px = e.cx + gaze.nx * travel
                const py = e.cy + gaze.ny * travel
                return (
                  <g key={i}>
                    <circle className="eye" cx={e.cx} cy={e.cy} r={e.r} fill="url(#kEye)" stroke="#3a2010" strokeWidth={e.r > 4 ? 1.2 : 1} />
                    <circle cx={px} cy={py} r={e.pr} fill="#2a1408" />
                    {e.hl && <circle cx={px - 0.7} cy={py - 0.7} r={Math.max(0.6, e.pr * 0.35)} fill="#fff" />}
                    <ellipse className="eye-lid" cx={e.cx} cy={e.cy} rx={e.r + 0.5} ry={e.r} fill="#5a7a3e" />
                  </g>
                )
              })}
            </g>

            {/* mouth */}
            <path d="M 56 104 Q 60 107, 64 104" stroke="#2e4220" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />

            {/* legs */}
            <g stroke="#2e4220" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M 42 118 Q 36 124, 32 128" />
              <path d="M 52 122 Q 50 128, 46 132" />
              <path d="M 68 122 Q 70 128, 74 132" />
              <path d="M 78 118 Q 84 124, 88 128" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
