import { useEffect, useState } from 'react'

const MESSAGES = [
  'hi, i am maitreyi',
  'get to know me more by talking with Klik',
  "don't forget to explore the mini-world portal!",
]

// palette (from the reference)
const HAIR = '#2a2230'
const HAIR_HL = '#54485c'
const HP = '#e9ecf1'        // headphone silver
const HP_D = '#c3c8d2'
const HP_OUT = '#9097a4'
const HP_PAD = '#d9dce3'
const SKIN = '#f3d3b6'
const SKIN_D = '#e3b896'
const GOLD = '#c39a4e'       // glasses frame
const EYE = '#3a2e3a'
const EYE_D = '#1a141f'
const BLUSH = '#f0a8b2'
const SHIRT = '#f4f1ea'
const NAVY = '#2f3550'
const JACKET = '#23202a'
const JACKET_HL = '#34303c'
const JEANS = '#9fc0e0'
const JEANS_D = '#7da4cc'
const KNEE = '#bcd6ef'
const CUFF = '#c7dcef'
const SHOE = '#eef0f2'
const SHOE_D = '#cdd2d9'
const SOLE = '#b6bcc5'
const STAR = '#f3d24e'
const STAR_D = '#e0b63a'
const MOUTH = '#7a3b35'

const P = (x, y, w, h, fill, key) => <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />

