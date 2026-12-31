// Kora secure proxy. Deploy as a Supabase Edge Function.
// Server secrets: OPENROUTER_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY,
// STABILITY_API_KEY, ELEVENLABS_API_KEY. Never put these in browser code.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const providers: Record<string, { url: string; key: string; model: string }> = {
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", key: "OPENROUTER_API_KEY", model: "openai/gpt-4o-mini" },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", key: "GROQ_API_KEY", model: "llama-3.3-70b-versatile" },
  mistral: { url: "https://api.mistral.ai/v1/chat/completions", key: "MISTRAL_API_KEY", model: "mistral-small-latest" },
};
async function chat(prompt: string, order: string[]) {
  let last = "No provider configured";
  for (const id of order) {
    const p = providers[id];
    const key = p && Deno.env.get(p.key);
    if (!p || !key) { last = `${id}: missing server secret`; continue; }
    try {
      const res = await fetch(p.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: p.model, messages: [
          { role: "system", content: "أنت Kora AI، وكيل عربي عملي. أجب بالعربية الفصيحة، بخطوات واضحة وتحقق قبل التسليم." },
          { role: "user", content: prompt.slice(0, 8000) },
        ] }),
      });
      if (!res.ok) { last = `${id}: ${res.status}`; continue; }
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text) return { text, provider: id };
      last = `${id}: empty response`;
    } catch (e) { last = `${id}: ${String(e)}`; }
  }
  throw new Error(last);
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { kind, payload = {}, providerOrder = ["openrouter", "groq", "mistral"] } = await req.json();
    if (kind === "health") {
      const id = payload.provider;
      const configured = id === "stability" ? !!Deno.env.get("STABILITY_API_KEY")
        : id === "elevenlabs" ? !!Deno.env.get("ELEVENLABS_API_KEY")
        : !!Deno.env.get(providers[id]?.key || "");
      return Response.json({ ok: configured, message: configured ? "المزود مربوط على الخادم." : "سر المزود غير مضبوط على الخادم بعد." }, { headers: cors });
    }
    if (kind === "chat") return Response.json(await chat(String(payload.prompt || ""), providerOrder), { headers: cors });
    return Response.json({ ok: false, message: "هذا النوع يحتاج تنفيذ مزود وسائط على الخادم قبل تفعيله حيًا." }, { status: 501, headers: cors });
  } catch (e) {
    return Response.json({ ok: false, message: String(e) }, { status: 500, headers: cors });
  }
});
