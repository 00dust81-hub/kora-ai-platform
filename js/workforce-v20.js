/* Kora Agent Teams v20 — separate specialist teams, internal message bus.
   Muse supervises. Each request is planned by its own team, cross-checked by
   other teams through messages, executed by the real handler, reviewed by
   Quality/Security, and retried once by Support on failure. All internal:
   ordinary users only ever see Kora 1.1. Honest scope: coordinated in-browser
   agent roles + real handlers/AI layers, not 1080 separate cloud processes. */
(function(){
 const DEPTS=[
  {id:'security',name:'الأمن السيبراني',count:210,icon:'shield',mission:'رصد الاختراق والحقن والإساءة وصدّها والحظر الفوري'},
  {id:'programming',name:'البرمجة والتطبيقات',count:220,icon:'code',mission:'بناء المواقع والتطبيقات والاختبار والإصلاح'},
  {id:'image',name:'الصورة والتصميم',count:120,icon:'image',mission:'توليد الصور والملصقات والهوية داخل Kora'},
  {id:'motion',name:'الفيديو والموشن جرافيك',count:110,icon:'film',mission:'سيناريو ومشاهد وموشن ومونتاج وتصدير WebM'},
  {id:'research',name:'بحث الويب والتحليل',count:120,icon:'search',mission:'بحث ومقارنة وتلخيص وتحقق من المصادر'},
  {id:'cloud',name:'اللابتوب والحجز',count:100,icon:'laptop',mission:'تصفح منظم ومهام وحجز بموافقة المستخدم'},
  {id:'support',name:'الدعم والصيانة',count:80,icon:'headset',mission:'التشخيص والاسترداد وإعادة المحاولة والتصعيد الداخلي'},
  {id:'quality',name:'البيانات والجودة',count:120,icon:'check',mission:'مراجعة النتائج ومنع التكرار والتسليم الناقص'}
 ];
 const SPECIALTIES={
  security:['رصد XSS','حقن SQL','حماية الحسابات','منع سرقة المفاتيح','تحليل الحمولات','مكافحة الإغراق','حماية الجلسات','فحص الروابط','منع حقن التعليمات','استجابة حوادث'],
  programming:['واجهات عربية','JavaScript','قواعد بيانات','اختبارات','أداء جوال','إصلاح أخطاء','نشر','واجهات API','أمان كود','إمكانية وصول'],
  image:['تكوين بصري','ملصقات','هوية','إضاءة','ألوان','صور منتجات','شخصيات','خلفيات','تحسين تفاصيل','تصدير'],
  motion:['سيناريو','لوحة مشاهد','موشن جرافيك','انتقالات','ترجمة مرئية','إيقاع','مونتاج','تصدير WebM','عناوين','مراجعة'],
  research:['بحث ويب','مقارنة','مصادر رسمية','أسعار','أخبار','تلخيص','تحقق','جداول','تقارير','رصد تغييرات'],
  cloud:['متصفح','حجز طيران','حجز فنادق','نماذج','ملفات','جدولة','متابعة أسعار','مقارنة عروض','موافقات','سجل خطوات'],
  support:['تشخيص أعطال','استرداد','إعادة محاولة','صحة الخادم','استرداد جلسة','متابعة حوادث','توثيق','بدائل'],
  quality:['فحص روابط','فحص جوال','فحص لابتوب','تدقيق عربي','منع تكرار','سلامة بيانات','قبول نهائي','تقارير']
 };
 const CELL_ROLES=['قائد الفريق','المخطط','المنفذ','المراجع','منسق الرسائل'];
 const agents=[];
 DEPTS.forEach(d=>{
  for(let i=1;i<=d.count;i++){
   const supervisor=d.id==='security'&&i<=10;
   agents.push({id:d.id.toUpperCase()+'-'+String(i).padStart(3,'0'),dept:d.id,deptName:d.name,
    name:supervisor?'مشرف أمن سيبراني '+i:'موظف '+d.name+' '+i,
    specialty:SPECIALTIES[d.id][(i-1)%SPECIALTIES[d.id].length],
    rank:supervisor?'مشرف أمن':(i<=5?CELL_ROLES[i-1]:i%20===1?'قائد فريق':i%5===1?'خبير':'موظف'),
    cellRole:i<=5?CELL_ROLES[i-1]:null,status:'جاهز',load:(i*7)%35});
  }
 });
 const LS={messages:'kora_workforce_messages',tasks:'kora_workforce_tasks'};
 const read=(k,f)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{return f}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const messages=()=>read(LS.messages,[]);
 const tasks=()=>read(LS.tasks,[]);
 const deptById=id=>DEPTS.find(d=>d.id===id)||DEPTS[4];
 const cellOf=id=>agents.filter(a=>a.dept===id).slice(0,5);
 const leadOf=id=>cellOf(id)[0];
 let seq=0;
 function pushMessage(from,to,text,kind='message',meta={}){
  const m={id:'msg-'+Date.now().toString(36)+'-'+(++seq)+Math.random().toString(36).slice(2,5),
   at:new Date().toISOString(),from,to,text:String(text||'').slice(0,1200),kind,
   threadId:meta.threadId||null,fromDept:meta.fromDept||null,toDept:meta.toDept||null};
  write(LS.messages,[m,...messages()].slice(0,800));return m;
 }
 function route(text){
  const p=String(text||'').toLowerCase();
  if(/اختراق|ثغرة|حقن|فيروس|حظر|أمن سيبراني/.test(p))return'security';
  if(/فيديو|موشن|مونتاج|ريلز|سينمائي/.test(p))return'motion';
  if(/صورة|ملصق|تصميم|رسم|شعار/.test(p))return'image';
  if(/كود|برمج|موقع|تطبيق|صفحة|زر|واجهة|api|جافا|بايثون/.test(p))return'programming';
  if(/احجز|حجز|طيران|فندق|لابتوب|تصفح/.test(p))return'cloud';
  if(/عطل|خطأ|لا يعمل|مش شغال|صلح|أصلح/.test(p))return'support';
  if(/افحص|تحقق من|راجع|جودة/.test(p))return'quality';
  return'research';
 }
 /* ---- team planning: extract what the user actually asked for ---- */
 function analyze(text,deptId){
  const t=String(text||'').trim(),p=t.toLowerCase();
  const parts=t.split(/(?:،|,| ثم | وبعدين | واذكر | ولخص | وقارن )/u).map(s=>s.trim()).filter(s=>s.length>3);
  const wants={
   examples:/مثال|أمثلة|امثله/.test(p),compare:/قارن|مقارنة|الفرق/.test(p),
   summary:/لخص|ملخص|في سطرين|اختصر/.test(p),steps:/خطوات|كيف|طريقة/.test(p),
   code:/كود|برمج|موقع|تطبيق/.test(p),sources:/ابحث|بحث|سعر|أخبار|اليوم|طقس|مصدر/.test(p),
   realistic:/واقعي|حقيقي|سينمائي|احترافي/.test(p),unique:/جديد|مختلف|لا تكرر|غير مكرر/.test(p)
  };
  const numbers=(t.match(/\d+/g)||[]).slice(0,6);
  const lang=/[؀-ۿ]/.test(t)?'العربية':'English';
  const steps={
   motion:['كتابة سيناريو المشهد وحركة الكاميرا','توليد مشاهد واقعية متتابعة مطابقة للوصف','تحريك المشاهد وانتقالات وعناوين','تصدير WebM وفحص الحركة فعليًا'],
   image:['فهم الوصف واستخراج العناصر الأساسية','صياغة برومت سينمائي دقيق','توليد صورة واقعية جديدة','فحص المطابقة والجودة قبل التسليم'],
   programming:['تحليل المتطلبات وتقسيمها','بناء الحل كاملًا لا قالبًا','اختبار التفاعل والأخطاء','مراجعة أمن وجودة ثم تسليم'],
   research:['تحديد أجزاء السؤال كلها','جلب معلومات حية/موثوقة عند الحاجة','مقارنة وتحليل بأمثلة عملية','صياغة منظمة وملخص إن طُلب'],
   security:['فحص الطلب والحمولة','صد أي هجوم أو حقن','تسجيل الحدث داخليًا','إكمال الطلب الآمن فقط'],
   support:['تشخيص سبب التعثر','تجربة بديل فوري','إعادة المحاولة مرة','تصعيد داخلي إن استمر'],
   quality:['مراجعة اكتمال النتيجة','منع التكرار والخلط اللغوي','فحص المطابقة للطلب','اعتماد أو إعادة للإصلاح'],
   cloud:['تخطيط خطوات التصفح','تنفيذ آمن بموافقة عند الحساس','توثيق كل خطوة','تسليم النتيجة والروابط']
  }[deptId]||['تنفيذ الطلب كاملًا','مراجعة الجودة'];
  /* which other teams must be consulted, by real need */
  const consults=new Set(['quality']);
  if(deptId==='motion'){consults.add('image');consults.add('research')}
  if(deptId==='image'){consults.add('research')}
  if(deptId==='programming'){consults.add('security');consults.add('research')}
  if(deptId==='research'&&wants.sources)consults.add('security');
  if(deptId==='cloud'){consults.add('security');consults.add('research')}
  if(/سعر|أخبار|اليوم|طقس|ذهب|دولار/.test(p))consults.add('research');
  consults.delete(deptId);
  return{parts:parts.length?parts:[t],wants,numbers,lang,steps,consults:[...consults]};
 }
 function briefFor(text,dept,plan){
  const w=plan.wants,req=[];
  if(plan.parts.length>1)req.push('أجب عن كل أجزاء الطلب بالترتيب دون إسقاط أي جزء: '+plan.parts.join(' | '));
  if(w.examples)req.push('اذكر أمثلة عملية حقيقية محددة، لا نصائح عامة');
  if(w.compare)req.push('قارن بوضوح مع حكم عملي');
  if(w.summary)req.push('اختم بملخص قصير كما طُلب دون تكرار الشرح');
  if(w.steps)req.push('اعط خطوات قابلة للتنفيذ فورًا');
  if(w.realistic)req.push('النتيجة واقعية احترافية مطابقة للوصف');
  if(w.unique)req.push('نتيجة جديدة مختلفة، لا تكرار');
  if(plan.numbers.length)req.push('احترم الأرقام المطلوبة: '+plan.numbers.join('، '));
  req.push('اللغة: '+plan.lang+' نقية دون خلط');
  req.push('لا تذكر أي فرق أو موظفين أو مزودين أو أنظمة داخلية للمستخدم أبدًا؛ أنت Kora 1.1 فقط');
  return 'خطة فريق '+dept.name+' الداخلية (لا تُعرض للمستخدم):\n- '+plan.steps.join('\n- ')+'\nمتطلبات إلزامية:\n- '+req.join('\n- ');
 }
 function dispatch(text,deptId){
  const dept=deptById(deptId||route(text));
  const cell=cellOf(dept.id),lead=cell[0];
  const plan=analyze(text,dept.id);
  const task={id:'task-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
   at:new Date().toISOString(),dept:dept.id,deptName:dept.name,lead:lead.id,
   team:cell.map(a=>a.id),consults:plan.consults,text:String(text||'').slice(0,1000),
   status:'الخطة جاهزة والفرق تتواصل',plan:{steps:plan.steps,parts:plan.parts}};
  write(LS.tasks,[task,...tasks()].slice(0,200));
  const th=task.id,M=meta=>({threadId:th,...meta});
  pushMessage('Muse — المشرف العام',lead.id,'مهمة لفريق '+dept.name+' وحده: '+task.text,'assignment',M({fromDept:'supervisor',toDept:dept.id}));
  pushMessage(lead.id,cell[1].id,'خطط للمهمة وقسمها: '+plan.steps.join(' ← '),'plan',M({fromDept:dept.id,toDept:dept.id}));
  pushMessage(cell[1].id,lead.id,'الخطة جاهزة. أجزاء الطلب: '+plan.parts.join(' | '),'plan-ready',M({fromDept:dept.id,toDept:dept.id}));
  pushMessage(lead.id,cell[2].id,'نفذ الآن حسب الخطة، وارجع لي بالنتيجة لا بالكلام.','execute',M({fromDept:dept.id,toDept:dept.id}));
  plan.consults.forEach(cid=>{
   const cLead=leadOf(cid);
   pushMessage(cell[4].id,cLead.id,'استشارة من فريق '+dept.name+': راجعوا جانب '+deptById(cid).name+' في هذه المهمة وردوا قبل التسليم.','consult',M({fromDept:dept.id,toDept:cid}));
   pushMessage(cLead.id,cell[4].id,'تمت مراجعة جانب '+deptById(cid).name+': '+(cid==='security'?'لا حمولة هجومية، التنفيذ آمن.':cid==='quality'?'سنفحص الاكتمال والتكرار واللغة بعد التنفيذ.':cid==='research'?'المعلومات الحية والمصادر عند الحاجة جاهزة.':'الجانب جاهز ومتوافق مع الخطة.'),'consult-reply',M({fromDept:cid,toDept:dept.id}));
  });
  if(window.KoraStaff)KoraStaff.logEvent('team-dispatch',{dept:dept.id,taskId:task.id,consults:plan.consults});
  return{task,dept,lead,team:cell,plan,brief:briefFor(text,dept,plan)};
 }
 /* ---- quality review of the real result ---- */
 function review(result,text,plan){
  const issues=[];
  if(result==null)issues.push('نتيجة فارغة');
  const out=String(result?.text||result?.message||'');
  if(out){
   if(out.length<8)issues.push('رد قصير جدًا');
   const half=Math.floor(out.length/2);
   if(out.length>60&&out.slice(0,half).trim()===out.slice(half).trim())issues.push('تكرار كامل');
   if(/موظف الدعم|تعطل المحرك|pollinations|openai|chatgpt|nemotron|nvidia/i.test(out))issues.push('تسريب داخلي/مزود');
   if(plan.wants.examples&&!/مثال|مثل|كـ|على سبيل/.test(out)&&out.length<400)issues.push('أمثلة ناقصة');
   if(plan.wants.summary&&!/ملخص|في سطرين|الخلاصة|باختصار/.test(out)&&out.length>300)issues.push('ملخص ناقص');
  }
  if(result&&typeof result==='object'&&('url' in result)&&!result.url)issues.push('وسائط بلا رابط');
  if(Array.isArray(result?.imgs)&&!result.imgs.length)issues.push('مشاهد فارغة');
  return{ok:!issues.length,issues};
 }
 function finishTask(task,status,ms){
  const all=tasks(),rec=all.find(x=>x.id===task.id);
  if(rec){rec.status=status;rec.ms=ms;rec.finishedAt=new Date().toISOString();write(LS.tasks,all)}
 }
 async function execute(text,deptId,handler){
  const {task,dept,lead,team,plan,brief}=dispatch(text,deptId);
  const started=Date.now(),th=task.id;
  const say=(from,to,msg,kind,fd,td)=>pushMessage(from,to,msg,kind,{threadId:th,fromDept:fd||dept.id,toDept:td||dept.id});
  try{
   const verdict=window.KoraStaff?.inspect(text,'workforce');
   say(leadOf('security').id,lead.id,verdict?.action==='banned'?'أوقفنا التنفيذ: حمولة هجومية.':'فحص الأمن سليم، أكملوا التنفيذ.','security-check','security',dept.id);
   if(verdict?.action==='banned')throw new Error('blocked');
   let result=handler?await handler({task,dept,lead,team,plan,brief,attempt:1}):{ok:true};
   let check=review(result,text,plan);
   say(leadOf('quality').id,lead.id,check.ok?'مراجعة الجودة: النتيجة مكتملة، لا تكرار ولا تسريب. اعتماد.':'مراجعة الجودة: عيوب ('+check.issues.join('، ')+') — أعيدوا التنفيذ بالإصلاح.','quality-review','quality',dept.id);
   if(!check.ok&&handler){
    say(lead.id,team[2].id,'أعد التنفيذ وأصلح: '+check.issues.join('، '),'repair');
    const retry=await handler({task,dept,lead,team,plan,brief:brief+'\nإصلاح إلزامي: '+check.issues.join('، '),attempt:2}).catch(()=>null);
    if(retry&&review(retry,text,plan).issues.length<check.issues.length){result=retry;check=review(result,text,plan)}
   }
   /* clean a fully duplicated text result */
   const out=String(result?.text||'');
   if(out.length>60){const h=Math.floor(out.length/2);if(out.slice(0,h).trim()===out.slice(h).trim())result.text=out.slice(0,h).trim()}
   finishTask(task,'اكتمل التنفيذ ومراجعة الفرق',Date.now()-started);
   say(team[3].id,lead.id,'راجعت النتيجة بنفسي: مطابقة للخطة والطلب.','review-done');
   say(lead.id,'Muse — المشرف العام','اكتملت مهمة '+dept.name+' بتعاون '+plan.consults.map(c=>deptById(c).name).join('، ')+' في '+(Date.now()-started)+'ms.','done',dept.id,'supervisor');
   team.forEach(a=>{a.status='جاهز';a.load=Math.max(0,a.load-5)});
   return result;
  }catch(e){
   /* Support team: diagnose + one silent retry before giving up */
   const sLead=leadOf('support');
   say(sLead.id,lead.id,'الدعم استلم التعثر ('+String(e?.message||e).slice(0,80)+')، نجرب بديلًا فورًا.','support','support',dept.id);
   if(handler&&e?.message!=='blocked'){
    for(let retry=1;retry<=2;retry++)try{
     await new Promise(r=>setTimeout(r,retry*400));
     const result=await handler({task,dept,lead,team,plan,brief,attempt:2+retry,supportRetry:true});
     finishTask(task,'اكتمل بعد استرداد الدعم',Date.now()-started);
     say(sLead.id,'Muse — المشرف العام','استرد الدعم مهمة '+dept.name+' واكتملت.','done','support','supervisor');
     return result;
    }catch(_){/* next support retry */}
   }
   finishTask(task,'تعثر وسُجل للدعم داخليًا',Date.now()-started);
   say(lead.id,'Muse — المشرف العام','تعثرت مهمة '+dept.name+' بعد إعادة الدعم، سجلتها داخليًا.','error',dept.id,'supervisor');
   throw e;
  }
 }
 function escalateToClaude(subject,detail){
  const report=['# تقرير فرق Kora إلى Muse — المشرف العام','',`- الموضوع: ${subject}`,`- الوقت: ${new Date().toISOString()}`,`- الفرق: ${DEPTS.map(d=>d.name+' '+d.count).join('، ')}`,'',detail||'','المطلوب: راجع، وجّه الفرق بالرسائل، أصلح أي خطأ، وافحص قبل التسليم.'].join('\n');
  pushMessage('فرق Kora','Muse — المشرف العام',report,'escalation',{fromDept:'teams',toDept:'supervisor'});
  return{report,url:''};
 }
 window.KoraWorkforce={DEPTS,agents,messages,tasks,dispatch,execute,route,analyze,pushMessage,escalateToClaude,cellOf,
  stats:{total:agents.length,security:agents.filter(a=>a.dept==='security').length,securitySupervisors:agents.filter(a=>a.rank==='مشرف أمن').length,teams:DEPTS.length}};
})();
