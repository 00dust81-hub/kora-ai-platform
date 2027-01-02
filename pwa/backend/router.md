# Kora backend router
Production route: Supabase Edge Function `kora-proxy`
https://wmwajhsezmpghnfkwatx.supabase.co/functions/v1/kora-proxy
POST {"kind":"health"|"chat"|"image"|"voice","payload":{...}}
Keys live only in Supabase Edge Function Secrets. The PWA classifies intent into
tier 1 instant, tier 2 deep/live-search, tier 3 proactive project, then calls the server.
Offline messages are stored in IndexedDB and retried on reconnect.
