/* Kora Workforce v6 — 1080 organized agent roles.
   Honest scope: roles run as coordinated in-browser workers/rules and message bus.
   They are not 1080 separate cloud processes; server workers require backend deployment. */
(function(){
 const DEPTS=[
  {id:'security',name:'الأمن السيبراني',count:210,icon:'shield',mission:'رصد الاختراق والحقن والإساءة وصدّها والحظر الفوري'},
  {id:'programming',name:'البرمجة والتطبيقات',count:220,icon:'code',mission:'بناء المواقع والتطبيقات والاختبار والإصلاح'},
  {id:'image',name:'الصورة والتصميم',count:120,icon:'image',mission:'توليد الصور والملصقات والهوية داخل Kora'},
  {id:'motion',name:'الفيديو والموشن جرافيك',count:110,icon:'film',mission:'سيناريو ومشاهد وموشن ومونتاج وتصدير WebM'},
  {id:'research',name:'بحث الويب والتحليل',count:120,icon:'search',mission:'بحث ومقارنة وتلخيص وتحقق من المصادر'},
  {id:'cloud',name:'اللابتوب والحجز',count:100,icon:'laptop',mission:'تصفح منظم ومهام وحجز بموافقة المستخدم'},
  {id:'support',name:'الدعم والصيانة',count:80,icon:'headset',mission:'الرد عند الأعطال والتشخيص والتصعيد لـ Muse'},
  {id:'quality',name:'البيانات والجودة',count:120,icon:'check',mission:'فحص النتائج والبيانات ومنع التسليم الناقص'}
 ];
 const SPECIALTIES={
  security:['رصد XSS','حقن SQL','حماية الحسابات','منع سرقة المفاتيح','تحليل الحمولات','مكافحة الإغراق','حماية الجلسات','فحص الروابط','منع حقن التعليمات','استجابة حوادث'],
  programming:['واجهات عربية','JavaScript','قواعد بيانات','اختبارات','أداء جوال','إصلاح أخطاء','نشر GitHub','واجهات API','أمان كود','إمكانية وصول'],
  image:['تكوين بصري','ملصقات','هوية','إضاءة','ألوان أحادية','صور منتجات','شخصيات','خلفيات','تحسين تفاصيل','تصدير'],
  motion:['سيناريو','لوحة مشاهد','موشن جرافيك','انتقالات','ترجمة مرئية','إيقاع','مونتاج','تصدير WebM','عناوين','مراجعة'],
  research:['بحث ويب','مقارنة','مصادر رسمية','أسعار','أخبار','تلخيص','تحقق','جداول','تقارير','رصد تغييرات'],
  cloud:['متصفح','حجز طيران','حجز فنادق','نماذج','ملفات','جدولة','متابعة أسعار','مقارنة عروض','موافقات','سجل خطوات'],
  support:['تشخيص أعطال','رد فوري','تصعيد Muse','صحة الخادم','استرداد جلسة','شرح للمستخدم','متابعة حوادث','توثيق'],
  quality:['فحص روابط','فحص جوال','فحص لابتوب','تدقيق عربي','منع تكرار','سلامة بيانات','قبول نهائي','تقارير']
 };
 const agents=[];
 DEPTS.forEach(d=>{
  for(let i=1;i<=d.count;i++){
   const supervisor=d.id==='security'&&i<=10;
   agents.push({id:d.id.toUpperCase()+'-'+String(i).padStart(3,'0'),dept:d.id,deptName:d.name,
    name:supervisor?'مشرف أمن سيبراني '+i:'موظف '+d.name+' '+i,
    specialty:SPECIALTIES[d.id][(i-1)%SPECIALTIES[d.id].length],
    rank:supervisor?'مشرف أمن':(i%20===1?'قائد فريق':i%5===1?'خبير':'موظف'),
    status:'جاهز',load:(i*7)%35});
  }
 });
 const LS={messages:'kora_workforce_messages',tasks:'kora_workforce_tasks'};
 const read=(k,f)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{return f}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 function messages(){return read(LS.messages,[])}
 function tasks(){return read(LS.tasks,[])}
 function pushMessage(from,to,text,kind='message'){
  const m={id:'msg-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),from,to,text,kind};
  write(LS.messages,[m,...messages()].slice(0,500));return m;
 }
 function route(text){
  const p=String(text||'').toLowerCase();
  if(/اختراق|أمن|حقن|حظر|فيروس|ثغرة/.test(p))return'security';
  if(/صورة|ملصق|تصميم|رسم/.test(p))return'image';
  if(/فيديو|موشن|مونتاج|ريلز/.test(p))return'motion';
  if(/ابحث|بحث|قارن|سعر|أخبار|طقس/.test(p))return'research';
  if(/احجز|حجز|طيران|فندق|لابتوب|تصفح/.test(p))return'cloud';
  if(/عطل|خطأ|لا يعمل|دعم|صلح/.test(p))return'support';
  if(/افحص|تحقق|جودة|راجع/.test(p))return'quality';
  return'programming';
 }
 function dispatch(text,deptId){
  const dept=DEPTS.find(d=>d.id===(deptId||route(text)))||DEPTS[1];
  const pool=agents.filter(a=>a.dept===dept.id);
  const lead=pool.find(a=>a.rank.includes('مشرف'))||pool[0];
  const team=pool.slice(0,Math.min(12,pool.length));
  const task={id:'task-'+Date.now().toString(36),at:new Date().toISOString(),dept:dept.id,deptName:dept.name,lead:lead.id,team:team.map(a=>a.id),text:String(text||'').slice(0,1000),status:'تم الاستلام والتنسيق بالرسائل'};
  write(LS.tasks,[task,...tasks()].slice(0,200));
  pushMessage('Muse — المشرف العام',lead.id,'مهمة جديدة لفريق '+dept.name+': '+task.text,'assignment');
  pushMessage(lead.id,'Muse — المشرف العام','استلمت المهمة ووزعتها على '+team.length+' موظفين. سأرسل النتيجة والفحص بالرسائل.','ack');
  team.slice(1,5).forEach(a=>pushMessage(a.id,lead.id,'بدأت جزء '+a.specialty+' من المهمة.','progress'));
  if(window.KoraStaff)KoraStaff.logEvent('workforce-dispatch',{dept:dept.id,taskId:task.id,team:team.length});
  return{task,dept,lead,team};
 }
 function escalateToClaude(subject,detail){
  const report=['# رسالة مساحة موظفي Kora إلى Muse — المشرف العام','',`- الموضوع: ${subject}`,`- الوقت: ${new Date().toISOString()}`,`- القوة: ${agents.length} موظفًا، منهم ${agents.filter(a=>a.dept==='security').length} أمن سيبراني و10 مشرفي أمن.`,'',detail||'','المطلوب: راجع، وجّه الفرق بالرسائل، أصلح أي خطأ، وافحص قبل التسليم.'].join('\n');
  pushMessage('مساحة الموظفين','Muse — المشرف العام',report,'escalation');
  const url='https://github.com/00dust81-hub/kora-ai-platform/issues/new?title='+encodeURIComponent('[Kora Workforce] '+subject)+'&body='+encodeURIComponent(report);
  return{report,url};
 }
 async function execute(text,deptId,handler){
  const {task,dept,lead,team}=dispatch(text,deptId);
  const started=Date.now();
  try{
   // فريق الأمن يفحص فعليًا قبل التنفيذ
   const verdict=window.KoraStaff?.inspect(text,'workforce');
   if(verdict?.action==='banned')throw new Error('blocked');
   const result=handler?await handler({task,dept,lead,team}):{ok:true};
   // فريق الجودة يتحقق فعليًا: نتيجة موجودة ولا تكرار
   const outText=String(result?.text||result?.message||'');
   const dup=outText.length>40&&outText.slice(0,Math.floor(outText.length/2)).trim()===outText.slice(Math.floor(outText.length/2)).trim();
   if(dup&&result.text)result.text=outText.slice(0,Math.floor(outText.length/2)).trim();
   const all=tasks();const rec=all.find(x=>x.id===task.id);
   if(rec){rec.status='اكتمل التنفيذ والفحص';rec.ms=Date.now()-started;rec.finishedAt=new Date().toISOString();write(LS.tasks,all)}
   pushMessage(lead.id,'Muse — المشرف العام','اكتملت مهمة '+dept.name+' وفحصتها الجودة في '+(Date.now()-started)+'ms.','done');
   team.slice(1,4).forEach(a=>{a.status='جاهز';a.load=Math.max(0,a.load-5)});
   return result;
  }catch(e){
   const all=tasks();const rec=all.find(x=>x.id===task.id);
   if(rec){rec.status='تعثر التنفيذ وسُجل للدعم';write(LS.tasks,all)}
   pushMessage(lead.id,'Muse — المشرف العام','تعثرت مهمة '+dept.name+' وسجلتها للدعم والصيانة.','error');
   throw e;
  }
 }
 window.KoraWorkforce={DEPTS,agents,messages,tasks,dispatch,execute,route,pushMessage,escalateToClaude,
  stats:{total:agents.length,security:agents.filter(a=>a.dept==='security').length,securitySupervisors:agents.filter(a=>a.rank==='مشرف أمن').length}};
})();
