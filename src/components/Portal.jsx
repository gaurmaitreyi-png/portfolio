import { useEffect, useRef, useState } from 'react'
import { createAmbient } from '../scenes/ambient.js'

// Each scene is a looping (muted) video in /public, paired with a soothing
// soundscape synthesised per scene. The sound button toggles the ambience.
const LOCATIONS = [
  { id: 'snow',     src: '/snow.mp4',         glyph: '❄',  label: 'snow',     name: 'quiet snowfall' },
  { id: 'blossom',  src: '/blossoom.mp4',     glyph: '🌸', label: 'blossom',  name: 'cherry blossom garden' },
  { id: 'forest',   src: '/forest-pixel.mp4', glyph: '🌿', label: 'forest',   name: 'forest clearing' },
  { id: 'mountain', src: '/mountain.mp4',     glyph: '⛰',  label: 'mountain', name: 'mountain meadow' },
  { id: 'pond',     src: '/pond.mp4',         glyph: '🪷', label: 'pond',     name: 'still pond' },
]

export default function Portal() {
  const videoRef = useRef(null)
  const ambientRef = useRef(null)
  const figureRef = useRef(null)

  const [currentLoc, setCurrentLoc] = useState('snow')
  const [labelOn, setLabelOn] = useState(false)
  const [irisState, setIrisState] = useState('') // '' | 'closing' | 'opening'
  const [soundOn, setSoundOn] = useState(true) // on by default; tap to stop
  const [inView, setInView] = useState(false)  // is the portal on screen?

  // keep latest values readable inside one-shot event handlers
  const soundOnRef = useRef(soundOn)
  const inViewRef = useRef(inView)
  soundOnRef.current = soundOn
  inViewRef.current = inView

  const current = LOCATIONS.find((l) => l.id === currentLoc)

  // build the ambient engine once
  useEffect(() => {
    ambientRef.current = createAmbient()
    ambientRef.current.setScene('snow')
    return () => ambientRef.current?.dispose()
  }, [])

  // play the soundscape only while the portal is visible on screen
  useEffect(() => {
    const el = figureRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // browsers block audio until a user gesture — unlock on the first interaction
  useEffect(() => {
    const unlock = () => {
      ambientRef.current?.unlock()
      ambientRef.current?.setEnabled(soundOnRef.current && inViewRef.current)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('touchstart', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // (re)start the clip + swap soundscape whenever the scene changes
  useEffect(() => {
    videoRef.current?.play().catch(() => {})
    ambientRef.current?.setScene(currentLoc)
  }, [currentLoc])

  // ambience runs only when the sound is on AND the portal is in view
  useEffect(() => {
    ambientRef.current?.setEnabled(soundOn && inView)
  }, [soundOn, inView])

  // === iris transition when location changes ===
  function switchTo(locId) {
    if (locId === currentLoc) return
    setIrisState('closing')
    setLabelOn(false)
    setTimeout(() => {
      setCurrentLoc(locId)
      setIrisState('opening')
      setLabelOn(true)
    }, 320)
  }

  // initial label fade-in
  useEffect(() => {
    const t = setTimeout(() => setLabelOn(true), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <figure className="portal-figure" ref={figureRef}>
      <div className="portal-cap-top">Figure 1.2 — Specimen Viewer · scroll, observe, switch</div>

      <div className="portal-wrap">
        <div className="portal-lens">
          <video
            ref={videoRef}
            key={currentLoc}
            src={current.src}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div className={`portal-iris ${irisState}`} />
        </div>
        <div className="portal-ring" />
        <div className="portal-screw s1" />
        <div className="portal-screw s2" />
        <div className="portal-screw s3" />
        <div className="portal-screw s4" />
      </div>

      <div className="portal-locs">
        {LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            className={loc.id === currentLoc ? 'active' : ''}
            onClick={() => switchTo(loc.id)}
          >
            <span className="glyph">{loc.glyph}</span>{loc.label}
          </button>
        ))}
      </div>

      <div className="portal-controls">
        <span>sound</span>
        <button
          className={`portal-sound ${soundOn ? 'on' : ''}`}
          onClick={() => setSoundOn((s) => !s)}
          title="toggle sound"
        >
          {soundOn ? '♫' : '♪'}
        </button>
      </div>

      <figcaption className="portal-figcap">
        <b>Figure 1.2</b>
        <br />
        A circular eyepiece embedded in the chapter, lensing into five small
        worlds. Each scene plays as a looping film paired with its own soothing
        soundscape — switch between them and tap ♪ to listen. The reader is
        welcome to linger.
      </figcaption>
    </figure>
  )
}
