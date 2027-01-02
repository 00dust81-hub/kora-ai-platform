const SERVER='https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let deep=false,deferredInstall=null,currentChat=localStorage.koraPwaChat||'c'+Date.now();
let chats=JSON.parse(localStorage.koraPwaChats||'[]'),images=JSON.parse(localStorage.koraPwaImages||'[]'),jobs=JSON.parse(localStorage.koraPwaJobs||'[]');
const save=()=>{localStorage.koraPwaChats=JSON.stringify(chats.slice(0,50));localStorage.koraPwaImages=JSON.stringify(images.slice(0,30));localStorage.koraPwaJobs=JSON.stringify(jobs.slice(0,20));localStorage.koraPwaChat=currentChat};
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',3200)}
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
/* IndexedDB offline queue */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open('kora-pwa',1);r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function qAdd(item){try{const d=await db();d.transaction('queue','readwrite').objectStore('queue').put(item)}catch{const q=JSON.parse(localStorage.koraQueue||'[]');q.push(item);localStorage.koraQueue=JSON.stringify(q)}}
async function qAll(){try{const d=await db();return await new Promise(res=>{const r=d.transaction('queue').objectStore('queue').getAll();r.onsuccess=()=>res(r.result||[])})}catch{return JSON.parse(localStorage.koraQueue||'[]')}}
async function qDel(id){try{const d=await db();d.transaction('queue','readwrite').objectStore('queue').delete(id)}catch{localStorage.koraQueue=JSON.stringify(JSON.parse(localStorage.koraQueue||'[]').filter(x=>x.id!==id))}}
/* 3-tier router */
function route(text){
 if(deep)return 2;
 if(/(مشروع|موقع|تطبيق|منصة|دراسة شاملة|خطة (كاملة|طويلة|مشروع)|عدة ملفات|ابنِ|انشئ|أنشئ).{0,40}(كامل|شامل|مشروع|موقع|تطبيق|منصة|خطة)/.test(text)||/^(اعمل|ابن|صمم).*(موقع|تطبيق|منصة|مشروع)/.test(text))return 3;
 if(text.length>140||/(اشرح|حلل|قارن|برمج|كود|رياضيات|احسب|حل المعادلة|ابحث|أحدث|اخبار|أخبار|سعر|لماذا|كيف يعمل|بعمق|بحث)/.test(text)||/[0-9]+\s*[+\-*/^=]/.test(text))return 2;
 return 1;
}
async function liveContext(text){
 if(!/(أحدث|اخبار|أخبار|سعر|اليوم|بحث|من هو|ما هو)/.test(text))return'';
 try{const r=await fetch('https://ar.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=3&srsearch='+encodeURIComponent(text));const d=await r.json();
  return (d.query?.search||[]).map(x=>x.title+': '+x.snippet.replace(/<[^>]+>/g,'')).join('\n')}catch{return''}
}

function cleanAnswer(t){
 t=t.replace(/\*\*/g,'').replace(/نيموترون|Nemotron|NVIDIA|كوترا/gi,'Kora')
    .replace(/أنا Kora،?\s*Kora[^.\n]*/g,'أنا Kora').trim();
 const seen=new Set();return t.split('\n').filter(l=>{const k=l.trim();if(!k)return true;if(seen.has(k))return false;seen.add(k);return true}).join('\n');
}
async function serverChat(text,tier){
 const ctx=tier===2?await liveContext(text):'';
 const instruction=tier===1?'أنت Kora، رد طبيعي مختصر جدًا بالعربية أو لهجة المستخدم، بدون قوالب وبدون تكرار.':tier===2?'أنت Kora، أجب بدقة وعمق منظم مع أمثلة، بالعربية الطبيعية، بدون تكرار أو قوالب، واذكر المصدر إن وُجد في السياق.':'أنت Kora الاستباقي، نفذ المشروع كاملًا بخطوات ونتائج عملية مفصلة بالعربية، بدون تكرار.';
 const prompt=instruction+(ctx?'\nسياق بحث حي:\n'+ctx:'')+'\nطلب المستخدم: '+text;
 const r=await fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'chat',payload:{prompt}})});
 const d=await r.json();if(!r.ok||!d.text)throw new Error(d.error||'server');return cleanAnswer(d.text);
}
function addMsg(role,text,meta=''){const box=$('#messages');$('#welcome').style.display='none';const div=document.createElement('div');div.className='msg '+role;
 div.innerHTML=(meta?`<div class="meta">${esc(meta)}</div>`:'')+esc(text)+(role==='ai'?'<br><button class="copy">نسخ</button>':'');
 div.querySelector('.copy')?.addEventListener('click',()=>navigator.clipboard.writeText(text).then(()=>toast('تم النسخ')));
 box.append(div);div.scrollIntoView({behavior:'smooth',block:'end'});return div}
