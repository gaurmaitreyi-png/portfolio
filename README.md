# Maitreyi Gaur — Portfolio (React + Vite)

A textbook-chapter portfolio with an interactive resource tree, an alien margin companion (Klik), and a Ghibli-style portal viewer with 6 scenes.

## Setup

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Forest video

Place your forest video at `public/forest-video.mp4`. The portal will autoplay it on loop when "forest" is selected. If the file is missing, a procedural forest is drawn as fallback.

## Gemini chatbot

The key is read from an environment variable — it is never hardcoded in source.

1. Copy `.env.example` to `.env` (the `.env` file is gitignored).
2. Put your free key in it: `VITE_GEMINI_API_KEY=your_key_here` (get one at https://aistudio.google.com/apikey).
3. Restart `npm run dev`.

Without a key, Klik falls back to built-in canned replies, so the site still works.

> **Security note:** Vite inlines `VITE_*` variables into the client bundle at
> build time, so a key shipped this way is still readable by anyone who inspects
> the deployed site. Using `.env` keeps the key out of your git history (the real
> win), but it is **not** private on a static deploy. For a truly private key,
> route the request through a serverless function (Vercel/Netlify function,
> Cloudflare Worker, etc.) that holds the key server-side and have Klik call that
> endpoint instead of Google directly.

## Resume PDF

Open `src/components/Tree.jsx` and replace `REPLACE_WITH_RESUME_PDF_ID` with your Google Drive file ID for the resume.

## Build

```bash
npm run build
```

Output goes to `dist/`. Deploy that folder to Vercel, Netlify, or anywhere static.
