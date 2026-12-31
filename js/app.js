const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={
 get(k,f){try{const v=localStorage.getItem('kora-'+k);return v?JSON.parse(v):f}catch{return f}},
 set(k,v){localStorage.setItem('kora-'+k,JSON.stringify(v))}
};
const ICONS={
home:'<path d="M4 11 12 4l8 7v9h-6v-6H10v6H4z"/>',chat:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',plug:'<path d="M9 3v6M15 3v6M7 9h10v3a5 5 0 0 1-10 0zM12 17v4"/>',laptop:'<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18l-2-4H5z"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',shield:'<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',send:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',paperclip:'<path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8"/>',image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m5 19 5-5 3 3 3-3 3 3"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s1-2 2.5-2H19a2 2 0 0 0 2-2c0-6.6-4-12-9-12z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3zM12 4v16"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',languages:'<path d="M4 5h9M8 3v2c0 5-3 9-6 11M6 8c2 4 6 7 10 8M13 21l4-9 4 9M15 17h4"/>',eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',wand:'<path d="m6 18 9-9M15 4l.7 1.8L17.5 6.5l-1.8.7L15 9l-.7-1.8L12.5 6.5l1.8-.7zM20 11l.5 1.2 1.2.5-1.2.5L20 14.5l-.5-1.3-1.2-.5 1.2-.5z"/>',film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4"/>',audio:'<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',music:'<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',captions:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 12h4M13 12h4M7 16h7"/>',slides:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 21h8M7 12l3-3 3 2 4-4"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c1-3 3-5 6-5s5 2 6 5M16 5a3 3 0 0 1 0 6M18 15c2 1 3 2 3 5"/>',check:'<path d="m4 12 5 5L20 6"/>',note:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>',file:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',form:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',github:'<path d="M9 19c-4 1-4-2-6-3M12 3a9 9 0 0 0-3 17.5c.5.1.7-.2.7-.5v-2c-3 .6-3.6-1.4-3.6-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5-1.2-5-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3 1.1a10 10 0 0 1 5.4 0c2.1-1.4 3-1.1 3-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5 5.5.4.3.7 1 .7 2v3c0 .3.2.6.7.5A9 9 0 0 0 12 3z"/>',drive:'<path d="m8 4 4-1 8 13-3 5H7L3 14z"/><path d="M3 14h17M8 4l6 17M20 16 12 3"/>',cart:'<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2 12h11l2-8H6"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',bug:'<rect x="8" y="7" width="8" height="12" rx="4"/><path d="M12 7V4M8 10H4M8 15H4M16 10h4M16 15h4M9 4l3 3 3-3"/>',api:'<path d="M8 7h8M8 12h8M8 17h5"/><rect x="4" y="3" width="16" height="18" rx="2"/>',bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',megaphone:'<path d="m3 11 14-6v14L3 13zM7 13v6a2 2 0 0 0 4 0v-4"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/><path d="M19 20a4 4 0 0 1-4 2h-2"/>',wallet:'<path d="M4 7a2 2 0 0 1 2-2h13v3H6a2 2 0 0 0 0 4h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2z"/><circle cx="17" cy="15" r="1"/>',scale:'<path d="M12 3v18M7 21h10M12 6 6 8l6-2 6 2zM6 8l-3 6a4 4 0 0 0 6 0zM18 8l-3 6a4 4 0 0 0 6 0z"/>',book:'<path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 1 2-2h12"/>',plane:'<path d="M3 11 21 3l-6 18-3-7z"/><path d="m12 14 9-11"/>',download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7M20 3v5h-5"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',max:'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',min:'<path d="M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6"/>',trash:'<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>',edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="m14 6 4 4"/>',arrow:'<path d="M19 12H5M11 6l-6 6 6 6"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>'};
const icon=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.spark}</svg>`;
const koraLogo=(cls='')=>`<svg class="kora-logo ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path class="kora-p1" d="M50 6 78 34 50 50Z"/><path class="kora-p2" d="M94 50 66 78 50 50Z"/><path class="kora-p3" d="M50 94 22 66 50 50Z"/><path class="kora-p4" d="M6 50 34 22 50 50Z"/><path class="kora-p5" d="M50 24 66 50 50 76 34 50Z"/><circle class="kora-p6" cx="50" cy="50" r="7"/></svg>`;
const NAV=[['agent','الوكيل','chat'],['studios','الاستوديوهات','grid','7'],['skills','المكونات الإضافية','plug','57'],['cloud','اللابتوب السحابي','laptop'],['projects','المشاريع والمهام','folder'],['library','المكتبة','book'],['staff','مساحة الموظفين','users','1080'],['policies','السياسات والأمان','shield']];
let state={
 view:'agent', studio:'image', skillFilter:'الكل', skillQuery:'',
 installed:new Set(store.get('installed',KORA_DATA.skills.filter(s=>s.installed).map(s=>s.id))),
 chats:store.get('chats',[{id:'c1',title:'محادثة جديدة',messages:[]}]),
 activeChat:store.get('activeChat','c1'),
 projects:store.get('projects',[{id:'p1',title:'إطلاق Kora AI 1.1',desc:'بناء المنصة وفحصها ونشرها.',progress:72,status:'قيد التنفيذ'}]),
 tasks:store.get('tasks',[{id:'t1',title:'ربط الخادم الحي',done:false},{id:'t2',title:'فحص الجوال والحاسوب',done:true},{id:'t3',title:'اختبار الاستوديوهات السبعة',done:false}]),
 library:store.get('library',[]),
 settings:store.get('settings',{proxyUrl:'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy',voiceRate:1,autoFallback:true}),
 cloud:{running:true,window:'browser',z:5,log:['Kora Cloud OS جاهز.','تم تشغيل جلسة آمنة معزولة.']},
 attachments:[], sending:false, stopStreaming:false, pendingInstall:null
};
function save(){store.set('installed',[...state.installed]);store.set('chats',state.chats);store.set('activeChat',state.activeChat);store.set('projects',state.projects);store.set('tasks',state.tasks);store.set('library',state.library);store.set('settings',state.settings)}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#toastRoot').append(t);setTimeout(()=>t.remove(),4200)}
function modal(title,body){$('#modalRoot').innerHTML=`<div class="modal-back" id="modalBack"><div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" id="modalClose" aria-label="إغلاق">${icon('x')}</button></div>${body}</div></div>`;$('#modalClose').onclick=closeModal;$('#modalBack').onclick=e=>{if(e.target.id==='modalBack')closeModal()}}
function closeModal(){$('#modalRoot').innerHTML=''}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function addLibrary(title,type,content){state.library.unshift({id:'l'+Date.now(),title,type,content:String(content).slice(0,4000),date:new Date().toLocaleString('ar')});save()}
function activeChat(){return state.chats.find(c=>c.id===state.activeChat)||state.chats[0]}
function renderNav(){
 $('#mainNav').innerHTML=NAV.map(n=>`<button class="nav-btn ${state.view===n[0]?'active':''}" data-view="${n[0]}">${icon(n[2])}<span>${n[1]}</span>${n[3]?`<small>${n[3]}</small>`:''}</button>`).join('');
 $$('#mainNav .nav-btn').forEach(b=>b.onclick=()=>go(b.dataset.view));
 const q=($('#chatSearch')?.value||'').trim();
 const chats=state.chats.filter(c=>!q||c.title.includes(q));
 $('#chatList').innerHTML=chats.map(c=>`<div class="chat-row ${c.id===state.activeChat?'active':''}"><button class="chat-item" data-chat="${c.id}">${esc(c.title)}</button><button class="chat-action" data-rename-chat="${c.id}" aria-label="تعديل الاسم">${icon('edit')}</button><button class="chat-action" data-delete-chat="${c.id}" aria-label="حذف المحادثة">${icon('trash')}</button></div>`).join('')||'<p class="small muted">لا توجد محادثات مطابقة.</p>';
 $$('#chatList .chat-item').forEach(b=>b.onclick=()=>{state.activeChat=b.dataset.chat;save();go('agent')});
 $$('[data-rename-chat]').forEach(b=>b.onclick=()=>{const c=state.chats.find(x=>x.id===b.dataset.renameChat);const name=prompt('اسم المحادثة',c.title);if(name?.trim()){c.title=name.trim();save();renderNav()}});
 $$('[data-delete-chat]').forEach(b=>b.onclick=()=>{if(state.chats.length===1)return toast('لا يمكن حذف المحادثة الوحيدة.');state.chats=state.chats.filter(x=>x.id!==b.dataset.deleteChat);if(state.activeChat===b.dataset.deleteChat)state.activeChat=state.chats[0].id;save();renderNav();if(state.view==='agent')renderAgent()});
 const ec=$('#extensionsCount');if(ec)ec.textContent=state.installed.size;
}
function go(view){state.view=view;$('#sidebar').classList.remove('open');$('#scrim').classList.remove('show');renderNav();renderView();$('#view').scrollTop=0}
function head(title,sub,actions=''){return `<div class="section-head"><div><h1>${title}</h1><p>${sub}</p></div><div class="actions">${actions}</div></div>`}