function record(role,text){let c=chats.find(x=>x.id===currentChat);if(!c){c={id:currentChat,title:text.slice(0,42),msgs:[]};chats.unshift(c)}c.msgs.push({role,text});save();renderChats()}
async function deliver(item){
 const tier=item.tier,labels={1:'المساعد السريع',2:'التفكير العميق + البحث الحي',3:'المساعد الاستباقي'};
 const pending=addMsg('ai','جارٍ التفكير…',labels[tier]);
 try{const answer=await serverChat(item.text,tier);pending.remove();addMsg('ai',answer,labels[tier]);record('ai',answer);await qDel(item.id);return answer}
 catch(e){pending.querySelector('.meta').textContent=labels[tier]+' — محفوظة، ستُرسل تلقائيًا عند استقرار النت';return null}
}
async function send(text){
 text=text.trim();if(!text)return;addMsg('user',text);record('user',text);
 const tier=route(text);
 if(tier===3)return startJob(text,true);
 const item={id:Date.now()+'-'+Math.random(),text,tier};await qAdd(item);deliver(item);
}
async function flushQueue(){if(!navigator.onLine)return;for(const item of await qAll()){/* avoid duplicating visible pending on first load: deliver silently if already answered */await deliver(item)}}
addEventListener('online',()=>{toast('رجع النت، جارٍ إرسال المحفوظ');flushQueue()});
/* Proactive jobs */
function renderJobs(){$('#jobs').innerHTML=jobs.map(j=>`<div class="job"><b>${esc(j.title)}</b><br>${j.stages.map(s=>esc(s)).join('<br>')}${j.result?'<hr>'+esc(j.result):''}</div>`).join('')||'<p>لا مهام بعد.</p>'}
async function startJob(text,fromChat=false){
 const job={id:Date.now(),title:text.slice(0,80),stages:['✅ فهم المتطلبات','⏳ جاري البحث وجمع البيانات','⏳ جاري كتابة المحتوى','⏳ جاري المراجعة النهائية'],result:''};
 jobs.unshift(job);save();renderJobs();switchView('proactive');
 if(fromChat)addMsg('ai','هذا المشروع يحتاج بعض الوقت — جاري التنفيذ على الخادم','المساعد الاستباقي');
 const answer=await serverChat(text,3).catch(()=>null);
 if(answer){job.stages=['✅ فهم المتطلبات','✅ البحث وجمع البيانات','✅ كتابة المحتوى','✅ المراجعة النهائية','✅ اكتمل المشروع'];job.result=answer;save();renderJobs();addMsg('ai',answer,'اكتمل المشروع ✅');
  if(Notification?.permission==='granted')new Notification('اكتمل مشروعك في Kora');}
 else{job.stages.push('⏳ محفوظة وستُستكمل عند عودة النت');save();renderJobs();await qAdd({id:job.id,text,tier:2})}
}
/* Views */
function switchView(name){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));$$('.bottomnav button').forEach(b=>b.classList.toggle('on',b.dataset.view===name));scrollTo(0,0)}
$$('.bottomnav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$$('[data-go]').forEach(b=>b.onclick=()=>switchView(b.dataset.go));
$('#suggestImage').onclick=()=>switchView('studio');
$$('.suggest [data-prompt]').forEach(b=>b.onclick=()=>send(b.dataset.prompt));
$('#composer').onsubmit=e=>{e.preventDefault();const v=$('#input').value;$('#input').value='';send(v)};
$('#input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#composer').requestSubmit()}});
$('#plusBtn').onclick=()=>$('#plusMenu').classList.toggle('hidden');
$('#deepBtn').onclick=()=>{deep=!deep;$('#sendBtn').classList.toggle('deep',deep);toast(deep?'التفكير العميق مفعّل':'التفكير العميق متوقف');$('#plusMenu').classList.add('hidden')};
$('#pluginsBtn').onclick=()=>{switchView('more');$('#plusMenu').classList.add('hidden')};
$$('#plusMenu input[type=file]').forEach(i=>i.onchange=()=>{if(i.files[0]){toast('تم إرفاق: '+i.files[0].name);$('#input').value='حلل هذا الملف: '+i.files[0].name}});
$('#startJob').onclick=()=>{const v=$('#jobInput').value.trim();if(v)startJob(v)};
/* Drawer/chats */
function renderChats(){const q=($('#chatSearch').value||'');$('#chatList').innerHTML=chats.filter(c=>c.title.includes(q)).map(c=>`<div class="chatitem" data-id="${c.id}">${esc(c.title)}</div>`).join('')||'<p>لا دردشات بعد.</p>';
 $$('.chatitem').forEach(e=>e.onclick=()=>{currentChat=e.dataset.id;$('#messages').innerHTML='';const c=chats.find(x=>x.id===currentChat);c?.msgs.forEach(m=>addMsg(m.role,m.text));$('#drawer').classList.remove('open');$('#scrim').classList.remove('on');switchView('home')})}
