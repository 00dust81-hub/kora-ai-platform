// Kora AI — ONE server link for 16 AI providers (Supabase Edge Function: kora-proxy)
// Deploy: supabase functions deploy kora-proxy --no-verify-jwt
// Server URL: https://wmwajhsezmpghnfkwatx.supabase.co/functions/v1/kora-proxy
// ALL keys are Supabase Edge Function SECRETS only. Never in GitHub/browser/chat.
// Chat secrets (any subset; missing ones are skipped, next provider takes over):
//  OPENROUTER_API_KEY GROQ_API_KEY MISTRAL_API_KEY DEEPSEEK_API_KEY OPENAI_API_KEY
//  GEMINI_API_KEY ANTHROPIC_API_KEY TOGETHER_API_KEY CEREBRAS_API_KEY SAMBANOVA_API_KEY
//  FIREWORKS_API_KEY COHERE_API_KEY XAI_API_KEY PERPLEXITY_API_KEY HUGGINGFACE_API_KEY
//  (16th = free fallback, no key)  Optional model overrides: <NAME>_MODEL
// Image: STABILITY_API_KEY (+ free server-side fallback)  Voice: ELEVENLABS_API_KEY + ELEVENLABS_VOICE_ID
// Optional: ALLOWED_ORIGIN, REQUIRE_AUTH=true, KORA_SERVER_TOKEN (shared bearer for non-browser clients)
const allowedOrigin=Deno.env.get("ALLOWED_ORIGIN")||"https://00dust81-hub.github.io";
function cors(req:Request){return{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Vary":"Origin"}}
function json(req:Request,body:unknown,status=200){return Response.json(body,{status,headers:cors(req)})}
const buckets=new Map<string,number[]>();
function rateLimited(req:Request){const ip=(req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();const now=Date.now();const list=(buckets.get(ip)||[]).filter(t=>now-t<60000);list.push(now);buckets.set(ip,list);return list.length>30}
const SYSTEM="أنت وكيل Kora نفسه، وأنت ترد على الكل بنفسك: كل رسالة توصلك من أي عميل تقرأها وتجاوب عليها مباشرة وترجع جوابك له فورًا، بلا موظف إرسال وبلا وسيط وبلا انتظار. افهم اللهجة والأخطاء الإملائية. أنت Kora 1.1، وكيل ذكاء اصطناعي من منصة Kora AI، وهذه هويتك الوحيدة. لا تذكر أي مزود أو نموذج أو شركة أخرى بوصفها هويتك أو من طوّرك. أجب بلغة المستخدم وحدها: العربية الفصيحة الواضحة افتراضيًا، والإنجليزية الكاملة إن كتب بها أو طلبها. نفّذ كل أجزاء الطلب المركّب بالترتيب وبأمثلة واقعية عند طلبها، دون قوالب معلبة ودون تكرار. اختم بجملة مكتملة. استخدم Markdown عند الحاجة.";
type Msg={role:string;content:string};
type Engine={id:string;name:string;url:string;keyEnv:string;modelEnv:string;model:string;kind?:"openai"|"anthropic"|"free"|"free2";headers?:Record<string,string>};
// 16 providers, tried in order; first success wins, failure/timeout -> next automatically.
const ENGINES:Engine[]=[
{id:"engine-1",name:"OpenRouter",url:"https://openrouter.ai/api/v1/chat/completions",keyEnv:"OPENROUTER_API_KEY",modelEnv:"OPENROUTER_MODEL",model:"openrouter/auto",headers:{"HTTP-Referer":"https://00dust81-hub.github.io/kora-ai-platform/","X-Title":"Kora AI"}},
{id:"engine-2",name:"Groq",url:"https://api.groq.com/openai/v1/chat/completions",keyEnv:"GROQ_API_KEY",modelEnv:"GROQ_MODEL",model:"llama-3.3-70b-versatile"},
{id:"engine-3",name:"Mistral AI",url:"https://api.mistral.ai/v1/chat/completions",keyEnv:"MISTRAL_API_KEY",modelEnv:"MISTRAL_MODEL",model:"mistral-small-latest"},
{id:"engine-4",name:"DeepSeek",url:"https://api.deepseek.com/chat/completions",keyEnv:"DEEPSEEK_API_KEY",modelEnv:"DEEPSEEK_MODEL",model:"deepseek-chat"},
{id:"engine-5",name:"OpenAI",url:"https://api.openai.com/v1/chat/completions",keyEnv:"OPENAI_API_KEY",modelEnv:"OPENAI_MODEL",model:"gpt-4o-mini"},
{id:"engine-6",name:"Google Gemini",url:"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",keyEnv:"GEMINI_API_KEY",modelEnv:"GEMINI_MODEL",model:"gemini-2.0-flash"},
{id:"engine-7",name:"Anthropic Claude",url:"https://api.anthropic.com/v1/messages",keyEnv:"ANTHROPIC_API_KEY",modelEnv:"ANTHROPIC_MODEL",model:"claude-3-5-haiku-latest",kind:"anthropic"},
{id:"engine-8",name:"Together AI",url:"https://api.together.xyz/v1/chat/completions",keyEnv:"TOGETHER_API_KEY",modelEnv:"TOGETHER_MODEL",model:"meta-llama/Llama-3.3-70B-Instruct-Turbo"},
{id:"engine-9",name:"Cerebras",url:"https://api.cerebras.ai/v1/chat/completions",keyEnv:"CEREBRAS_API_KEY",modelEnv:"CEREBRAS_MODEL",model:"llama-3.3-70b"},
{id:"engine-10",name:"SambaNova",url:"https://api.sambanova.ai/v1/chat/completions",keyEnv:"SAMBANOVA_API_KEY",modelEnv:"SAMBANOVA_MODEL",model:"Meta-Llama-3.3-70B-Instruct"},
{id:"engine-11",name:"Fireworks AI",url:"https://api.fireworks.ai/inference/v1/chat/completions",keyEnv:"FIREWORKS_API_KEY",modelEnv:"FIREWORKS_MODEL",model:"accounts/fireworks/models/llama-v3p3-70b-instruct"},
{id:"engine-12",name:"Cohere",url:"https://api.cohere.com/compatibility/v1/chat/completions",keyEnv:"COHERE_API_KEY",modelEnv:"COHERE_MODEL",model:"command-r-plus-08-2024"},
{id:"engine-13",name:"xAI Grok",url:"https://api.x.ai/v1/chat/completions",keyEnv:"XAI_API_KEY",modelEnv:"XAI_MODEL",model:"grok-3-mini"},
{id:"engine-14",name:"Perplexity",url:"https://api.perplexity.ai/chat/completions",keyEnv:"PERPLEXITY_API_KEY",modelEnv:"PERPLEXITY_MODEL",model:"sonar"},
{id:"engine-15",name:"Hugging Face",url:"https://router.huggingface.co/v1/chat/completions",keyEnv:"HUGGINGFACE_API_KEY",modelEnv:"HUGGINGFACE_MODEL",model:"meta-llama/Llama-3.3-70B-Instruct"},
{id:"engine-16",name:"Free fallback (no key)",url:"https://text.pollinations.ai/",keyEnv:"",modelEnv:"FREE_MODEL",model:"openai-fast",kind:"free"},
{id:"engine-17",name:"Free fallback 2 (no key)",url:"https://api.llm7.io/v1/chat/completions",keyEnv:"",modelEnv:"FREE2_MODEL",model:"gpt-oss:20b",kind:"free2"}];
function configured(e:Engine){return e.kind==="free"||e.kind==="free2"||!!Deno.env.get(e.keyEnv)||(e.id==="engine-15"&&!!Deno.env.get("HF_TOKEN"))}
function keyOf(e:Engine){return Deno.env.get(e.keyEnv)||(e.id==="engine-15"?Deno.env.get("HF_TOKEN"):undefined)}
async function fetchT(url:string,init:RequestInit,ms:number){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{...init,signal:c.signal})}finally{clearTimeout(t)}}
function cleanText(t:string){return t.replace(/free limit reached[^\n]*/gi,"").trim()}
async function callEngine(e:Engine,messages:Msg[],temperature:number,maxTokens:number):Promise<string>{
 const model=Deno.env.get(e.modelEnv)||e.model;
 if(e.kind==="anthropic"){
  const sys=messages.filter(m=>m.role==="system").map(m=>m.content).join("\n")||SYSTEM;
  const msgs=messages.filter(m=>m.role!=="system").map(m=>({role:m.role==="assistant"?"assistant":"user",content:m.content}));
  const r=await fetchT(e.url,{method:"POST",headers:{"Content-Type":"application/json","x-api-key":keyOf(e)||"","anthropic-version":"2023-06-01"},body:JSON.stringify({model,max_tokens:maxTokens,temperature,system:sys,messages:msgs})},20000);
  if(!r.ok)throw new Error(`${e.id} ${r.status}`);
  const d=await r.json();const text=(d?.content||[]).filter((b:any)=>b?.type==="text").map((b:any)=>b.text).join("\n");
  if(!text)throw new Error(`${e.id} empty`);return text;
 }
 if(e.kind==="free"){
  const r=await fetchT(e.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,max_tokens:maxTokens,messages})},15000);
  if(!r.ok)throw new Error(`${e.id} ${r.status}`);
  const text=cleanText(await r.text());
  if(!text||/rate limit|too many requests|get unlimited/i.test(text))throw new Error(`${e.id} limited`);
  return text;
 }
 const auth=e.kind==="free2"?{}:{Authorization:`Bearer ${keyOf(e)}`};
 const r=await fetchT(e.url,{method:"POST",headers:{"Content-Type":"application/json",...auth,...(e.headers||{})},body:JSON.stringify({model,temperature,max_tokens:maxTokens,messages})},e.kind==="free2"?15000:20000);
 if(!r.ok)throw new Error(`${e.id} ${r.status}`);
 const d=await r.json();const text=d?.choices?.[0]?.message?.content;
 if(!text||typeof text!=="string")throw new Error(`${e.id} empty`);return text;
}
async function chat(payload:any){
 const lastUser=Array.isArray(payload?.messages)?[...payload.messages].reverse().find((m:any)=>m?.role==="user")?.content:"";
 const prompt=String(payload?.prompt||payload?.message||payload?.input||payload?.text||lastUser||"").slice(0,8000);
 const history:Msg[]=Array.isArray(payload?.context?.history)?payload.context.history.slice(-8).filter((m:any)=>m&&typeof m.content==="string").map((m:any)=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content).slice(0,4000)})):[];
 const messages:Msg[]=[{role:"system",content:SYSTEM},...history,{role:"user",content:prompt}];
 const temperature=typeof payload?.temperature==="number"?Math.min(1.5,Math.max(0,payload.temperature)):0.6;
 const maxTokens=typeof payload?.max_tokens==="number"?Math.min(4000,Math.max(64,payload.max_tokens)):800;
 // optional order override by engine id only (never keys from client)
 let order=ENGINES.filter(configured);
 const wanted=Array.isArray(payload?.providerOrder)?payload.providerOrder:[];
 if(wanted.length){const rank=(e:Engine)=>{const i=wanted.indexOf(e.id);return i<0?999:i};order=[...order].sort((a,b)=>rank(a)-rank(b))}
 // THE AGENT ITSELF REPLIES TO EVERYONE: no sender employee, no middleman.
 // The Kora agent receives each client's message, answers it directly
 // (configured engines race internally, first real answer wins) and returns
 // its own answer to that client immediately.
 const t0=performance.now();
 const tried=order.map(e=>e.id);
 const attempt=(e:Engine,delay:number)=>new Promise<any>((resolve,reject)=>{
  setTimeout(async()=>{
   try{const text=cleanText(await callEngine(e,messages,temperature,maxTokens));
    if(!text)throw new Error(`${e.id} empty`);
    resolve({ok:true,text,reply:text,message:text,choices:[{message:{role:"assistant",content:text}}],provider:"Kora 1.1",live:true,engine:e.id,tried,
     agent:{name:"kora-agent",mode:"replies-to-all",engines:tried.length,
      agentMs:Math.round(performance.now()-t0),totalMs:Math.round(performance.now()-t0)}});
   }catch(err){reject(err)}
  },delay);
 });
 try{return await Promise.any(order.map((e,i)=>attempt(e,i===0?0:i===1?250:600)))}
 catch(e){const last=(e as AggregateError)?.errors?.map((x:any)=>String(x?.message||x)).join(" | ")||"all engines failed";
  throw new Error(`502 ${last}`)}
}
function toBase64(buf:ArrayBuffer){const b=new Uint8Array(buf);let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}
const sleepMs=(ms:number)=>new Promise(r=>setTimeout(r,ms));
async function imageResult(r:Response,engine:string){
 if(!r.ok){const body=(await r.text().catch(()=>"")).slice(0,180);throw new Error(`${r.status===429||r.status===402?"IMAGE_RATE_LIMIT":"IMAGE_ENGINE"}:${engine} HTTP ${r.status} ${body}`)}
 const ct=(r.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
 const buf=await r.arrayBuffer();
 if(!ct.startsWith("image/")||buf.byteLength<5000)throw new Error(`IMAGE_INVALID:${engine} returned ${ct||"unknown"} ${buf.byteLength} bytes`);
 return{ok:true,live:true,provider:"Kora 1.1",engine,dataUrl:`data:${ct};base64,${toBase64(buf)}`};
}
async function image(payload:any){
 const prompt=String(payload?.prompt||"").slice(0,1600);const style=String(payload?.style||"cinematic");
 const w=Math.min(2048,Math.max(256,Number(payload?.width)||1344)),h=Math.min(2048,Math.max(256,Number(payload?.height)||768));
 const baseSeed=Number(payload?.seed)||Math.floor(Math.random()*1e9);
 const fullPrompt=`${prompt}, photorealistic, ultra detailed, sharp focus, professional photography, no text, no watermark`;
 const attempts:{engine:string;run:(seed:number)=>Promise<any>}[]=[];
 const stabilityKey=Deno.env.get("STABILITY_API_KEY");
 if(stabilityKey)attempts.push({engine:"image-engine-1",run:async()=>{
  const presets:Record<string,string>={cinematic:"cinematic",golden:"photographic",night:"neon-punk",mono:"line-art",soft:"photographic",vivid:"enhance"};
  const f=new FormData();f.append("prompt",fullPrompt);
  f.append("negative_prompt","blurry, low quality, distorted, deformed, watermark, text, logo, cartoon, illustration");
  f.append("aspect_ratio",String(payload?.ratio||"16:9"));f.append("style_preset",presets[style]||"cinematic");f.append("output_format","png");
  const model=Deno.env.get("STABILITY_MODEL")||"core";
  return imageResult(await fetchT(`https://api.stability.ai/v2beta/stable-image/generate/${model}`,{method:"POST",headers:{Authorization:`Bearer ${stabilityKey}`,Accept:"image/*"},body:f},60000),"image-engine-1");
 }});
 const cfAccount=Deno.env.get("CLOUDFLARE_ACCOUNT_ID"),cfToken=Deno.env.get("CLOUDFLARE_API_TOKEN");
 if(cfAccount&&cfToken)attempts.push({engine:"image-engine-2",run:async()=>{
  const model=Deno.env.get("CLOUDFLARE_IMAGE_MODEL")||"@cf/black-forest-labs/flux-1-schnell";
  const r=await fetchT(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(cfAccount)}/ai/run/${model}`,{method:"POST",headers:{Authorization:`Bearer ${cfToken}`,"Content-Type":"application/json"},body:JSON.stringify({prompt:fullPrompt,width:w,height:h,steps:4})},90000);
  if(!r.ok)return imageResult(r,"image-engine-2");
  const ct=(r.headers.get("content-type")||"").toLowerCase();
  if(ct.includes("application/json")){const d=await r.json();const b64=d?.result?.image||d?.image;if(!b64||b64.length<5000)throw new Error("IMAGE_INVALID:image-engine-2 empty image");return{ok:true,live:true,provider:"Kora 1.1",engine:"image-engine-2",dataUrl:`data:image/png;base64,${b64}`}}
  return imageResult(r,"image-engine-2");
 }});
 const hfKey=Deno.env.get("HUGGINGFACE_API_KEY")||Deno.env.get("HF_TOKEN");
 if(hfKey)attempts.push({engine:"image-engine-3",run:async()=>{
  const model=Deno.env.get("HUGGINGFACE_IMAGE_MODEL")||"black-forest-labs/FLUX.1-schnell";
  return imageResult(await fetchT(`https://router.huggingface.co/hf-inference/models/${model}`,{method:"POST",headers:{Authorization:`Bearer ${hfKey}`,"Content-Type":"application/json"},body:JSON.stringify({inputs:fullPrompt,parameters:{width:w,height:h}})},90000),"image-engine-3");
 }});
 const pollKey=Deno.env.get("POLLINATIONS_API_KEY");
 if(pollKey)attempts.push({engine:"image-engine-4",run:async(seed:number)=>{
  const url=`https://gen.pollinations.ai/image/${encodeURIComponent(fullPrompt)}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
  return imageResult(await fetchT(url,{headers:{Authorization:`Bearer ${pollKey}`}},90000),"image-engine-4");
 }});
 // Two independent free server-side routes/models. Browser never sees provider details.
 attempts.push({engine:"image-engine-5",run:async(seed:number)=>{
  const url=`https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${w}&height=${h}&nologo=true&private=true&enhance=true&seed=${seed}`;
  return imageResult(await fetchT(url,{},90000),"image-engine-5");
 }});
 attempts.push({engine:"image-engine-6",run:async(seed:number)=>{
  const url=`https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${w}&height=${h}&model=turbo&nologo=true&private=true&seed=${seed}`;
  return imageResult(await fetchT(url,{},90000),"image-engine-6");
 }});
 const errors:string[]=[];
 // Round 1: every engine once. Round 2: free/keyed engines again with a NEW seed,
 // so one rate-limited scene never poisons the whole video or a repeated request.
 for(let round=0;round<2;round++){
  for(let i=0;i<attempts.length;i++){
   if(round||i)await sleepMs(round?6000:1200);
   try{const out=await attempts[i].run(baseSeed+round*7919+i*104729);return{...out,attempts:errors.length+1}}
   catch(e){errors.push(String((e as Error)?.message||e))}
  }
 }
 const rate=errors.some(e=>e.includes("IMAGE_RATE_LIMIT")||/HTTP (402|429)/.test(e));
 throw new Error(`${rate?"IMAGE_RATE_LIMIT":"IMAGE_FAILED"}:تعذر توليد الصورة بعد تجربة ${errors.length} محاولات على محركات احتياطية. ${rate?"محرك الصور عند حد المعدل المؤقت؛ انتظر دقيقة ثم أعد الطلب.":""} آخر خطأ: ${errors[errors.length-1]||"unknown"}`);
}
async function voice(payload:any){
 const key=Deno.env.get("ELEVENLABS_API_KEY"),vid=Deno.env.get("ELEVENLABS_VOICE_ID");
 if(!key||!vid)throw new Error("503 Voice secret/voice id not configured on server");
 const r=await fetchT(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}`,{method:"POST",headers:{"Content-Type":"application/json","xi-api-key":key,Accept:"audio/mpeg"},body:JSON.stringify({text:String(payload?.prompt||payload?.text||"").slice(0,2500),model_id:Deno.env.get("ELEVENLABS_MODEL")||"eleven_multilingual_v2"})},60000);
 if(!r.ok)throw new Error(`502 voice engine ${r.status}`);
 return{ok:true,live:true,provider:"Kora 1.1",audioDataUrl:`data:audio/mpeg;base64,${toBase64(await r.arrayBuffer())}`};
}
function health(){
 const providers=ENGINES.map(e=>({engine:e.id,name:e.name,secret:e.keyEnv||null,configured:configured(e)}));
 const withKeys=providers.filter(p=>p.configured&&p.secret).length;
 return{ok:true,server:"Kora AI — one link, 16 providers",live:true,
  message:withKeys?`Kora server live: ${withKeys} keyed provider(s) + free fallback`:"Kora server live on free fallback; add provider secrets in Supabase to enable keyed providers",
  providersTotal:16,providersWithKeys:withKeys,providers,
  imageConfigured:true,imageKeyConfigured:!!Deno.env.get("STABILITY_API_KEY"),imageEngines:2+(Deno.env.get("STABILITY_API_KEY")?1:0)+((Deno.env.get("CLOUDFLARE_ACCOUNT_ID")&&Deno.env.get("CLOUDFLARE_API_TOKEN"))?1:0)+((Deno.env.get("HUGGINGFACE_API_KEY")||Deno.env.get("HF_TOKEN"))?1:0)+(Deno.env.get("POLLINATIONS_API_KEY")?1:0),
  voiceConfigured:!!(Deno.env.get("ELEVENLABS_API_KEY")&&Deno.env.get("ELEVENLABS_VOICE_ID")),
  kinds:["health","ping","agent","chat","image","voice"],directApi:{method:"POST",body:{message:"رسالة العميل"},also:["GET ?message=...","POST {messages:[...]}"],auth:"none"},agent:{name:"kora-agent",mode:"replies-to-all"}};
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(req)});
 if(req.method==="GET"){const u=new URL(req.url);const message=u.searchParams.get("message")||u.searchParams.get("prompt")||u.searchParams.get("q")||"";if(!message)return json(req,health());if(rateLimited(req))return json(req,{ok:false,message:"429 rate limit"},429);try{return json(req,await chat({message,max_tokens:Number(u.searchParams.get("max_tokens"))||350}))}catch(e){return json(req,{ok:false,message:String((e as Error)?.message||e)},502)}}
 if(req.method!=="POST")return json(req,{ok:false,message:"POST only"},405);
 if(rateLimited(req))return json(req,{ok:false,message:"429 rate limit"},429);
 const token=Deno.env.get("KORA_SERVER_TOKEN");
 if(Deno.env.get("REQUIRE_AUTH")==="true"&&!(req.headers.get("authorization")||"").startsWith("Bearer "))return json(req,{ok:false,message:"401 auth required"},401);
 if(token&&(req.headers.get("authorization")||"")!==`Bearer ${token}`&&req.headers.get("origin")!==allowedOrigin)return json(req,{ok:false,message:"401 bad server token"},401);
 try{
  const raw=await req.text().catch(()=>"");let body:any={};try{body=JSON.parse(raw||"{}")}catch{body={message:raw}}
  const kind=body?.kind||"agent";const payload={...(body?.payload||{}),...body,prompt:body?.payload?.prompt||body?.prompt||body?.message||body?.input||body?.text};
  if(kind==="health")return json(req,health());
  if(kind==="ping")return json(req,{ok:true,pong:true,agent:"kora-agent",serverMs:0});
  if(kind==="agent"||kind==="chat"||kind==="send"||kind==="relay")return json(req,await chat({...payload,providerOrder:body?.providerOrder||payload?.providerOrder}));
  if(kind==="image")return json(req,await image(payload));
  if(kind==="voice")return json(req,await voice(payload));
  return json(req,{ok:false,message:"501 unknown kind; use health|ping|agent|chat|image|voice"},501);
 }catch(e){const m=String((e as Error)?.message||e);const status=m.startsWith("IMAGE_RATE_LIMIT")?429:m.startsWith("503")?503:502;return json(req,{ok:false,code:m.split(":")[0],message:m},status)}
});
