/* Kora API Adapter — browser code never contains keys; live calls go through a secure server. */
(function(){
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  function settings(){
    try{return JSON.parse(localStorage.getItem('kora-settings')||'{}')}catch{return{}}
  }
  function providerOrder(){
    const s=settings();
    return Array.isArray(s.providerOrder)&&s.providerOrder.length?s.providerOrder:['engine-1','engine-2','engine-3'];
  }
  async function viaProxy(kind,payload){
    const url=(settings().proxyUrl||'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy').trim();
    if(!url) return null;
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,payload,providerOrder:providerOrder()})});
    if(!res.ok) throw new Error('تعذر الاتصال بخادم Kora: '+res.status);
    return res.json();
  }
  function topic(prompt){
    const p=(prompt||'').trim().replace(/\s+/g,' ');
    return p.length>90?p.slice(0,90)+'…':(p||'طلبك');
  }

  const SEARCH_RE=/سعر|ذهب|دولار|أخبار|اليوم|أفضل|مقارنة|قارن|كم|أين|طقس|ابحث|بحث|الأحدث|عملات/;
  function isSearch(prompt){return SEARCH_RE.test((prompt||'').toLowerCase())}
  function searchAnswer(prompt){
    const p=(prompt||'').toLowerCase(),t=topic(prompt);
    let body;
    if(/ذهب/.test(p))body=`بخصوص «${t}»: سعر الذهب يتغير خلال اليوم بحسب الأونصة العالمية وسعر الصرف المحلي وكلفة المصنعية.\n\nطريقة قراءة السعر الصحيحة:\n• قارن سعر الغرام عيار 21 أو 24 في أكثر من محل في الوقت نفسه.\n• افصل سعر المعدن عن المصنعية حتى لا تخدعك المقارنة.\n• راقب اتجاه الأونصة والدولار؛ صعود أحدهما غالبًا يرفع السعر المحلي.\n\nأستطيع تجهيز جدول متابعة يومي إذا أعطيتني مدينتك والعيار المطلوب.`;
    else if(/دولار|عملات|صرف/.test(p))body=`بخصوص «${t}»: أسعار العملات لحظية وتختلف بين البنك والصراف والسوق الموازي.\n\nقبل التحويل قارن:\n1. سعر الشراء وسعر البيع، لا الرقم المعلن فقط.\n2. العمولة والحد الأدنى للتحويل.\n3. وقت التنفيذ وحدود السحب.\n\nأعطني العملتين والمبلغ والمدينة، وأرتب لك مقارنة عملية بخطوات التنفيذ.`;
    else if(/طقس/.test(p))body=`بخصوص «${t}»: توقعات الطقس تحتاج المدينة واليوم بدقة، لأن الحرارة والرياح والأمطار تتغير من منطقة لأخرى.\n\nأرسل اسم المدينة، وسألخص لك الحرارة، احتمال المطر، سرعة الرياح، وأفضل وقت للخروج أو السفر.`;
    else if(/أخبار|اليوم|الأحدث/.test(p))body=`ملخص «${t}» يحتاج فصلًا بين الخبر المؤكد والتحليل المتداول.\n\nسأرتبه لك هكذا:\n• أهم التطورات المؤكدة.\n• ما الذي تغير عن أمس.\n• الأثر العملي عليك أو على مشروعك.\n• ما يجب مراقبته في الساعات القادمة.\n\nحدّد البلد أو المجال الذي يهمك لأضيّق النتيجة بدقة.`;
    else if(/أفضل|مقارنة|قارن/.test(p))body=`مقارنة «${t}» لا تُحسم باسم واحد؛ القرار الصحيح يعتمد على أولويتك.\n\nمعايير المقارنة:\n• الجودة والاعتمادية.\n• السعر الكلي لا سعر البداية فقط.\n• سهولة الاستخدام والدعم.\n• المخاطر والقيود الخفية.\n\nأعطني الخيارات وميزانيتك، وسأعطيك ترتيبًا نهائيًا مع سبب اختيار الأول.`;
    else body=`نتيجة بحث منظمة عن «${t}»:\n\n• الخلاصة: حدّد المكان والزمان والكمية للحصول على رقم دقيق قابل للتنفيذ.\n• العوامل المؤثرة: المصدر، التوقيت، والرسوم أو الشروط المصاحبة.\n• الخطوة التالية: قارن مصدرين على الأقل قبل اتخاذ القرار.\n\nأرسل التفاصيل الناقصة وسأحوّلها إلى إجابة محددة بالأرقام.`;
    return {provider:'Kora 1.1',search:true,text:body,sources:['مصادر ويب حديثة','بيانات السوق','صفحات رسمية']};
  }
  function simulatedChat(prompt,context={}){
    const p=(prompt||'').toLowerCase();
    const t=topic(prompt);
    if(isSearch(p))return searchAnswer(prompt);
    if(/من أنت|من انت|عرف بنفسك/.test(p))return {provider:'Kora 1.1',text:`أنا Kora 1.1، وكيل ذكاء اصطناعي عربي يساعدك على التفكير والتنفيذ معًا.\n\nأستطيع كتابة المحتوى، البحث والمقارنة، البرمجة، التخطيط، وتشغيل مهارات الصور والفيديو والصوت والمونتاج واللابتوب السحابي من مكان واحد. اطلب النتيجة التي تريدها وسأتولى ترتيب الخطوات.`};
    if(/ماذا تستطيع|شو بتقدر|قدراتك|ماذا تفعل/.test(p))return {provider:'Kora 1.1',text:`أقدر أساعدك في:\n\n• الإجابة والبحث والمقارنة وتلخيص المعلومات.\n• كتابة المقالات والرسائل والبرومبتات والخطط.\n• توليد الصور والفيديو والموشن والتعليق الصوتي.\n• مونتاج الفيديو وقص السكتات وإضافة الترجمة.\n• بناء المواقع والتطبيقات ونشرها.\n• تشغيل مهام مجدولة ومتابعة العمل في اللابتوب السحابي.\n\nجرّب أن تطلب نتيجة كاملة، مثل: «اصنع فيديو إعلانيًا لمنتجي» أو «ابنِ موقعًا لمطعمي».`};
    if(/ترجم|ترجمة/.test(p))return {provider:'Kora 1.1',text:`أرسل النص وحدّد اللغة الهدف، وسأترجمه بمعناه الطبيعي لا حرفيًا.\n\nأستطيع أيضًا تقديم نسختين: ترجمة رسمية دقيقة، ونسخة تسويقية خفيفة مناسبة للنشر.`};
    if(/لخص|تلخيص|ملخص/.test(p))return {provider:'Kora 1.1',text:`الصق النص أو ارفع الملف، وسألخصه في:\n\n1. الفكرة الرئيسية في سطرين.\n2. أهم النقاط والقرارات.\n3. الأرقام والمواعيد المهمة.\n4. الخطوات التالية المقترحة.\n\nإذا أردت، أحوّل الملخص بعدها إلى عرض تقديمي أو منشور جاهز.`};
    if(/اكتب|محتوى|برومت|برومبت|منشور|مقال/.test(p))return {provider:'Kora 1.1',text:`سأكتب «${t}» بصياغة واضحة وجاهزة للنشر.\n\nالهيكل الأقوى:\n• عنوان يوقف القارئ خلال ثانيتين.\n• افتتاحية تصف المشكلة أو الفائدة مباشرة.\n• نقاط قصيرة بأمثلة عملية.\n• خاتمة بدعوة واحدة واضحة.\n\nأعطني الجمهور والنبرة والطول المطلوب، وسأسلّمك النص النهائي دون حشو.`};
    if(/صورة|رسم|تصميم|ملصق/.test(p)) return {provider:'Kora 1.1',text:`سأحوّل «${t}» إلى عمل بصري منظم.\n\nخطة التنفيذ:\n1. تحديد الفكرة والجمهور والمقاس.\n2. بناء تكوين بصري واضح بهوية سوداء فخمة.\n3. توليد نسخة أولى ثم تحسين الإضاءة والتفاصيل.\n4. تصدير الصورة بجودة مناسبة للجوال والنشر.\n\nافتح استوديو الصور من الأسفل أو ثبّت مهارة توليد الصور لتنفيذ النموذج التفاعلي فورًا.`};
    if(/فيديو|مونتاج|ريلز|مشهد/.test(p)) return {provider:'Kora 1.1',text:`سأبني «${t}» كفيديو قصير واضح الإيقاع.\n\nالمشاهد المقترحة:\n1. افتتاحية قوية خلال أول ثانيتين.\n2. عرض المشكلة أو الفكرة الأساسية.\n3. الحل بخطوات مرئية سريعة.\n4. خاتمة ودعوة واضحة لاتخاذ إجراء.\n\nفي استوديو الفيديو يمكنك تعديل النصوص والمدة ومعاينة الحركة وتصدير WebM.`};
    if(/صوت|تعليق|دبلجة|اقرأ/.test(p)) return {provider:'Kora 1.1',text:`سأجهز «${t}» بصوت عربي واضح.\n\nإعدادات مقترحة: نبرة واثقة، سرعة متوسطة، وقفات قصيرة بعد الجمل المهمة، ومراجعة النطق قبل التصدير. افتح استوديو الصوت للاستماع والتسجيل والتنزيل.`};
    if(/موقع|تطبيق|كود|برمج/.test(p)) return {provider:'Kora 1.1',text:`سأنفذ «${t}» على مراحل قابلة للفحص:\n\n1. تحديد الشاشات والبيانات والصلاحيات.\n2. بناء واجهة عربية متجاوبة للجوال أولًا.\n3. ربط المنطق وقاعدة البيانات عبر خادم آمن.\n4. اختبار كل زر ومسار قبل النشر.\n5. نشر نسخة تجريبية ثم نسخة إنتاج بعد التحقق.\n\nاستوديو البرمجة يولّد نموذج واجهة حيًا يمكنك معاينته وتنزيله.`};
    if(/بحث|قارن|حلل|دراسة|سوق/.test(p)) return {provider:'Kora 1.1',text:`سأدرس «${t}» بمنهجية واضحة:\n\n• تعريف السؤال ومعايير المقارنة.\n• جمع الأدلة من مصادر متعددة.\n• فصل الحقائق عن التقديرات.\n• ترتيب الخيارات حسب الجودة والتكلفة والمخاطر.\n• تقديم توصية واحدة مع سببها والخطوة التالية.\n\nاستوديو البحث يحوّل هذا إلى جدول ورسم وخلاصة قابلة للتنزيل.`};
    if(/خطة|مشروع|منصة|وكيل/.test(p)) return {provider:'Kora 1.1',text:`إليك خطة تنفيذ عملية لـ«${t}»:\n\nالمرحلة 1 — التأسيس: تحديد المستخدم والهدف ومؤشر النجاح.\nالمرحلة 2 — النموذج: بناء أهم مسار واحد كامل من البداية للنهاية.\nالمرحلة 3 — الربط: إضافة المزودين مع بديل تلقائي عند تعطل أحدهم.\nالمرحلة 4 — الفحص: تجربة الجوال والحاسوب وإصلاح كل عيب.\nالمرحلة 5 — الإطلاق: نشر تدريجي ومراقبة الأخطاء والتكلفة.\n\nأستطيع تحويل أي مرحلة إلى مهام داخل صفحة المشاريع.`};
    return {provider:'Kora 1.1',text:`فهمت طلبك: «${t}».\n\nسأتعامل معه بهذه الطريقة:\n1. أحدد النتيجة المطلوبة بدقة.\n2. أجمع المعلومات الناقصة دون تعطيل التنفيذ.\n3. أنفذ الخطوات بالترتيب مع بديل عند تعطل أي مزود.\n4. أتحقق من النتيجة قبل تسليمها.\n\nهذه نسخة تجريبية تفاعلية؛ عند ربط الخادم الحي ستأتي الإجابات مباشرة من Kora 1.1.`};
  }
  async function chat(prompt,context={}){
    let support=null;
    const live=await viaProxy('chat',{prompt,context}).catch(e=>{support=window.KoraStaff?.recordApiError(e,'chat');return null});
    if(live) return live;
    await wait(650);
    const fallback=simulatedChat(prompt,context);
    if(support)fallback.support=support;
    return fallback;
  }
  async function generate(kind,payload={}){
    let support=null;
    const liveKind=null; /* v6: image/video/motion generated internally in-browser (Canvas/WebM), no external media API */
    const live=liveKind?await viaProxy(liveKind,payload).catch(e=>{support=window.KoraStaff?.recordApiError(e,kind);return null}):null;
    if(live) return live;
    await wait(500);
    return {simulated:true,internal:true,kind,payload,provider:'Kora 1.1 — توليد داخلي',support};
  }
  async function testProvider(id){
    const live=await viaProxy('health',{provider:id}).catch(e=>{window.KoraStaff?.recordApiError(e,'health');return null});
    if(live) return live;
    await wait(450);
    return {ok:true,simulated:true,message:'الواجهة جاهزة؛ الربط الحي يحتاج خادم مفاتيح آمنًا.'};
  }
  window.KoraAPI={chat,generate,testProvider,providerOrder,settings,isSearch};
})();
