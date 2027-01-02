export const KORA_API_URL = 'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy';

export async function askKora(message, options = {}) {
  const response = await fetch(KORA_API_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      kind: 'chat',
      message,
      payload: {prompt: message, max_tokens: options.maxTokens || 350, temperature: options.temperature ?? 0.4}
    }),
    signal: options.signal
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.text) throw new Error(data.message || `Kora API HTTP ${response.status}`);
  return data.text;
}

if (typeof window !== 'undefined') window.askKora = askKora;
