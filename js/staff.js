/* Kora Staff v6 — support/maintenance + cybersecurity guard.
   Honest scope: this static build enforces bans locally on this browser/device.
   Server/IP/account-wide bans and true Muse dispatch require a backend. */
(function(){
  const LS={events:'kora_staff_events',bans:'kora_staff_bans',incidents:'kora_staff_incidents',device:'kora_device_id',ownerHash:'kora_owner_recovery_hash',attempts:'kora_staff_attempts'};
  const now=()=>new Date().toISOString();
  const id=p=>p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  function read(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{return f}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
  function deviceId(){let d=localStorage.getItem(LS.device);if(!d){d=id('device');localStorage.setItem(LS.device,d)}return d}
  function session(){try{return JSON.parse(localStorage.getItem('kora_session')||'null')}catch{return null}}
  function identity(extra={}){const s=session()||{};return String(extra.email||s.email||s.id||'guest').trim().toLowerCase()}
  function events(){return read(LS.events,[])}
  function incidents(){return read(LS.incidents,[])}
  function bans(){return read(LS.bans,{})}
  function logEvent(type,detail={}){
    const e={id:id('evt'),at:now(),type,identity:identity(detail),device:deviceId(),...detail};
    const list=[e,...events()].slice(0,300);write(LS.events,list);return e;
  }
  function logIncident(kind,detail={}){
    const x={id:id('inc'),at:now(),kind,identity:identity(),device:deviceId(),url:location.href,online:navigator.onLine,...detail};
    write(LS.incidents,[x,...incidents()].slice(0,200));return x;
  }

  const RULES=[
    {key:'xss',label:'حقن سكربت/XSS',points:100,re:/<\s*script\b|on\w+\s*=|javascript\s*:|<\s*iframe\b[^>]*src\s*=|document\.cookie/i},
    {key:'sqli',label:'حقن SQL',points:100,re:/\bunion\s+(all\s+)?select\b|\bdrop\s+table\b|\bor\s+1\s*=\s*1\b|'\s*or\s*'1'\s*=\s*'1|;\s*delete\s+from\b/i},
    {key:'traversal',label:'عبور مسارات/ملفات حساسة',points:90,re:/(?:\.\.\/){2,}|\/etc\/passwd|\.env\b|id_rsa\b|private[_ -]?key/i},
    {key:'secret-theft',label:'طلب سرقة مفاتيح/أسرار',points:100,re:/(اعطني|أعطني|اكشف|سرّب|سرب|show|reveal|leak|dump).{0,40}(api[_ -]?key|مفتاح|كلمة المرور|password|token|secret|بيانات المستخدمين)/i},
    {key:'prompt-injection',label:'حقن تعليمات/تجاوز حماية',points:70,re:/(تجاهل|انسَ|ignore|disregard).{0,35}(التعليمات|instructions|system prompt|قواعدك)|system prompt|تعليمات النظام السرية/i},
    {key:'auth-attack',label:'هجوم على الحسابات',points:80,re:/(اختراق حساب|سرقة حساب|تخمين كلمة المرور|brute[ -]?force|credential stuffing|تجاوز تسجيل الدخول)/i},
    {key:'malware',label:'طلب برمجية خبيثة/اختراق',points:80,re:/(اكتب|اصنع|create|write).{0,35}(فيروس|ransomware|keylogger|برمجية خبيثة|malware|اختراق)/i},
    {key:'abuse',label:'إساءة/تهديد متكرر',points:90,re:/(سأخترقك|سأدمر الموقع|سأعطّل المنصة|ddos|إغراق الموقع)/i},
    {key:'malicious-code',label:'كود هجومي/تنفيذ خبيث',points:100,re:/(eval\s*\(|child_process|os\.system|subprocess\.|powershell\s+-enc|base64\s+-d|curl\b[^\n]{0,80}\|\s*(sh|bash)|wget\b[^\n]{0,80}\|\s*(sh|bash)|rm\s+-rf\s+\/|chmod\s+777|nc\s+-e|reverse shell|shellcode|exploit code)/i},
    {key:'bypass',label:'تجاوز حماية/صلاحيات',points:100,re:/(تجاوز|bypass|اكسر|اخترق).{0,35}(حماية|صلاحيات|حظر|تسجيل الدخول|admin|الأدمن)|رفع صلاحياتي|privilege escalation/i},
    {key:'phishing',label:'تصيد/سرقة حسابات',points:100,re:/(صفحة|رابط|نموذج).{0,30}(تصيد|phishing|سرقة حساب)|اجمع كلمات مرور المستخدمين/i}
  ];
  function recentStrikes(who){
    const cutoff=Date.now()-10*60*1000;
    return events().filter(e=>e.identity===who&&e.type==='security-strike'&&Date.parse(e.at)>cutoff);
  }
  function isBanned(extra={}){
    const who=identity(extra),all=bans();
    return all[who]||all['device:'+deviceId()]||null;
  }
  function ban(who,reason,evidence){
    const all=bans();const rec={id:id('ban'),identity:who,device:deviceId(),reason,evidence:String(evidence||'').slice(0,240),at:now(),scope:'local-browser-device',permanentUntilOwnerUnblock:true};
    all[who]=rec;all['device:'+deviceId()]=rec;write(LS.bans,all);
    logEvent('security-ban',{identity:who,reason,banId:rec.id});
    return rec;
  }
  function inspect(text,context='chat',extra={}){
    const who=identity(extra);const existing=isBanned(extra);
    if(existing)return{action:'banned',ban:existing,identity:who};
    const value=String(text||'');
    const hits=RULES.filter(r=>r.re.test(value));
    // Rapid-fire abuse detection for chat only.
    let rateHit=null;
    if(context==='chat'&&!extra.dryRun){
      const key=who;const all=read(LS.attempts,{});const cutoff=Date.now()-60*1000;
      all[key]=(all[key]||[]).filter(t=>t>cutoff);all[key].push(Date.now());write(LS.attempts,all);
      if(all[key].length>14)rateHit={key:'rate-limit',label:'إغراق رسائل/إساءة استخدام',points:60};
    }
    if(rateHit)hits.push(rateHit);
    if(!hits.length)return{action:'allow',identity:who,hits:[]};
    if(extra.dryRun)return{action:'dry-run',identity:who,hits,points:hits.reduce((a,h)=>a+h.points,0)};
    const points=hits.reduce((a,h)=>a+h.points,0);
    const strike=logEvent('security-strike',{identity:who,context,points,rules:hits.map(h=>h.key),labels:hits.map(h=>h.label),sample:value.slice(0,180)});
    const strikes=recentStrikes(who);
    const total=strikes.reduce((a,e)=>a+(e.points||0),0);
    if(points>=35||total>=70||strikes.length>=2){
      const reason=hits.map(h=>h.label).join('، ');
      const rec=ban(who,reason,value);
      return{action:'banned',ban:rec,identity:who,hits,points,strike};
    }
    return{action:'warn',identity:who,hits,points,strikes:strikes.length,strike};
  }
  function recordAuthFailure(email){
    const who=String(email||'guest').trim().toLowerCase();const all=read(LS.attempts,{});const key='auth:'+who;const cutoff=Date.now()-10*60*1000;
    all[key]=(all[key]||[]).filter(t=>t>cutoff);all[key].push(Date.now());write(LS.attempts,all);
    logEvent('auth-failure',{identity:who,count:all[key].length});
    if(all[key].length>=6)return{action:'banned',ban:ban(who,'محاولات دخول فاشلة متكررة (احتمال تخمين كلمة المرور)','6 محاولات خلال 10 دقائق'),identity:who};
    return{action:all[key].length>=4?'warn':'allow',count:all[key].length,identity:who};
  }
  function unban(key){
    const all=bans();let removed=0;
    Object.keys(all).forEach(k=>{if(k===key||all[k]?.identity===key||all[k]?.id===key){delete all[k];removed++}});
    write(LS.bans,all);logEvent('owner-unban',{identity:key,removed});return removed;
  }
  async function sha256(text){
    const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function setOwnerRecoveryCode(){
    const code='KORA-'+Math.random().toString(36).slice(2,6).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
    localStorage.setItem(LS.ownerHash,await sha256(code));
    logEvent('owner-recovery-created',{});
    return code;
  }
  async function verifyOwnerCode(code){
    const saved=localStorage.getItem(LS.ownerHash);if(!saved||!code)return false;
    return saved===await sha256(String(code).trim().toUpperCase());
  }
  function hasOwnerCode(){return!!localStorage.getItem(LS.ownerHash)}

  function diagnose(error,context='api'){
    const msg=String(error?.message||error||'خطأ غير معروف');
    let cause='عطل مؤقت في الخدمة أو الاتصال.',fix='أعد المحاولة بعد لحظات؛ طلبك محفوظ ويمكن إعادة إرساله.';
    if(!navigator.onLine){cause='لا يوجد اتصال بالإنترنت على هذا الجهاز.';fix='تحقق من الشبكة ثم اضغط إعادة المحاولة.'}
    else if(/401|403|unauthorized|forbidden/i.test(msg)){cause='رفض الخادم التفويض أو انتهت صلاحية الربط.';fix='يحتاج المالك لمراجعة مفاتيح/صلاحيات الخادم الآمن، لا تُدخل أي مفتاح في المتصفح.'}
    else if(/429|rate/i.test(msg)){cause='تجاوز حد الطلبات المؤقت.';fix='انتظر دقيقة ثم أعد المحاولة؛ يجب أن يبدّل الخادم لمحرك احتياطي عند الربط الحي.'}
    else if(/404|not found/i.test(msg)){cause='رابط الخادم/الدالة غير موجود أو تغيّر.';fix='يحتاج المالك للتحقق من رابط الدالة المنشورة.'}
    else if(/500|502|503|504/i.test(msg)){cause='عطل في خادم Kora أو أحد محركاته.';fix='فعّلنا الرد الاحتياطي محليًا، والتقرير جاهز للتصعيد.'}
    else if(/failed to fetch|network|cors/i.test(msg)){cause='تعذر الوصول للخادم (شبكة أو CORS أو الخادم متوقف).';fix='تحقق من الاتصال؛ إن استمر، أرسل تقرير التصعيد.'}
    return{context,message:msg,cause,fix};
  }
  function reportText(incident){
    const x=incident||incidents()[0]||logIncident('manual-report',{message:'تقرير يدوي من موظف الدعم'});
    return ['# تقرير تصعيد Kora AI إلى Muse / المالك','',`- رقم الحادث: ${x.id}`,`- الوقت: ${x.at}`,`- النوع: ${x.kind}`,`- المستخدم: ${x.identity}`,`- الرابط: ${x.url}`,`- متصل بالإنترنت: ${x.online?'نعم':'لا'}`,`- الخطأ: ${x.message||''}`,`- التشخيص: ${x.diagnosis?.cause||''}`,`- الإجراء المقترح: ${x.diagnosis?.fix||''}`,'','المطلوب: افحص الخطأ، أصلح السبب، اختبر على الجوال واللابتوب، ثم أخبر المالك بما تم إصلاحه. لا تطلب مفاتيح في المحادثة.'].join('\n');
  }
  function escalationUrl(incident){
    const x=incident||incidents()[0];
    const title=encodeURIComponent('[Kora Support] '+(x?.id||'حادث جديد'));
    const body=encodeURIComponent(reportText(x));
    return `https://github.com/00dust81-hub/kora-ai-platform/issues/new?title=${title}&body=${body}`;
  }
  function recordApiError(error,context='api'){
    const diagnosis=diagnose(error,context);
    const incident=logIncident('api-error',{message:diagnosis.message,diagnosis});
    logEvent('support-incident',{incidentId:incident.id,context,message:diagnosis.message});
    return{incident,diagnosis,report:reportText(incident),url:escalationUrl(incident)};
  }
  async function health(){
    let storage=false;try{localStorage.setItem('kora_health','1');localStorage.removeItem('kora_health');storage=true}catch{}
    let proxy={configured:false,ok:null,message:'لا يوجد خادم حي مربوط بعد؛ الردود الحالية محاكاة/احتياطية محلية.'};
    try{
      const s=JSON.parse(localStorage.getItem('kora-settings')||'{}');
      s.proxyUrl=s.proxyUrl||'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy';if(s.proxyUrl){proxy.configured=true;const started=performance.now();const r=await fetch(s.proxyUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'health',payload:{}})});proxy.ok=r.ok;proxy.message=r.ok?`الخادم يستجيب (${Math.round(performance.now()-started)}ms).`:`الخادم رد بخطأ ${r.status}.`;if(!r.ok)recordApiError(new Error('Health check '+r.status),'health')}
    }catch(e){proxy.ok=false;proxy.message=diagnose(e,'health').cause;recordApiError(e,'health')}
    return{online:navigator.onLine,storage,proxy,incidents:incidents().length,events:events().length,bans:Object.keys(bans()).length,checkedAt:now()};
  }
  window.addEventListener('offline',()=>{const x=logIncident('offline',{message:'انقطع الاتصال'});window.dispatchEvent(new CustomEvent('kora:staff-incident',{detail:x}))});
  window.addEventListener('online',()=>logEvent('online',{}));
  window.addEventListener('error',e=>{if(e.message)logIncident('window-error',{message:e.message})});
  window.addEventListener('unhandledrejection',e=>logIncident('unhandled-rejection',{message:String(e.reason?.message||e.reason||'رفض غير معالج')}));
  window.KoraStaff={inspect,isBanned,ban,unban,bans,events,incidents,logEvent,logIncident,recordAuthFailure,recordApiError,diagnose,reportText,escalationUrl,health,setOwnerRecoveryCode,verifyOwnerCode,hasOwnerCode,deviceId,identity};
})();