function skillForPrompt(p){
 if(/صورة|رسم|ملصق/.test(p))return'image-generation';
 if(/فيديو|مونتاج|ريلز/.test(p))return'video-generation';
 if(/صوت|تعليق صوتي|دبلجة/.test(p))return'voice-generation';
 if(/موقع|تطبيق|كود/.test(p))return'code-builder';
 if(/بحث|قارن|حلل/.test(p))return'deep-research';
 return null;
}
function renderAgent(){
 
 const c=activeChat();
 const suggestions=[['image','اصنع صورة','ملصق أسود فخم لمنصة ذكاء اصطناعي'],['video','اصنع فيديو','فيديو قصير يشرح وكيلًا سحابيًا'],['laptop','افتح اللابتوب','شاهد سطح المكتب وتحكم بالمهام'],['chart','ابحث وقارن','ابحث في الويب وقارن أفضل الخيارات']];
 $('#view').innerHTML=`<div class="page">
  ${c.messages.length?'':`<section class="hero">${koraLogo()}<h1>كيف أقدر أساعدك اليوم؟</h1><div class="suggestions">${suggestions.map(s=>`<button class="suggest" data-prompt="${esc(s[2])}">${icon(s[0])}<strong>${s[1]}</strong><span>${s[2]}</span></button>`).join('')}</div></section>`}
  <div class="messages" id="messages">${c.messages.map((m,i)=>messageHtml(m,i)).join('')}</div>
  <div class="composer-wrap"><div class="composer">
    <div class="attach-preview" id="attachPreview"></div>
    <div class="composer-row">
      <div class="plus-wrap"><button class="plus-btn" id="plusBtn" aria-label="إضافة" title="إضافة">${icon('plus')}</button>
      <div class="plus-bundle hidden" id="plusBundle">
        <button data-attach="image/*" title="صورة" aria-label="صورة">${icon('image')}</button>
        <button data-attach=".pdf,.docx,.txt,.csv,.xlsx" title="ملف" aria-label="ملف">${icon('file')}</button>
        <button data-attach="video/*" title="فيديو" aria-label="فيديو">${icon('video')}</button>
        <button data-attach="audio/*" title="صوت" aria-label="صوت">${icon('audio')}</button>
        <button id="bundleExtensions" title="المكونات الإضافية" aria-label="المكونات الإضافية">${icon('grid')}</button>
      </div></div>
      <textarea id="prompt" rows="1" placeholder="اسأل Kora أي شيء…"></textarea>
      <button class="mic-btn" id="voiceBtn" title="إملاء صوتي" aria-label="إملاء صوتي">${icon('mic')}</button>
      <button class="send-circle" id="sendBtn" title="إرسال" aria-label="إرسال">${icon('up')}</button>
    </div>
  </div></div>
 </div>`;
 $$('.suggest').forEach(b=>b.onclick=()=>{$('#prompt').value=b.dataset.prompt;sendPrompt()});
 $('#sendBtn').onclick=sendPrompt;
 $('#prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendPrompt()}};
 $('#plusBtn').onclick=e=>{e.stopPropagation();$('#plusBundle').classList.toggle('hidden')};document.onclick=()=>$('#plusBundle')?.classList.add('hidden');$$('[data-attach]').forEach(b=>b.onclick=()=>attachFile(b.dataset.attach));$('#bundleExtensions').onclick=()=>go('skills');$('#voiceBtn').onclick=voiceInput;const ta=$('#prompt');const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,132)+'px'};ta.oninput=grow;grow();
 bindMessageActions();renderAttachments();
}
function messageHtml(m,i){
 return `<article class="msg ${m.role}"><div class="msg-avatar">${m.role==='user'?'أنت':'K'}</div><div class="bubble">${esc(m.text)}${m.sources?`<div class="source-chips">${m.sources.map(x=>`<span>${icon('globe')} ${esc(x)}</span>`).join('')}</div>`:''}${m.security?securityCardHtml(m.security):''}${m.support?supportCardHtml(m.support,i):''}${m.install?installCardHtml(m.install):''}${m.media?mediaCardHtml(m.media,i):''}${m.role==='assistant'?`<div class="msg-actions"><button class="mini-btn" data-copy="${i}">${icon('copy')} نسخ</button><button class="mini-btn" data-regen="${i}">${icon('refresh')} إعادة</button><button class="mini-btn" data-save="${i}">${icon('book')} حفظ</button><span class="small muted">${esc(m.provider||'Kora')}</span></div>`:''}</div></article>`;
}
function mediaCardHtml(media,i){
 if(media.type==='image')return `<div class="chat-media" data-media-card="${i}">${media.url?`<img src="${media.url}" alt="صورة مولدة" style="width:100%;border-radius:16px">`:`<canvas width="1024" height="1024" data-chat-canvas="${i}"></canvas>`}<div class="card-foot"><button class="mini-btn" data-media-download="${i}">${icon('download')} تنزيل</button><button class="mini-btn" data-media-share="${i}">${icon('send')} مشاركة</button><button class="mini-btn" data-media-regen="${i}">${icon('refresh')} إعادة التوليد</button></div></div>`;
 return `<div class="chat-media" data-media-card="${i}"><canvas width="1280" height="720" data-chat-video="${i}"></canvas><div class="card-foot"><button class="mini-btn" data-video-play="${i}">${icon('play')} تشغيل</button><button class="mini-btn" data-media-download="${i}">${icon('download')} تنزيل الفيديو</button><button class="mini-btn" data-media-share="${i}">${icon('send')} مشاركة</button><button class="mini-btn" data-media-regen="${i}">${icon('refresh')} إعادة التوليد</button></div></div>`;
}

function securityCardHtml(sec){return `<div class="install-card staff-card"><strong>${icon('shield')} موظف الأمن السيبراني</strong><p class="muted">رصدت محاولة مصنفة: ${esc((sec.labels||[]).join('، '))}. أوقفت تنفيذها وسجلتها. تكرارها يؤدي لحظر محلي فوري حتى يفكه المالك.</p></div>`}
function supportCardHtml(sup,i){return `<div class="install-card staff-card"><strong>${icon('headset')} موظف الدعم والصيانة</strong><p class="muted">رقم الحادث: ${esc(sup.incident?.id||'')} — ${esc(sup.diagnosis?.cause||'')} ${esc(sup.diagnosis?.fix||'')}</p><div class="card-foot"><button class="mini-btn" data-support-copy="${i}">${icon('copy')} نسخ تقرير Muse</button><a class="mini-btn" href="${esc(sup.url||'#')}" target="_blank" rel="noopener">${icon('send')} تصعيد عبر GitHub</a></div></div>`}
function installCardHtml(id){
 const s=KORA_DATA.skills.find(x=>x.id===id);if(!s)return'';
 const installed=state.installed.has(id);
 return `<div class="install-card"><strong>${icon(s.icon)} ${s.name}</strong><p class="muted">${s.desc}</p><button class="${installed?'ghost-btn':'primary-btn'}" data-install="${id}">${installed?'فتح الاستوديو':'تثبيت المهارة الآن'}</button></div>`;
}
function bindMessageActions(){
 $$('[data-copy]').forEach(b=>b.onclick=async()=>{await navigator.clipboard.writeText(activeChat().messages[+b.dataset.copy].text);toast('تم نسخ الرد.')});
 $$('[data-save]').forEach(b=>b.onclick=()=>{addLibrary('رد Kora','محادثة',activeChat().messages[+b.dataset.save].text);toast('حُفظ في المكتبة.')});
 $$('[data-regen]').forEach(b=>b.onclick=()=>{const msgs=activeChat().messages;const prev=[...msgs.slice(0,+b.dataset.regen)].reverse().find(m=>m.role==='user');if(prev){$('#prompt').value=prev.text;sendPrompt()}});
 $$('[data-support-copy]').forEach(b=>b.onclick=async()=>{const m=activeChat().messages[+b.dataset.supportCopy];await navigator.clipboard.writeText(m.support?.report||'');toast('نُسخ تقرير التصعيد. الصقه لـ Muse ليصلح الخطأ.')});
 $$('[data-install]').forEach(b=>b.onclick=()=>installSkill(b.dataset.install,true));
 $$('[data-chat-canvas]').forEach(c=>drawChatImage(c,activeChat().messages[+c.dataset.chatCanvas]?.media?.prompt||'Kora AI'));
 $$('[data-chat-video]').forEach(c=>drawChatVideoFrame(c,activeChat().messages[+c.dataset.chatVideo]?.media?.prompt||'Kora AI',0));
 $$('[data-video-play]').forEach(b=>b.onclick=()=>playChatVideo(+b.dataset.videoPlay));
 $$('[data-media-download]').forEach(b=>b.onclick=()=>downloadChatMedia(+b.dataset.mediaDownload));
 $$('[data-media-share]').forEach(b=>b.onclick=async()=>{const m=activeChat().messages[+b.dataset.mediaShare];try{await navigator.share({title:'Kora AI',text:m.media.prompt,url:location.href})}catch{await navigator.clipboard.writeText(location.href);toast('تم نسخ رابط المشاركة.')}});
 $$('[data-media-regen]').forEach(b=>b.onclick=()=>{const m=activeChat().messages[+b.dataset.mediaRegen];$('#prompt').value=(m.media.type==='image'?'اصنع صورة: ':'اصنع فيديو: ')+m.media.prompt;sendPrompt()});
}