export default function MiniMe() {
  const [phase, setPhase] = useState('rest')
  const [msg, setMsg] = useState(null)

  // wave + talk (3s) → stand normally (5s) → next message, looping
  useEffect(() => {
    let i = 0
    const startWave = () => {
      setMsg(MESSAGES[i % MESSAGES.length])
      setPhase('wave')
      setTimeout(() => { setPhase('rest'); setMsg(null) }, 3000)
      i++
    }
    const first = setTimeout(startWave, 1200)
    const loop = setInterval(startWave, 8000)
    return () => { clearTimeout(first); clearInterval(loop) }
  }, [])

  const waving = phase === 'wave'

  return (
    <div className={`mini-me ${waving ? 'wave' : ''}`}>
      {msg && (
        <div className="mini-bubble" key={msg}>
          {msg}
          <span className="mini-bubble-tail" />
        </div>
      )}
      <svg viewBox="0 0 132 188" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="66" cy="181" rx="40" ry="4.5" fill="#000" opacity="0.13" />

        {/* ===== long wavy black hair (behind) ===== */}
        {P(40, 50, 52, 20, HAIR)}
        {P(34, 64, 18, 78, HAIR)}{P(80, 64, 18, 78, HAIR)}
        {P(30, 92, 10, 40, HAIR)}{P(92, 92, 10, 40, HAIR)}
        {P(40, 138, 14, 10, HAIR)}{P(78, 138, 14, 10, HAIR)}
        {P(44, 44, 44, 12, HAIR)}
        {P(50, 56, 2, 80, HAIR_HL)}{P(80, 56, 2, 80, HAIR_HL)}{P(36, 96, 2, 40, HAIR_HL)}

        {/* ===== headphone band over the crown ===== */}
        {P(40, 56, 7, 10, HP)}{P(40, 44, 8, 7, HP)}{P(45, 38, 10, 6, HP)}
        {P(54, 34, 12, 5, HP)}{P(62, 32, 16, 5, HP)}{P(76, 34, 12, 5, HP)}
        {P(85, 38, 10, 6, HP)}{P(85, 44, 8, 7, HP)}{P(86, 56, 7, 10, HP)}
        {P(40, 56, 2, 10, HP_OUT)}{P(91, 56, 2, 10, HP_OUT)}{P(62, 31, 16, 1.5, HP_OUT)}

        {/* ===== face ===== */}
        {P(48, 52, 36, 40, SKIN)}
        {P(52, 86, 28, 6, SKIN)}{P(58, 90, 16, 4, SKIN)}
        {P(48, 86, 36, 2, SKIN_D)}

        {/* curtain bangs (middle part) */}
        {P(48, 50, 17, 13, HAIR)}{P(67, 50, 17, 13, HAIR)}
        {P(48, 60, 8, 9, HAIR)}{P(76, 60, 8, 9, HAIR)}
        {P(56, 60, 5, 5, HAIR)}{P(71, 60, 5, 5, HAIR)}
        {P(64, 48, 4, 7, SKIN)}

        {/* ===== headphone ear-cups (over hair) ===== */}
        {P(30, 62, 17, 28, HP)}{P(34, 66, 9, 20, HP_PAD)}{P(30, 62, 4, 28, HP_D)}{P(28, 64, 2, 24, HP_OUT)}
        {P(85, 62, 17, 28, HP)}{P(89, 66, 9, 20, HP_PAD)}{P(98, 62, 4, 28, HP_D)}{P(102, 64, 2, 24, HP_OUT)}

        {/* eyebrows */}
        {P(52, 60, 9, 2, '#3a2a30')}{P(71, 60, 9, 2, '#3a2a30')}

        {/* ===== eyes (big, sparkly) ===== */}
        {P(52, 64, 11, 12, '#fff')}{P(54, 66, 8, 9, EYE)}{P(56, 68, 4, 5, EYE_D)}
        {P(55, 66, 2, 2, '#fff')}{P(59, 72, 2, 2, '#fff')}{P(52, 63, 11, 2, EYE)}
        {P(69, 64, 11, 12, '#fff')}{P(71, 66, 8, 9, EYE)}{P(73, 68, 4, 5, EYE_D)}
        {P(72, 66, 2, 2, '#fff')}{P(76, 72, 2, 2, '#fff')}{P(69, 63, 11, 2, EYE)}

        {/* ===== round thin glasses ===== */}
        {/* left lens (octagon ring) */}
        {P(53, 62, 9, 1.6, GOLD)}{P(51, 63, 2, 1.6, GOLD)}{P(50, 65, 1.6, 9, GOLD)}{P(62.4, 65, 1.6, 9, GOLD)}{P(51, 75, 2, 1.6, GOLD)}{P(53, 76, 9, 1.6, GOLD)}
        {/* right lens */}
        {P(70, 62, 9, 1.6, GOLD)}{P(68, 63, 2, 1.6, GOLD)}{P(67, 65, 1.6, 9, GOLD)}{P(79.4, 65, 1.6, 9, GOLD)}{P(68, 75, 2, 1.6, GOLD)}{P(70, 76, 9, 1.6, GOLD)}
        {/* bridge + temples */}
        {P(62, 67, 6, 1.6, GOLD)}{P(46, 67, 4, 1.6, GOLD)}{P(82, 67, 4, 1.6, GOLD)}

        {/* blush */}
        {P(50, 79, 7, 3, BLUSH)}{P(75, 79, 7, 3, BLUSH)}

        {/* nose + mouth */}
        {P(65, 79, 2, 2, SKIN_D)}
        {waving ? (
          <>{P(62, 84, 8, 4, MOUTH)}{P(63, 84, 6, 2, '#fff')}</>
        ) : (
          <>{P(63, 85, 6, 2, MOUTH)}{P(62, 84, 2, 2, MOUTH)}{P(68, 84, 2, 2, MOUTH)}</>
        )}

        {/* ===== neck + collar ===== */}
        {P(58, 92, 16, 9, SKIN)}{P(58, 97, 16, 2, SKIN_D)}
        {P(48, 100, 36, 9, SHIRT)}
        {P(60, 100, 12, 12, NAVY)}
        {P(56, 100, 5, 9, SHIRT)}{P(71, 100, 5, 9, SHIRT)}

        {/* ===== black cardigan torso ===== */}
        {P(42, 106, 48, 46, JACKET)}
        {P(44, 108, 3, 42, JACKET_HL)}
        {P(58, 106, 3, 30, SHIRT)}{P(71, 106, 3, 30, SHIRT)}
        {P(61, 106, 10, 30, NAVY)}
        {P(42, 148, 48, 4, '#191620')}

        {/* ===== seated, two legs extended forward ===== */}
        {/* left leg */}
        {P(47, 150, 16, 27, JEANS)}
        {P(47, 150, 3, 27, JEANS_D)}
        {P(51, 159, 9, 4, KNEE)}
        {/* right leg */}
        {P(69, 150, 16, 27, JEANS)}
        {P(82, 150, 3, 27, JEANS_D)}
        {P(72, 159, 9, 4, KNEE)}
        {/* ankle cuffs */}
        {P(47, 172, 16, 3, CUFF)}{P(69, 172, 16, 3, CUFF)}
        {/* two sneakers, one per leg */}
        {P(43, 176, 21, 7, SHOE)}{P(49, 178, 3, 4, SHOE_D)}{P(42, 183, 23, 3, SOLE)}
        {P(68, 176, 21, 7, SHOE)}{P(78, 178, 3, 4, SHOE_D)}{P(67, 183, 23, 3, SOLE)}

        {/* left arm bent, hand resting on the knee */}
        {P(40, 108, 12, 26, JACKET)}
        {P(33, 130, 14, 16, JACKET)}{P(33, 142, 14, 4, JACKET_HL)}
        {P(31, 146, 13, 9, SKIN)}

        {/* ===== star ===== */}
        <path d="M104 32 l3 7 7.5 0.6 -5.7 5 1.8 7.4 -6.6 -4 -6.6 4 1.8 -7.4 -5.7 -5 7.5 -0.6 z"
          fill={STAR} stroke={STAR_D} strokeWidth="1" strokeLinejoin="round" />

        {/* ===== right arm — waves ===== */}
        <g className="wave-arm">
          {P(80, 108, 12, 38, JACKET)}
          {P(80, 140, 12, 5, JACKET_HL)}
          {P(80, 145, 12, 9, SKIN)}
        </g>
      </svg>
    </div>
  )
}
