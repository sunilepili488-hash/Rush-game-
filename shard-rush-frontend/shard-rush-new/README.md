# SHARD RUSH

Competitive glass-shard puzzle race. Up to 4 players online.

## Stack
- Frontend: React + Vite + TanStack Router → Vercel
- Multiplayer: Cloudflare Workers (Durable Objects)

## Deploy kaise karein

### Step 1 — Server deploy karo (Cloudflare)
```bash
cd ../shard-rush-server
npm install
npx wrangler login
npx wrangler deploy
```
Deploy hone ke baad URL milega: `shard-rush-server.YOUR_USERNAME.workers.dev`

### Step 2 — .env file banao
```bash
cp .env.example .env
# .env mein apna worker URL daalo
VITE_WORKER_HOST=shard-rush-server.YOUR_USERNAME.workers.dev
```

### Step 3 — Vercel pe deploy karo
```bash
npm install
npm run build
# Vercel pe push karo — auto deploy ho jaayega
```
Vercel mein Environment Variable add karo:
- Key: `VITE_WORKER_HOST`
- Value: `shard-rush-server.YOUR_USERNAME.workers.dev`

### Local development
```bash
npm install
cp .env.example .env  # worker URL daalo
npm run dev
```