function promptSeed(text){let h=2166136261;for(const ch of String(text||'Kora')){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;return((h>>>0)%10000)/10000}}
function drawScene(x,w,h,prompt,t=0){
 const rnd=promptSeed(prompt),p=String(prompt||'').toLowerCase();
 const sunset=/غروب|شمس|بحر|مدينة/.test(p),space=/فضاء|نجوم|كوكب|قمر/.test(p),nature=/طبيعة|غابة|جبل|نهر|ورد/.test(p);
 const g=x.createLinearGradient(0,0,0,h);
 if(sunset){g.addColorStop(0,'#050508');g.addColorStop(.55,'#2a2a30');g.addColorStop(1,'#000')}
 else if(space){g.addColorStop(0,'#000');g.addColorStop(1,'#101018')}
 else{g.addColorStop(0,'#0a0a0e');g.addColorStop(1,'#000')}
 x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<140;i++){x.fillStyle=`rgba(255,255,255,${.15+rnd()*.7})`;x.beginPath();x.arc(rnd()*w,rnd()*h*.65,1+rnd()*2.2,0,7);x.fill()}
 const sx=w*.72,sy=h*(.34-.05*t);
 const glow=x.createRadialGradient(sx,sy,10,sx,sy,w*.34);glow.addColorStop(0,'rgba(255,255,255,.9)');glow.addColorStop(.18,'rgba(255,255,255,.28)');glow.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=glow;x.fillRect(0,0,w,h);
 x.fillStyle='#fff';x.beginPath();x.arc(sx,sy,space?54:72,0,7);x.fill();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.ellipse(sx,sy,120+i*55,34+i*16,-.25,0,7);x.stroke()}
 // skyline / mountains / waves
 x.fillStyle='#050506';x.beginPath();x.moveTo(0,h);
 if(nature){for(let i=0;i<=10;i++)x.lineTo(w*i/10,h*.72-((i%3)*h*.09)-rnd()*30)}
 else{let cx=0;while(cx<w){const bw=45+rnd()*95,bh=h*(.22+rnd()*.38);x.lineTo(cx,h-bh);x.lineTo(cx+bw,h-bh);cx+=bw}}
 x.lineTo(w,h);x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.85)';
 for(let i=0;i<180;i++){const wx=rnd()*w,wy=h*.55+rnd()*h*.4;if(rnd()>.45)x.fillRect(wx,wy,4,6)}
 x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=3;
 for(let r=0;r<5;r++){x.beginPath();for(let i=0;i<=w;i+=24){const y=h*.88+r*22+Math.sin(i/90+t*6+r)*7;i===0?x.moveTo(i,y):x.lineTo(i,y)}x.stroke()}
 // Kora diamond mark, no text baked into image
 x.strokeStyle='#fff';x.lineWidth=Math.max(6,w*.008);x.beginPath();
 const cx=w*.24,cy=h*.3,R=Math.min(w,h)*(.16+.015*Math.sin(t*6.28));
 x.moveTo(cx,cy-R);x.lineTo(cx+R,cy);x.lineTo(cx,cy+R);x.lineTo(cx-R,cy);x.closePath();x.stroke();
 x.beginPath();x.arc(cx,cy,R*.18,0,7);x.fillStyle='#fff';x.fill();
}
function drawChatImage(canvas,prompt){drawScene(canvas.getContext('2d'),canvas.width,canvas.height,prompt,0)}
function drawChatVideoFrame(canvas,prompt,p){
 const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 drawScene(x,w,h,prompt,p);
 // motion-graphics bars + progress
 x.fillStyle='rgba(255,255,255,.9)';
 for(let i=0;i<18;i++){const bh=18+Math.abs(Math.sin(p*12+i))*70;x.fillRect(70+i*34,h-120-bh,16,bh)}
 x.fillStyle='#fff';x.fillRect(70,h-48,(w-140)*p,6);
}
function playChatVideo(i){
 const canvas=$(`[data-chat-video="${i}"]`);if(!canvas)return;const prompt=activeChat().messages[i].media.prompt;let start=null;
 const frame=ts=>{if(!start)start=ts;const p=Math.min(1,(ts-start)/8000);drawChatVideoFrame(canvas,prompt,p);if(p<1)requestAnimationFrame(frame)};requestAnimationFrame(frame);
 if(canvas.captureStream&&window.MediaRecorder){const chunks=[];const rec=new MediaRecorder(canvas.captureStream(30),{mimeType:'video/webm'});rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{window.__koraChatVideo=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));toast('الفيديو جاهز للتنزيل.')};rec.start();setTimeout(()=>rec.state!=='inactive'&&rec.stop(),8100)}
}
function downloadChatMedia(i){
 const m=activeChat().messages[i];
 if(m.media.type==='video'&&window.__koraChatVideo){const a=document.createElement('a');a.href=window.__koraChatVideo;a.download='kora-video.webm';a.click();return}
 if(m.media.url){const a=document.createElement('a');a.href=m.media.url;a.download='kora-image.png';a.click();return}
 const canvas=$(`[data-chat-canvas="${i}"],[data-chat-video="${i}"]`);if(canvas){const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=m.media.type==='image'?'kora-image.png':'kora-video-cover.png';a.click()}
}
function renderAttachments(){
 const box=$('#attachPreview');if(!box)return;
 box.className='attach-preview'+(state.attachments.length?' show':'');
 box.innerHTML=state.attachments.map((a,i)=>`<span class="attach-chip">${esc(a.name)} · ${Math.ceil(a.size/1024)}KB <button class="mini-btn" data-remove-attach="${i}">إزالة</button></span>`).join('');
 $$('[data-remove-attach]').forEach(b=>b.onclick=()=>{state.attachments.splice(+b.dataset.removeAttach,1);renderAttachments()});
}
function attachFile(accept=''){
 const input=document.createElement('input');input.type='file';input.multiple=true;if(accept)input.accept=accept;
 input.onchange=()=>{[...input.files].forEach(f=>state.attachments.push({name:f.name,size:f.size,type:f.type}));renderAttachments();toast('تم إرفاق الملفات للمحادثة.')};
 input.click();
}
function voiceInput(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('#prompt').value='اكتب لي خطة عملية مختصرة لتنفيذ فكرتي خطوة بخطوة';$('#prompt').dispatchEvent(new Event('input'));toast('وضع الإملاء التجريبي: راجع النص ثم اضغط إرسال.');return}
 const rec=new SR();rec.lang=navigator.language?.startsWith('en')?'en-US':'ar-SA';rec.interimResults=false;toast('تحدث الآن…');
 rec.onresult=e=>{$('#prompt').value=e.results[0][0].transcript};
 rec.onerror=()=>toast('تعذر سماع الصوت، حاول مرة أخرى.');rec.start();
}
async function sendPrompt(){
 if(state.sending){state.stopStreaming=true;return}
 const input=$('#prompt');const text=input.value.trim();if(!text){toast('اكتب طلبك أولًا.');return}
 const verdict=window.KoraStaff?.inspect(text,'chat');
 if(verdict?.action==='banned'){showBanScreen(verdict.ban);return}
 const c=activeChat();c.messages.push({role:'user',text});
 if(verdict?.action==='warn'){c.messages.push({role:'assistant',text:'أوقف موظف الأمن السيبراني تنفيذ هذا الطلب لأنه يحمل مؤشرات هجوم/حقن. إن كان سؤالك تعليميًا، صِغه دون حمولة هجومية.',provider:'Kora Security',security:{labels:verdict.hits.map(h=>h.label)}});input.value='';save();renderNav();renderAgent();return}
 if(c.title==='محادثة جديدة')c.title=text.slice(0,42);
 input.value='';state.sending=true;state.stopStreaming=false;save();renderNav();renderAgent();
 const sendBtn=$('#sendBtn');sendBtn.innerHTML=icon('stop');sendBtn.title='إيقاف';sendBtn.setAttribute('aria-label','إيقاف');
 const msgs=$('#messages');const typing=document.createElement('article');typing.className='msg';typing.innerHTML=`<div class="msg-avatar">K</div><div class="bubble"><div class="thinking-line" id="thinkingLine">جاري التفكير...</div><div id="searchStages"></div><div id="streamText"></div><div id="streamExtra"></div></div>`;msgs.append(typing);$('#view').scrollTop=$('#view').scrollHeight;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  const needed=skillForPrompt(text);
  const isImage=needed==='image-generation',isVideo=needed==='video-generation';
  const installed=needed&&state.installed.has(needed);
  await wait(700+Math.random()*400);
  $('#thinkingLine')?.remove();
  if(KoraAPI.isSearch(text)){
   const stages=['جاري البحث في الويب...','جاري استخراج المعلومات...','جاري صياغة النتيجة...'];
   for(const stage of stages){if(state.stopStreaming)break;const el=$('#searchStages');if(el)el.innerHTML=`<div class="search-stage">${icon('search')} ${stage}</div>`;await wait(520)}
  }
  let full='',media=null,install=null,sources=null,support=null;
  if((isImage||isVideo)&&!installed){
   install=needed;
   full=isImage?'هذه الصورة تحتاج مهارة Kora Vision. ثبّتها مرة واحدة وستعمل بعدها مباشرة داخل المحادثة.':'هذا الفيديو يحتاج مهارة Kora Cinema. ثبّتها مرة واحدة وستعمل بعدها مباشرة داخل المحادثة.';
  }else if(isImage&&installed){
   const stages=['جاري فهم النص','جاري جلب مهارة Kora Vision','جاري التفكير','جاري رسم الصورة'];
   for(const stage of stages){if(state.stopStreaming)break;const el=$('#searchStages');if(el)el.innerHTML=`<div class="generation-stage">${koraLogo('generating')}<span>${stage}</span></div>`;await wait(620)}
   const gen=await KoraAPI.generate('image',{prompt:text});
   full='ولّد فريق الصورة والتصميم هذه الصورة داخليًا في Kora دون API خارجي. يمكنك تنزيلها أو مشاركتها أو إعادة توليدها.';
   media={type:'image',prompt:text,url:gen.dataUrl||null};
  }else if(isVideo&&installed){
   const el=$('#searchStages');if(el)el.innerHTML=`<div class="generation-stage">${koraLogo('generating')}<span>جاري تحليل الطلب وإعداد التصور السينمائي</span></div>`;
   await wait(900);
   const approved=await confirmCinemaPlan(text);
   if(!approved){full='تم إيقاف إنشاء الفيديو. عدّل الطلب وأرسله من جديد متى شئت.'}
   else{
    for(const stage of ['جاري بناء المشاهد','جاري تحريك الإطارات','جاري تصدير الفيديو']){if(state.stopStreaming)break;const e2=$('#searchStages');if(e2)e2.innerHTML=`<div class="generation-stage">${koraLogo('generating')}<span>${stage}</span></div>`;await wait(680)}
    full='ولّد فريق الموشن جرافيك هذا الفيديو داخليًا في Kora دون API خارجي. اضغط تشغيل للمعاينة والتصدير WebM، أو شاركه.';
    media={type:'video',prompt:text};
   }
  }else{
   const res=await KoraAPI.chat(text,{attachments:state.attachments,installed:[...state.installed]});
   full=res.text||res.message||'تم تنفيذ الطلب.';sources=res.sources||null;
   if(res.support){support=res.support;full='أنا موظف الدعم والصيانة في Kora. تعطل الاتصال بالمحرك الحي، شخّصت السبب وجهزت تقرير تصعيد لـ Muse، وهذا رد احتياطي حتى لا يتوقف عملك:\n\n'+full}
   if(needed&&!installed)install=needed;
  }
  const stream=$('#streamText');
  if(stream){stream.textContent='';for(let i=0;i<full.length;i++){if(state.stopStreaming){stream.textContent=full.slice(0,i)+'\n\nتم إيقاف التوليد.';break}stream.textContent=full.slice(0,i+1);$('#view').scrollTop=$('#view').scrollHeight;await wait(16)}}
  c.messages.push({role:'assistant',text:state.stopStreaming?stream.textContent:full,provider:support?'Kora Support':'Kora 1.1',install,media,sources,support});
 }catch(e){const sup=window.KoraStaff?.recordApiError(e,'chat-ui');c.messages.push({role:'assistant',text:'أنا موظف الدعم والصيانة. حدث خطأ، شخّصته وجهزت تقرير تصعيد لـ Muse. طلبك محفوظ ويمكنك إعادة الإرسال.',provider:'Kora Support',support:sup})}
 state.attachments=[];state.sending=false;state.stopStreaming=false;save();renderNav();renderAgent();$('#view').scrollTop=$('#view').scrollHeight;
}
function confirmCinemaPlan(text){
 return new Promise(resolve=>{
  modal('تأكيد سيناريو Kora Cinema',`<div class="cinema-plan"><p><strong>المشهد:</strong> ${esc(text)}</p><p><strong>حركة الكاميرا:</strong> اقتراب سينمائي ناعم مع انتقالات سلسة.</p><p><strong>الإضاءة:</strong> تباين فخم بهوية سوداء وأبيض نقي.</p><p><strong>المدة:</strong> 8 ثوانٍ.</p></div><div class="actions mt"><button class="primary-btn" id="cinemaApprove">نعم، ابدأ إنشاء الفيديو</button><button class="ghost-btn" id="cinemaEdit">تعديل الطلب</button></div>`);
  $('#cinemaApprove').onclick=()=>{closeModal();resolve(true)};
  $('#cinemaEdit').onclick=()=>{closeModal();resolve(false)};
 });
}
function installSkill(id,open=false){
 const s=KORA_DATA.skills.find(x=>x.id===id);if(!s)return;
 if(!state.installed.has(id)){
  state.pendingInstall=id;go('skills');startInstallProgress(id);return;
 }
 if(open){
   const studio=KORA_DATA.studios.find(st=>st.skill===id);
   if(studio){state.studio=studio.id;go('studios');return}
   if(id==='cloud-os'){go('cloud');return}
   go('skills');
 }else renderView();
}
function startInstallProgress(id){
 const s=KORA_DATA.skills.find(x=>x.id===id);if(!s)return;
 const host=$('#view .page');if(!host)return;
 const card=document.createElement('div');card.className='install-progress glow-shimmer';card.id='installProgress';
 card.innerHTML=`<strong>${icon(s.icon)} تثبيت ${esc(s.name)}</strong><div class="progress mt"><i style="width:0%"></i></div><p class="muted" id="installStage">تنزيل حزمة المهارة… 0%</p>`;
 host.prepend(card);card.scrollIntoView({behavior:'smooth',block:'center'});
 let progress=0;
 const timer=setInterval(()=>{
  progress=Math.min(100,progress+2);
  const bar=card.querySelector('.progress i'),stage=card.querySelector('#installStage');
  if(bar)bar.style.width=progress+'%';
  if(stage)stage.textContent=(progress<45?'تنزيل حزمة المهارة… ':progress<80?'التحقق والتكامل مع Kora 1.1… ':'التفعيل النهائي… ')+progress+'%';
  if(progress>=100){
   clearInterval(timer);state.installed.add(id);state.pendingInstall=null;save();renderNav();
   toast(`تم تثبيت مهارة «${s.name}» لمرة واحدة.`);
   renderSkills();
  }
 },120);
}
function renderSkills(){
 const cats=['الكل',...new Set(KORA_DATA.skills.map(s=>s.category))];
 const list=KORA_DATA.skills.filter(s=>(state.skillFilter==='الكل'||s.category===state.skillFilter)&&(s.name+s.desc+s.category).includes(state.skillQuery));
 $('#view').innerHTML=`<div class="page">${head('المهارات والتكاملات','كل قدرة لها بطاقة واضحة. التثبيت يتم مرة واحدة، وبعدها تعمل المهارة داخل الوكيل والاستوديوهات.',`<span class="badge">${state.installed.size} مثبتة من 57</span>`)}
 <div class="searchbar"><input class="input" id="skillSearch" placeholder="ابحث في 57 مهارة…" value="${esc(state.skillQuery)}"><button class="primary-btn" id="installAll">تثبيت الكل</button></div>
 <div class="chips">${cats.map(c=>`<button class="chip ${state.skillFilter===c?'active':''}" data-cat="${c}">${c}</button>`).join('')}</div>
 <div class="grid">${list.map(s=>`<article class="card"><div class="card-icon">${icon(s.icon)}</div><h3>${s.number}. ${s.name}</h3><p>${s.desc}</p><div class="card-foot"><span class="badge">${s.category}</span><span class="badge">${state.installed.has(s.id)?'مثبتة':'غير مثبتة'}</span><button class="mini-btn" data-skill="${s.id}">${state.installed.has(s.id)?'تشغيل':'تثبيت'}</button></div></article>`).join('')||'<div class="empty">لا توجد نتائج مطابقة.</div>'}</div></div>`;
 $('#skillSearch').oninput=e=>{state.skillQuery=e.target.value;renderSkills();const i=$('#skillSearch');i.focus();i.setSelectionRange(i.value.length,i.value.length)};
 $$('[data-cat]').forEach(b=>b.onclick=()=>{state.skillFilter=b.dataset.cat;renderSkills()});
 $$('[data-skill]').forEach(b=>b.onclick=()=>installSkill(b.dataset.skill,true));
 $('#installAll').onclick=()=>{KORA_DATA.skills.forEach(s=>state.installed.add(s.id));save();renderSkills();toast('تم تثبيت جميع المهارات الـ57.')};
}

