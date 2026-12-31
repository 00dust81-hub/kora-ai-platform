/*
  Kora API Adapter
  - Browser code never contains provider keys.
  - To go live, deploy supabase/functions/kora-proxy and save its URL in Settings.
  - The proxy holds OPENROUTER_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY,
    STABILITY_API_KEY and ELEVENLABS_API_KEY as server secrets.
  - Without a proxy, this file returns clearly-labelled interactive simulation.
*/
(function(){
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  function settings(){
    try{return JSON.parse(localStorage.getItem('kora-settings')||'{}')}catch{return{}}
  }
  function providerOrder(){
    const s=settings();
    return Array.isArray(s.providerOrder)&&s.providerOrder.length?s.providerOrder:['openrouter','groq','mistral'];
  }
  async function viaProxy(kind,payload){
    const url=(settings().proxyUrl||'').trim();
    if(!url) return null;
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,payload,providerOrder:providerOrder()})});
    if(!res.ok) throw new Error('تعذر الاتصال بخادم Kora: '+res.status);
    return res.json();
  }
  function topic(prompt){
    const p=(prompt||'').trim().replace(/\s+/g,' ');
    return p.length>90?p.slice(0,90)+'…':(p||'طلبك');
  }
  function simulatedChat(prompt,context={}){
    const p=(prompt||'').toLowerCase();
    const t=topic(prompt);
    if(/صورة|رسم|تصميم|ملصق/.test(p)) return {provider:'محاكاة Kora',text:`سأحوّل «${t}» إلى عمل بصري منظم.\n\nخطة التنفيذ:\n1. تحديد الفكرة والجمهور والمقاس.\n2. بناء تكوين بصري واضح بهوية سوداء فخمة.\n3. توليد نسخة أولى ثم تحسين الإضاءة والتفاصيل.\n4. تصدير الصورة بجودة مناسبة للجوال والنشر.\n\nافتح استوديو الصور من الأسفل أو ثبّت مهارة توليد الصور لتنفيذ النموذج التفاعلي فورًا.`};
    if(/فيديو|مونتاج|ريلز|مشهد/.test(p)) return {provider:'محاكاة Kora',text:`سأبني «${t}» كفيديو قصير واضح الإيقاع.\n\nالمشاهد المقترحة:\n1. افتتاحية قوية خلال أول ثانيتين.\n2. عرض المشكلة أو الفكرة الأساسية.\n3. الحل بخطوات مرئية سريعة.\n4. خاتمة ودعوة واضحة لاتخاذ إجراء.\n\nفي استوديو الفيديو يمكنك تعديل النصوص والمدة ومعاينة الحركة وتصدير WebM.`};
    if(/صوت|تعليق|دبلجة|اقرأ/.test(p)) return {provider:'محاكاة Kora',text:`سأجهز «${t}» بصوت عربي واضح.\n\nإعدادات مقترحة: نبرة واثقة، سرعة متوسطة، وقفات قصيرة بعد الجمل المهمة، ومراجعة النطق قبل التصدير. افتح استوديو الصوت للاستماع والتسجيل والتنزيل.`};
    if(/موقع|تطبيق|كود|برمج/.test(p)) return {provider:'محاكاة Kora',text:`سأنفذ «${t}» على مراحل قابلة للفحص:\n\n1. تحديد الشاشات والبيانات والصلاحيات.\n2. بناء واجهة عربية متجاوبة للجوال أولًا.\n3. ربط المنطق وقاعدة البيانات عبر خادم آمن.\n4. اختبار كل زر ومسار قبل النشر.\n5. نشر نسخة تجريبية ثم نسخة إنتاج بعد التحقق.\n\nاستوديو البرمجة يولّد نموذج واجهة حيًا يمكنك معاينته وتنزيله.`};
    if(/بحث|قارن|حلل|دراسة|سوق/.test(p)) return {provider:'محاكاة Kora',text:`سأدرس «${t}» بمنهجية واضحة:\n\n• تعريف السؤال ومعايير المقارنة.\n• جمع الأدلة من مصادر متعددة.\n• فصل الحقائق عن التقديرات.\n• ترتيب الخيارات حسب الجودة والتكلفة والمخاطر.\n• تقديم توصية واحدة مع سببها والخطوة التالية.\n\nاستوديو البحث يحوّل هذا إلى جدول ورسم وخلاصة قابلة للتنزيل.`};
    if(/خطة|مشروع|منصة|وكيل/.test(p)) return {provider:'محاكاة Kora',text:`إليك خطة تنفيذ عملية لـ«${t}»:\n\nالمرحلة 1 — التأسيس: تحديد المستخدم والهدف ومؤشر النجاح.\nالمرحلة 2 — النموذج: بناء أهم مسار واحد كامل من البداية للنهاية.\nالمرحلة 3 — الربط: إضافة المزودين مع بديل تلقائي عند تعطل أحدهم.\nالمرحلة 4 — الفحص: تجربة الجوال والحاسوب وإصلاح كل عيب.\nالمرحلة 5 — الإطلاق: نشر تدريجي ومراقبة الأخطاء والتكلفة.\n\nأستطيع تحويل أي مرحلة إلى مهام داخل صفحة المشاريع.`};
    return {provider:'محاكاة Kora',text:`فهمت طلبك: «${t}».\n\nسأتعامل معه بهذه الطريقة:\n1. أحدد النتيجة المطلوبة بدقة.\n2. أجمع المعلومات الناقصة دون تعطيل التنفيذ.\n3. أنفذ الخطوات بالترتيب مع بديل عند تعطل أي مزود.\n4. أتحقق من النتيجة قبل تسليمها.\n\nهذه نسخة تجريبية تفاعلية؛ عند ربط خادم المزودين ستأتي الإجابات الحية من OpenRouter أو Groq أو Mistral بالترتيب الذي تختاره.`};
  }
  async function chat(prompt,context={}){
    const live=await viaProxy('chat',{prompt,context}).catch(()=>null);
    if(live) return live;
    await wait(650);
    return simulatedChat(prompt,context);
  }
  async function generate(kind,payload={}){
    const live=await viaProxy(kind,payload).catch(()=>null);
    if(live) return live;
    await wait(500);
    return {simulated:true,kind,payload,provider:kind==='image'?'Stability AI — محاكاة':kind==='voice'?'ElevenLabs — محاكاة':'Kora — محاكاة'};
  }
  async function testProvider(id){
    const live=await viaProxy('health',{provider:id}).catch(()=>null);
    if(live) return live;
    await wait(450);
    return {ok:true,simulated:true,message:'الواجهة جاهزة؛ الربط الحي يحتاج خادم مفاتيح آمنًا.'};
  }
  window.KoraAPI={chat,generate,testProvider,providerOrder,settings};
})();
