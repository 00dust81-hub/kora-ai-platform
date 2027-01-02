const SERVER='https://wmwajhsezmpghnfkwatx.supabase.co/functions/v1/kora-proxy';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const icon=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
let deep=false,deferredInstall=null,currentChat=localStorage.koraPwaChat||'c'+Date.now(),activeAbort=null,studioSeg='explore';
const safeParse=(v,f)=>{try{const x=JSON.parse(v||'null');return x??f}catch{return f}};
let chats=safeParse(localStorage.koraPwaChats,[]),images=safeParse(localStorage.koraPwaImages,[]),jobs=safeParse(localStorage.koraPwaJobs,[]);
if(!Array.isArray(chats))chats=[];if(!Array.isArray(images))images=[];if(!Array.isArray(jobs))jobs=[];
let prefs=safeParse(localStorage.koraPrefs,{});if(!prefs||typeof prefs!=='object')prefs={};
prefs=Object.assign({theme:'dark',lang:'ar',font:1,name:'',email:'',instructions:'',memory:'',notify:false,voiceRate:1,usage:{msg:0,img:0,job:0}},prefs);
const save=()=>{try{localStorage.koraPwaChats=JSON.stringify(chats.slice(0,50));localStorage.koraPwaJobs=JSON.stringify(jobs.slice(0,20));localStorage.koraPwaChat=currentChat;localStorage.koraPrefs=JSON.stringify(prefs)}catch(e){console.error('[Kora] save failed',e)}
 try{localStorage.koraPwaImages=JSON.stringify(images.slice(0,12))}catch{try{images=images.slice(0,4);localStorage.koraPwaImages=JSON.stringify(images)}catch{}}};
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',3400)}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
/* theme */
function applyTheme(){const dark=prefs.theme==='dark'||(prefs.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.body.classList.toggle('light',!dark);document.querySelector('meta[name=theme-color]').content=dark?'#000000':'#ffffff';document.documentElement.style.setProperty('--fontscale',prefs.font)}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);applyTheme();
/* offline queue */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open('kora-pwa',1);r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function qAdd(item){try{const d=await db();d.transaction('queue','readwrite').objectStore('queue').put(item)}catch{const q=JSON.parse(localStorage.koraQueue||'[]');q.push(item);localStorage.koraQueue=JSON.stringify(q)}}
async function qAll(){try{const d=await db();return await new Promise(res=>{const r=d.transaction('queue').objectStore('queue').getAll();r.onsuccess=()=>res(r.result||[])})}catch{return JSON.parse(localStorage.koraQueue||'[]')}}
async function qDel(id){try{const d=await db();d.transaction('queue','readwrite').objectStore('queue').delete(id)}catch{localStorage.koraQueue=JSON.stringify(JSON.parse(localStorage.koraQueue||'[]').filter(x=>x.id!==id))}}
/* router */
function route(text){
 if(deep)return 2;
 if(/(مشروع|موقع|تطبيق|منصة|دراسة شاملة|خطة (كاملة|طويلة|مشروع)|عدة ملفات)/.test(text)&&/(اعمل|ابن|صمم|أنشئ|انشئ|كامل|شامل)/.test(text))return 3;
 if(text.length>260||/(قارن|برمج|كود|معادلة|بعمق|بحث حي|ابحث في الإنترنت)/.test(text))return 2;
 return 1;
}
async function liveContext(text,signal){
 if(!/(أحدث|اخبار|أخبار|سعر اليوم|ابحث|بحث حي)/.test(text))return'';
 const c=linkedSignal(signal,900);
 try{const r=await fetch('https://ar.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=3&srsearch='+encodeURIComponent(text),{signal:c.signal});const d=await r.json();
  return (d.query?.search||[]).map(x=>x.title+': '+x.snippet.replace(/<[^>]+>/g,'')).join('\n')}catch{return''}finally{c.done()}
}
function linkedSignal(parent,ms){
 const c=new AbortController();const t=setTimeout(()=>c.abort('attempt-timeout'),ms);
 const onAbort=()=>c.abort(parent?.reason||'user');
 if(parent){if(parent.aborted)onAbort();else parent.addEventListener('abort',onAbort,{once:true})}
 return{signal:c.signal,done:()=>{clearTimeout(t);parent?.removeEventListener?.('abort',onAbort)}};
}
function stripLeaks(t){
 /* remove leaked UI component/icon names outside code fences */
 return String(t||'').split(/(```[\s\S]*?```)/g).map((seg,i)=>{
  if(i%2)return seg;
  return seg
   .replace(/<\/?[A-Z][A-Za-z0-9]*(?:\s[^>]*)?\/?>/g,'')
   .replace(/\b[A-Za-z][A-Za-z0-9]*Icons?\b/g,'')
   .replace(/\b[A-Za-z]+[_-]icon\b/gi,'')
   .replace(/[`\[\(]\s*[`\]\)]/g,'')
   .replace(/[ \t]{2,}/g,' ')
   .replace(/ +([،.!؟:؛])/g,'$1');
 }).join('').replace(/\n{3,}/g,'\n\n');
}
function cleanAnswer(t,userText){
 t=stripLeaks(String(t||'')).replace(/نيموترون|Nemotron|NVIDIA|Pollinations|pollinations\.ai/gi,'Kora').trim();
 const arabicUser=/[\u0600-\u06FF]/.test(userText||'');
 const seen=new Set();
 t=t.split('\n').filter(l=>{
  const k=l.trim();if(!k)return true;
  if(seen.has(k))return false;seen.add(k);
  if(arabicUser&&!/^```/.test(k)){
   const latin=(k.match(/[A-Za-z]/g)||[]).length,arab=(k.match(/[\u0600-\u06FF]/g)||[]).length;
   if(latin>18&&arab<4)return false; /* drop pure-English leak lines */
  }
  return true;
 }).join('\n');
 t=t.replace(/\bhow can I help you\??/gi,'كيف أقدر أساعدك؟').replace(/\bhello\b/gi,'مرحباً');
 if(arabicUser)t=t.replace(/(^|\s)[A-Za-z][A-Za-z ,.'’\-]{12,}[.!?]?/g,(m)=>/```/.test(m)?m:' ');
 return t.trim();
}
async function serverCall(kind,payload,signal){
 let r;
 try{r=await fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,payload}),signal})}
 catch(e){console.error('[Kora] API request failed:',e);throw e}
 const d=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(d.error||d.message||('HTTP '+r.status));e.status=r.status;console.error('[Kora] API error:',e,d);throw e}
 return d;
}
function instantGreeting(text){
 const t=text.trim().replace(/[.!؟?،,]/g,'').replace(/\s+/g,' ');
 if(/^(مرحبا|مرحباً|هلا|أهلا|اهلا|السلام عليكم|صباح الخير|مساء الخير|هاي|سلام)$/.test(t))return 'مرحباً! كيف أقدر أساعدك اليوم؟';
 if(/^(مرحبا|مرحباً|هلا|أهلا|اهلا)? ?(كيفك|كيكف|كيف حالك|شو أخبارك|شو اخبارك)( كويس)?$/.test(t)||t==='كيكف كويس')return 'أنا بخير، شكراً لسؤالك. كيفك أنت؟';
 if(/^(شكرا|شكراً|يسلمو|تمام|كويس|ممتاز)$/.test(t))return 'العفو! أي شيء ثاني أقدر أساعدك فيه؟';
 if(/^(من أنت|من انت|مين أنت|مين انت|شو اسمك|ما اسمك)$/.test(t))return 'أنا Kora، مساعدك الذكي. اسألني أي شيء.';
 if(/(كم الساعة|شو الساعة|ما الوقت)/.test(t))return 'الساعة الآن '+new Date().toLocaleTimeString('ar',{hour:'numeric',minute:'2-digit'})+'.';
 if(/(شو تاريخ اليوم|ما تاريخ اليوم|كم تاريخ اليوم)/.test(t))return 'اليوم '+new Date().toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'.';
 const m=t.replace(/^(كم|احسب|شو ناتج|ما ناتج)\s*/,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/ضرب/g,'*').replace(/زائد/g,'+').replace(/ناقص/g,'-').replace(/على/g,'/');
 if(/^[0-9+\-*/(). ]+$/.test(m)&&/[0-9]/.test(m)&&/[+\-*/]/.test(m)){
  try{const v=Function('"use strict";return('+m+')')();if(Number.isFinite(v))return 'الناتج: '+(Math.round(v*1e10)/1e10)+'.'}catch{}
 }
 return '';
}
/* Fast reply chain: server (keyed engines if configured) -> direct free engine
   from the user's own network -> second free engine -> one direct retry.
   The shared server free quota can exhaust; the direct routes use the
   visitor's own network quota, so a reply still arrives. */