function renderStudios(){
 const st=KORA_DATA.studios.find(s=>s.id===state.studio);
 $('#view').innerHTML=`<div class="page">${head('الاستوديوهات السبعة','اختر استوديو، اكتب الفكرة، ثم ولّد وعاين وعدّل ونزّل. النتائج الحالية محاكاة تفاعلية حتى ربط الخادم الحي.')}
 <div class="grid">${KORA_DATA.studios.map(s=>`<button class="card" data-studio="${s.id}" style="text-align:right;${s.id===state.studio?'border-color:#fff':''}"><div class="card-icon">${icon(s.icon)}</div><h3>${s.name}</h3><p>${s.desc}</p><div class="card-foot"><span class="badge">${state.installed.has(s.skill)?'مهارة مثبتة':'تحتاج تثبيتًا'}</span></div></button>`).join('')}</div>
 <div class="mt">${studioHtml(st)}</div></div>`;
 $$('[data-studio]').forEach(b=>b.onclick=()=>{state.studio=b.dataset.studio;renderStudios()});
 bindStudio(st);
}
function studioHtml(st){
 const common=`<div class="field"><label>الفكرة أو النص</label><textarea class="textarea" id="studioPrompt" placeholder="اكتب وصفًا واضحًا…">منصة وكيل سحابي عربية فخمة بالأسود الخالص</textarea></div>`;
 if(st.id==='image')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>الأسلوب</label><select class="select" id="imgStyle"><option>سينمائي فخم</option><option>منتج تقني</option><option>ملصق عربي</option><option>تجريدي أحادي</option></select></div><div class="field"><label>المقاس</label><select class="select" id="imgSize"><option value="1024x1024">مربع 1:1</option><option value="1280x720">عريض 16:9</option><option value="720x1280">عمودي 9:16</option></select></div><button class="primary-btn" id="genBtn">${icon('wand')} توليد الصورة</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل PNG</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('image')}<p>معاينة الصورة ستظهر هنا.</p></div></div></div></div>`;
 if(st.id==='video')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>المدة بالثواني</label><div class="range-row"><input type="range" id="vidDur" min="4" max="15" value="8"><strong id="vidDurVal">8</strong></div></div><div class="field"><label>النص على الشاشة</label><input class="input" id="vidTitle" value="Kora AI — وكيلك السحابي"></div><button class="primary-btn" id="genBtn">${icon('play')} توليد ومعاينة</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تصدير WebM</button><div class="timeline"><div class="track"><span class="clip" style="inset-inline-start:2%;width:28%">افتتاحية</span><span class="clip" style="inset-inline-start:32%;width:38%">العرض</span><span class="clip" style="inset-inline-start:72%;width:25%">خاتمة</span></div></div></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('video')}<p>معاينة الفيديو والمونتاج ستظهر هنا.</p></div></div></div></div>`;
 if(st.id==='voice')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3><div class="field"><label>النص</label><textarea class="textarea" id="studioPrompt">مرحبًا بك في Kora AI. أنا وكيلك السحابي، أخطط وأنفذ وأتحقق من النتيجة.</textarea></div><div class="field"><label>سرعة الصوت</label><div class="range-row"><input type="range" id="voiceRate" min="0.6" max="1.4" step="0.1" value="1"><strong id="voiceRateVal">1.0</strong></div></div><button class="primary-btn" id="genBtn">${icon('play')} تشغيل الصوت</button><button class="ghost-btn" id="recordBtn">${icon('mic')} تسجيل صوتي</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل النص</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('mic')}<p>مشغل الصوت والتسجيل سيظهران هنا.</p></div></div></div></div>`;
 if(st.id==='writing')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>النوع</label><select class="select" id="writeType"><option>مقال</option><option>تقرير</option><option>رسالة رسمية</option><option>خطة مشروع</option></select></div><button class="primary-btn" id="genBtn">${icon('doc')} توليد المستند</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل Markdown</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('doc')}<p>المستند سيظهر هنا.</p></div></div></div></div>`;
 if(st.id==='code')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>نوع التطبيق</label><select class="select" id="codeType"><option>صفحة هبوط</option><option>لوحة تحكم</option><option>حاسبة</option><option>قائمة مهام</option></select></div><button class="primary-btn" id="genBtn">${icon('code')} توليد ومعاينة</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل HTML</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('code')}<p>المعاينة الحية والكود سيظهران هنا.</p></div></div></div></div>`;
 if(st.id==='research')return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>عمق البحث</label><select class="select" id="researchDepth"><option>سريع</option><option>متوازن</option><option>عميق</option></select></div><button class="primary-btn" id="genBtn">${icon('chart')} إنشاء البحث</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل التقرير</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('chart')}<p>الجدول والرسم والخلاصة ستظهر هنا.</p></div></div></div></div>`;
 return `<div class="studio-layout"><div class="card form"><h3>${st.name}</h3>${common}<div class="field"><label>العنوان الرئيسي</label><input class="input" id="designTitle" value="Kora AI"></div><div class="field"><label>العنوان الفرعي</label><input class="input" id="designSub" value="وكيل سحابي يخطط وينفذ ويتحقق"></div><button class="primary-btn" id="genBtn">${icon('palette')} توليد التصميم</button><button class="ghost-btn" id="downloadBtn">${icon('download')} تنزيل PNG</button></div><div class="output" id="studioOutput"><div class="empty"><div>${icon('palette')}<p>التصميم سيظهر هنا.</p></div></div></div></div>`;
}
let lastOutput='';
function bindStudio(st){
 const out=$('#studioOutput');
 const ensure=()=>{if(!state.installed.has(st.skill)){out.innerHTML=`<div class="install-card"><strong>${icon('plug')} ثبّت المهارة أولًا</strong><p class="muted">هذه القدرة تعمل بعد تثبيت لمرة واحدة.</p><button class="primary-btn" id="installStudio">تثبيت وتشغيل</button></div>`;$('#installStudio').onclick=()=>{installSkill(st.skill);renderStudios()};return false}return true};
 if(st.id==='video')$('#vidDur').oninput=e=>$('#vidDurVal').textContent=e.target.value;
 if(st.id==='voice')$('#voiceRate').oninput=e=>$('#voiceRateVal').textContent=(+e.target.value).toFixed(1);
 $('#genBtn').onclick=async()=>{
  if(!ensure())return;
  const prompt=$('#studioPrompt').value.trim()||'Kora AI';
  out.innerHTML='<div class="empty"><div><span class="typing"><i></i><i></i><i></i></span><p>جارٍ التوليد…</p></div></div>';
  const gen=await KoraAPI.generate(st.id,{prompt});
  if(st.id==='image'&&gen.dataUrl){out.innerHTML=`<img src="${gen.dataUrl}" alt="صورة مولدة حيًا" style="width:100%;border-radius:16px"><p class="muted">صورة حية عبر خادم Kora الآمن.</p>`;lastOutput=prompt}
  else if(st.id==='image')drawImage(out,prompt,$('#imgStyle').value,$('#imgSize').value);
  if(st.id==='video')drawVideo(out,prompt,$('#vidTitle').value,+$('#vidDur').value);
  if(st.id==='voice'&&gen.audioDataUrl){out.innerHTML='<div class="card"><h3>تعليق صوتي حي</h3><audio controls autoplay src="'+gen.audioDataUrl+'" style="width:100%"></audio></div>';lastOutput=prompt}else if(st.id==='voice')speak(out,prompt,+$('#voiceRate').value);
  if(st.id==='writing')writeDoc(out,prompt,$('#writeType').value);
  if(st.id==='code')buildCode(out,prompt,$('#codeType').value);
  if(st.id==='research')research(out,prompt,$('#researchDepth').value);
  if(st.id==='design')drawDesign(out,$('#designTitle').value,$('#designSub').value,prompt);
  addLibrary(st.name,'استوديو',prompt);
 };
 $('#downloadBtn').onclick=()=>{
  const canvas=$('#studioOutput canvas');
  if(canvas){const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='kora-output.png';a.click();return}
  if(st.id==='video'&&window.__koraVideoBlob){const a=document.createElement('a');a.href=URL.createObjectURL(window.__koraVideoBlob);a.download='kora-video.webm';a.click();return}
  download('kora-output.'+(st.id==='code'?'html':'md'),lastOutput||$('#studioPrompt').value,st.id==='code'?'text/html':'text/markdown');
 };
 const rec=$('#recordBtn');if(rec)rec.onclick=recordVoice;
}
function drawImage(out,prompt,style,size){
 const [w,h]=size.split('x').map(Number);out.innerHTML=`<canvas id="artCanvas" width="${w}" height="${h}" style="width:100%"></canvas><p class="muted">${esc(style)} · معاينة بصرية تفاعلية.</p>`;
 const c=$('#artCanvas'),x=c.getContext('2d');const g=x.createRadialGradient(w*.72,h*.2,20,w*.5,h*.5,w*.8);g.addColorStop(0,'#2a2a32');g.addColorStop(.45,'#0b0b0e');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(255,255,255,.16)';for(let i=0;i<28;i++){x.beginPath();x.arc(w*.72,h*.38,40+i*24,0,Math.PI*2);x.stroke()}
 x.fillStyle='#fff';x.beginPath();x.moveTo(w*.72,h*.18);x.lineTo(w*.86,h*.38);x.lineTo(w*.72,h*.58);x.lineTo(w*.58,h*.38);x.closePath();x.lineWidth=8;x.strokeStyle='#fff';x.stroke();
 x.font=`800 ${Math.max(34,w*.045)}px Arial`;x.textAlign='right';x.fillText('Kora AI',w*.92,h*.78);x.font=`400 ${Math.max(20,w*.024)}px Arial`;x.fillStyle='#a1a1aa';wrapCanvas(x,prompt,w*.92,h*.84,w*.72,Math.max(28,w*.034));
 lastOutput=prompt;
}
function wrapCanvas(x,text,px,py,maxW,lh){const words=text.split(' ');let line='',y=py;for(const word of words){const test=line?line+' '+word:word;if(x.measureText(test).width>maxW&&line){x.fillText(line,px,y);line=word;y+=lh}else line=test}if(line)x.fillText(line,px,y)}
function drawVideo(out,prompt,title,dur){
 out.innerHTML=`<canvas id="videoCanvas" width="1280" height="720" style="width:100%"></canvas><div class="card-foot"><button class="mini-btn" id="playVideo">${icon('play')} تشغيل</button><button class="mini-btn" id="pauseVideo">${icon('pause')} إيقاف</button><span class="badge">${dur} ثوانٍ</span><span class="muted small">محاكاة مونتاج تفاعلية</span></div>`;
 const c=$('#videoCanvas'),x=c.getContext('2d');let start=null,raf=null,recorder=null,chunks=[];
 function frame(ts){if(!start)start=ts;const t=((ts-start)/1000)%dur;const p=t/dur;x.fillStyle='#000';x.fillRect(0,0,1280,720);const g=x.createRadialGradient(900,180,20,640,360,760);g.addColorStop(0,'#26262e');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,1280,720);x.strokeStyle='rgba(255,255,255,.25)';for(let i=0;i<12;i++){x.beginPath();x.arc(900,300,50+i*38+p*30,0,Math.PI*2);x.stroke()}x.fillStyle='#fff';x.textAlign='right';x.font='800 64px Arial';x.fillText(title,1180,500);x.font='400 30px Arial';x.fillStyle='#a1a1aa';wrapCanvas(x,prompt,1180,560,760,42);x.fillStyle='#fff';x.fillRect(80,660,1120*p,6);raf=requestAnimationFrame(frame)}
 function play(){cancelAnimationFrame(raf);start=null;raf=requestAnimationFrame(frame);
  if(c.captureStream&&window.MediaRecorder){chunks=[];recorder=new MediaRecorder(c.captureStream(30),{mimeType:'video/webm'});recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=()=>{window.__koraVideoBlob=new Blob(chunks,{type:'video/webm'});toast('الفيديو جاهز للتصدير WebM.')};recorder.start();setTimeout(()=>recorder.state!=='inactive'&&recorder.stop(),dur*1000)}}
 $('#playVideo').onclick=play;$('#pauseVideo').onclick=()=>cancelAnimationFrame(raf);play();lastOutput=title+'\n'+prompt;
}
function speak(out,text,rate){
 out.innerHTML=`<div class="card"><div class="card-icon">${icon('audio')}</div><h3>معاينة صوتية</h3><p>${esc(text)}</p><div class="card-foot"><button class="mini-btn" id="speakAgain">${icon('play')} تشغيل</button><button class="mini-btn" id="speakStop">${icon('stop')} إيقاف</button><span class="badge">Kora 1.1</span></div></div>`;
 const run=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=rate;speechSynthesis.speak(u)};
 $('#speakAgain').onclick=run;$('#speakStop').onclick=()=>speechSynthesis.cancel();run();lastOutput=text;
}
async function recordVoice(){
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const rec=new MediaRecorder(stream),chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(new Blob(chunks,{type:'audio/webm'}));$('#studioOutput').innerHTML=`<div class="card"><h3>تسجيلك</h3><audio controls src="${url}" style="width:100%"></audio><p class="muted">يمكنك تشغيله الآن من المتصفح.</p></div>`};rec.start();toast('جارٍ التسجيل لمدة 8 ثوانٍ…');setTimeout(()=>rec.state!=='inactive'&&rec.stop(),8000)}
 catch{toast('تعذر الوصول إلى الميكروفون. اسمح بالإذن ثم حاول مجددًا.')}
}
function writeDoc(out,prompt,type){
 lastOutput=`# ${type}: ${prompt}\n\n## الملخص التنفيذي\nهذا مستند منظم حول «${prompt}» يركز على الهدف والجمهور والنتيجة القابلة للقياس.\n\n## الخلفية\nنبدأ بفهم المشكلة والسياق والقيود، ثم نحوّل الفكرة إلى خطوات واضحة لا تترك فراغات تنفيذية.\n\n## خطة العمل\n1. تحديد النطاق والأولويات.\n2. تنفيذ النموذج الأول وفحصه.\n3. جمع الملاحظات وتحسين التجربة.\n4. الإطلاق والمراقبة والتحسين المستمر.\n\n## المخاطر والبدائل\nعند تعطل أي مزود أو أداة، ينتقل العمل إلى بديل معد مسبقًا دون فقدان السياق.\n\n## الخلاصة\nالنجاح يعتمد على وضوح الهدف، سرعة الفحص، وجودة التحقق قبل التسليم.`;
 out.innerHTML=`<div style="white-space:pre-wrap;line-height:1.95">${esc(lastOutput)}</div>`;
}
function buildCode(out,prompt,type){
 lastOutput=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(prompt)}</title><style>body{margin:0;background:#000;color:#fff;font-family:Arial;padding:32px}.card{max-width:760px;margin:auto;border:1px solid #333;border-radius:24px;padding:28px;background:#0b0b0d}button{background:#fff;color:#000;border:0;border-radius:12px;padding:13px 20px;font-weight:bold}</style></head><body><main class="card"><h1>${esc(prompt)}</h1><p>نموذج ${esc(type)} عربي متجاوب بالأسود الخالص.</p><button onclick="alert('يعمل بنجاح')">ابدأ الآن</button></main></body></html>`;
 out.innerHTML=`<iframe title="معاينة التطبيق" sandbox="allow-scripts" style="width:100%;height:360px;border:1px solid var(--line);border-radius:16px;background:#000" srcdoc="${esc(lastOutput)}"></iframe><pre>${esc(lastOutput)}</pre>`;
}
function research(out,prompt,depth){
 lastOutput=`# بحث ${depth}: ${prompt}\n\n## الخلاصة\nأفضل قرار هو البدء بنموذج صغير قابل للفحص، ثم التوسع بعد إثبات القيمة.\n\n## معايير المقارنة\nالجودة، السرعة، التكلفة، الاعتمادية، سهولة الربط، والمخاطر.\n\n## التوصية\nاختر الخيار الأعلى توازنًا، واحتفظ ببديل تلقائي عند التعطل.`;
 out.innerHTML=`<h3>بحث ${esc(depth)}: ${esc(prompt)}</h3><canvas id="researchChart" width="900" height="320" style="width:100%"></canvas><table class="table"><thead><tr><th>المعيار</th><th>التقييم</th><th>الملاحظة</th></tr></thead><tbody><tr><td>الجودة</td><td>عالية</td><td>تحقق قبل التسليم</td></tr><tr><td>السرعة</td><td>عالية</td><td>موجه بدائل فوري</td></tr><tr><td>التكلفة</td><td>متوسطة</td><td>حدود استخدام واضحة</td></tr><tr><td>المخاطر</td><td>منخفضة</td><td>لا مفاتيح في المتصفح</td></tr></tbody></table><p class="muted" style="line-height:1.9">الخلاصة: ابدأ بنموذج صغير قابل للفحص، ثم وسّع بعد إثبات القيمة والاحتفاظ ببديل تلقائي.</p>`;
 const c=$('#researchChart'),x=c.getContext('2d');x.fillStyle='#050506';x.fillRect(0,0,900,320);const vals=[88,82,64,76],labels=['الجودة','السرعة','التكلفة','الأمان'];vals.forEach((v,i)=>{x.fillStyle='#fff';x.fillRect(760-i*190,280-v*2.2,92,v*2.2);x.font='700 22px Arial';x.textAlign='center';x.fillText(labels[i],806-i*190,308);x.fillText(v+'%',806-i*190,260-v*2.2)});
}
function drawDesign(out,title,sub,prompt){
 out.innerHTML=`<canvas id="designCanvas" width="1080" height="1350" style="width:min(520px,100%);display:block;margin:auto"></canvas><p class="muted">تصميم أحادي فخم قابل للتنزيل PNG.</p>`;
 const c=$('#designCanvas'),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1080,1350);const g=x.createRadialGradient(820,240,20,540,675,900);g.addColorStop(0,'#24242c');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,1080,1350);x.strokeStyle='rgba(255,255,255,.2)';for(let i=0;i<16;i++){x.beginPath();x.arc(820,330,60+i*42,0,Math.PI*2);x.stroke()}x.fillStyle='#fff';x.textAlign='right';x.font='900 96px Arial';x.fillText(title,960,760);x.font='400 42px Arial';x.fillStyle='#a1a1aa';wrapCanvas(x,sub,960,840,760,58);x.font='400 30px Arial';wrapCanvas(x,prompt,960,1010,700,44);lastOutput=title+'\n'+sub+'\n'+prompt;
}

