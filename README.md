# Maitreyi Gaur — Portfolio

My personal portfolio, built as an interactive page rather than the usual scrolling list of cards. The whole thing is framed like a page torn out of an old field journal: there's an "Abstract," numbered sections (1.1 Education, 1.2 Experience…), and two figures you can actually play with.

Instead of a plain links footer, the contact links hang off a hand-drawn apple tree — click an apple and it shakes loose, scatters a few leaves, and opens the link. There's also a little five-eyed alien named **Klik** sitting in the margin who'll answer questions about me (backed by Gemini, with a sane fallback), and a circular "specimen viewer" that lenses into five small looping worlds, each with its own generated soundscape.

It's deliberately a bit playful. I wanted something that says more about how I think than a bullet list would.
Portfolio - maitreyi-gaur-portfolio.vercel.app
---

## Highlights

- **Resource Tree (Figure 1.1)** — a procedurally grown SVG tree. Six coloured apples map to real links (LinkedIn, GitHub, résumé PDF, e-mail, projects, my hackathon repo). Clicking one plays a soft plucked-string chord (Web Audio), shakes the branch, drops leaves, and opens the resource in a new tab. The branch geometry is generated from a seeded RNG, so it draws the same tree every time.
- **Klik, the margin companion** — an SVG alien whose five eyes track your cursor (and your finger on touch), blinks on a timer, waves on load, and reacts when you poke it. Open the chat and ask about my background. If a Gemini API key is configured it answers live and in-character; if not, it falls back to a set of keyword-matched canned replies so the page is never broken.
- **Specimen Viewer (Figure 1.2)** — a circular lens cycling through five looping video scenes (snow, cherry blossom, forest, mountain, pond). Each scene is paired with a soothing soundscape **synthesised entirely in the browser** with the Web Audio API — no audio files. An iris wipe transitions between scenes, and the audio only plays while the viewer is actually on screen.
- **No build-time secrets in the repo** — the Gemini key is read from an environment variable and is gitignored. The README is honest about what that does and doesn't protect (see [Configuration](#configuration)).
- **Zero UI dependencies** — just React. No component library, no CSS framework, no animation library. Every drawing, transition, and sound is hand-rolled.

---

## Tech stack

| Area | Choice |
|------|--------|
| Framework | React 18 |
| Build tool | Vite 5 |
| Graphics | Inline SVG + Canvas 2D |
| Audio | Web Audio API (procedural — reverb, noise beds, pentatonic/koto layers) |
| Chatbot | Google Gemini (`gemini-2.5-flash` with model fallbacks), graceful offline mode |
| Styling | Plain CSS (`src/styles/global.css`), Google Fonts (Crimson Pro, Caveat, JetBrains Mono) |
| Deploy | Static — works on Vercel, Netlify, GitHub Pages, anything that serves files |

Dependencies are intentionally minimal: `react`, `react-dom`, and the Vite React plugin. That's it.

---

## Running it locally

You'll need Node 18+ and npm.

```bash
git clone https://github.com/gaurmaitreyi-png/portfolio.git
cd portfolio
npm install
npm run dev
```

Vite starts on **http://localhost:5173** and opens it for you.

```bash
npm run build     # production build into dist/
npm run preview   # serve the built dist/ locally to sanity-check it
```

---

## Configuration

Klik can run in two modes:

1. **Offline (default).** With no API key, Klik replies using built-in canned answers matched on keywords ("skills", "projects", "experience"…). The site is fully functional like this.
2. **Live chat.** Provide a free [Google AI Studio](https://aistudio.google.com/apikey) key and Klik answers conversationally, staying in character, using details from my résumé.

To enable live chat:

```bash
cp .env.example .env        # .env is gitignored
# then edit .env:
# VITE_GEMINI_API_KEY=your_key_here
npm run dev                 # restart so Vite picks it up
```

> **A note on the key, because it matters.** Vite inlines every `VITE_*` variable into the client bundle at build time. That means a key shipped this way is still readable by anyone who inspects the deployed site. Keeping it in `.env` does one real thing: it keeps the key out of git history. It does **not** make the key private on a static deploy. If you fork this and need a genuinely private key, route the Gemini call through a serverless function (Vercel/Netlify function, Cloudflare Worker) that holds the key server-side, and have Klik call that endpoint instead of Google directly. The offline fallback exists precisely so you don't *have* to ship a key at all.

---

## Project structure

```
maitreyi-react/
├── public/
│   ├── snow.mp4 · blossoom.mp4 · forest-pixel.mp4 · mountain.mp4 · pond.mp4
│   └── Maitreyi_Gaur.pdf            # résumé, opened by the "Résumé" apple
├── src/
│   ├── main.jsx                     # React entry
│   ├── App.jsx                      # page layout (header, body, tree, Klik, footer)
│   ├── components/
│   │   ├── Header.jsx · Footer.jsx
│   │   ├── Body.jsx                 # the "paper": abstract + numbered sections
│   │   ├── Tree.jsx                 # Figure 1.1 — generated tree + clickable apples
│   │   ├── MiniMe.jsx               # the small seated figure at the trunk
│   │   ├── Portal.jsx               # Figure 1.2 — the scene viewer
│   │   └── Klik.jsx                 # the alien + chat panel + Gemini client
│   ├── scenes/
│   │   ├── ambient.js               # Web Audio soundscape engine
│   │   └── sceneEngine.js           # procedural Canvas scene art
│   └── styles/global.css            # all styling
├── index.html
├── vite.config.js
└── .env.example
```

---

## Making it yours

If you want to fork this as a starting point, the things you'd most likely change:

- **Links** — edit `FRUIT_META` at the top of `src/components/Tree.jsx`. Each entry is one apple: id, display name, URL, colour, and an anchor point on the canvas.
- **Résumé** — drop your PDF in `public/` and point the `resume` entry at it.
- **What Klik knows** — the `KLIK_SYSTEM` prompt and the `CANNED` replies in `src/components/Klik.jsx` are where Klik's knowledge lives. Rewrite them for your own bio.
- **Scenes** — swap the clips in `public/` and update the `LOCATIONS` array in `src/components/Portal.jsx`.
- **Copy** — the abstract and sections 1.1–1.5 are plain JSX in `src/components/Body.jsx`.

---

## Deploying

It's a static site, so the build output in `dist/` can go anywhere. On Vercel or Netlify, point the build command at `npm run build` and the publish directory at `dist`. Remember that if you enable live Klik chat on a static host, the key is exposed (see the configuration note above) — the serverless-proxy route is the fix.

---

## Contact

The links live on the tree, but in plain text:

- **Email** — gaurmaitreyi2@gmail.com
- **GitHub** — [gaurmaitreyi-png](https://github.com/gaurmaitreyi-png)
- **LinkedIn** — [maitreyi-gaur](https://linkedin.com/in/maitreyi-gaur)

Built in New Delhi. If you got this far, go poke Klik.