/* Automatic agent link: the platform sends every message straight to the
   Kora agent on the server; the agent reads it, answers it itself, and the
   answer is handed back to the client. No manual step, no sender employee.
   The live server still answers on 'chat' (agent kind returns 501 until the
   new server version is deployed), so a 501 converts instantly to 'chat'
   on the same server link and the client still gets the agent's answer. */
async function attemptServer(prompt,maxTokens,signal){
 const c=linkedSignal(signal,10000);
 try{
  /* Direct API entry: one POST, no login, no client key. The compatibility
     fields make the same body work on the live server and the new server. */
  const r=await fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'chat',message:prompt,payload:{prompt,max_tokens:maxTokens,temperature:0.4}}),signal:c.signal});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.message||('HTTP '+r.status));
  const text=d.text||d.reply||d.message;
  if(!text||/free limit|rate limit/i.test(text))throw new Error('empty/limited');return text}
 finally{c.done()}
}
async function attemptDirect(prompt,maxTokens,signal){
 const c=linkedSignal(signal,10000);
 try{const r=await fetch('https://text.pollinations.ai/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'openai-fast',max_tokens:maxTokens,messages:[{role:'system',content:'أنت Kora. أجب بالعربية النقية فقط، باختصار ووضوح، دون ذكر أي مزود.'},{role:'user',content:prompt}]}),signal:c.signal});
  const text=(await r.text()).trim();
  if(!r.ok||!text||/free limit|rate limit|too many requests|get unlimited/i.test(text))throw new Error('direct '+r.status);
  return text}
 finally{c.done()}
}
async function attemptSecond(prompt,maxTokens,signal){
 const c=linkedSignal(signal,9000);
 try{const r=await fetch('https://api.llm7.io/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-oss:20b',max_tokens:maxTokens,messages:[{role:'system',content:'أنت Kora. أجب بالعربية النقية فقط، باختصار ووضوح، دون ذكر أي مزود.'},{role:'user',content:prompt}]}),signal:c.signal});
  const d=await r.json().catch(()=>({}));const text=d?.choices?.[0]?.message?.content;
  if(!r.ok||!text)throw new Error('second '+r.status);return text}
 finally{c.done()}
}
async function chatChain(prompt,maxTokens,signal){
 const cacheKey='koraAns:'+prompt.slice(0,300);
 try{const hit=JSON.parse(localStorage.getItem(cacheKey)||'null');if(hit&&Date.now()-hit.t<86400000)return hit.v}catch{}
 /* Parallel staggered race: a slow/dead route can no longer block the reply
    for 30-45s on a phone. First real answer wins, the rest are aborted. */
 const race=new AbortController();
 const onAbort=()=>race.abort(signal?.reason||'user');
 if(signal){if(signal.aborted)onAbort();else signal.addEventListener('abort',onAbort,{once:true})}
 const delayed=(ms,fn)=>new Promise((resolve,reject)=>{
  const t=setTimeout(()=>{fn(prompt,maxTokens,race.signal).then(resolve,reject)},ms);
  race.signal.addEventListener('abort',()=>{clearTimeout(t);reject(race.signal.reason||new Error('aborted'))},{once:true});
 });
 try{
  const text=await Promise.any([
   attemptServer(prompt,maxTokens,race.signal),
   delayed(800,attemptDirect),
   delayed(1800,attemptSecond),
   delayed(3500,attemptServer)
  ]);
  try{localStorage.setItem(cacheKey,JSON.stringify({t:Date.now(),v:text}))}catch{}
  return text;
 }catch(e){
  if(signal?.aborted)throw signal.reason||e;
  console.error('[Kora] all chat routes failed:',e);
  throw e;
 }finally{race.abort('done');signal?.removeEventListener?.('abort',onAbort)}
}
async function serverChat(text,tier,signal){
 const greeting=instantGreeting(text);
 if(greeting)return greeting;
 const ctx=tier===2?await liveContext(text,signal):'';
 const extra=[prefs.instructions?'تعليمات المستخدم: '+prefs.instructions:'',prefs.memory?'ذاكرة المستخدم: '+prefs.memory:''].filter(Boolean).join('\n');
 const base='أنت Kora. أجب بالعربية النقية بنفس لهجة المستخدم، افهم أخطاءه الإملائية، لا تكرر ولا تذكر أي مزود أو محرك.';
 const instruction=tier===1?base+' رد مختصر مباشر.':tier===2?base+' أجب بدقة منظمة مع مثال عند الحاجة.':base+' نفذ المشروع بخطوات عملية مفصلة.';
 const prompt=instruction+(extra?'\n'+extra:'')+(ctx?'\nسياق بحث حي:\n'+ctx:'')+'\nطلب المستخدم: '+text;
 const maxTokens=tier===1?350:tier===2?800:1600;
 const text2=await chatChain(prompt,maxTokens,signal);
 return cleanAnswer(text2,text);
}
/* markdown render: code, math, lists, headings */
function highlight(code){
 return esc(code)
  .replace(/(\/\/[^\n]*|#[^\n]*)/g,'<span class="tok-c">$1</span>')
  .replace(/(&quot;[^&]*?&quot;|'[^'\n]*')/g,'<span class="tok-s">$1</span>')
  .replace(/\b(const|let|var|function|return|if|else|for|while|class|import|from|def|print|async|await|new|public|static|void|int|string|true|false|null)\b/g,'<span class="tok-k">$1</span>')
  .replace(/\b(\d+(?:\.\d+)?)\b/g,'<span class="tok-n">$1</span>');
}
function renderRich(text){
 const parts=String(text).split(/```(\w*)\n?([\s\S]*?)```/g);let html='';
 for(let i=0;i<parts.length;i+=3){
  let seg=parts[i]||'';
  seg=esc(seg)
   .replace(/\$\$([^$]+)\$\$/g,(m,x)=>`<span class="math" data-tex="${x.replace(/"/g,'&quot;')}">$$${x}$$</span>`)
   .replace(/\$([^$\n]+)\$/g,(m,x)=>`<span class="math" data-tex="${x.replace(/"/g,'&quot;')}">$${x}$</span>`)
   .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
   .replace(/`([^`]+)`/g,'<code class="inline">$1</code>')
   .replace(/^###\s+(.+)$/gm,'<h4>$1</h4>').replace(/^##\s+(.+)$/gm,'<h3>$1</h3>').replace(/^#\s+(.+)$/gm,'<h3>$1</h3>')
   .replace(/^[-•]\s+(.+)$/gm,'<li>$1</li>');
  seg=seg.split(/\n{2,}/).map(p=>p.includes('<li>')?`<ul>${p.replace(/\n/g,'')}</ul>`:`<p dir="auto">${p.replace(/\n/g,'<br>')}</p>`).join('');
  html+=seg;
  if(parts[i+2]!==undefined){
   const lang=parts[i+1]||'code',code=parts[i+2];
   html+=`<div class="codewrap"><div class="codehead"><span>${esc(lang)}</span><button class="chipbtn copycode" data-code="${encodeURIComponent(code)}">${icon('copy')}نسخ الكود</button></div><pre><code>${highlight(code)}</code></pre></div>`;
  }
 }
 return html;
}
function hydrateRich(root){
 root.querySelectorAll('.copycode').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(decodeURIComponent(b.dataset.code)).then(()=>toast('تم نسخ الكود')));
 if(window.katex)root.querySelectorAll('.math').forEach(m=>{try{katex.render(m.dataset.tex,m,{throwOnError:false})}catch{}});
}
function addMsg(role,text,meta=''){
 $('#welcome').style.display='none';
 const div=document.createElement('div');div.className='msg '+role;div.dir='auto';
 if(role==='user'){div.textContent=text}
 else{text=stripLeaks(text);div.innerHTML=(meta?`<div class="meta">${esc(meta)}</div>`:'')+`<div class="body">${renderRich(text)}</div><div class="msg-actions"><button class="chipbtn copy">${icon('copy')}نسخ</button></div>`;
  div.querySelector('.copy').onclick=()=>navigator.clipboard.writeText(text).then(()=>toast('تم النسخ'));hydrateRich(div)}
 $('#messages').append(div);div.scrollIntoView({behavior:'smooth',block:'end'});return div;
}
function record(role,text){let c=chats.find(x=>x.id===currentChat);if(!c){c={id:currentChat,title:text.slice(0,42),msgs:[]};chats.unshift(c)}c.msgs.push({role,text});save();renderChats()}
function setSendState(busy){
 const b=$('#sendBtn');b.classList.toggle('stopping',busy);b.innerHTML=icon(busy?'stop':'send');b.setAttribute('aria-label',busy?'إيقاف التوليد':'إرسال');b.type=busy?'button':'submit';
}
const tierLabels={1:'المساعد السريع',2:'التفكير العميق + البحث الحي',3:'المساعد الاستباقي'};
function addTyping(tier){
 $('#welcome').style.display='none';
 const pending=document.createElement('div');pending.className='msg ai typing-bubble';pending.setAttribute('aria-label','جارٍ كتابة الرد');
 pending.innerHTML=`<div class="meta">${tierLabels[tier]}</div><div class="thinking" role="status"><i></i><i></i><i></i><span>جارٍ التفكير…</span></div>`;
 $('#messages').append(pending);pending.scrollIntoView({behavior:'smooth',block:'end'});return pending;
}
async function deliver(item,existingPending){
 const labels=tierLabels;
 document.querySelectorAll(`[data-queue-id="${CSS.escape(String(item.id))}"]`).forEach(e=>{if(e!==existingPending)e.remove()});
 const pending=existingPending||addTyping(item.tier);pending.dataset.queueId=item.id;
 const ctrl=new AbortController();activeAbort=ctrl;setSendState(true);
 const timer=setTimeout(()=>ctrl.abort('timeout'),20000);
 try{
  const answer=await serverChat(item.text,item.tier,ctrl.signal);
  clearTimeout(timer);pending.remove();
  /* progressive reveal */
  const div=addMsg('ai','',labels[item.tier]);const body=div.querySelector('.body');
  if(answer.length>700){const words=answer.split(/(\s+)/);let shown='';
   for(let i=0;i<words.length;i+=60){shown+=words.slice(i,i+60).join('');body.innerHTML=renderRich(shown);await new Promise(r=>setTimeout(r,10))}}
  body.innerHTML=renderRich(answer);hydrateRich(div);
  div.querySelector('.copy').onclick=()=>navigator.clipboard.writeText(answer).then(()=>toast('تم النسخ'));
  record('ai',answer);await qDel(item.id);prefs.usage.msg++;save();return answer;
 }catch(e){
  clearTimeout(timer);console.error('[Kora] Chat delivery failed:',e);
  const stopped=ctrl.signal.aborted&&ctrl.signal.reason==='user';
  const timed=ctrl.signal.aborted&&ctrl.signal.reason==='timeout';
  if(!navigator.onLine&&!stopped&&!timed){
   await qAdd(item);
   pending.innerHTML=`<div class="meta">${labels[item.tier]}</div><p>النت مقطوع، حفظت رسالتك وبترسل تلقائيًا عند رجوعه.</p><div class="msg-actions"><button class="chipbtn retry">${icon('retry')}إعادة المحاولة</button></div>`;
   pending.querySelector('.retry').onclick=()=>deliver(item,pending);
   return null;
  }
  await qDel(item.id);
  pending.innerHTML=`<div class="meta">${labels[item.tier]}</div><p>${stopped?'أوقفت التوليد.':timed?'طوّل الرد كثيرًا، فأوقفت المحاولة.':'تعذر الحصول على رد الآن. تحقق من الاتصال وحاول مجددًا.'}</p><div class="msg-actions"><button class="chipbtn retry">${icon('retry')}إعادة المحاولة</button></div>`;
  pending.querySelector('.retry').onclick=()=>{pending.remove();const it={id:Date.now()+'-'+Math.random(),text:item.text,tier:item.tier};qAdd(it);deliver(it)};
  return null;
 }finally{if(activeAbort===ctrl){activeAbort=null;setSendState(false)}}
}
async function send(text){
 text=(text||'').trim();if(!text)return;
 $('#plusMenu').classList.add('hidden');
 addMsg('user',text);
 const tier=route(text);
 const pending=addTyping(tier); /* immediate: screen is never blank after send */
 record('user',text);
 if(tier===3)return startJob(text,true,pending);
 const item={id:Date.now()+'-'+Math.random(),text,tier};
 if(!navigator.onLine){
  pending.dataset.queueId=item.id;
  pending.innerHTML=`<div class="meta">${tierLabels[tier]}</div><p>النت مقطوع، حفظت رسالتك وبترسل تلقائيًا عند رجوعه.</p><div class="msg-actions"><button class="chipbtn retry">${icon('retry')}إعادة المحاولة</button></div>`;
  pending.querySelector('.retry').onclick=()=>deliver(item,pending);
  qAdd(item);return;
 }
 deliver(item,pending);
}
async function flushQueue(){if(!navigator.onLine)return;for(const item of await qAll())await deliver(item)}
addEventListener('online',()=>{toast('رجع النت، جارٍ إرسال المحفوظ');flushQueue()});
/* proactive */
function stageHtml(j){
 const names=['فهم المتطلبات','البحث وجمع البيانات','كتابة المحتوى','المراجعة النهائية','اكتمل المشروع'];
 return names.map((n,i)=>`<div class="stage ${i<j.done?'done':'wait'}">${icon(i<j.done?'check':'history')}<span>${n}</span></div>`).join('');
}
function renderJobs(){$('#jobs').innerHTML=jobs.map(j=>`<div class="job"><b dir="auto">${esc(j.title)}</b>${stageHtml(j)}${j.result?'<hr>'+renderRich(stripLeaks(j.result)):''}</div>`).join('')||'<p>لا مهام بعد.</p>';$$('#jobs .copycode').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(decodeURIComponent(b.dataset.code)))}
async function startJob(text,fromChat=false,pending=null){
 const job={id:Date.now(),title:text.slice(0,80),done:1,result:''};jobs.unshift(job);save();renderJobs();switchView('proactive');
 if(fromChat){if(pending)pending.remove();addMsg('ai','هذا المشروع يحتاج بعض الوقت — جاري التنفيذ على الخادم، وتابع التقدم في تبويب المساعد الاستباقي.','المساعد الاستباقي')}
 const ctrl=new AbortController();activeAbort=ctrl;setSendState(true);
 const timer=setTimeout(()=>ctrl.abort('timeout'),60000);
 const tick=setInterval(()=>{if(job.done<4){job.done++;save();renderJobs()}},4000);
 try{
  const answer=await serverChat(text,3,ctrl.signal);
  clearTimeout(timer);clearInterval(tick);job.done=5;job.result=answer;prefs.usage.job++;save();renderJobs();addMsg('ai',answer,'اكتمل المشروع');
  if(prefs.notify&&Notification?.permission==='granted')new Notification('اكتمل مشروعك في Kora');
 }catch(e){console.error('[Kora] Project failed:',e);clearTimeout(timer);clearInterval(tick);job.result='تعذر إكمال المشروع الآن، جرّب إعادة التفويض.';save();renderJobs()}
 finally{if(activeAbort===ctrl){activeAbort=null;setSendState(false)}}
}
/* views */
function switchView(name){$('#plusMenu').classList.add('hidden');$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));$$('.bottomnav button').forEach(b=>b.classList.toggle('on',b.dataset.view===name));scrollTo(0,0)}
$$('.bottomnav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$$('[data-go]').forEach(b=>b.onclick=()=>switchView(b.dataset.go));
$('#suggestImage').onclick=()=>switchView('studio');
$$('.suggest [data-prompt]').forEach(b=>b.onclick=()=>send(b.dataset.prompt));
$('#composer').onsubmit=e=>{e.preventDefault();if(activeAbort){activeAbort.abort('user');return}const v=$('#input').value;$('#input').value='';$('#input').style.height='auto';send(v)};
$('#sendBtn').addEventListener('click',e=>{if(activeAbort){e.preventDefault();activeAbort.abort('user')}});
$('#input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#composer').requestSubmit()}});
$('#input').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(110,e.target.scrollHeight)+'px'});
$('#plusBtn').onclick=e=>{e.stopPropagation();$('#plusMenu').classList.toggle('hidden')};
document.addEventListener('click',e=>{if(!e.target.closest('#composer'))$('#plusMenu').classList.add('hidden')});
$('#deepBtn').onclick=()=>{deep=!deep;$('#sendBtn').classList.toggle('deep',deep);const s=$('#deepState');s.textContent=deep?'مفعّل':'متوقف';s.classList.toggle('on',deep);toast(deep?'التفكير العميق مفعّل':'التفكير العميق متوقف')};
$('#pluginsBtn').onclick=()=>{switchView('more');openSettings()};
$$('#plusMenu input[type=file]').forEach(i=>i.onchange=()=>{if(i.files[0]){$('#plusMenu').classList.add('hidden');toast('تم إرفاق: '+i.files[0].name);$('#input').value='حلل هذا الملف واشرح أهم ما فيه: '+i.files[0].name;$('#input').focus()}});
$('#startJob').onclick=()=>{const v=$('#jobInput').value.trim();if(v){$('#jobInput').value='';startJob(v)}};
/* drawer */
function renderChats(){const q=($('#chatSearch').value||'');$('#chatList').innerHTML=chats.filter(c=>(c.title||'').includes(q)).map(c=>`<div class="chatitem" data-id="${c.id}" dir="auto">${esc(c.title||'محادثة')}</div>`).join('')||'<p>لا دردشات بعد.</p>';
 $$('.chatitem').forEach(e=>e.onclick=()=>{currentChat=e.dataset.id;$('#messages').innerHTML='';const c=chats.find(x=>x.id===currentChat);if(c?.msgs.length){c.msgs.forEach(m=>addMsg(m.role,m.text))}else{$('#welcome').style.display='block'}closeDrawer();switchView('home')})}
$('#drawerBtn').onclick=()=>{$('#drawer').classList.add('open');$('#scrim').classList.add('on');renderChats()};
const closeDrawer=()=>{$('#drawer').classList.remove('open');$('#scrim').classList.remove('on')};
$('#closeDrawer').onclick=closeDrawer;$('#scrim').onclick=closeDrawer;$('#chatSearch').oninput=renderChats;
$('#drawerSearchBtn').onclick=()=>$('#chatSearch').focus();
$('#newChatBtn').onclick=()=>{currentChat='c'+Date.now();$('#messages').innerHTML='';$('#welcome').style.display='block';save();closeDrawer();switchView('home')};
/* settings */
const settingsDef=[
 ['account','user','الحساب','اسمك وبريدك'],
 ['personal','sliders','التخصيص والذاكرة','تعليماتك وذاكرة المساعد'],
 ['general','settings','عام','المظهر واللغة وحجم الخط'],
 ['usage','activity','الاستخدام والحدود','رسائلك وصورك المستهلكة'],
 ['notify','bell','الإشعارات','تنبيه اكتمال المشاريع'],
 ['voice','mic','الصوت','سرعة ولغة الصوت'],
 ['security','shield','الأمان','الجلسة والبيانات المحلية'],
 ['storage','db','التخزين','الصور والدردشات المحفوظة'],
 ['history','history','السجل والبيانات','تصدير أو مسح السجل']];
function renderSettings(){const q=$('#settingsSearch').value||'';$('#settingsCards').innerHTML=settingsDef.filter(s=>s.join(' ').includes(q)).map(s=>`<button class="card" data-set="${s[0]}">${icon(s[1])}<span><b>${s[2]}</b><small>${s[3]}</small></span><span class="chev">${icon('chevron')}</span></button>`).join('')||'<p>لا نتائج.</p>';
 $$('#settingsCards [data-set]').forEach(b=>b.onclick=()=>openPanel(b.dataset.set))}
function openSettings(){switchView('more');$('#settingPanel').classList.add('hidden');$('#settings').classList.remove('hidden');renderSettings();$('#settings').scrollIntoView({behavior:'smooth'})}
$('#settingsBtn').onclick=()=>{closeDrawer();openSettings()};$('#moreSettings').onclick=openSettings;
$('#closeSettings').onclick=()=>{$('#settings').classList.add('hidden');$('#settingPanel').classList.add('hidden')};
$('#settingsSearch').oninput=renderSettings;
function panel(html){const p=$('#settingPanel');p.innerHTML=`<div class="panel">${html}</div>`;p.classList.remove('hidden');p.scrollIntoView({behavior:'smooth'});return p}
function openPanel(key){
 const def=settingsDef.find(s=>s[0]===key);
 if(key==='account'){const p=panel(`<h3>الحساب</h3><label class="field">الاسم<input id="pfName" value="${esc(prefs.name)}" placeholder="اسمك"></label><label class="field">البريد<input id="pfEmail" dir="ltr" value="${esc(prefs.email)}" placeholder="name@mail.com"></label><button class="primary" id="pfSave">حفظ</button>`);
  p.querySelector('#pfSave').onclick=()=>{prefs.name=p.querySelector('#pfName').value.trim();prefs.email=p.querySelector('#pfEmail').value.trim();save();greet();toast('تم حفظ الحساب')};return}
 if(key==='personal'){const p=panel(`<h3>التخصيص والذاكرة</h3><label class="field">تعليمات مخصصة للمساعد<textarea id="pfIns" rows="3" placeholder="مثال: جاوب باختصار وبلهجتي">${esc(prefs.instructions)}</textarea></label><label class="field">ذاكرة عنك<textarea id="pfMem" rows="3" placeholder="معلومات تريد أن يتذكرها Kora">${esc(prefs.memory)}</textarea></label><button class="primary" id="pfSave">حفظ</button>`);
  p.querySelector('#pfSave').onclick=()=>{prefs.instructions=p.querySelector('#pfIns').value.trim();prefs.memory=p.querySelector('#pfMem').value.trim();save();toast('تم الحفظ، وسيستخدمها Kora في ردوده')};return}
 if(key==='general'){const p=panel(`<h3>عام</h3><div class="field">المظهر<div class="seg3" id="pfTheme">${[['dark','داكن'],['light','فاتح'],['auto','تلقائي']].map(t=>`<button data-t="${t[0]}" class="${prefs.theme===t[0]?'on':''}">${t[1]}</button>`).join('')}</div></div>
  <label class="field">اللغة<select id="pfLang"><option value="ar" ${prefs.lang==='ar'?'selected':''}>العربية</option><option value="en" ${prefs.lang==='en'?'selected':''}>English</option></select></label>
  <label class="field">حجم الخط<input type="range" id="pfFont" min="0.9" max="1.2" step="0.05" value="${prefs.font}"></label>`);
  p.querySelectorAll('#pfTheme button').forEach(b=>b.onclick=()=>{prefs.theme=b.dataset.t;save();applyTheme();openPanel('general')});
  p.querySelector('#pfLang').onchange=e=>{prefs.lang=e.target.value;save();toast('تم حفظ اللغة')};
  p.querySelector('#pfFont').oninput=e=>{prefs.font=+e.target.value;save();applyTheme()};return}
 if(key==='usage'){panel(`<h3>الاستخدام والحدود</h3><div class="row"><span>رسائل أُجيب عليها</span><b>${prefs.usage.msg}</b></div><div class="row"><span>صور وُلدت</span><b>${prefs.usage.img}</b></div><div class="row"><span>مشاريع استباقية</span><b>${prefs.usage.job}</b></div><p>العدادات محفوظة على جهازك وتتحدث مع كل استخدام فعلي.</p>`);return}
 if(key==='notify'){const p=panel(`<h3>الإشعارات</h3><div class="row"><span>تنبيه عند اكتمال المشاريع</span><button class="switch ${prefs.notify?'on':''}" id="pfNotify" aria-label="الإشعارات"></button></div><p>إذن المتصفح يُطلب هنا فقط عند التفعيل.</p>`);
  p.querySelector('#pfNotify').onclick=async e=>{if(!prefs.notify){const perm=await Notification.requestPermission().catch(()=>'denied');if(perm!=='granted'){toast('لم يُمنح إذن الإشعارات');return}prefs.notify=true}else prefs.notify=false;save();e.currentTarget.classList.toggle('on',prefs.notify);toast(prefs.notify?'الإشعارات مفعلة':'الإشعارات متوقفة')};return}
 if(key==='voice'){const p=panel(`<h3>الصوت</h3><label class="field">سرعة النطق<input type="range" id="pfRate" min="0.7" max="1.4" step="0.1" value="${prefs.voiceRate}"></label><button class="primary" id="pfTest">جرّب الصوت</button>`);
  p.querySelector('#pfRate').oninput=e=>{prefs.voiceRate=+e.target.value;save()};
  p.querySelector('#pfTest').onclick=()=>speak('مرحباً، أنا Kora، صوتي جاهز');return}
 if(key==='security'){const p=panel(`<h3>الأمان</h3><div class="row"><span>مفاتيح المزودين</span><b>على الخادم فقط</b></div><div class="row"><span>بياناتك المحلية</span><b>على جهازك</b></div><button class="danger" id="pfWipe">مسح كل البيانات المحلية</button>`);
  p.querySelector('#pfWipe').onclick=()=>{localStorage.clear();chats=[];images=[];jobs=[];save();renderChats();renderJobs();renderGallery();toast('تم مسح البيانات المحلية')};return}
 if(key==='storage'){const kb=Math.round((JSON.stringify(chats).length+JSON.stringify(images).length)/1024);const p=panel(`<h3>التخزين</h3><div class="row"><span>الدردشات المحفوظة</span><b>${chats.length}</b></div><div class="row"><span>الصور المحفوظة</span><b>${images.length}</b></div><div class="row"><span>الحجم التقريبي</span><b>${kb} KB</b></div><button class="ghostbtn" id="pfClearImgs">مسح الصور</button>`);
  p.querySelector('#pfClearImgs').onclick=()=>{images=[];save();renderGallery();openPanel('storage');toast('تم مسح الصور')};return}
 if(key==='history'){const p=panel(`<h3>السجل والبيانات</h3><div class="row"><span>تصدير المحادثات</span><button class="ghostbtn" id="pfExport">تصدير</button></div><div class="row"><span>مسح سجل المحادثات</span><button class="danger" id="pfClear">مسح</button></div>`);
  p.querySelector('#pfExport').onclick=()=>{const blob=new Blob([JSON.stringify(chats,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kora-chats.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
  p.querySelector('#pfClear').onclick=()=>{chats=[];$('#messages').innerHTML='';$('#welcome').style.display='block';save();renderChats();toast('تم مسح السجل')};return}
}
/* more tools */
$('#toolCode').onclick=()=>{switchView('home');deep=true;$('#deepState').textContent='مفعّل';$('#deepState').classList.add('on');$('#input').value='اكتب لي كودًا لـ: ';$('#input').focus()};
$('#toolFile').onclick=()=>$('#toolFileInput').click();
$('#toolFileInput').onchange=e=>{if(e.target.files[0]){switchView('home');$('#input').value='حلل هذا الملف واشرح أهم ما فيه: '+e.target.files[0].name;$('#input').focus()}};
$('#themeBtn').onclick=()=>{prefs.theme=document.body.classList.contains('light')?'dark':'light';save();applyTheme();toast(prefs.theme==='light'?'الوضع الفاتح':'الوضع الداكن')};
/* voice */
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';u.rate=prefs.voiceRate;speechSynthesis.speak(u)}catch{}}
function listen(target){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('الميكروفون غير مدعوم هنا، اكتب طلبك');return}
 const r=new SR();r.lang='ar-SA';
 r.onresult=e=>{const t=e.results[0][0].transcript;if(target){target.value=t;target.focus()}else{$('#voiceText').textContent=t;setTimeout(()=>{$('#voiceOverlay').classList.add('hidden');switchView('home');send(t)},500)}};
 r.onerror=()=>toast('ما سمعتك، حاول ثاني');r.start();toast('اسمعك… تكلم');
}
$('#micBtn').onclick=()=>listen($('#input'));
$('#voiceBtn').onclick=()=>$('#voiceOverlay').classList.remove('hidden');
$('#closeVoice').onclick=()=>$('#voiceOverlay').classList.add('hidden');
$('#voiceStart').onclick=()=>listen(null);
/* image studio */
const explorePrompts=[
 ['مدينة ساحلية وقت الغروب بأضواء ذهبية','coastal city at golden sunset, cinematic, ultra detailed'],
 ['قطة صغيرة لطيفة تنظر للكاميرا','cute small kitten looking at camera, soft light, photorealistic'],
 ['شعار بسيط فاخر بالذهبي والأسود','minimal luxury logo, gold on black, clean vector style'],
 ['مشهد فانتازيا: قلعة فوق السحاب','fantasy castle above clouds, cinematic light'],
 ['بطاقة تهنئة أنيقة بالورد','elegant greeting card with roses, soft pastel'],
 ['رائد فضاء على كوكب بعيد','astronaut on a distant planet, stars, cinematic'],
 ['سوق عربي قديم وقت العصر','old arabic market in afternoon light, photorealistic'],
 ['غابة ضبابية عند الفجر','misty forest at dawn, sun rays through trees']];
function figureHtml(img){
 return `<figure><img src="${img.url}" alt="${esc(img.prompt)}" loading="lazy"><figcaption><span dir="auto">${esc(img.prompt)}</span><button class="dlbtn" data-dl="${images.indexOf(img)}">${icon('download')}تنزيل الصورة</button></figcaption></figure>`;
}
function renderGallery(){
 const g=$('#gallery');
 if(studioSeg==='mine'){
  g.innerHTML=images.length?images.map(figureHtml).join(''):'<p>لا صور بعد. اكتب وصفًا تحت واضغط إنشاء.</p>';
 }else{
  g.innerHTML=explorePrompts.map((p,i)=>`<figure><img loading="lazy" src="https://image.pollinations.ai/prompt/${encodeURIComponent(p[1])}?width=512&height=640&nologo=true&seed=${100+i}" alt="${esc(p[0])}"><figcaption><span dir="auto">${esc(p[0])}</span><button class="dlbtn" data-use="${esc(p[0])}">${icon('spark')}استخدم هذا الوصف</button></figcaption></figure>`).join('')
   +(images.length?images.slice(0,4).map(figureHtml).join(''):'');
 }
 g.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{$('#imagePrompt').value=b.dataset.use;$('#imageForm').requestSubmit()});
 g.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{const img=images[+b.dataset.dl];if(!img)return;const a=document.createElement('a');a.href=img.url;a.download='kora-image.png';a.click()});
}
$$('.segment [data-seg]').forEach(b=>b.onclick=()=>{$$('.segment [data-seg]').forEach(x=>x.classList.remove('on'));b.classList.add('on');studioSeg=b.dataset.seg;renderGallery()});
function setSeg(name){studioSeg=name;$$('.segment [data-seg]').forEach(x=>x.classList.toggle('on',x.dataset.seg===name))}
$$('.cats button').forEach(b=>b.onclick=()=>{$('#imagePrompt').value=b.dataset.cat;$('#imageForm').requestSubmit()});
$('#studioSearchBtn').onclick=()=>$('#imagePrompt').focus();
const dict={'قطة':'a cute cat','كلب':'a dog','مدينة':'a city','بحر':'the sea','غروب':'sunset','شعار':'a logo','بطاقة':'a greeting card','فانتازيا':'fantasy scene','قلعة':'a castle','فضاء':'space','رائد فضاء':'an astronaut','غابة':'a forest','صحراء':'desert','جبل':'mountains','ورد':'roses','قهوة':'arabic coffee','مسجد':'a mosque','سوق':'a market','طفل':'a child','حصان':'a horse','طائرة':'an airplane','سيارة':'a car','ليل':'night','نجوم':'stars','قمر':'the moon','شمس':'the sun','مطر':'rain','ثلج':'snow'};
async function enhancePrompt(ar){
 if(!/[\u0600-\u06FF]/.test(ar))return ar+', ultra detailed, photorealistic, cinematic lighting';
 try{
  const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),9000);
  const raw=await chatChain('Translate this Arabic image description into one short detailed English image generation prompt. Reply with the English prompt only, no explanation: '+ar,80,ctrl.signal);
  clearTimeout(t);
  const en=(raw||'').replace(/["\n]/g,' ').trim();
  if(en&&/[A-Za-z]{10,}/.test(en)&&!/[\u0600-\u06FF]/.test(en))return en+', ultra detailed, photorealistic, cinematic lighting, no text, no watermark';
 }catch{}
 let en=ar;for(const [k,v] of Object.entries(dict))en=en.split(k).join(v);
 en=en.replace(/[\u0600-\u06FF]+/g,'').replace(/\s+/g,' ').trim();
 return (en||'beautiful scene')+', ultra detailed, photorealistic, cinematic lighting, no text, no watermark';
}
$('#imageForm').onsubmit=async e=>{
 e.preventDefault();const prompt=$('#imagePrompt').value.trim();if(!prompt)return;
 setSeg('mine');
 const notice=$('#studioNotice');notice.textContent='جارٍ توليد صورتك على الخادم…';notice.classList.remove('hidden');
 $('#gallery').innerHTML='<div class="shimmer"></div>'+(images.length?images.map(figureHtml).join(''):'');
 try{
  const en=await enhancePrompt(prompt);
  const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),45000);
  const d=await serverCall('image',{prompt:en,seed:Date.now()%1000000},ctrl.signal);clearTimeout(t);
  if(!d.dataUrl)throw new Error('no image');
  images.unshift({prompt,url:d.dataUrl});prefs.usage.img++;save();renderGallery();
  notice.textContent='تم إنشاء الصورة، وهي الآن في «صورك».';setTimeout(()=>notice.classList.add('hidden'),3500);
 }catch(err){renderGallery();notice.textContent='تعذر توليد الصورة الآن، حاول ثاني بعد لحظات.'}
};
/* greeting, health, PWA */
function greet(){const h=new Date().getHours();$('#greeting').textContent=(h<12?'صباح الخير':h<18?'نهارك سعيد':'مساء الخير')+(prefs.name?' '+prefs.name:'')+'، أنا Kora'}
greet();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
$('#installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt()}else toast('من قائمة المتصفح اختر: تثبيت التطبيق / إضافة للشاشة الرئيسية')};
if('serviceWorker'in navigator){
 let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||sessionStorage.koraSwReloaded)return;reloaded=true;sessionStorage.koraSwReloaded='1';location.reload()});
 navigator.serviceWorker.register('sw.js?v=9',{updateViaCache:'none'}).then(r=>r.update()).catch(e=>console.error('[Kora] SW',e));
}
if(navigator.onLine)setTimeout(()=>flushQueue(),800);
renderChats();renderJobs();renderGallery();