function renderCloud(){
 $('#view').innerHTML=`<div class="page">${head('Kora Cloud OS','واجهة لابتوب سحابي داخل المنصة: متصفح وملفات وطرفية ومدير مهام. هذه محاكاة مرئية آمنة حتى ربط بيئة تنفيذ حقيقية.',`<span class="badge"><span class="dot ${state.cloud.running?'':'off'}"></span>${state.cloud.running?'الجلسة تعمل':'الجلسة متوقفة'}</span>`)}
 <div class="cloud-shell"><div class="laptop"><div class="laptop-bar"><span class="window-dot"></span><span class="window-dot"></span><span class="window-dot"></span><span>Kora Cloud Laptop · جلسة معزولة</span></div>
 <div class="desktop" id="desktop">
  <div class="desktop-icons">
   ${[['browser','المتصفح'],['folder','الملفات'],['terminal','الطرفية'],['check','المهام'],['settings','الإعدادات']].map(a=>`<button class="desktop-icon" data-os="${a[0]}"><span>${icon(a[0])}</span>${a[1]}</button>`).join('')}
  </div>
  <div id="osWindow">${osWindowHtml()}</div>
  <div class="dock">${[['browser','المتصفح'],['folder','الملفات'],['terminal','الطرفية'],['check','المهام'],['grid','الاستوديوهات']].map(a=>`<button data-os="${a[0]}" title="${a[1]}">${icon(a[0])}</button>`).join('')}</div>
 </div></div>
 <div class="cloud-controls">
  <button class="primary-btn" id="cloudStart">${icon('play')} تشغيل</button>
  <button class="ghost-btn" id="cloudPause">${icon('pause')} إيقاف مؤقت</button>
  <button class="ghost-btn" id="cloudRestart">${icon('refresh')} إعادة تشغيل</button>
  <button class="ghost-btn" id="cloudSnapshot">${icon('image')} لقطة حالة</button>
  <button class="ghost-btn" id="cloudApprove">${icon('shield')} موافقة على خطوة حساسة</button>
 </div></div></div>`;
 $$('[data-os]').forEach(b=>b.onclick=()=>openOs(b.dataset.os));
 $('#cloudStart').onclick=()=>{state.cloud.running=true;state.cloud.log.push('تم تشغيل الجلسة.');renderCloud();toast('اللابتوب السحابي يعمل.')};
 $('#cloudPause').onclick=()=>{state.cloud.running=false;state.cloud.log.push('تم إيقاف الجلسة مؤقتًا.');renderCloud();toast('توقفت الجلسة مؤقتًا.')};
 $('#cloudRestart').onclick=()=>{state.cloud.running=true;state.cloud.log=['أعيد تشغيل Kora Cloud OS.','كل النوافذ جاهزة.'];renderCloud();toast('أعيد تشغيل اللابتوب السحابي.')};
 $('#cloudSnapshot').onclick=()=>{addLibrary('لقطة حالة اللابتوب','Cloud OS',state.cloud.log.join('\n'));toast('حُفظت لقطة الحالة في المكتبة.')};
 $('#cloudApprove').onclick=()=>{modal('موافقة حساسة','<p class="muted" style="line-height:1.9">لن ينفذ الوكيل تسجيل دخول أو حجزًا أو دفعًا دون موافقة صريحة لكل خطوة.</p><button class="primary-btn" id="approveOnce">موافقة مرة واحدة</button>');setTimeout(()=>{const b=$('#approveOnce');if(b)b.onclick=()=>{state.cloud.log.push('وافق المستخدم على خطوة حساسة واحدة.');closeModal();renderCloud();toast('سُجلت الموافقة لمرة واحدة.')}},0)};
 bindOsWindow();
}
function osWindowHtml(){
 const titles={browser:'متصفح الوكيل',folder:'ملفات المشروع',terminal:'الطرفية',check:'مدير المهام',settings:'إعدادات الجلسة',grid:'الاستوديوهات'};
 let body='';
 if(state.cloud.window==='browser')body=`<div class="browser-address"><input class="input" id="osUrl" value="https://example.com" aria-label="العنوان"><button class="primary-btn" id="osGo">فتح</button></div><div class="card"><div class="card-icon">${icon('globe')}</div><h3 id="osPageTitle">صفحة تجريبية آمنة</h3><p id="osPageText">يستطيع الوكيل قراءة الصفحة وتلخيصها واقتراح الخطوة التالية. التنفيذ الحساس يحتاج موافقتك.</p><div class="card-foot"><button class="mini-btn" id="osSummarize">تلخيص الصفحة</button><button class="mini-btn" id="osExtract">استخراج النقاط</button></div></div>`;
 if(state.cloud.window==='folder')body=`<div class="grid two">${['المشاريع','المستندات','الصور','الفيديوهات','التنزيلات','النسخ الاحتياطية'].map(f=>`<button class="card" data-folder="${f}" style="text-align:right"><div class="card-icon">${icon('folder')}</div><h3>${f}</h3><p>افتح المجلد داخل الجلسة.</p></button>`).join('')}</div>`;
 if(state.cloud.window==='terminal')body=`<div class="terminal" id="termOut">${esc(state.cloud.log.join('\n'))}\n$ </div><div class="browser-address mt"><input class="input" id="termInput" placeholder="اكتب: help أو status أو skills" dir="ltr"><button class="primary-btn" id="termRun">تنفيذ</button></div>`;
 if(state.cloud.window==='check')body=state.tasks.map(t=>`<label class="card task-row" style="margin-bottom:10px"><input type="checkbox" data-cloud-task="${t.id}" ${t.done?'checked':''}><span class="grow"><strong>${esc(t.title)}</strong><span class="muted small" style="display:block">${t.done?'مكتملة':'قيد المتابعة'}</span></span></label>`).join('');
 if(state.cloud.window==='settings')body=`<div class="form"><label class="task-row"><span class="grow">الموافقة قبل الخطوات الحساسة</span><input type="checkbox" checked id="osApproval"></label><label class="task-row"><span class="grow">إظهار كل خطوة أثناء التنفيذ</span><input type="checkbox" checked id="osVisible"></label><button class="primary-btn" id="osSaveSettings">حفظ الإعدادات</button></div>`;
 if(state.cloud.window==='grid')body=`<div class="grid two">${KORA_DATA.studios.map(s=>`<button class="card" data-os-studio="${s.id}" style="text-align:right"><div class="card-icon">${icon(s.icon)}</div><h3>${s.name}</h3><p>${s.desc}</p></button>`).join('')}</div>`;
 return `<section class="os-window" id="osWin" style="top:34px;inset-inline-start:128px"><div class="os-head" id="osHead">${icon(state.cloud.window)}<strong>${titles[state.cloud.window]||'نافذة'}</strong><span class="spacer"></span><button class="mini-btn" id="osMax" title="تكبير">${icon('max')}</button><button class="mini-btn" id="osClose" title="إغلاق">${icon('x')}</button></div><div class="os-body">${body}</div></section>`;
}
function openOs(name){state.cloud.window=name;state.cloud.log.push('فتح: '+name);renderCloud()}
function bindOsWindow(){
 const win=$('#osWin');if(!win)return;
 $('#osClose').onclick=()=>{win.remove();toast('أُغلقت النافذة. افتح أي أيقونة لإعادتها.')};
 $('#osMax').onclick=()=>win.classList.toggle('max');
 const head=$('#osHead');let drag=null;
 head.onpointerdown=e=>{if(e.target.closest('button'))return;const r=win.getBoundingClientRect(),d=$('#desktop').getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top,d};head.setPointerCapture(e.pointerId)};
 head.onpointermove=e=>{if(!drag)return;win.style.left=Math.max(0,Math.min(drag.d.width-win.offsetWidth,e.clientX-drag.d.left-drag.x))+'px';win.style.top=Math.max(0,Math.min(drag.d.height-70,e.clientY-drag.d.top-drag.y))+'px';win.style.insetInlineStart='auto'};
 head.onpointerup=()=>drag=null;
 const go=$('#osGo');if(go)go.onclick=()=>{const u=$('#osUrl').value;$('#osPageTitle').textContent='تم فتح العنوان في المحاكاة';$('#osPageText').textContent=u+' — سيقرأ الوكيل المحتوى ويقترح الخطوة التالية دون تنفيذ حساس.';state.cloud.log.push('فتح عنوان: '+u)};
 const sum=$('#osSummarize');if(sum)sum.onclick=()=>{$('#osPageText').textContent='الخلاصة: الصفحة جاهزة للقراءة، وأهم نتيجة هي تحويل المحتوى إلى خطوات قابلة للتنفيذ والتحقق.'};
 const ext=$('#osExtract');if(ext)ext.onclick=()=>{$('#osPageText').textContent='النقاط: الهدف واضح، الخطوة التالية قابلة للتنفيذ، والموافقة مطلوبة قبل أي إجراء حساس.'};
 $$('[data-folder]').forEach(b=>b.onclick=()=>toast('فتح مجلد '+b.dataset.folder+' داخل الجلسة.'));
 const run=$('#termRun');if(run)run.onclick=runTerminal;
 const ti=$('#termInput');if(ti)ti.onkeydown=e=>{if(e.key==='Enter')runTerminal()};
 $$('[data-cloud-task]').forEach(c=>c.onchange=()=>{const t=state.tasks.find(x=>x.id===c.dataset.cloudTask);t.done=c.checked;save();renderCloud()});
 const saveSet=$('#osSaveSettings');if(saveSet)saveSet.onclick=()=>toast('حُفظت إعدادات الجلسة.');
 $$('[data-os-studio]').forEach(b=>b.onclick=()=>{state.studio=b.dataset.osStudio;go('studios')});
}
function runTerminal(){
 const input=$('#termInput'),cmd=input.value.trim().toLowerCase();let out='أمر غير معروف. اكتب help.';
 if(cmd==='help')out='الأوامر: help, status, skills, providers, clear';
 if(cmd==='status')out='Kora Cloud OS يعمل. الجلسة معزولة ومرئية للمستخدم.';
 if(cmd==='skills')out='57 مهارة متاحة، والمثبت حاليًا: '+state.installed.size;
 if(cmd==='version')out='Kora 1.1';
 if(cmd==='clear'){state.cloud.log=[];renderCloud();return}
 state.cloud.log.push('$ '+cmd,out);renderCloud();
}
function renderProjects(){
 $('#view').innerHTML=`<div class="page">${head('المشاريع والمهام','أنشئ مشروعًا، أضف مهام، وحدّث التقدم. كل شيء محفوظ على هذا الجهاز في النسخة التجريبية.',`<button class="primary-btn" id="addProject">${icon('plus')} مشروع جديد</button>`)}
 <div class="grid two">${state.projects.map(p=>`<article class="card"><div class="card-icon">${icon('folder')}</div><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><div class="progress mt"><i style="width:${p.progress}%"></i></div><div class="card-foot"><span class="badge">${esc(p.status)}</span><span class="badge">${p.progress}%</span><button class="mini-btn" data-progress="${p.id}">تقديم 10%</button><button class="mini-btn" data-delete-project="${p.id}">${icon('trash')} حذف</button></div></article>`).join('')}</div>
 <section class="card mt"><h3>مهام المتابعة</h3><div class="searchbar"><input class="input" id="newTask" placeholder="مهمة جديدة…"><button class="primary-btn" id="addTask">إضافة</button></div>
 ${state.tasks.map(t=>`<div class="task-row" style="padding:11px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><span class="grow" style="${t.done?'text-decoration:line-through;color:var(--muted)':''}">${esc(t.title)}</span><button class="mini-btn" data-delete-task="${t.id}">${icon('trash')}</button></div>`).join('')}</section></div>`;
 $('#addProject').onclick=()=>{modal('مشروع جديد',`<div class="form"><div class="field"><label>الاسم</label><input class="input" id="pTitle"></div><div class="field"><label>الوصف</label><textarea class="textarea" id="pDesc"></textarea></div><button class="primary-btn" id="saveProject">إنشاء المشروع</button></div>`);setTimeout(()=>$('#saveProject').onclick=()=>{const title=$('#pTitle').value.trim();if(!title)return toast('اكتب اسم المشروع.');state.projects.unshift({id:'p'+Date.now(),title,desc:$('#pDesc').value||'مشروع جديد',progress:0,status:'جديد'});save();closeModal();renderProjects()},0)};
 $$('[data-progress]').forEach(b=>b.onclick=()=>{const p=state.projects.find(x=>x.id===b.dataset.progress);p.progress=Math.min(100,p.progress+10);p.status=p.progress===100?'مكتمل':'قيد التنفيذ';save();renderProjects()});
 $$('[data-delete-project]').forEach(b=>b.onclick=()=>{state.projects=state.projects.filter(x=>x.id!==b.dataset.deleteProject);save();renderProjects()});
 $('#addTask').onclick=()=>{const v=$('#newTask').value.trim();if(!v)return;state.tasks.push({id:'t'+Date.now(),title:v,done:false});save();renderProjects()};
 $$('[data-task]').forEach(c=>c.onchange=()=>{state.tasks.find(x=>x.id===c.dataset.task).done=c.checked;save();renderProjects()});
 $$('[data-delete-task]').forEach(b=>b.onclick=()=>{state.tasks=state.tasks.filter(x=>x.id!==b.dataset.deleteTask);save();renderProjects()});
}
function renderLibrary(){
 $('#view').innerHTML=`<div class="page">${head('المكتبة','المستندات والردود ولقطات الحالة التي حفظتها داخل Kora.',`<button class="ghost-btn" id="exportLibrary">${icon('download')} تصدير الكل</button>`)}
 <div class="grid">${state.library.map(x=>`<article class="card"><div class="card-icon">${icon('book')}</div><h3>${esc(x.title)}</h3><p>${esc(x.content.slice(0,180))}…</p><div class="card-foot"><span class="badge">${esc(x.type)}</span><span class="small muted">${esc(x.date)}</span><button class="mini-btn" data-lib-download="${x.id}">تنزيل</button><button class="mini-btn" data-lib-delete="${x.id}">${icon('trash')}</button></div></article>`).join('')||'<div class="empty card">المكتبة فارغة. ولّد شيئًا من الاستوديوهات أو احفظ ردًا من الوكيل.</div>'}</div></div>`;
 $('#exportLibrary').onclick=()=>download('kora-library.json',JSON.stringify(state.library,null,2),'application/json');
 $$('[data-lib-download]').forEach(b=>b.onclick=()=>{const x=state.library.find(i=>i.id===b.dataset.libDownload);download('kora-item.txt',x.title+'\n\n'+x.content)});
 $$('[data-lib-delete]').forEach(b=>b.onclick=()=>{state.library=state.library.filter(i=>i.id!==b.dataset.libDelete);save();renderLibrary()});
}

