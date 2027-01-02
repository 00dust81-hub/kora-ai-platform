# Kora Relay Server (Vercel)

Endpoint after deployment: `POST /api/kora-relay`

- Ping: `{"kind":"ping"}`
- Relay: `{"kind":"relay","payload":{"prompt":"ما عاصمة مصر؟","max_tokens":350}}`
- Health: `{"kind":"health"}`

Provider keys belong only in Vercel Environment Variables, never in GitHub/browser/chat. Without keys, the free fallback engines race in parallel.
