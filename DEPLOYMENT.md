# Synesthesia Deployment Guide

Step-by-step instructions to set up ElevenLabs, configure Vercel, and deploy the application.

---

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18 installed
- [Git](https://git-scm.com/) installed
- A GitHub account
- A [Vercel](https://vercel.com/) account
- An [ElevenLabs](https://elevenlabs.io/) account

---

## 1. Get an ElevenLabs API Key

1. Go to [elevenlabs.io](https://elevenlabs.io/) and sign up (or log in).
2. Navigate to **Profile** (click your avatar in the top-right corner).
3. Copy your **API Key** from the profile page. You will need this in a later step.
4. Note your plan limits:
   - **Free tier**: 10,000 characters/month for TTS, limited music/SFX credits.
   - **Starter+**: Higher quotas. The app makes frequent API calls (SFX on every stroke, music every 45 seconds), so a paid plan is recommended for heavy use.

### ElevenLabs APIs Used

| API | Endpoint | Usage in App |
|-----|----------|--------------|
| Text-to-Speech | `/v1/text-to-speech/{voice_id}` | Artwork narration on demand |
| Sound Generation | `/v1/sound-generation` | Sound effects on every completed stroke |
| Music Generation | `/v1/music/detailed` | Ambient background music (regenerates every 45s) |

---

## 2. Fork and Clone the Repository

```bash
# Fork via GitHub UI first, then:
git clone https://github.com/<your-username>/synesthesia.git
cd synesthesia
npm install
```

---

## 3. Set Up Local Environment

1. Create a `.env` file in the project root:

```bash
cp .env.example .env
```

2. Open `.env` and paste your ElevenLabs API key:

```
ELEVENLABS_API_KEY=sk_your_actual_key_here
```

3. Verify local development works:

```bash
npm run dev
```

4. Open `http://localhost:5173` in your browser. Draw on the canvas to confirm:
   - Sounds play (Web Audio oscillators work without any API key).
   - SFX and music generation trigger (requires a valid API key for ElevenLabs calls).
   - Open browser DevTools > Console to check for any API errors.

> **Note:** The API key is only used server-side (in the Vercel serverless functions). During local dev, Vite does not run the `api/` directory as serverless functions. You need to either deploy to Vercel or use a local serverless emulator (see Section 6).

---

## 4. Deploy to Vercel

### 4a. Connect GitHub to Vercel

1. Go to [vercel.com](https://vercel.com/) and sign in (GitHub OAuth recommended).
2. Click **Add New > Project**.
3. Import your `synesthesia` repository from GitHub.
4. Vercel auto-detects the Vite framework. The default settings should be:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### 4b. Configure Environment Variables

Before clicking Deploy, add the environment variable:

1. In the Vercel project setup screen, expand **Environment Variables**.
2. Add:
   - **Key:** `ELEVENLABS_API_KEY`
   - **Value:** `sk_your_actual_key_here`
   - **Environments:** Select all three: `Production`, `Preview`, `Development`
3. Click **Add**.

> **Important:** Never commit your API key to Git. The `.env` file is already in `.gitignore`.

### 4c. Deploy

1. Click **Deploy**.
2. Wait for the build to complete (usually 1-2 minutes).
3. Vercel assigns a URL like `synesthesia-<hash>.vercel.app`.

### 4d. Verify the Deployment

1. Open the Vercel-assigned URL.
2. Draw on the canvas.
3. Confirm:
   - Brush strokes produce sounds.
   - SFX play on stroke completion (ElevenLabs Sound Generation).
   - Background music starts after a few seconds and regenerates (ElevenLabs Music).
   - No errors in browser DevTools console.

---

## 5. How the Vercel Serverless Functions Work

The `api/` directory contains three Vercel serverless functions that act as proxies to ElevenLabs:

```
api/
  music.ts   -> POST /api/music   -> ElevenLabs Music API
  sfx.ts     -> POST /api/sfx     -> ElevenLabs Sound Generation API
  tts.ts     -> POST /api/tts     -> ElevenLabs Text-to-Speech API
```

**Why a proxy?** The ElevenLabs API key is secret. The frontend cannot include it in client-side code. Instead:

1. Frontend calls `POST /api/sfx` (or `/api/music`, `/api/tts`) with the prompt text.
2. Vercel serverless function receives the request, attaches the `ELEVENLABS_API_KEY` from environment variables, and forwards the request to ElevenLabs.
3. ElevenLabs returns audio data, which the serverless function streams back to the browser.

The `vercel.json` file configures routing:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" }
  ]
}
```

---

## 6. Local Development with Serverless Functions

During `npm run dev`, Vite serves the frontend but does **not** execute the `api/` serverless functions. To test the full stack locally:

### Option A: Use `vercel dev` (Recommended)

```bash
# Install the Vercel CLI globally
npm install -g vercel

# Link to your Vercel project (first time only)
vercel link

# Pull environment variables locally
vercel env pull .env.local

# Start the local dev server (runs both Vite + serverless functions)
vercel dev
```

This serves the frontend at `http://localhost:3000` and runs the `api/` functions as local serverless endpoints.

### Option B: Deploy and Test on Vercel Preview

Every Git push to a non-main branch creates a **Preview Deployment** on Vercel. Use these for testing before merging to production.

---

## 7. Custom Domain (Optional)

1. In the Vercel dashboard, go to your project > **Settings > Domains**.
2. Add your custom domain.
3. Follow Vercel's DNS configuration instructions (add a CNAME record).
4. SSL is provisioned automatically.

---

## 8. Monitoring and Troubleshooting

### Check Vercel Function Logs

1. Go to Vercel Dashboard > your project > **Logs**.
2. Filter by **Serverless Function** to see API call logs.
3. Errors from ElevenLabs (invalid key, rate limits, etc.) appear here.

### Common Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| "API key not configured" in function logs | `ELEVENLABS_API_KEY` not set in Vercel | Add it in Project Settings > Environment Variables |
| SFX/music silent, Web Audio still works | ElevenLabs API call failed; app degrades gracefully | Check function logs for the specific error |
| "Method not allowed" | Frontend sending GET instead of POST | Should not happen; check `src/api/client.ts` |
| 429 Too Many Requests | ElevenLabs rate limit hit | Upgrade ElevenLabs plan or reduce regeneration frequency |
| Music not regenerating | Interval not firing | Check browser console; music regenerates every 45 seconds |
| Build fails on Vercel | TypeScript error or missing dependency | Run `npm run build` locally to reproduce |

### Adjusting API Call Frequency

If you hit ElevenLabs rate limits, reduce the call frequency:

- **Music regeneration interval**: Edit `src/api/music.ts`, change the `45000` ms interval (line ~19).
- **SFX on every stroke**: Edit `src/api/sfx.ts` to add debouncing or throttle logic.
- **Cache size**: Edit `src/api/cache.ts`, increase the `20` entry limit to cache more responses.

---

## 9. Updating Environment Variables

### Via Vercel Dashboard

1. Go to Project > **Settings > Environment Variables**.
2. Edit or add variables.
3. Redeploy: **Deployments** > latest deployment > **Redeploy**.

### Via Vercel CLI

```bash
# Add or update a variable
vercel env add ELEVENLABS_API_KEY

# Pull latest env vars locally
vercel env pull .env.local
```

---

## 10. Production Checklist

- [ ] ElevenLabs API key created and copied
- [ ] Repository forked and cloned
- [ ] `.env` file created locally (never committed)
- [ ] `npm run build` passes locally (no TypeScript errors)
- [ ] `npm run lint` passes locally
- [ ] Vercel project created and linked to GitHub repo
- [ ] `ELEVENLABS_API_KEY` environment variable set in Vercel for all environments
- [ ] Deployment succeeds and returns a working URL
- [ ] Drawing on canvas produces sound (Web Audio oscillators)
- [ ] Completed strokes trigger SFX (ElevenLabs)
- [ ] Background music plays and regenerates (ElevenLabs)
- [ ] No errors in browser DevTools console
- [ ] No errors in Vercel function logs

---

## Architecture Summary

```
Browser (React + Vite)
  |
  |-- Canvas.tsx: pointer events -> stroke lifecycle
  |-- noteMapper.ts: stroke -> NoteEvent[] -> Web Audio oscillators (no API needed)
  |-- sfx.ts: POST /api/sfx -> Vercel Function -> ElevenLabs Sound Generation
  |-- music.ts: POST /api/music -> Vercel Function -> ElevenLabs Music
  |-- tts.ts: POST /api/tts -> Vercel Function -> ElevenLabs TTS
  |
Vercel Serverless Functions (api/*.ts)
  |-- Reads ELEVENLABS_API_KEY from Vercel environment
  |-- Forwards request to api.elevenlabs.io with the key
  |-- Streams audio back to browser
```

The ElevenLabs API key **never** leaves the server. All client-to-server communication goes through `/api/*` endpoints that Vercel routes to the serverless functions.