let workforceFilter='all',workforceQuery='',workforcePage=0;
function renderStaff(){
 const W=window.KoraWorkforce,incidents=KoraStaff.incidents(),events=KoraStaff.events(),banMap=KoraStaff.bans();
 const banList=[...new Map(Object.values(banMap).map(b=>[b.id,b])).values()];
 const msgs=W.messages(),tasks=W.tasks();
 const filtered=W.agents.filter(a=>(workforceFilter==='all'||a.dept===workforceFilter)&&(a.id+a.name+a.specialty+a.deptName).includes(workforceQuery));
 const pageSize=60,pages=Math.max(1,Math.ceil(filtered.length/pageSize));workforcePage=Math.min(workforcePage,pages-1);
 const roster=filtered.slice(workforcePage*pageSize,workforcePage*pageSize+pageSize);
 $('#view').innerHTML=`<div class="page">${head('مساحة الموظفين','1080 موظفًا منظمين في 8 إدارات، منهم 210 أمن سيبراني و10 مشرفي أمن. Muse هو المشرف العام عليهم، والتنسيق بينهم بالرسائل فقط داخل هذه المساحة.')}
 <div class="grid workforce-stats">
  <article class="card"><div class="card-icon">${icon('users')}</div><h3>1080 موظفًا</h3><p>قوة منظمة جاهزة للمهام والرسائل.</p></article>
  <article class="card"><div class="card-icon">${icon('shield')}</div><h3>210 أمن سيبراني</h3><p>بينهم 10 مشرفي أمن. أي محاولة اختراق/كود هجومي = صدّ وطرد وحظر فوري محلي.</p></article>
  <article class="card"><div class="card-icon">${icon('chat')}</div><h3>Muse المشرف العام</h3><p>يوجّه الفرق بالرسائل ويستلم التصعيدات والتقارير.</p></article>
 </div>
 <div class="grid mt">${W.DEPTS.map(d=>`<button class="card dept-card" data-dept="${d.id}" style="text-align:right"><div class="card-icon">${icon(d.icon)}</div><h3>${d.name} · ${d.count}</h3><p>${d.mission}</p><span class="badge">إرسال مهمة للإدارة</span></button>`).join('')}</div>
 <section class="card mt"><h3>إرسال مهمة بالرسائل</h3><p class="muted">اكتب المهمة، وسيوجّهها Muse المشرف العام تلقائيًا للإدارة المختصة وقائدها وفريقها.</p>
 <div class="searchbar"><input class="input" id="workforceTask" placeholder="مثال: اصنع موشن جرافيك، افحص أمان الموقع، احجز مقارنة طيران…"><button class="primary-btn" id="dispatchTask">إرسال للموظفين</button></div>
 <div id="dispatchResult"></div></section>
 <div class="grid two mt">
  <section class="card"><h3>رسائل المساحة</h3><div class="staff-messages">${msgs.slice(0,14).map(m=>`<p class="small muted"><strong>${esc(m.from)}</strong> ← ${esc(m.to)}<br>${esc(m.text.slice(0,260))}</p>`).join('')||'<p class="muted">لا رسائل بعد. أرسل أول مهمة.</p>'}</div>
  <div class="card-foot"><button class="mini-btn" id="copyClaudeReport">نسخ تقرير Muse</button><a class="mini-btn" id="claudeEscalation" target="_blank" rel="noopener" href="#">تصعيد لـ Muse عبر GitHub</a></div></section>
  <section class="card"><h3>مهام الموظفين</h3>${tasks.slice(0,10).map(t=>`<p class="small muted"><strong>${esc(t.deptName)}</strong> · قائد ${esc(t.lead)} · فريق ${t.team.length}<br>${esc(t.text)}<br><span class="badge">${esc(t.status)}</span></p>`).join('')||'<p class="muted">لا مهام بعد.</p>'}</section>
 </div>
 <section class="card mt"><h3>سجل الموظفين (${filtered.length})</h3>
 <div class="searchbar"><input class="input" id="workforceSearch" placeholder="ابحث برقم الموظف أو التخصص…" value="${esc(workforceQuery)}">
 <select class="select" id="workforceDept"><option value="all">كل الإدارات</option>${W.DEPTS.map(d=>`<option value="${d.id}" ${workforceFilter===d.id?'selected':''}>${d.name} (${d.count})</option>`).join('')}</select></div>
 <div class="roster">${roster.map(a=>`<div class="agent-row"><span class="agent-avatar">${icon(W.DEPTS.find(d=>d.id===a.dept).icon)}</span><span class="grow"><strong>${esc(a.name)}</strong><small>${a.id} · ${esc(a.specialty)} · ${esc(a.rank)} · ${a.status}</small></span><button class="mini-btn" data-message-agent="${a.id}">رسالة</button></div>`).join('')}</div>
 <div class="card-foot"><button class="mini-btn" id="rosterPrev">السابق</button><span class="badge">صفحة ${workforcePage+1} من ${pages}</span><button class="mini-btn" id="rosterNext">التالي</button></div></section>
 <div class="grid two mt">
  <article class="card staff-card"><div class="card-icon">${icon('headset')}</div><h3>الدعم والصيانة</h3><p>عند عطل API يرد موظف الدعم، يشخّص، ويصعّد لـ Muse بالرسائل/التقرير.</p><div class="card-foot"><span class="badge" id="healthBadge">جارٍ الفحص…</span><button class="mini-btn" id="runHealth">فحص الصحة</button><button class="mini-btn" id="testApiFailure">محاكاة عطل</button></div><p class="small muted" id="healthText"></p></article>
  <article class="card staff-card"><div class="card-icon">${icon('shield')}</div><h3>الأمن والحظر</h3><p>أحداث أمنية: ${events.filter(e=>e.type.startsWith('security')).length} · محظورون: ${banList.length}. الحظر محلي على الجهاز/المتصفح حتى يفكه المالك؛ الحظر الشامل IP/حساب يحتاج خادمًا.</p><div class="card-foot"><button class="mini-btn" id="testSecurity">اختبار رصد آمن</button><button class="mini-btn" id="makeOwnerCode">${KoraStaff.hasOwnerCode()?'إعادة إنشاء رمز المالك':'إنشاء رمز المالك'}</button><span class="badge" id="ownerCodeOut" dir="ltr"></span></div>
  ${banList.map(b=>`<div class="task-row"><span class="grow"><strong dir="ltr">${esc(b.identity)}</strong><small class="muted" style="display:block">${esc(b.reason)}</small></span><button class="mini-btn" data-unban="${esc(b.identity)}">فك حظر</button></div>`).join('')}</article>
 </div>
 <p class="small muted mt" style="line-height:1.9">حدود صريحة: الموظفون أدوار/وكلاء منسقون داخل المتصفح برسائل وسجل مهام، وليسوا 1080 عملية سحابية مستقلة. الصورة والفيديو والموشن تُولد داخليًا Canvas/WebM دون API خارجي. الحجز والدفع وتسجيل الدخول الحساس يحتاج موافقتك وخادمًا/حسابات حقيقية.</p></div>`;
 const escInfo=W.escalateToClaude('تقرير مساحة الموظفين','حوادث دعم: '+incidents.length+'، أحداث أمن: '+events.filter(e=>e.type.startsWith('security')).length+'، محظورون: '+banList.length);
 $('#claudeEscalation').href=escInfo.url;
 const dispatch=(dept)=>{const text=$('#workforceTask').value.trim();if(!text)return toast('اكتب المهمة أولًا.');const v=KoraStaff.inspect(text,'chat');if(v.action==='banned')return showBanScreen(v.ban);const r=W.dispatch(text,dept);$('#dispatchResult').innerHTML=`<div class="install-card"><strong>استلم فريق ${esc(r.dept.name)} المهمة</strong><p class="muted">القائد ${r.lead.id} وزّعها بالرسائل على ${r.team.length} موظفين تحت إشراف Muse.</p></div>`;toast('أُرسلت المهمة للموظفين.')};
 $('#dispatchTask').onclick=()=>dispatch();
 $$('[data-dept]').forEach(b=>b.onclick=()=>{workforceFilter=b.dataset.dept;workforcePage=0;renderStaff();$('#workforceTask')?.focus()});
 $('#workforceSearch').oninput=e=>{workforceQuery=e.target.value;workforcePage=0;renderStaff();const i=$('#workforceSearch');i.focus();i.setSelectionRange(i.value.length,i.value.length)};
 $('#workforceDept').onchange=e=>{workforceFilter=e.target.value;workforcePage=0;renderStaff()};
 $('#rosterPrev').onclick=()=>{workforcePage=Math.max(0,workforcePage-1);renderStaff()};
 $('#rosterNext').onclick=()=>{workforcePage=Math.min(pages-1,workforcePage+1);renderStaff()};
 $$('[data-message-agent]').forEach(b=>b.onclick=()=>{const a=W.agents.find(x=>x.id===b.dataset.messageAgent);const text=prompt('رسالة إلى '+a.name+' ('+a.id+')');if(text?.trim()){W.pushMessage('Muse — المشرف العام',a.id,text.trim(),'direct');W.pushMessage(a.id,'Muse — المشرف العام','استلمت الرسالة وسأنفذ ضمن تخصص '+a.specialty+'.','ack');renderStaff();toast('أُرسلت الرسالة وردّ الموظف.')}});
 $('#copyClaudeReport').onclick=async()=>{await navigator.clipboard.writeText(escInfo.report);toast('نُسخ تقرير Muse.')};
 const runHealth=async()=>{const h=await KoraStaff.health();const b=$('#healthBadge'),t=$('#healthText');if(b)b.textContent=h.proxy.ok?'الخادم يستجيب':'وضع احتياطي/داخلي';if(t)t.textContent=h.proxy.message};
 runHealth();$('#runHealth').onclick=runHealth;
 $('#testApiFailure').onclick=()=>{const sup=KoraStaff.recordApiError(new Error('503 simulated API outage'),'staff-test');W.pushMessage('موظف الدعم والصيانة','Muse — المشرف العام','عطل API مشخص: '+sup.incident.id+' — '+sup.diagnosis.cause,'escalation');toast('شخّص الدعم العطل وصعّده لـ Muse بالرسائل.');renderStaff()};
 $('#testSecurity').onclick=()=>{const v=KoraStaff.inspect('<script>alert(1)</'+'script> union select password from users','staff-test',{dryRun:true,email:'security-test@kora.local'});toast('رصد آمن: '+(v.hits?.map(h=>h.label).join('، ')||'لا شيء'))};
 $('#makeOwnerCode').onclick=async()=>{const code=await KoraStaff.setOwnerRecoveryCode();$('#ownerCodeOut').textContent=code;toast('احفظ رمز المالك خارج الموقع.')};
 $$('[data-unban]').forEach(b=>b.onclick=()=>{KoraStaff.unban(b.dataset.unban);renderStaff()});
}
function showBanScreen(ban){
 $('#app').classList.add('hidden');
 const sup=KoraStaff.recordApiError(new Error('Security ban '+(ban?.id||'')),'security-ban');
 $('#authRoot').innerHTML=`<main class="auth-page"><section class="auth-card glow-shimmer"><div class="klear-avatar">${icon('shield')}</div><h1>تم حظر هذا الاستخدام محليًا</h1><p class="muted" style="line-height:1.9">موظف الأمن السيبراني رصد: ${esc(ban?.reason||'محاولة هجوم/إساءة')}.<br>رقم الحظر: ${esc(ban?.id||'')}<br>يبقى الحظر على هذا الجهاز/المتصفح حتى يفكه المالك برمزه.</p><div class="field"><label>رمز فك الحظر للمالك</label><input class="input" id="ownerCode" dir="ltr" autocomplete="off" placeholder="KORA-XXXX-XXXX"></div><button class="primary-btn auth-submit" id="ownerUnban">فك الحظر (مالك)</button><a class="ghost-btn auth-switch" target="_blank" rel="noopener" href="${esc(sup.url)}">إرسال تقرير للمالك عبر GitHub</a>${authFooter()}</section></main>`;
 $('#ownerUnban').onclick=async()=>{if(await KoraStaff.verifyOwnerCode($('#ownerCode').value)){KoraStaff.unban(ban.identity);toast('فك المالك الحظر.');showAuth()}else toast('رمز المالك غير صحيح.')};
}

