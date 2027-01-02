# Kora Direct API

Endpoint: `https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy`

No login and no client API key.

```js
const reply = await fetch('https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({message: 'مرحبًا'})
}).then(r => r.json());
console.log(reply.text);
```

Compatibility body that works on the currently deployed server too:

```json
{"kind":"chat","message":"مرحبًا","payload":{"prompt":"مرحبًا","max_tokens":350}}
```

See `../API-PROMPT.md` for the agent prompt and `openapi.json` for the machine-readable contract.