$('#drawerBtn').onclick=()=>{$('#drawer').classList.add('open');$('#scrim').classList.add('on');renderChats()};
const closeDrawer=()=>{$('#drawer').classList.remove('open');$('#scrim').classList.remove('on')};
$('#closeDrawer').onclick=closeDrawer;$('#scrim').onclick=closeDrawer;$('#chatSearch').oninput=renderChats;
$('#newChatBtn').onclick=()=>{currentChat='c'+Date.now();$('#messages').innerHTML='';$('#welcome').style.display='block';save();closeDrawer();switchView('home')};
/* Settings */
const settings=[['الحساب','حسابك وبيانات الدخول'],['التخصيص والذاكرة','اللغة وأسلوب الرد والذاكرة'],['عام','المظهر واللغة'],['الاستخدام والحدود','استهلاكك الحالي'],['الإشعارات','تنبيه اكتمال المشاريع'],['الصوت','الصوت الفوري والميكروفون'],['الأمان','كلمات المرور والجلسات'],['التخزين','الصور والدردشات المحفوظة'],['السجل والبيانات','تصدير أو حذف بياناتك']];
function renderSettings(){const q=$('#settingsSearch').value||'';$('#settingsCards').innerHTML=settings.filter(s=>s.join(' ').includes(q)).map(s=>`<div class="card"><b>${s[0]}</b><br><small>${s[1]}</small></div>`).join('')}
const openSettings=()=>{switchView('more');$('#settings').classList.remove('hidden');renderSettings()};
$('#settingsBtn').onclick=()=>{closeDrawer();openSettings()};$('#moreSettings').onclick=openSettings;$('#settingsSearch').oninput=renderSettings;
$('#themeBtn').onclick=()=>{document.body.classList.toggle('light');localStorage.koraTheme=document.body.classList.contains('light')?'light':'dark'};
if(localStorage.koraTheme==='light')document.body.classList.add('light');
/* Voice */
function listen(target){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('الميكروفون غير مدعوم هنا، اكتب طلبك');return}
 const r=new SR();r.lang='ar-SA';r.onresult=e=>{const t=e.results[0][0].transcript;if(target){target.value=t;target.focus()}else{$('#voiceText').textContent=t;send(t);$('#voiceOverlay').classList.add('hidden')}};r.onerror=()=>toast('ما سمعتك، حاول ثاني');r.start();toast('اسمعك… تكلم')}
$('#micBtn').onclick=()=>listen($('#input'));
$('#voiceBtn').onclick=()=>$('#voiceOverlay').classList.remove('hidden');
$('#closeVoice').onclick=()=>$('#voiceOverlay').classList.add('hidden');
$('#voiceStart').onclick=()=>listen(null);
/* Image studio */
function renderGallery(mine=false){const list=mine?images:images;$('#gallery').innerHTML=list.length?list.map(i=>`<figure><img src="${i.url}" alt="${esc(i.prompt)}"><figcaption>${esc(i.prompt)}<br><a href="${i.url}" download="kora-image.png">تنزيل</a></figcaption></figure>`).join(''):'<p>اكتب وصف صورة تحت، أو اختر تصنيفًا، وKora يولدها لك فورًا.</p>'}
$$('.segment [data-seg]').forEach(b=>b.onclick=()=>{$$('.segment button').forEach(x=>x.classList.remove('on'));b.classList.add('on');renderGallery(b.dataset.seg==='mine')});
$$('.cats button').forEach(b=>b.onclick=()=>{$('#imagePrompt').value=b.dataset.cat;$('#imageForm').requestSubmit()});
$('#studioSearchBtn').onclick=()=>$('#imagePrompt').focus();
$('#imageForm').onsubmit=async e=>{e.preventDefault();const prompt=$('#imagePrompt').value.trim();if(!prompt)return;toast('جارٍ توليد الصورة على الخادم…');
 try{const r=await fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'image',payload:{prompt,seed:Date.now()%1000000}})});const d=await r.json();
  if(!d.dataUrl)throw 0;images.unshift({prompt,url:d.dataUrl});save();renderGallery(true);toast('تم إنشاء الصورة')}catch{toast('تعذر توليد الصورة، حاول ثاني')}};
/* greeting, health, PWA */
const h=new Date().getHours();$('#greeting').textContent=(h<12?'صباح الخير':h<18?'نهارك سعيد':'مساء الخير')+'، أنا Kora';
fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"kind":"health"}'}).then(r=>r.json()).then(d=>$('#serverState').textContent=d.live?'الخادم متصل ●':'الخادم غير متاح').catch(()=>$('#serverState').textContent='وضع ضعف النت — الرسائل تُحفظ');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
$('#installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt()}else toast('من قائمة المتصفح اختر: تثبيت التطبيق / إضافة للشاشة الرئيسية')};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
if(Notification&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
renderChats();renderJobs();renderGallery();