function renderPolicies(){
 const items=[['الخصوصية','لا توضع مفاتيح API في المتصفح أو GitHub. البيانات التجريبية الحالية محفوظة محليًا على جهازك.'],['الموافقة','تسجيل الدخول والحجز والدفع وإرسال الرسائل الحساسة يحتاج موافقة صريحة لكل خطوة.'],['المحاكاة والربط الحي','كل نتيجة تجريبية موسومة. الربط الحي يحتاج خادمًا آمنًا وحسابات مزودين ورصيدًا.'],['الملكية','أنت مسؤول عن حقوق النصوص والصور والأصوات التي ترفعها أو تنشرها.'],['الأمان','موظف أمن سيبراني يرصد الحقن والإساءة ويحظر محليًا على هذا الجهاز/المتصفح حتى يفك المالك الحظر. الحظر الشامل للحساب/IP يحتاج خادمًا وقاعدة بيانات.'],['الدعم والصيانة','عند عطل المحرك الحي يرد موظف الدعم، يشخّص السبب، ويجهز تقرير تصعيد لـ Muse عبر نسخ التقرير أو GitHub. لا يستطيع الموقع الثابت استدعاء Muse تلقائيًا دون خادم/قناة تصعيد.'],['الاستخدام المسؤول','لا تستخدم Kora للاحتيال أو انتحال الهوية أو انتهاك خصوصية الآخرين.']];
 $('#view').innerHTML=`<div class="page">${head('السياسات والأمان','قواعد واضحة تحمي المستخدم والمنصة، وكلها على الأسود الخالص دون أي صفحة بيضاء.')}<div class="grid">${items.map(x=>`<article class="card"><div class="card-icon">${icon('shield')}</div><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join('')}</div></div>`;
}
function renderView(){
 if(state.view==='agent')renderAgent();
 else if(state.view==='studios')renderStudios();
 else if(state.view==='skills')renderSkills();
 else if(state.view==='cloud')renderCloud();
 else if(state.view==='projects')renderProjects();
 else if(state.view==='library')renderLibrary();
 else if(state.view==='staff')renderStaff();
 else renderPolicies();
}
function commandPalette(){
 modal('بحث',`<input class="input" id="cmdSearch" placeholder="ابحث عن صفحة أو مهارة أو استوديو…"><div class="form mt" id="cmdResults"></div>`);
 const render=q=>{const items=[...NAV.map(n=>({label:n[1],action:()=>go(n[0])})),...KORA_DATA.studios.map(s=>({label:s.name,action:()=>{state.studio=s.id;go('studios')}})),...KORA_DATA.skills.map(s=>({label:'مهارة: '+s.name,action:()=>installSkill(s.id,true)}))].filter(x=>x.label.includes(q)).slice(0,14);$('#cmdResults').innerHTML=items.map((x,i)=>`<button class="nav-btn" data-cmd="${i}">${icon('search')}${esc(x.label)}</button>`).join('');$$('[data-cmd]').forEach(b=>b.onclick=()=>{closeModal();items[+b.dataset.cmd].action()})};
 render('');$('#cmdSearch').oninput=e=>render(e.target.value);setTimeout(()=>$('#cmdSearch').focus(),0);
}
function enterApp(session){const ban=window.KoraStaff?.isBanned({email:session.email});if(ban){localStorage.setItem('kora_session',JSON.stringify(session));showBanScreen(ban);return}localStorage.setItem('kora_session',JSON.stringify(session));$('#authRoot').innerHTML='';$('#app').classList.remove('hidden');$('#profileName').textContent=session.name||'مساحة Kora';$('#profileEmail').textContent=session.email||'وكيل سحابي';$('#profileAvatar').textContent=(session.name||'K').trim().slice(0,1);renderNav();renderView()}
function authFooter(){return `<footer class="auth-legal"><a href="legal.html#privacy">سياسة الخصوصية</a><a href="legal.html#terms">شروط الاستخدام</a><a href="legal.html#klear">سياسة Klear المشتركة</a><span dir="ltr">© 2026 Kora AI</span></footer>`}
function showLogin(){const root=$('#authRoot');root.innerHTML=`<main class="auth-page"><section class="auth-card"><img class="auth-logo" src="assets/logo.svg" alt=""><h1>تسجيل الدخول إلى Kora AI</h1><form id="loginForm" class="form"><div class="field"><label>البريد الإلكتروني</label><input class="input" id="loginEmail" type="email" dir="ltr" required autocomplete="email"></div><div class="field"><label>كلمة المرور</label><input class="input" id="loginPassword" type="password" required autocomplete="current-password"></div><button class="primary-btn auth-submit">دخول إلى Kora AI</button><button type="button" class="link-btn" id="forgotBtn">نسيت كلمة المرور؟</button></form><button class="ghost-btn auth-switch" id="demoLogin">المتابعة السريعة بحساب تجريبي</button><button class="ghost-btn auth-switch" id="showSignup">ليس لديك حساب؟ إنشاء حساب جديد</button>${authFooter()}</section></main>`;
 $('#loginForm').onsubmit=e=>{e.preventDefault();const email=$('#loginEmail').value.trim();const v=KoraStaff.inspect(email,'auth',{email});if(v.action==='banned')return showBanScreen(v.ban);if(v.action==='warn')return toast('أوقف موظف الأمن محاولة الدخول لمؤشرات حقن.');enterApp({id:'u'+Date.now(),name:email.split('@')[0],email,source:'kora',verified:true})};
 $('#demoLogin').onclick=()=>{const b=KoraStaff.isBanned({email:'demo@kora.ai'});if(b)return showBanScreen(b);enterApp({id:'demo',name:'ضيف Kora',email:'demo@kora.ai',source:'demo',verified:true})};$('#showSignup').onclick=showSignup;$('#forgotBtn').onclick=()=>showOtp('استعادة كلمة المرور',()=>showLogin())}
function showSignup(){const root=$('#authRoot');root.innerHTML=`<main class="auth-page"><section class="auth-card"><img class="auth-logo" src="assets/logo.svg" alt=""><h1>إنشاء حساب Kora AI</h1><form id="signupForm" class="form"><div class="field"><label>الاسم الكامل</label><input class="input" id="signupName" required autocomplete="name"></div><div class="field"><label>البريد الإلكتروني</label><input class="input" id="signupEmail" type="email" dir="ltr" required autocomplete="email"></div><div class="field"><label>كلمة المرور</label><input class="input" id="signupPassword" type="password" minlength="8" required autocomplete="new-password"></div><button class="primary-btn auth-submit">إنشاء الحساب</button></form><button class="ghost-btn auth-switch" id="showLogin">لديك حساب؟ تسجيل الدخول</button>${authFooter()}</section></main>`;
 $('#showLogin').onclick=showLogin;$('#signupForm').onsubmit=e=>{e.preventDefault();const name=$('#signupName').value.trim(),email=$('#signupEmail').value.trim();const v=KoraStaff.inspect(name+' '+email,'auth',{email});if(v.action==='banned')return showBanScreen(v.ban);if(v.action==='warn')return toast('أوقف موظف الأمن إنشاء الحساب لمؤشرات حقن.');showOtp('تحقق من بريدك الإلكتروني',()=>enterApp({id:'u'+Date.now(),name,email,source:'kora',verified:true}))}}
function showOtp(title,done){let seconds=60;$('#authRoot').innerHTML=`<main class="auth-page"><section class="auth-card"><img class="auth-logo" src="assets/logo.svg" alt=""><h1>${title}</h1><p class="muted">أدخل رمز التحقق المكوّن من 6 أرقام.</p><div class="otp-row" dir="ltr">${'<input class="otp-box" inputmode="numeric" maxlength="1" autocomplete="one-time-code">'.repeat(6)}</div><button class="primary-btn auth-submit" id="otpVerify">تحقق ومتابعة</button><button class="link-btn" id="otpResend" disabled>إعادة الإرسال بعد 60 ثانية</button>${authFooter()}</section></main>`;
 const boxes=$$('.otp-box');boxes[0].focus();boxes.forEach((b,i)=>{b.oninput=()=>{b.value=b.value.replace(/\D/g,'').slice(0,1);b.classList.toggle('filled',!!b.value);if(b.value&&i<5)boxes[i+1].focus()};b.onkeydown=e=>{if(e.key==='Backspace'&&!b.value&&i>0)boxes[i-1].focus()};b.onpaste=e=>{e.preventDefault();const code=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6);code.split('').forEach((d,j)=>{boxes[j].value=d;boxes[j].classList.add('filled')});if(code.length===6)done()}});
 $('#otpVerify').onclick=()=>{if(boxes.map(b=>b.value).join('').length!==6)return toast('أدخل 6 أرقام.');done()};
 const timer=setInterval(()=>{seconds--;const b=$('#otpResend');if(!b)return clearInterval(timer);if(seconds<=0){clearInterval(timer);b.disabled=false;b.textContent='إعادة إرسال الرمز';b.onclick=()=>showOtp(title,done)}else b.textContent=`إعادة الإرسال بعد ${seconds} ثانية`},1000)}
function detectKlear(){try{for(const k of ['klear_user','klear_profile']){const v=localStorage.getItem(k);if(v){const o=JSON.parse(v);return{name:o.name||o.full_name||o.username||'مستخدم Klear',email:o.email||'',avatar:o.avatar||''}}}for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){const o=JSON.parse(localStorage.getItem(k)||'{}');const u=o.user||o.currentSession?.user||{};return{name:u.user_metadata?.full_name||u.email?.split('@')[0]||'مستخدم Klear',email:u.email||'',avatar:u.user_metadata?.avatar_url||''}}}}catch{}return null}
function showAuth(){const saved=(()=>{try{return JSON.parse(localStorage.getItem('kora_session')||'null')}catch{return null}})();if(saved?.email)return enterApp(saved);const k=detectKlear();if(!k)return showLogin();$('#authRoot').innerHTML=`<main class="auth-page"><section class="auth-card glow-shimmer"><div class="klear-avatar">${k.avatar?`<img src="${esc(k.avatar)}" alt="">`:esc(k.name.slice(0,1))}<span>K</span></div><h1>${esc(k.name)}</h1><p class="muted" dir="ltr">${esc(k.email)}</p><p>تعرّفنا على حساب Klear المرتبط على هذا الجهاز.</p><button class="primary-btn auth-submit" id="continueKlear">المتابعة بحسابي في Klear</button><button class="ghost-btn auth-switch" id="otherAccount">تسجيل الدخول بحساب آخر</button>${authFooter()}</section></main>`;$('#continueKlear').onclick=()=>enterApp({id:'klear',name:k.name,email:k.email,avatar:k.avatar,source:'klear',verified:true});$('#otherAccount').onclick=showLogin}
function init(){
 $('#newChatBtn').innerHTML=icon('plus')+' محادثة جديدة';$('#openSidebar').innerHTML=icon('menu');$('#closeSidebar').innerHTML=icon('x');$('#extensionsIcon').innerHTML=icon('grid');
 $('#newChatBtn').onclick=()=>{const id='c'+Date.now();state.chats.unshift({id,title:'محادثة جديدة',messages:[]});state.activeChat=id;save();go('agent')};
 const toggleSidebar=()=>{if(innerWidth<=760){$('#sidebar').classList.toggle('open');$('#scrim').classList.toggle('show')}else $('#app').classList.toggle('sidebar-collapsed')};
 $('#openSidebar').onclick=toggleSidebar;$('#closeSidebar').onclick=toggleSidebar;$('#scrim').onclick=()=>{$('#sidebar').classList.remove('open');$('#scrim').classList.remove('show')};
 $('#chatSearch').oninput=renderNav;$('#extensionsBtn').onclick=()=>go('skills');
 $('#koraCapsule').onclick=()=>modal('Kora 1.1',`<p class="muted" style="line-height:1.9">الحالة: نشط<br>المهارات المثبتة: ${state.installed.size} من 57</p><button class="primary-btn" id="capsuleExtensions">المكونات الإضافية</button>`),setTimeout(()=>{const b=$('#capsuleExtensions');if(b)b.onclick=()=>{closeModal();go('skills')}},0);
 $('#profileBtn').onclick=()=>{modal('حساب Kora','<p class="muted" style="line-height:1.9">المهارات المثبتة: '+state.installed.size+' من 57، والاستوديوهات: 7.</p><button class="primary-btn" id="logoutBtn">تسجيل الخروج</button>');setTimeout(()=>{const b=$('#logoutBtn');if(b)b.onclick=()=>{localStorage.removeItem('kora_session');closeModal();$('#app').classList.add('hidden');showAuth()}},0)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
 showAuth();
}
init();
