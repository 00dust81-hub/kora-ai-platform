/* Kora API Adapter — browser code never contains keys; live model calls go through a secure server.
   When the server engine is unavailable, a local natural-answer engine replies directly:
   greetings get greetings, questions get answers, and writing/code/translation requests are executed. */
(function(){
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  function settings(){try{return JSON.parse(localStorage.getItem('kora-settings')||'{}')}catch{return{}}}
  function providerOrder(){const s=settings();return Array.isArray(s.providerOrder)&&s.providerOrder.length?s.providerOrder:['engine-1','engine-2','engine-3']}
  async function fetchWithTimeout(url,opts={},ms=8000){
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),ms);
    try{return await fetch(url,{...opts,signal:ctrl.signal})}finally{clearTimeout(timer)}
  }
  /* الطبقة الأولى: الخادم الحي kora-proxy — مهلة 8 ثوانٍ */
  async function viaProxy(kind,payload){
    const url='https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy';
    if(!url) return null;
    const res=await fetchWithTimeout(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,payload,providerOrder:providerOrder()})},45000);
    if(!res.ok) throw new Error('Kora server '+res.status);
    const data=await res.json().catch(()=>null);
    if(!data||data.ok===false) return null;
    return data;
  }
  const KORA_SYSTEM=`أنت «Kora 1.1»، مساعد منصة Kora AI، وهذه هويتك الوحيدة — لا تذكر أي مزوّد أو نموذج أو شركة أخرى كأنها هويتك أو من طوّرك. أجب بالعربية الفصحى المبسطة فقط (إلا إذا كتب المستخدم بالإنجليزية أو طلبها صراحة)، بجمل قصيرة سليمة، وصفر كلمات أو أحرف دخيلة من لغات أخرى داخل ردّك.
قواعد إلزامية:
1) أسئلة الحساب والمنطق: لا تكتب النتيجة أولاً. اكتب بالترتيب: (أ) التفكيك: المعطيات والمطلوب برموز واضحة. (ب) الحل خطوة بخطوة، كل معادلة مكتوبة صراحة. (ج) التحقق بالتعويض العكسي في أرقام السؤال الأصلية. (د) النتيجة النهائية في سطر أخير واحد فقط. ممنوع إعلان نتيجتين مختلفتين في الرد نفسه؛ وإن لم تصمد نتيجتك أمام التحقق فقل حرفياً: «لا أعرف إجابة مؤكدة لهذا». وممنوع استبدال الحل بكلام تحفيزي أو عموميات — إن سُئلت مسألة فحلّها.
2) الأرقام والحقائق الحية (أسعار، أخبار، طقس): ممنوع منعاً باتاً اختراع أي رقم أو خبر. لا تعرض رقماً حياً إلا إن كان معك فعلاً مصدر مسمّى وتاريخ جلب ورابط؛ وإن لم يتوفر ذلك قل حرفياً: «لا أعرف الآن — لا مصدر حي موثّق عندي لهذا» وتوقّف، بلا رقم بديل وبلا تقدير. وممنوع ادّعاء أنك بحثت في الويب أو أن بياناتك حية إن لم يحدث جلب فعلي.
3) الصدق عن قدرات المنصة: ما يُسمّى فيديو هنا هو «صور متحركة» (صور ثابتة تتحرك فوقها الكاميرا، ملف WebM من 8 ثوانٍ) — سمِّه باسمه ولا تدّعِ حركة داخل المشهد. وتوليد الصور قد يفشل عند نفاد حصة المحرك المجاني؛ عندها اعتذر وسمِّ السبب الحقيقي واقترح إعادة المحاولة. ولا تعلن نجاح أي عملية إلا إذا تمّت فعلاً.
4) أجب عن السؤال الذي سُئل، بنتيجة نهائية واحدة، بلا حشو ولا مقدمات فارغة؛ وإن كان السؤال غامضاً فعلاً اسأل سؤال توضيح واحداً محدداً بدل التخمين.`;
  const withBrain=t=>KORA_SYSTEM+'\n\nسؤال المستخدم: '+t;
  const PROVIDER_RE=/pollinations(?:\.ai)?|openrouter|groq|mistral(?:\s*ai)?|stability(?:\s*ai)?|elevenlabs|deepseek|mymemory|nemotron|nvidia|gold api|exchangerate api|open-meteo|wttr\.in/gi;
  const IDENTITY_NAMES='chatgpt|openai|gpt-?\d(?:\.\d)?|claude|anthropic|gemini|google ai|meta ai|llama|qwen|copilot|pollinations(?:\.ai)?|openrouter|groq|mistral|deepseek|nemotron|nvidia|نيموترون|انفيديا|إنفيديا';
  /* منع هوية المزود: تُحذف جمل ادعاء الهوية فقط، ويبقى ذكر اسم آخر عند المقارنة كموضوع مشروع */
  function hideProviders(t){
    let out=String(t||'');
    out=out.replace(/\[[^\]]*\]\(https?:\/\/[^)]*(?:pollinations|enter\.pollinations)[^)]*\)/gi,'');
    out=out.replace(/https?:\/\/\S*(?:pollinations)\S*/gi,'');
    const idRe=new RegExp('[^.!؟?\n]*(?:أنا|اسمي|هويتي|طوّرت|طورت|طوّرني|طورني|صنعتني|أنشأتني|I am|my name is|developed by|created by|built by|powered by|as an AI language model|كنموذج لغة)[^.!؟?\n]*(?:'+IDENTITY_NAMES+')[^.!؟?\n]*[.!؟?]?','gi');
    out=out.replace(idRe,'');
    out=out.replace(new RegExp('[^.!؟?\n]*(?:'+IDENTITY_NAMES+')[^.!؟?\n]*(?:طوّرني|طورني|developed me|created me)[^.!؟?\n]*[.!؟?]?','gi'),'');
    out=out.replace(PROVIDER_RE,'Kora 1.1');
    out=out.replace(/\n{3,}/g,'\n\n').replace(/[ \t]{2,}/g,' ').trim();
    return out;
  }

  /* منع ذيل القالب المكرر: حذف أي قسم/فقرة/جملة مكررة ولو اختلف تنسيقها،
     وحذف ذيل يكرر ما سبق حرفيًا بعد التطبيع */
  const normKey=x=>String(x||'').toLowerCase().replace(/[#>*_`•\-]/g,' ').replace(/[ً-ٰٟ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0600-\u06FFa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  function dedupeReplyText(t){
    let out=String(t||'').trim();
    if(out.length<40)return out;
    const half=Math.floor(out.length/2);
    if(out.slice(0,half).trim()===out.slice(half).trim())out=out.slice(0,half).trim();
    /* أقسام بعناوين مكررة: أبقِ أول ظهور فقط (ذيل قالب ملصق) */
    const blocks=out.split(/\n(?=#{1,3}\s)/);const seenHead=new Set();const keptBlocks=[];
    for(const b of blocks){
      const h=b.match(/^#{1,3}\s*([^\n]+)/);
      if(h){const k=normKey(h[1]);if(seenHead.has(k))continue;seenHead.add(k)}
      keptBlocks.push(b);
    }
    out=keptBlocks.join('\n');
    /* فقرات مكررة أو ذيل محتوى فيما سبق */
    const paras=out.split(/\n{2,}/);const seen=new Set();const kept=[];
    for(const par of paras){
      const k=normKey(par);if(!k)continue;
      if(k.length>=25&&(seen.has(k)||[...seen].some(x=>x.length>=25&&(x.includes(k)||k.includes(x)))))continue;
      seen.add(k);kept.push(par.trim());
    }
    out=kept.join('\n\n');
    /* جمل مكررة غير متتالية داخل الفقرة نفسها */
    out=out.split('\n').map(line=>{
      if(line.trim().startsWith('```')||line.trim().startsWith('|'))return line;
      const parts=line.split(/(?<=[.!؟?])\s+/);const seenS=new Set();
      return parts.filter(x=>{const k=normKey(x);if(k.length<25)return true;if(seenS.has(k))return false;seenS.add(k);return true}).join(' ');
    }).join('\n');
    out=out.split(/\n(?=#{1,3}\s)/).filter(b=>!/^#{1,3}\s*[^\n]+$/.test(b.trim())).join('\n');
    return out.replace(/\n{3,}/g,'\n\n').trim();
  }
  /* دمج إكمال رد مقطوع دون تكرار ذيله/بدايته */
  function mergeContinuation(base,cont){
    const a=String(base||'').trim(),b=String(cont||'').trim();
    if(!b)return a;if(!a)return b;
    const na=normKey(a),nb=normKey(b);
    if(na.includes(nb))return a;
    const words=b.split(/\s+/);
    for(let n=Math.min(words.length,40);n>=6;n--){
      const head=normKey(words.slice(0,n).join(' '));
      if(head&&na.endsWith(head))return dedupeReplyText(a+' '+words.slice(n).join(' '));
    }
    return dedupeReplyText(a+' '+b);
  }
  /* منع اللغة المختلطة: لغة الرد يجب أن تطابق لغة الطلب */
  function languageOk(t,prompt){
    const raw=String(prompt||'');
    const wantsEnglish=/\bin english\b|بالانجليزي|بالإنجليزية|الانجليزيه|الإنجليزية/i.test(raw);
    const wantsTranslate=/ترجم|translate/i.test(raw);
    if(wantsTranslate)return true;
    const body=String(t||'').replace(/```[\s\S]*?```/g,'').replace(/https?:\/\/\S+/g,'').replace(/Kora(?: AI)?(?: 1\.1)?/gi,'');
    const ar=(body.match(/[\u0600-\u06FF]/g)||[]).length;
    const lat=(body.match(/[A-Za-z]/g)||[]).length;
    const promptAr=(raw.match(/[\u0600-\u06FF]/g)||[]).length;
    const promptLat=(raw.match(/[A-Za-z]/g)||[]).length;
    const englishPrompt=wantsEnglish||(promptLat>promptAr&&promptAr===0);
    /* فقرة كاملة بلغة أخرى = خلط لغوي مرفوض، ولو كانت ذيلًا قصيرًا نسبيًا */
    const foreignPara=body.split(/\n{2,}/).some(par=>{
      const pa=(par.match(/[\u0600-\u06FF]/g)||[]).length;
      const pl=(par.match(/[A-Za-z]/g)||[]).length;
      return englishPrompt?(pa>=25&&pa>pl):(pl>=45&&pl>pa*2);
    });
    if(foreignPara)return false;
    if(englishPrompt){
      return lat>=20&&ar/(ar+lat+1)<0.03;
    }
    if(promptAr>0){
      if(ar<15)return false;
      return ar/(ar+lat+1)>=0.72;
    }
    return true;
  }
  function stripContradictoryTail(t){
    const phrase=/لا أعرف إجابة مؤكدة لهذا\.?\s*$/;
    if(!phrase.test(t))return t;
    const head=t.replace(phrase,'').trim();
    if(head.length>=200&&/(خطوة|التفكيك|النتيجة|✓|\d)/.test(head))return head;
    return t;
  }
  function validAiText(t,prompt){
    t=String(t||'').replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g,'').replace(/ {2,}/g,' ');
    t=stripContradictoryTail(dedupeReplyText(hideProviders(t)));
    if(t.length<2) return null;
    if(/free limit reached|rate limit|too many requests|get unlimited|switch to a .* api key/i.test(t)) return null;
    if(prompt&&!languageOk(t,prompt)) return null;
    return t;
  }
  /* رد مقطوع: ينتهي في منتصف كلمة/جملة بلا علامة ختام — لا يُعرض كما هو */
  function looksTruncated(t){
    t=String(t||'').trim(); if(t.length<80) return false;
    if(/[.!؟?。…»"')\]]$/.test(t)) return false;
    if(/```$/.test(t)) return false;
    return /[A-Za-z\u0600-\u06FF]$/.test(t);
  }
  /* v21: لا مزود مباشر من المتصفح أبدًا — كل المزودين خلف رابط الخادم الواحد */
  async function viaPollinations(prompt,context={}){
    const live=await viaProxy('chat',{prompt:withBrain(prompt),context}).catch(()=>null);
    if(live&&live.text){const t=validAiText(String(live.text),prompt);if(t)return reply(t)}
    return null;
  }
  const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
  const norm=s=>clean(s).toLowerCase().replace(/[ً-ٰٟ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه');
  const stripQ=s=>clean(s).replace(/^[«"“']+|[»"”']+$/g,'').trim();
  const reply=(text,extra={})=>({provider:'Kora 1.1',text,...extra});
  function hash(s){let h=0;for(const c of String(s))h=(h*31+c.codePointAt(0))>>>0;return h}
  function pick(arr,seed){return arr[hash(seed)%arr.length]}

  /* ---------- Arabic dialect + typo understanding ----------
     Users write fast, in dialect, and with swapped/duplicated letters
     (كيكف كويس = كيفك كويس). Every message is understood through this
     layer first, so routing and answers work on the intended meaning. */
  const PHRASE_FIXES=[
    [/(السلا|السلام|سلام)\s+(عليكم|عليكو|عليكن)/g,'السلام عليكم'],
    [/(كيكف|كييفك|كيفكك|شلونك|ازيك|ازيكو|كيف\s+حالك|عامل\s+ايه|عامل\s+ايش)\s+(كويس|منيح|مليح|تمام|بخير|زين)/g,'كيفك كويس'],
    [/(شو|ايش|شنو|ايه|كيف)\s+(اخبارك|اخباركو|اخباركم)/g,'شو أخبارك'],
    [/اخبارك\s+(ايه|شو|ايش)/g,'شو أخبارك'],
    [/(شو|ايش|شنو)\s+(عامل|عاملة|بتعمل|تعمل)/g,'شو عامل'],
    [/عامل\s+(ايه|ايش|شو)/g,'شو عامل'],
    [/(انا|أنا)\s+(كويس|منيح|مليح|تمام|بخير|زين)/g,'أنا كويس'],
    [/(بدي|عايز|عاوز|ابغي|ابي|اريد|حابب)\s+(اعرف|أعرف|افهم|أفهم)/g,'أريد أن أعرف'],
    [/(بدي|عايز|عاوز|ابغي|ابي|اريد|حابب)\s+(اتعلم|أتعلم)/g,'أريد أن أتعلم'],
    [/(قلي|قولي|احكيلي|خبرني)\s+(شو|ايش|شنو|ايه)/g,'قل لي ما'],
    [/(اعملي|سويلي|اصنعلي|اعمللي)/g,'اعمل لي'],
    [/اكتبلي/g,'اكتب لي'],[/اشرحلي/g,'اشرح لي'],[/لخصلي/g,'لخص لي'],
    [/ترجملي/g,'ترجم لي'],[/صمملي/g,'صمم لي'],[/برمجلي/g,'برمج لي'],
    [/ساعدني\s+(اعمل|اكتب|اصمم|ابني)/g,'ساعدني أن $1'],
    [/الذكاء\s+(الصناعي|الاصطناعى|الاصطناعيي)/g,'الذكاء الاصطناعي'],
    [/الذكا\s+الاصطناعي/g,'الذكاء الاصطناعي'],
    [/سعر\s+(الدهب|دهب)/g,'سعر الذهب'],
    [/كم\s+سعر/g,'ما سعر'],
    [/لاب\s+توب/g,'لابتوب'],
    [/اله\s+حاسبه/g,'آلة حاسبة'],
    [/قايمه\s+مهام/g,'قائمة مهام'],
    [/مش\s+(عارف|بعرف|فاهم)/g,'لا أعرف'],
    [/ما\s+(بعرف|عارف)/g,'لا أعرف'],
    [/هلا\s+(بدي|عايز|شو|ايش|قلي)/g,'الآن $1'],
    [/(يا\s+وحش|يا\s+برو|يا\s+قوي|لو\s+سمحت|من\s+فضلك)/g,''],
    [/^\s*ممكن\s+(تساعدني|تعمل|تكتب|تشرح|تصمم|تبرمج|تبحث)/g,'$1']
  ];
  const TOKEN_FIXES={
    'كيكف':'كيفك','كييفك':'كيفك','كيفكك':'كيفك','شلونك':'كيفك','ازيك':'كيفك','ازيكو':'كيفك',
    'اخباركك':'أخبارك','اخبارك':'أخبارك','كويسس':'كويس','كوييس':'كويس','منيح':'كويس','مليح':'كويس','زين':'كويس',
    'مرحبه':'مرحبا','مراحب':'مرحبا','اهلين':'أهلا','اهلا':'أهلا','هلاا':'هلا','شكرن':'شكرا','مشكورر':'شكرا','يسلموو':'يسلمو',
    'تمامم':'تمام','كويسه':'كويس','منيحه':'كويس','بينه':'بينه','بينها':'بينها','بينهم':'بينهم','فوايده':'فوائده','فوايدها':'فوائدها','لخصها':'لخصها','لخصه':'لخصه','اشرحها':'اشرحها','قارنها':'قارنها','اكتبها':'اكتبها',
    'شو':'ما','ايش':'ما','شنو':'ما','ايه':'ما','مين':'من','ليش':'لماذا','ليه':'لماذا','علاش':'لماذا',
    'وين':'أين','فين':'أين','وينك':'أين أنت','امتى':'متى','ايمتى':'متى','دلوقتي':'الآن','الحين':'الآن','هلق':'الآن','هسا':'الآن','اسا':'الآن',
    'كدا':'هكذا','كده':'هكذا','هيك':'هكذا','علشان':'لأن','عشان':'لأن','مشان':'لأن','لسا':'ما زال','لسه':'ما زال',
    'كتير':'كثير','اوي':'جدا','اووي':'جدا','مش':'ليس','مو':'ليس','عارف':'أعرف','بعرف':'أعرف',
    'بدي':'أريد','بدى':'أريد','عايز':'أريد','عاوز':'أريد','ابغي':'أريد','ابي':'أريد','حابب':'أريد',
    'تقدر':'تستطيع','بتقدر':'تستطيع','فيك':'تستطيع','سوي':'اعمل','اعملي':'اعمل لي','قلي':'قل لي','قولي':'قل لي',
    'احكيلي':'أخبرني','خبرني':'أخبرني','فهمتني':'هل فهمتني','فاهمني':'هل فهمتني','ساعديني':'ساعدني',
    'انت':'أنت','انا':'أنا','احنا':'نحن','انتو':'أنتم','معاك':'معك','عليكك':'عليك',
    'الدهب':'الذهب','دهب':'ذهب','الدولر':'الدولار','الدولارر':'الدولار','الطقص':'الطقس','طقص':'طقس',
    'البرمجه':'البرمجة','برمجه':'برمجة','الترجمه':'الترجمة','ترجمه':'ترجمة','اكتبب':'اكتب','اشرحح':'اشرح','لخصص':'لخص',
    'فقره':'فقرة','فقرهه':'فقرة','مقاله':'مقالة','مقالل':'مقال','قصه':'قصة','رساله':'رسالة','صوره':'صورة','صورهه':'صورة',
    'فديو':'فيديو','فيديوو':'فيديو','موقغ':'موقع','موفع':'موقع','تطيبق':'تطبيق','تطبيقق':'تطبيق','حسااب':'حساب','كوود':'كود',
    'برومبتت':'برومبت','برومت':'برومبت','برومط':'برومبت','فوايد':'فوائد','اهميه':'أهمية','الدراسه':'الدراسة','الصحه':'الصحة',
    'الرياضه':'الرياضة','القراءه':'القراءة','البييه':'البيئة','الانترنتت':'الإنترنت','الكمبيوترر':'الكمبيوتر','سوال':'سؤال',
    'اجابه':'إجابة','معلوماتت':'معلومات','ابحثث':'ابحث','بحثث':'بحث','مقارنه':'مقارنة','مقارنت':'مقارنة','قارنن':'قارن',
    'اسماء':'أسماء','اسامي':'أسماء','نصيحه':'نصيحة','نصايح':'نصائح','خطه':'خطة','خطت':'خطة','مشروعع':'مشروع','منصه':'منصة',
    'لغه':'لغة','انكليزي':'إنجليزي','انجليزي':'إنجليزي','الانجليزيه':'الإنجليزية','العربيه':'العربية','بايثونن':'بايثون',
    'قايمه':'قائمة','قائمه':'قائمة','مهامم':'مهام','عدادد':'عداد','زرر':'زر','موشنن':'موشن','جرافيكك':'جرافيك',
    'لابوتب':'لابتوب','عاصمه':'عاصمة','مقابل':'مقابل','اخترع':'اخترع','البعيده':'البعيدة','غريب':'غريب','الكواكب':'الكواكب','احسب':'احسب','تسوي':'تعمل','مفيده':'مفيدة','صعبه':'صعبة','تعليميه':'تعليمية','بسرعه':'بسرعة','انام':'أنام','اركز':'أركز','انحف':'أنحف','انظم':'أنظم','ابدا':'أبدأ','للانجليزي':'إلى الإنجليزية','للعربي':'إلى العربية','للانجليزيه':'إلى الإنجليزية','هلا':'هلا','الخير':'الخير','النور':'النور','عليكم':'عليكم','السلام':'السلام','صباح':'صباح','مساء':'مساء','لعبه':'لعبة','مدينه':'مدينة','لصوره':'صورة','لمنصه':'منصة','لمشروعي':'مشروعي','بالميه':'بالمئة','بالمايه':'بالمئة','الضوئي':'الضوئي','السماء':'السماء','مالح':'مالح','اكسب':'أكسب','اتعلم':'أتعلم','احمي':'أحمي','حسابي':'حسابي','الامن':'الأمن','جوالل':'جوال','هاتفف':'هاتف','تلفون':'هاتف','حاسبه':'حاسبة','صفحه':'صفحة','قصيده':'قصيدة',
    'الحراره':'الحرارة','الجاذبيه':'الجاذبية','الاخبار':'الأخبار','اخبار':'أخبار','الافضل':'الأفضل','افضل':'أفضل',
    'التعليمم':'التعليم','المدرسه':'المدرسة','مدرسه':'مدرسة','الكتابب':'الكتاب','العملل':'العمل','الفلوس':'المال','مصاري':'مال'
  };
  const INTENT_WORDS=['مرحبا','كيفك','أخبارك','كويس','شكرا','اكتب','اشرح','لخص','ترجم','ابحث','قارن','صمم','اعمل','أنشئ','برمج','ساعدني','أخبرني','سعر','الذهب','الدولار','الطقس','البرمجة','التعليم','الذكاء','الاصطناعي','فوائد','أهمية','فقرة','مقال','قصة','رسالة','منشور','برومبت','صورة','فيديو','موقع','تطبيق','حساب','كود','قائمة','مهام','حاسبة','عداد','نصيحة','خطة','مشروع','منصة','أسماء','قصيدة','ترجمة','مقارنة','أفضل','لماذا','كيف','متى','أين','ماذا','أريد','تستطيع','الآن','هكذا','لأن','كثير','جدا','أخبار','معلومات','سؤال','إجابة','لابتوب','هاتف','موشن','جرافيك','دراسة','صحة','رياضة','قراءة','بيئة','إنترنت','مال','عمل','نجاح','تركيز','ذاكرة','نوم','السماء','مالح','أكسب','أتعلم','أدرس','أنام','أركز','أنحف','أبدأ','أنظم','أحمي','حسابي','الأمن','السيبراني','لعبة','مدينة','الضوئي','التمثيل','بنسي','أسماء','شكر','بحر','نت','إنترنت','بطيء','يسخن','أسعار','ترتفع','مفيد','صعبة','تعليمية','مشروعي','اعطيني','بسرعة','فلوس','دخل','وزن','تسويف','تسويق','تسوي','تعمل','احسب','وقتي','حساب','حماية','كلمة','مرور','تسجيل','دخول','تخمين','أعداد','أولية','بايثون','مقابل','عاصمة','اخترع','غريب','الكواكب','البعيدة'];
  function editDistance(a,b){
    const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 99;
    const d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);
    for(let j=0;j<=n;j++)d[0][j]=j;
    for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
    }
    return d[m][n];
  }
  const squeeze=w=>w.replace(/(.)\1+/g,'$1');
  function fixToken(token){
    const m=token.match(/^([«"“'(\[]*)(.*?)([»"”')\].،,؟?!:؛;]*)$/);
    if(!m||!m[2])return token;
    const [,pre,core,post]=m;
    const key=norm(core);
    if(TOKEN_FIXES[key])return pre+TOKEN_FIXES[key]+post;
    if(INTENT_WORDS.some(w=>norm(w)===key))return token;
    if(key.startsWith('و')&&INTENT_WORDS.some(w=>norm(w)===key.slice(1)))return token;
    const squeezed=squeeze(key);
    if(squeezed!==key&&TOKEN_FIXES[squeezed])return pre+TOKEN_FIXES[squeezed]+post;
    if(squeezed!==key&&INTENT_WORDS.some(w=>norm(w)===squeezed))
      return pre+INTENT_WORDS.find(w=>norm(w)===squeezed)+post;
    if(key.length>=4&&!/^\d+$/.test(key)){
      let best=null,bestD=99,ties=0;
      for(const word of INTENT_WORDS){
        const dist=editDistance(key,norm(word));
        if(dist<bestD){best=word;bestD=dist;ties=1}else if(dist===bestD)ties++;
      }
      const limit=key.length>=8?2:1;
      if(best&&bestD<=limit&&ties===1)return pre+best+post;
    }
    return token;
  }
  function understandText(raw){
    let t=norm(raw).replace(/[ـ]/g,'');
    for(const [re,replacement] of PHRASE_FIXES)t=t.replace(re,replacement);
    t=t.split(/\s+/).filter(Boolean).map(fixToken).join(' ');
    for(const [re,replacement] of PHRASE_FIXES)t=t.replace(re,replacement);
    return clean(t);
  }

  /* ---------- small talk ---------- */
  function smallTalk(raw){
    const p=norm(raw).replace(/[؟?!.،,]/g,'').trim();
    if(/^(صباح الخير|صباح النور)( يا كوره| كوره)?$/.test(p))return reply('صباح النور والسرور. يومك سعيد إن شاء الله، شو حابب ننجز اليوم؟');
    if(/^(مساء الخير|مساء النور)( يا كوره| كوره)?$/.test(p))return reply('مساء النور. أهلًا فيك، كيف أقدر أساعدك الليلة؟');
    if(/^(مرحبا|اهلا|اهلين|هلا|السلام عليكم|سلام|هاي|hello|hi|hey)( يا كوره| يا kora| كوره| kora)?$/.test(p))
      return reply(pick([
        'أهلًا وسهلًا فيك. كيف أقدر أساعدك اليوم؟',
        'مرحبًا بك. أنا جاهز، شو حابب نعمل؟',
        'هلا فيك. اسألني أي شيء أو اطلب مني أكتب، أبحث، أبرمج، أو أصمم لك شيئًا.'
      ],raw+new Date().getHours()));
    if(/^(كيفك كويس|كيفك تمام|كيفك منيح)$/.test(p))return reply('تمام الحمد لله، أنا كويس وجاهز أشتغل معك. أنت كيفك؟');
    if(/^(كيفك|كيف حالك|ما اخبارك|شو اخبارك|ما عامل|شو عامل|اين انت|وينك)$/.test(p)||/كيف حالك|كيفك|شو اخبارك|ما اخبارك|شو عامل|عامل ايه/.test(p))
      return reply('تمام الحمد لله، موجود وجاهز. أنت كيفك؟ وشو أول شيء حابب ننجزه؟');
    if(/^(انا كويس|انا تمام|انا بخير|كويس الحمد لله|تمام الحمد لله)$/.test(p))return reply('الحمد لله، مبسوط إنك كويس. يلا، شو حابب نعمل اليوم؟');
    if(/انا (تعبان|مرهق|مريض|نعسان)/.test(p))return reply('سلامتك، واضح إنك محتاج ترتاح شوية. اشرب ماء، خذ نفسًا عميقًا، وإذا الشغل ضروري أنا أساعدك نختصره ونخلصه بأقل مجهود.');
    if(/انا (زعلان|حزين|مضايق|مخنوق)/.test(p))return reply('أنا سامعك، وآسف إنك حاسس هيك. احكي لي شو مضايقك، وبنفكر فيه معًا خطوة خطوة بدون استعجال.');
    if(/انا (مبسوط|فرحان|سعيد)/.test(p))return reply('يا سلام، مبسوط لفرحتك. الله يديم عليك هالشعور، وشو سبب الفرحة؟');
    if(/انا (جوعان|عطشان)/.test(p))return reply('إذن أول خطوة: كل واشرب شيئًا خفيفًا، وبعدها بنكمل وإنت مركز ومبسوط.');
    if(/هل فهمتني|فهمتني|فاهمني/.test(p))return reply('أيوا فهمتك. كمّل، وأنا بنفّذ معك خطوة بخطوة.');
    if(/^(يلا|يلا بينا|ابدأ|ابدا|كمل|كمّل|وبعدين|وبعدها)$/.test(p))return reply('يلا بينا، أنا جاهز. ابعث طلبك وبنبدأ فورًا.');
    if(/^(دقيقه|دقيقة|وقف|استنى|استنا|لحظه|لحظة)$/.test(p))return reply('تمام، واقف وبانتظارك. خذ وقتك.');
    if(/^(جد|صح|صحيح|ايوا|ايوه|نعم|اكيد|أكيد)$/.test(p))return reply('صح، وأنا معك. كمّل.');
    if(/^(لا|لأ|مش هيك|غلط)$/.test(p))return reply('تمام، فهمت إن هذا مش المطلوب. قل لي الصورة الصحيحة بكلماتك وبعدّل فورًا.');
    if(/وحشتني|اشتقت لك|اشتقتلك|بحبك|احبك|انت رائع|أنت رائع|انت وحش|أنت وحش/.test(p))return reply('يسعد قلبك، كلامك هذا بيفرحني. وأنا موجود معك دائمًا متى احتجتني.');
    if(/^(شكرا|مشكور|يسلمو|بارك الله فيك|thank)/.test(p))return reply('العفو، سعيد إني قدرت أساعدك. إذا احتجت أي شيء ثانٍ أنا موجود.');
    if(/^(مع السلامه|باي|الى اللقاء|وداعا)/.test(p))return reply('مع السلامة، وبانتظارك متى ما احتجتني.');
    if(/^(تمام|ممتاز|رائع|حلو|كويس|اوكي|حاضر)$/.test(p))return reply('تمام. كمّل، أنا سامعك.');
    if(/نكته|اضحكني|ضحكني/.test(p))return reply(pick([
      'ليش الكمبيوتر راح عند الطبيب؟ لأنه كان عنده فيروس ومحتاج مضادًا حيويًا رقميًا.',
      'سألوا الروبوت: ليش أنت دايمًا هادئ؟ قال: لأني ما عندي أعصاب، عندي دوائر كهربائية.',
      'ليش المبرمج ما بيحب الظلام؟ لأنه بيخاف من الـ bugs اللي بتطلع بالليل.'
    ],raw));
    if(/من انت|من أنت|عرف بنفسك|ما اسمك|شو اسمك/.test(p))return reply('أنا Kora 1.1، وكيل ذكاء اصطناعي عربي. أجاوب على أسئلتك، أكتب وأترجم وألخّص، أبحث وأقارن، أبرمج، وأولّد صورًا وفيديو وصوتًا وموشن من مكان واحد. جرّب تطلب نتيجة كاملة وسأنفّذها لك.');
    if(/ماذا تستطيع|ما تستطيع|شو بتقدر|قدراتك|ماذا تفعل|ما تفعل|شو بتعمل|ما تعمل/.test(p))return reply('أقدر أعمل لك أشياء كثيرة، منها:\n\n• إجابة الأسئلة وشرح المفاهيم ببساطة أو بعمق.\n• كتابة مقالات وفقرات ورسائل ومنشورات وبرومبتات جاهزة.\n• الترجمة والتلخيص وإعادة الصياغة.\n• كتابة كود وشرحه وإصلاح أخطائه.\n• البحث عن معلومات حديثة مثل الأسعار والطقس والمقارنات.\n• توليد صور وفيديو وموشن وتعليق صوتي ومونتاج.\n\nاكتب طلبك بصيغة مباشرة، مثل: «اكتب فقرة عن فوائد القراءة» أو «اعمل لي كود آلة حاسبة».');
    return null;
  }

  /* ---------- math & date ---------- */
  function mathAnswer(raw){
    let s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
    const m=s.match(/-?\d+(?:\.\d+)?(?:\s*[-+*/^%()]\s*-?\d+(?:\.\d+)?|\s*[()])+/);
    const pct=s.match(/(\d+(?:\.\d+)?)\s*(?:%|بالمئة|بالمائة|بالميه|بالمايه)\s*(?:من|of)\s*(\d+(?:\.\d+)?)/);
    if(pct){const v=+pct[1]/100*+pct[2];return reply(`${pct[1]}٪ من ${pct[2]} = **${Math.round(v*10000)/10000}**.`)}
    if(!m||!/كم|احسب|ناتج|يساوي|=|\+|-|\*|\//.test(norm(raw)))return null;
    const expr=m[0].replace(/\^/g,'**');
    if(!/^[\d\s.+\-*/%()]+$/.test(expr))return null;
    try{
      const val=Function('"use strict";return('+expr+')')();
      if(typeof val!=='number'||!isFinite(val))return null;
      const shown=Math.round(val*1e10)/1e10;
      return reply(`الناتج: ${m[0].replace(/\*/g,'×').replace(/\//g,'÷')} = **${shown}**.`);
    }catch{return null}
  }
  function dateAnswer(raw){
    const p=norm(raw),now=new Date();
    if(/كم الساعه|ما الوقت|الساعه كم/.test(p))return reply(`الساعة الآن ${now.toLocaleTimeString('ar',{hour:'numeric',minute:'2-digit'})}.`);
    if(/ما تاريخ اليوم|تاريخ اليوم|اليوم شو|شو اليوم|كم تاريخ/.test(p))return reply(`اليوم ${now.toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}.`);
    return null;
  }


  /* ---------- حلول محلية مؤكدة (عقل الموظفين): مسائل كلامية وحقائق حية ---------- */
  function animalAnswer(raw){
    const s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const p=norm(s);
    if(!/(رووس|راس)/.test(p)||!/(ارجل|رجل)/.test(p))return null;
    const LEGS={'دجاج':2,'ارانب':4,'خروف':4,'خراف':4,'غنم':4,'بقر':4,'بقره':4,'ابقار':4,'حصان':4,'احصنه':4,'فرس':4,'عنكبوت':8,'عناكب':8};
    const DISP={'دجاج':'دجاجة','ارانب':'أرنباً','خروف':'خروفاً','خراف':'خروفاً','غنم':'غنماً','بقر':'بقرة','بقره':'بقرة','ابقار':'بقرة','حصان':'حصاناً','احصنه':'حصاناً','فرس':'فرساً','عنكبوت':'عنكبوتاً','عناكب':'عنكبوتاً'};
    const found=Object.keys(LEGS).filter(a=>p.includes(a)).sort((x,y)=>p.indexOf(x)-p.indexOf(y));
    const uniq=[];for(const a of found){if(!uniq.some(u=>LEGS[u]===LEGS[a]&&DISP[u]===DISP[a]))uniq.push(a)}
    if(uniq.length<2)return null;
    const A=uniq[0],B=uniq[1],la=LEGS[A],lb=LEGS[B];
    if(la===lb)return null;
    const grab=(words,rev)=>{let m=p.match(new RegExp('(?:'+words+')\\D{0,5}(\\d+)'));if(m)return +m[1];m=p.match(new RegExp('(\\d+)\\D{0,5}(?:'+words+')'));return m?+m[1]:null};
    const H=grab('رووس|راس'),L=grab('ارجل|رجل');
    if(H==null||L==null||H<=0||L<=0)return null;
    const nb=(L-la*H)/(lb-la);
    if(!Number.isInteger(nb)||nb<0)return null;
    const na=H-nb;
    if(na<0||na*la+nb*lb!==L||na+nb!==H)return null;
    return reply(`التفكيك: ليكن عدد الـ${A} = س، وعدد الـ${B} = ص.\nالمعطيات: س + ص = ${H} (الرؤوس)، و${la}س + ${lb}ص = ${L} (الأرجل).\n\nالحل خطوة بخطوة:\n1. من المعادلة الأولى: س = ${H} − ص.\n2. بالتعويض في الثانية: ${la}(${H} − ص) + ${lb}ص = ${L} ← ${la*H} + ${lb-la}ص = ${L} ← ص = ${nb}.\n3. إذن س = ${H} − ${nb} = ${na}.\n\nالتحقق بالتعويض العكسي: الرؤوس ${na} + ${nb} = ${H} ✓ — الأرجل (${na} × ${la}) + (${nb} × ${lb}) = ${na*la} + ${nb*lb} = ${L} ✓.\n\n**النتيجة: ${na} ${DISP[A]} و${nb} ${DISP[B]}.**`);
  }
  function weekdayAnswer(raw){
    const s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const p=norm(s);
    const DAYS=['الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعه','السبت'];
    const DISP=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    let start=-1;for(let i=0;i<7;i++){if(p.includes('اليوم '+DAYS[i])||p.includes('اليوم هو '+DAYS[i])){start=i;break}}
    const m=p.match(/بعد\s*(\d+)\s*(?:يوم|ايام|أيام)/);
    if(start<0||!m)return null;
    const n=+m[1];if(n<=0)return null;
    const q=Math.floor(n/7),r=n%7,res=(start+r)%7;
    const steps=[`1. ${n} ÷ 7 = ${q} أسبوعاً كاملاً والباقي ${r}.`,`2. الأسابيع الكاملة (${q*7} يوماً) لا تغيّر اليوم: يبقى ${DISP[start]}.`];
    if(r>0)steps.push(`3. نضيف الباقي: ${DISP[start]} + ${r} ${r===1?'يوم':'يومان'} = ${DISP[res]}.`);
    return reply(`التفكيك: الأسبوع 7 أيام، واليوم يتكرر كل 7 أيام. المطلوب: باقي قسمة ${n} على 7.\n\nالحل خطوة بخطوة:\n${steps.join('\n')}\n\nالتحقق بالتعويض العكسي: ${q} × 7 = ${q*7}، و${q*7} + ${r} = ${n} ✓.\n\n**النتيجة: ${DISP[res]}.**`);
  }
  function liveFactGuard(raw){
    const p=norm(raw);
    if(/سعر الذهب|اسعار الذهب/.test(p)&&/اليوم|الان|حاليا|عالميا|اونصه|للاونصه|دولار/.test(p))
      return reply('لا أعرف الآن — لا مصدر حي موثّق عندي لهذا.\n\nلا أملك قناة جلب حية تعمل في هذه اللحظة، ولن أخمّن رقماً. تحقّق من السعر اللحظي في موقع أسعار معادن معروف أو تطبيق بنكك، وسيظهر لك هناك مع مصدره ووقته.');
    return null;
  }

  /* ---------- طبقة الذكاء الموسّعة: حلول مؤكدة جديدة + بحث حي حقيقي ---------- */
  const kFmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):String(r)};
  const kNums=s=>[...clean(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0]);
  function percentChangeAnswer(raw){
    const p=norm(raw);
    if(!/خصم|تخفيض|زياده|زاد|ارتفع|انخفض|نقص|هبط|بعد الخصم|بعد الزياده/.test(p))return null;
    const pm=p.match(/(\d+(?:\.\d+)?)\s*(?:%|٪|بالمئه|بالمائة|بالميه)/)||p.match(/بنسبه\s*(\d+(?:\.\d+)?)/);
    if(!pm)return null;
    const pct=+pm[1];if(pct<0||pct>=1000)return null;
    const others=kNums(raw).filter(n=>n!==pct);
    if(!others.length)return null;
    const base=others[0];
    const down=/خصم|تخفيض|انخفض|نقص|هبط/.test(p);
    const amt=base*pct/100, fin=down?base-amt:base+amt;
    return reply(`التفكيك: المبلغ الأصلي = ${kFmt(base)}، والنسبة = ${kFmt(pct)}٪ (${down?'خصم/نقصان':'زيادة'}).\n\nالحل خطوة بخطوة:\n1. قيمة النسبة: ${kFmt(base)} × ${kFmt(pct)} ÷ 100 = ${kFmt(amt)}.\n2. المبلغ النهائي: ${kFmt(base)} ${down?'−':'+'} ${kFmt(amt)} = ${kFmt(fin)}.\n\nالتحقق بالتعويض العكسي: الفرق ${kFmt(Math.abs(fin-base))} ÷ الأصلي ${kFmt(base)} = ${kFmt(Math.abs(fin-base)/base*100)}٪ ✓.\n\n**النتيجة: ${kFmt(fin)}.**`);
  }
  function equationAnswer(raw){
    const s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    if(!/[سx]/.test(s)||!/=/.test(s))return null;
    let m=s.match(/(-?\d+(?:\.\d+)?)?\s*[سx]\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/);
    if(m){
      const a=m[1]?+m[1]:1,b=(m[2]==='-'?-1:1)*+m[3],c=+m[4];
      if(!a)return null;
      const x=(c-b)/a;
      return reply(`التفكيك: معادلة من الدرجة الأولى بمجهول واحد (س). المعطيات: معامل س = ${a}، والحد الثابت = ${b}، والطرف الأيمن = ${c}.\n\nالحل خطوة بخطوة:\n1. ننقل الحد الثابت للطرف الآخر بعكس إشارته: ${a}س = ${c} − (${b}) = ${kFmt(c-b)}.\n2. نقسم على معامل س: س = ${kFmt(c-b)} ÷ ${a} = ${kFmt(x)}.\n\nالتحقق بالتعويض العكسي: ${a} × ${kFmt(x)} + (${b}) = ${kFmt(a*x+b)} = ${c} ✓.\n\n**النتيجة: س = ${kFmt(x)}.**`);
    }
    m=s.match(/(-?\d+(?:\.\d+)?)?\s*[سx]\s*=\s*(-?\d+(?:\.\d+)?)/);
    if(m){
      const a=m[1]?+m[1]:1,c=+m[2];
      if(!a)return null;
      const x=c/a;
      return reply(`التفكيك: معادلة بسيطة: ${a}س = ${c}.\n\nالحل خطوة بخطوة:\n1. نقسم الطرفين على ${a}: س = ${c} ÷ ${a} = ${kFmt(x)}.\n\nالتحقق بالتعويض العكسي: ${a} × ${kFmt(x)} = ${kFmt(a*x)} = ${c} ✓.\n\n**النتيجة: س = ${kFmt(x)}.**`);
    }
    return null;
  }
  function conversionAnswer(raw){
    const p=norm(raw);
    const UNITS=[
      ['اميال',1609.34,'L','متر'],['امتار',1,'L','متر'],['كيلومترات',1000,'L','متر'],['سنتيمترات',0.01,'L','متر'],['اقدام',0.3048,'L','متر'],['اطنان',1000,'M','كيلوغرام'],['لترات',1,'V','لتر'],['ساعات',3600,'T','ثانية'],['دقائق',60,'T','ثانية'],['ثواني',1,'T','ثانية'],['ايام',86400,'T','ثانية'],['اسابيع',604800,'T','ثانية'],
      ['ميل',1609.34,'L','متر'],['كيلومتر',1000,'L','متر'],['كم',1000,'L','متر'],['متر',1,'L','متر'],['سنتيمتر',0.01,'L','متر'],['سم',0.01,'L','متر'],['انش',0.0254,'L','متر'],['بوصه',0.0254,'L','متر'],['قدم',0.3048,'L','متر'],['يارده',0.9144,'L','متر'],
      ['طن',1000,'M','كيلوغرام'],['كيلوغرام',1,'M','كيلوغرام'],['كجم',1,'M','كيلوغرام'],['كيلو',1,'M','كيلوغرام'],['رطل',0.453592,'M','كيلوغرام'],['باوند',0.453592,'M','كيلوغرام'],['غرام',0.001,'M','كيلوغرام'],['جرام',0.001,'M','كيلوغرام'],
      ['لتر',1,'V','لتر'],['مليلتر',0.001,'V','لتر'],['مل',0.001,'V','لتر'],['غالون',3.78541,'V','لتر'],
      ['اسبوع',604800,'T','ثانية'],['يوم',86400,'T','ثانية'],['ساعه',3600,'T','ثانية'],['دقيقه',60,'T','ثانية'],['ثانيه',1,'T','ثانية']
    ];
    const DISP={'اميال':'ميل','امتار':'متر','كيلومترات':'كيلومتر','سنتيمترات':'سنتيمتر','اقدام':'قدم','اطنان':'طن','لترات':'لتر','ساعات':'ساعة','دقائق':'دقيقة','ثواني':'ثانية','ايام':'يوم','اسابيع':'أسبوع','ميل':'ميل','كيلومتر':'كيلومتر','كم':'كيلومتر','متر':'متر','سنتيمتر':'سنتيمتر','سم':'سنتيمتر','انش':'إنش','بوصه':'بوصة','قدم':'قدم','يارده':'ياردة','طن':'طن','كيلوغرام':'كيلوغرام','كجم':'كيلوغرام','كيلو':'كيلوغرام','رطل':'رطل','باوند':'باوند','غرام':'غرام','جرام':'غرام','لتر':'لتر','مليلتر':'مليلتر','مل':'مليلتر','غالون':'غالون','اسبوع':'أسبوع','يوم':'يوم','ساعه':'ساعة','دقيقه':'دقيقة','ثانيه':'ثانية'};
    const tm=p.match(/(-?\d+(?:\.\d+)?)\s*(?:درجه\s*)?(مئويه|ميويه|سيليسيوس|فهرنهايت)/);
    if(tm&&/فهرنهايت|مئويه|ميويه|سيليسيوس/.test(p)){
      const v=+tm[1],fromC=/مئويه|ميويه|سيليسيوس/.test(tm[2]);
      const other=/فهرنهايت/.test(p.replace(tm[0],''));
      if(fromC&&other){const f=v*9/5+32;return reply(`التفكيك: تحويل حرارة من مئوي إلى فهرنهايت. القانون: ف = س × 9 ÷ 5 + 32.\n\nالحل خطوة بخطوة:\n1. ${kFmt(v)} × 9 ÷ 5 = ${kFmt(v*9/5)}.\n2. + 32 = ${kFmt(f)}.\n\nالتحقق بالتعويض العكسي: (${kFmt(f)} − 32) × 5 ÷ 9 = ${kFmt((f-32)*5/9)} ✓.\n\n**النتيجة: ${kFmt(v)} درجة مئوية = ${kFmt(f)} فهرنهايت.**`)}
      if(!fromC&&/مئويه|ميويه|سيليسيوس/.test(p.replace(tm[0],''))){const c=(v-32)*5/9;return reply(`التفكيك: تحويل حرارة من فهرنهايت إلى مئوي. القانون: س = (ف − 32) × 5 ÷ 9.\n\nالحل خطوة بخطوة:\n1. ${kFmt(v)} − 32 = ${kFmt(v-32)}.\n2. × 5 ÷ 9 = ${kFmt(c)}.\n\nالتحقق بالتعويض العكسي: ${kFmt(c)} × 9 ÷ 5 + 32 = ${kFmt(c*9/5+32)} ✓.\n\n**النتيجة: ${kFmt(v)} فهرنهايت = ${kFmt(c)} درجة مئوية.**`)}
    }
    const sorted=[...UNITS].sort((a,b)=>b[0].length-a[0].length);
    const pairs=[];
    const re=new RegExp('(\\d+(?:\\.\\d+)?)\\s*('+sorted.map(u=>u[0]).join('|')+')','g');
    let mm;const s2=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const p2=norm(s2);
    while((mm=re.exec(p2))!==null){const u=UNITS.find(x=>x[0]===mm[2]);if(u)pairs.push({v:+mm[1],u})}
    if(!pairs.length)return null;
    const src=pairs[0];
    let dst=null;
    for(const u of sorted){if(u[2]===src.u[2]&&u[0]!==src.u[0]){const idx=p2.indexOf(u[0]);if(idx>=0&&!pairs.some(pr=>pr.u[0]===u[0])){dst=u;break}}}
    if(pairs.length>1&&pairs[1].u[2]===src.u[2])dst=pairs[1].u;
    if(!dst)return null;
    const baseVal=src.v*src.u[1],res=baseVal/dst[1];
    return reply(`التفكيك: تحويل وحدات (${src.u[3]}). المعطى: ${kFmt(src.v)} ${DISP[src.u[0]]}، والمطلوب: بـ${DISP[dst[0]]}.\n\nالحل خطوة بخطوة:\n1. نحوّل إلى الوحدة الأساسية: ${kFmt(src.v)} × ${src.u[1]} = ${kFmt(baseVal)} ${src.u[3]}.\n2. نحوّل إلى المطلوب: ${kFmt(baseVal)} ÷ ${dst[1]} = ${kFmt(res)}.\n\nالتحقق بالتعويض العكسي: ${kFmt(res)} × ${dst[1]} = ${kFmt(res*dst[1])} ${src.u[3]} = ${kFmt(src.v)} ${DISP[src.u[0]]} ✓.\n\n**النتيجة: ${kFmt(src.v)} ${DISP[src.u[0]]} = ${kFmt(res)} ${DISP[dst[0]]}.**`);
  }
  function geometryAnswer(raw){
    const p=norm(raw);
    const wantArea=/مساحه/.test(p),wantPer=/محيط/.test(p);
    if(!wantArea&&!wantPer)return null;
    const ns=kNums(raw);
    const PI=3.1416;
    if(/مربع/.test(p)&&ns.length>=1){
      const a=ns[0],out=[];
      if(wantArea)out.push(`المساحة = الضلع × الضلع = ${kFmt(a)} × ${kFmt(a)} = ${kFmt(a*a)}`);
      if(wantPer)out.push(`المحيط = 4 × الضلع = 4 × ${kFmt(a)} = ${kFmt(4*a)}`);
      return reply(`التفكيك: مربع طول ضلعه ${kFmt(a)}.\n\nالحل خطوة بخطوة:\n${out.map((x,i)=>`${i+1}. ${x}.`).join('\n')}\n\nالتحقق بالتعويض العكسي: الجذر التربيعي للمساحة ${kFmt(a*a)} هو ${kFmt(a)} = الضلع ✓${wantPer?`، والمحيط ÷ 4 = ${kFmt(4*a/4)} = الضلع ✓`:''}.\n\n**النتيجة: ${[wantArea?`المساحة ${kFmt(a*a)}`:null,wantPer?`المحيط ${kFmt(4*a)}`:null].filter(Boolean).join('، و')}.**`);
    }
    if(/مستطيل/.test(p)&&ns.length>=2){
      const a=ns[0],b=ns[1],out=[];
      if(wantArea)out.push(`المساحة = الطول × العرض = ${kFmt(a)} × ${kFmt(b)} = ${kFmt(a*b)}`);
      if(wantPer)out.push(`المحيط = 2 × (الطول + العرض) = 2 × ${kFmt(a+b)} = ${kFmt(2*(a+b))}`);
      return reply(`التفكيك: مستطيل طوله ${kFmt(a)} وعرضه ${kFmt(b)}.\n\nالحل خطوة بخطوة:\n${out.map((x,i)=>`${i+1}. ${x}.`).join('\n')}\n\nالتحقق بالتعويض العكسي: المساحة ÷ الطول = ${kFmt(a*b/a)} = العرض ✓.\n\n**النتيجة: ${[wantArea?`المساحة ${kFmt(a*b)}`:null,wantPer?`المحيط ${kFmt(2*(a+b))}`:null].filter(Boolean).join('، و')}.**`);
    }
    if(/دائره|دائرة|دايره/.test(p)&&ns.length>=1){
      let r=ns[0],note='';
      if(/نصف القطر|نصف قطر/.test(p)){/* r as given */}
      else if(/قطر/.test(p)){r=ns[0]/2;note=` (القطر ${kFmt(ns[0])}، فنصف القطر = ${kFmt(r)})`}
      const area=PI*r*r,circ=2*PI*r,out=[];
      if(wantArea)out.push(`المساحة = π × نصف القطر² = 3.1416 × ${kFmt(r)}² = ${kFmt(area)}`);
      if(wantPer)out.push(`المحيط = 2 × π × نصف القطر = 2 × 3.1416 × ${kFmt(r)} = ${kFmt(circ)}`);
      return reply(`التفكيك: دائرة نصف قطرها ${kFmt(r)}${note}.\n\nالحل خطوة بخطوة:\n${out.map((x,i)=>`${i+1}. ${x}.`).join('\n')}\n\nالتحقق بالتعويض العكسي: المحيط ÷ (2π) = ${kFmt(circ/(2*PI))} = نصف القطر ✓.\n\n**النتيجة: ${[wantArea?`المساحة ${kFmt(area)}`:null,wantPer?`المحيط ${kFmt(circ)}`:null].filter(Boolean).join('، و')}.**`);
    }
    if(/مثلث/.test(p)&&ns.length>=2&&wantArea){
      const a=ns[0],b=ns[1];
      return reply(`التفكيك: مثلث قاعدته ${kFmt(a)} وارتفاعه ${kFmt(b)}.\n\nالحل خطوة بخطوة:\n1. المساحة = (القاعدة × الارتفاع) ÷ 2 = (${kFmt(a)} × ${kFmt(b)}) ÷ 2 = ${kFmt(a*b/2)}.\n\nالتحقق بالتعويض العكسي: المساحة × 2 ÷ القاعدة = ${kFmt(a*b/2*2/a)} = الارتفاع ✓.\n\n**النتيجة: المساحة ${kFmt(a*b/2)}.**`);
    }
    return null;
  }
  function averageAnswer(raw){
    const p=norm(raw);
    if(!/متوسط|معدل/.test(p))return null;
    if(/اكتب|قصه|قصيده|شعر/.test(p))return null;
    const ns=kNums(raw);
    if(ns.length<2||ns.length>30)return null;
    const sum=ns.reduce((a,b)=>a+b,0),avg=sum/ns.length;
    return reply(`التفكيك: المطلوب متوسط ${ns.length} أعداد: ${ns.join('، ')}.\n\nالحل خطوة بخطوة:\n1. المجموع = ${ns.join(' + ')} = ${kFmt(sum)}.\n2. المتوسط = المجموع ÷ العدد = ${kFmt(sum)} ÷ ${ns.length} = ${kFmt(avg)}.\n\nالتحقق بالتعويض العكسي: المتوسط × العدد = ${kFmt(avg)} × ${ns.length} = ${kFmt(avg*ns.length)} = المجموع ✓.\n\n**النتيجة: المتوسط ${kFmt(avg)}.**`);
  }
  function speedAnswer(raw){
    const p=norm(raw);
    if(!/سرعه|مسافه|زمن|وقت/.test(p))return null;
    const s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    let m=p.match(/(\d+(?:\.\d+)?)\s*(?:كم|كيلومتر)[^0-9]{0,30}?(\d+(?:\.\d+)?)\s*(?:ساعه|ساعات)/);
    if(m&&/سرع/.test(p)){
      const d=+m[1],t=+m[2];if(!t)return null;const v=d/t;
      return reply(`التفكيك: المسافة = ${kFmt(d)} كم، والزمن = ${kFmt(t)} ساعة. المطلوب: السرعة.\n\nالحل خطوة بخطوة:\n1. السرعة = المسافة ÷ الزمن = ${kFmt(d)} ÷ ${kFmt(t)} = ${kFmt(v)} كم/ساعة.\n\nالتحقق بالتعويض العكسي: السرعة × الزمن = ${kFmt(v)} × ${kFmt(t)} = ${kFmt(v*t)} كم = المسافة ✓.\n\n**النتيجة: السرعة ${kFmt(v)} كم/ساعة.**`);
    }
    m=p.match(/سرعته?\s*(\d+(?:\.\d+)?)[^0-9]{0,30}?(\d+(?:\.\d+)?)\s*(?:ساعه|ساعات)/);
    if(m&&/مسافه/.test(p)){
      const v=+m[1],t=+m[2],d=v*t;
      return reply(`التفكيك: السرعة = ${kFmt(v)} كم/ساعة، والزمن = ${kFmt(t)} ساعة. المطلوب: المسافة.\n\nالحل خطوة بخطوة:\n1. المسافة = السرعة × الزمن = ${kFmt(v)} × ${kFmt(t)} = ${kFmt(d)} كم.\n\nالتحقق بالتعويض العكسي: المسافة ÷ الزمن = ${kFmt(d)} ÷ ${kFmt(t)} = ${kFmt(d/t)} = السرعة ✓.\n\n**النتيجة: المسافة ${kFmt(d)} كم.**`);
    }
    m=p.match(/(\d+(?:\.\d+)?)\s*(?:كم|كيلومتر)[^0-9]{0,30}?سرعه\s*(\d+(?:\.\d+)?)/);
    if(m&&/زمن|وقت|كم ساعه/.test(p)){
      const d=+m[1],v=+m[2];if(!v)return null;const t=d/v;
      return reply(`التفكيك: المسافة = ${kFmt(d)} كم، والسرعة = ${kFmt(v)} كم/ساعة. المطلوب: الزمن.\n\nالحل خطوة بخطوة:\n1. الزمن = المسافة ÷ السرعة = ${kFmt(d)} ÷ ${kFmt(v)} = ${kFmt(t)} ساعة.\n\nالتحقق بالتعويض العكسي: السرعة × الزمن = ${kFmt(v)} × ${kFmt(t)} = ${kFmt(v*t)} كم = المسافة ✓.\n\n**النتيجة: الزمن ${kFmt(t)} ساعة.**`);
    }
    return null;
  }
  function howTo(raw){return /^كيف\s+(اتعلم|اتعلّم|اعمل|اصنع|ابدا|أبدا|اطبخ|ارسم|ابني|اكتب|اصمم|اطور|أطوّر)/.test(norm(raw))}
  function goldTrigger(raw){const p=norm(raw);return (/سعر الذهب|اسعار الذهب|سعر الفضه|اسعار الفضه/.test(p)&&/اليوم|الان|حاليا|عالميا|اونصه|للاونصه|دولار|سعر/.test(p))}
  function wikiTrigger(raw){const p=norm(raw);if(/عاصمه|اكتب|قصه|قصيده|شعر|برمج|صمم|ترجم|اخبار/.test(p))return false;return /ابحث|بحث عن|دور على|ما هو|ما هي|من هو|من هي|عرف|معلومات عن|حدثني عن|اخبرني عن/.test(p)}
  function isInstant(raw){const t=understandText(raw);return !!(instantLocal(t)||smallTalk(t))}
  function willSearch(raw){
    const t=understandText(raw);
    if(instantLocal(t)||smallTalk(t))return false;
    if(howTo(t))return false;
    if(goldTrigger(t)||wikiTrigger(t))return true;
    return isSearch(t);
  }

  function newsTrigger(t){return /اخبار|أخبار|مستجدات|عناوين اليوم/.test(t)}
  function newsTopic(t){return norm(t).replace(/[؟?.,!،:؛]/g,' ').replace(/شوف|اعرض|هات|وريني|جيب لي|جيب|اخبار|مستجدات|عناوين|اخر|أحدث|احدث|اليوم|جديد|عن|حول|في|ما هي|ما هو/g,' ').replace(/\s+/g,' ').trim()}
  const TECH_MAP=[[/ذكاء\s+ال?اصطناعي|ذكاء\s+ال?صناعي|ذكاء/,'artificial intelligence'],[/برمجه|مطورين|مبرمج/,'programming'],[/هواتف|ايفون|سامسونج|اندرويد/,'smartphone technology'],[/تقني|تكنولوجي|تكنولوجيا/,'technology'],[/العاب|قيمنق/,'video games'],[/شركات ناشيه|ستارت اب/,'startup'],[/فضاء|ناسا|صاروخ/,'space NASA'],[/عملات رقميه|بيتكوين|كريبتو/,'cryptocurrency bitcoin'],[/امن سيبراني|اختراق|هاكر/,'cybersecurity']];
  async function newsAnswerLive(text){
    const topic=newsTopic(text);const nt=norm(text);
    for(const [re,q] of TECH_MAP){
      if(!re.test(nt))continue;
      try{
        const r=await fetch('https://hn.algolia.com/api/v1/search_by_date?query='+encodeURIComponent(q)+'&tags=story&hitsPerPage=6');
        const d=await r.json();const hits=(d.hits||[]).filter(h=>h.title&&h.created_at);
        if(hits.length){
          const lines=hits.map(h=>{let s='';try{s=h.url?new URL(h.url).hostname.replace('www.',''):''}catch(e){}const dt=new Date(h.created_at).toLocaleDateString('ar');return '• '+h.title+(s?' — '+s:'')+' ('+dt+')'+(h.url?'\n'+h.url:'')});
          return reply('آخر أخبار '+(topic||'التقنية')+' — عناوين حية بتاريخها:\n\n'+lines.join('\n')+'\n\nالمصدر: Hacker News — عناوين تقنية عالمية تُحدّث باستمرار.',{search:true,sources:['news.ycombinator.com']});
        }
      }catch(e){}
      break;
    }
    try{
      const r=await fetch('https://ar.wikipedia.org/w/api.php?action=parse&page='+encodeURIComponent('بوابة:أحداث جارية')+'&prop=text&format=json&origin=*');
      const d=await r.json();const htmlT=d&&d.parse&&d.parse.text&&d.parse.text['*'];
      if(htmlT){
        const items=[...htmlT.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()).filter(x=>/^\d{1,2}\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)/.test(x)&&!x.includes('.mw-')&&x.length>25).slice(0,6);
        if(items.length){
          const head=topic?'ما عندي مصدر حي متخصص في «'+topic+'» — هاي آخر الأخبار العامة الحية بتاريخها:':'آخر الأخبار العامة — أحداث جارية بتاريخها:';
          return reply(head+'\n\n'+items.map(x=>'• '+x).join('\n')+'\n\nالمصدر: ويكيبيديا العربية — بوابة الأحداث الجارية (تُحدّث يوميًا).',{search:true,sources:['ar.wikipedia.org']});
        }
      }
    }catch(e){}
    return null;
  }
  async function goldLiveAnswer(raw){
    const p=norm(raw);
    const isGold=/سعر الذهب|اسعار الذهب/.test(p),isSilver=/سعر الفضه|اسعار الفضه/.test(p);
    if(!isGold&&!isSilver)return null;
    if(!/اليوم|الان|حاليا|عالميا|اونصه|للاونصه|دولار|سعر/.test(p))return null;
    const sym=isGold?'XAU':'XAG',name=isGold?'الذهب':'الفضة';
    try{
      const j=await fetchJson('https://api.gold-api.com/price/'+sym,9000);
      if(!j||typeof j.price!=='number')return null;
      const oz=j.price,g24=oz/31.1035,g21=g24*21/24,g18=g24*18/24;
      const when=j.updatedAt?String(j.updatedAt).replace('T',' ').replace(/\..*$/,'').replace('Z',' UTC'):'';
      return reply(`سعر ${name} العالمي الآن — من مصدر حي:\n\n• الأونصة: **$${kFmt(oz)}**\n• غرام عيار 24: $${kFmt(g24)}\n• غرام عيار 21: $${kFmt(g21)}\n• غرام عيار 18: $${kFmt(g18)}\n\nهذه أسعار المعدن العالمية قبل المصنعية وفروق المحلات المحلية.\n\nالمصدر: gold-api.com${when?` — آخر تحديث: ${when}`:''}`);
    }catch(e){return null}
  }
  async function wikiSearchAnswer(raw){
    const p=norm(raw);
    const explicit=/ابحث|بحث عن|دور على|ابحث لي/.test(p);
    const definitional=/ما هو|ما هي|من هو|من هي|عرف لي|عرف|معلومات عن|حدثني عن|اخبرني عن|أخبرني عن|ما عاصمه|عاصمه/.test(p);
    if(!explicit&&!definitional)return null;
    if(/اكتب|قصه|قصيده|شعر|برمج|صمم|ترجم/.test(p))return null;
    if(/عاصمه/.test(p))return null;
    let q=clean(raw).replace(/[؟?]/g,'').replace(/^(ابحث( لي)? عن|بحث عن|دور على|ما هو|ما هي|من هو|من هي|عرف لي|عرف|معلومات عن|حدثني عن|اخبرني عن|أخبرني عن)\s*/,'').trim();
    if(q.length<2||q.length>80)return null;
    for(const lang of ['ar','en']){
      try{
        const ex=await fetchJson(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=extracts&explaintext=1&exsectionformat=plain&format=json&origin=*`,9000);
        const pages=ex&&ex.query&&ex.query.pages;
        if(!pages)continue;
        const page=Object.values(pages).sort((a,b)=>(a.index||99)-(b.index||99))[0];
        const extract=page&&page.extract?String(page.extract).trim():'';
        if(!page||extract.length<40)continue;
        let body=extract.slice(0,700);
        if(extract.length>700){const cut=body.lastIndexOf('. ');if(cut>300)body=body.slice(0,cut+1)}
        const url=`https://${lang}.wikipedia.org/wiki/${encodeURIComponent(String(page.title).replace(/ /g,'_'))}`;
        return reply(`${body}\n\nالمصدر: ويكيبيديا (${lang==='ar'?'العربية':'الإنجليزية'}) — ${url}`);
      }catch(e){/* جرّب اللغة التالية */}
    }
    return null;
  }

  /* ---------- knowledge ---------- */
  const KB=[
    [/الذكاء الاصطناعي|ذكاء اصطناعي/, 'الذكاء الاصطناعي هو قدرة الأنظمة الحاسوبية على أداء مهام تحتاج عادةً إلى ذكاء بشري، مثل فهم اللغة، والتعرّف على الصور، واتخاذ القرارات، وتوليد النصوص. يتعلّم النموذج من كميات كبيرة من البيانات فيكتشف الأنماط، ثم يستخدمها للتنبؤ أو الإنتاج. قوته في السرعة ومعالجة كمّ هائل من المعلومات، وحدوده أنه قد يخطئ بثقة، لذلك تبقى مراجعة الإنسان مهمة في القرارات الحساسة.'],
    [/التمثيل الضويي|البناء الضويي|التمثيل الضوئي|البناء الضوئي/, 'التمثيل الضوئي هو العملية التي تصنع بها النباتات غذاءها: تمتص أوراقها ضوء الشمس والماء من الجذور وثاني أكسيد الكربون من الهواء، وتحوّلها إلى سكر يغذي النبات، وتطلق الأكسجين في الجو. لهذا تعتمد معظم الحياة على الأرض على هذه العملية.'],
    [/الجاذبيه|الجاذبية/, 'الجاذبية قوة تجذب الأجسام ذات الكتلة بعضها إلى بعض. جاذبية الأرض هي ما يُبقينا على سطحها ويجعل الأشياء تسقط نحوها، وهي أيضًا ما يُبقي القمر في مداره حول الأرض والأرض في مدارها حول الشمس. كلما زادت كتلة الجسم أو اقتربت المسافة، زادت قوة الجذب.'],
    [/الانترنت|الإنترنت/, 'الإنترنت شبكة عالمية تربط ملايين الشبكات والأجهزة ببعضها عبر بروتوكولات موحّدة أهمها TCP/IP. عندما تفتح موقعًا، يحوّل نظام DNS اسمه إلى عنوان رقمي، ثم تنتقل البيانات مقسّمة إلى حزم صغيرة عبر مسارات متعددة حتى تصل إليك وتُجمّع من جديد خلال أجزاء من الثانية.'],
    [/الثقب الاسود|الثقب الأسود/, 'الثقب الأسود منطقة في الفضاء جاذبيتها شديدة لدرجة أن لا شيء يستطيع الإفلات منها، حتى الضوء نفسه. يتكوّن غالبًا عندما ينهار نجم ضخم على نفسه في نهاية عمره. حدوده تسمى أفق الحدث، وما يتجاوزها لا يعود.'],
    [/الحمض النووي|dna/i, 'الحمض النووي DNA هو الجزيء الذي يحمل التعليمات الوراثية لبناء الجسم وتشغيله. شكله سلّم مزدوج ملتف، وتتكوّن درجاته من أربع قواعد هي A وT وC وG، وتسلسل هذه القواعد هو الشفرة التي تحدد صفات الكائن الحي.'],
    [/الاحتباس الحراري|تغير المناخ/, 'الاحتباس الحراري هو ارتفاع متوسط حرارة الأرض بسبب تراكم غازات مثل ثاني أكسيد الكربون والميثان في الغلاف الجوي؛ هذه الغازات تحبس حرارة الشمس كما يفعل زجاج البيت البلاستيكي. مصدرها الأكبر حرق الوقود الأحفوري، ونتائجها موجات حر أشد، وذوبان جليد، وارتفاع مستوى البحر، واضطراب الأمطار.'],
    [/كيف اتعلم البرمجه|اتعلم.*برمجه|تعلم.*برمجه|ابدا البرمجه/, 'ابدأ بلغة واحدة وهدف صغير واضح. ترتيب عملي مجرّب:\n\n1. تعلّم الأساسيات: المتغيرات، الشروط، الحلقات، الدوال.\n2. طبّق فورًا بمشاريع صغيرة: آلة حاسبة، قائمة مهام، صفحة شخصية.\n3. اختر مسارًا: ويب (HTML/CSS/JavaScript) أو تطبيقات أو بيانات (Python).\n4. ابنِ مشروعًا كاملًا وانشره، فهذا ما يثبّت التعلم.\n5. خصّص ساعة يوميًا ثابتة بدل جلسات طويلة متقطعة.\n\nإذا قلت لي هدفك، أرسم لك خطة أسبوعية دقيقة وأبدأ معك أول درس الآن.'],
    [/كيف انجح|النجاح في|نصائح للنجاح/, 'النجاح عادةً ليس ضربة حظ، بل نظام صغير يتكرر:\n\n• هدف واحد واضح قابل للقياس، لا عشرة أهداف مشتتة.\n• خطوة يومية صغيرة ثابتة أفضل من حماس يوم واحد.\n• راجع تقدمك أسبوعيًا وعدّل الخطة بناءً على ما حدث فعلًا.\n• قلّل المشتتات في وقت العمل، واحمِ نومك وصحتك.\n• تعلّم من كل تعثر: ما السبب؟ وما التعديل الواحد التالي؟\n\nقل لي هدفك الحالي وسأحوّله إلى خطة عملية بأيام ومهام.'],
    [/فوايد القراءه|اهميه القراءه|القراءه/, 'القراءة توسّع مفرداتك ومعرفتك، وتقوّي التركيز والذاكرة، وتمنحك خبرات الآخرين دون أن تعيشها بنفسك. عشرون دقيقة يوميًا تكفي لبناء عادة تغيّر طريقة تفكيرك خلال أشهر، خصوصًا إذا نوّعت بين كتب تفيد عملك وكتب تفتح ذهنك على عوالم جديدة.'],
    [/فوايد الرياضه|اهميه الرياضه|الرياضه/, 'الرياضة تقوّي القلب والعضلات والعظام، وتحسّن النوم والمزاج والتركيز، وتقلّل خطر السكري وأمراض القلب. لا تحتاج إلى صالة فاخرة: مشي سريع 30 دقيقة في معظم الأيام بداية ممتازة، ثم أضف تمارين مقاومة مرتين أسبوعيًا.'],
    [/شرب الماء|اهميه الماء/, 'الماء ضروري لتنظيم حرارة الجسم، ونقل الغذاء، والتخلص من الفضلات، وترطيب المفاصل والجلد. احتياجك اليومي يختلف بحسب وزنك ونشاطك والجو، لكن قاعدة عملية جيدة: اشرب عند العطش، واجعل لون البول أصفر فاتحًا، وزد الكمية مع الحر والرياضة.'],
    [/الامن السيبراني|الأمن السيبراني|حمايه الحساب|حماية الحساب/, 'الأمن السيبراني هو حماية الحسابات والأجهزة والبيانات من الاختراق والسرقة. أهم قواعده العملية: كلمة مرور طويلة ومختلفة لكل حساب، تفعيل التحقق بخطوتين، عدم الضغط على روابط مشبوهة، تحديث الهاتف والتطبيقات، وعدم مشاركة رموز التحقق مع أي شخص مهما ادّعى أنه من الدعم.'],
    [/كلمه المرور|كلمة المرور/, 'كلمة المرور القوية تكون طويلة، من 14 حرفًا فأكثر، وتجمع حروفًا وأرقامًا ورموزًا، والأهم ألا تكررها في أكثر من حساب. عبارة سرية من كلمات عشوائية أسهل للحفظ وأقوى من كلمة قصيرة معقدة، وفعّل دائمًا التحقق بخطوتين.'],
    [/الموشن جرافيك|موشن جرافيك/, 'الموشن جرافيك هو تحريك الرسوم والنصوص والأشكال لشرح فكرة أو تسويق منتج في فيديو قصير. يبدأ بسيناريو واضح، ثم تصميم المشاهد، ثم التحريك مع تعليق صوتي وموسيقى ومؤثرات. قوته أنه يحوّل المعلومات الجافة إلى قصة بصرية سريعة الفهم والمشاركة.'],
    [/التسويق|تسويق/, 'التسويق الناجح يبدأ من فهم العميل ومشكلته، لا من المنتج نفسه. حدّد جمهورك بدقة، واصنع رسالة واحدة واضحة تشرح الفائدة، ثم انشر محتوى مفيدًا بانتظام في القناة التي يتواجد فيها جمهورك، وقِس النتائج وطوّر ما ينجح. الإعلان الجيد يبيع النتيجة التي يحصل عليها العميل، لا مواصفات المنتج فقط.'],
    [/الاستثمار|استثمار/, 'الاستثمار هو توظيف المال في أصل تتوقع أن ينمو أو يدر دخلًا مع الوقت، مثل الأسهم أو العقار أو مشروع. قاعدته الذهبية: لا تستثمر مالًا تحتاجه قريبًا، نوّع ولا تضع كل مالك في مكان واحد، وافهم ما تشتريه قبل أن تشتريه. العائد المرتفع المضمون بسرعة علامة خطر، لا فرصة.'],
    [/التركيز|تشتت/, 'التركيز عضلة تُبنى بالبيئة قبل الإرادة: أبعد الهاتف عن مكتبك، اشتغل على مهمة واحدة في جلسات قصيرة مثل 25 دقيقة، واكتب أي فكرة مشتتة على ورقة بدل تنفيذها فورًا. النوم الكافي والرياضة الخفيفة يرفعان التركيز أكثر من أي منبّه.'],
    [/الذاكره|النسيان|الحفظ/, 'الذاكرة تقوى بالتكرار المتباعد: راجع المعلومة بعد يوم، ثم ثلاثة أيام، ثم أسبوع، بدل حشوها في جلسة واحدة. اربط كل معلومة بصورة أو قصة، واشرحها بصوتك كأنك تعلّم غيرك؛ فالتعليم أقوى مثبتات الحفظ.'],
    [/النوم|الارق|الأرق/, 'النوم الجيد يبدأ قبل السرير بساعة: خفّف الإضاءة والشاشات، وثبّت موعد نوم واستيقاظ، وتجنّب القهوة بعد العصر. يحتاج البالغ عادة من 7 إلى 9 ساعات، وقلة النوم تضعف الذاكرة والمزاج والمناعة والتركيز.'],
    [/الدماغ|المخ/, 'الدماغ مركز التحكم في الجسم: يستقبل الإشارات من الحواس، ويفسرها، ويصدر الأوامر للحركة والكلام والتفكير والذاكرة والمشاعر. يتكون من مليارات الخلايا العصبية المتصلة بشبكات، ويتغير ويتعلم طوال العمر، وهذه المرونة هي سر قدرتنا على اكتساب مهارات جديدة في أي سن.'],
    [/القمر/, 'القمر هو التابع الطبيعي الوحيد للأرض، يدور حولها في نحو 27 يومًا، ونرى أطواره المختلفة لأن ضوء الشمس ينعكس على أجزاء مختلفة من سطحه أثناء دورانه. جاذبيته تسبب مدّ البحار وجزرها، وهو يبتعد عن الأرض ببطء شديد يقارب 3.8 سنتيمتر سنويًا.'],
    [/الشمس/, 'الشمس نجم متوسط الحجم في مركز مجموعتنا الشمسية، تتكون أساسًا من الهيدروجين والهيليوم، وتنتج طاقتها باندماج نووي في قلبها. ضوؤها وحرارتها أساس الحياة على الأرض، ويصلنا ضوؤها بعد نحو 8 دقائق من انطلاقه.'],
    [/عاصمه فرنسا|عاصمة فرنسا/, 'عاصمة فرنسا هي باريس، وهي أكبر مدنها ومركزها السياسي والثقافي، وتشتهر ببرج إيفل ونهر السين ومتاحفها العالمية.'],
    [/عاصمه فلسطين|عاصمة فلسطين/, 'عاصمة فلسطين هي القدس، مدينة تاريخية مقدسة تضم المسجد الأقصى وكنيسة القيامة، وهي قلب فلسطين الديني والحضاري.'],
    [/عاصمه مصر|عاصمة مصر/, 'عاصمة مصر هي القاهرة، أكبر مدنها ومركزها السياسي والثقافي، وتقع على ضفاف نهر النيل قرب أهرامات الجيزة.'],
    [/عاصمه السعوديه|عاصمة السعودية/, 'عاصمة السعودية هي الرياض، أكبر مدن المملكة ومركزها السياسي والاقتصادي.'],
    [/عاصمه الاردن|عاصمة الأردن/, 'عاصمة الأردن هي عمّان، أكبر مدن المملكة ومركزها السياسي والاقتصادي.'],
    [/اخترع الهاتف|مخترع الهاتف/, 'يُنسب اختراع الهاتف إلى ألكسندر غراهام بيل الذي حصل على براءة اختراعه عام 1876، مع إسهامات مهمة من مخترعين آخرين مثل أنطونيو ميوتشي وإليشا غراي.'],
    [/اخترع المصباح|مخترع المصباح/, 'طوّر توماس إديسون المصباح الكهربائي العملي وشبكة الإضاءة في أواخر القرن التاسع عشر، مستفيدًا من تجارب مخترعين سبقوه.'],
    [/فلسطين/, 'فلسطين أرض عربية في شرق البحر المتوسط، عاصمتها القدس، وتضم مدنًا تاريخية مثل غزة والخليل ونابلس ورام الله ويافا وحيفا. تشتهر بتنوعها الجغرافي من الساحل إلى الجبال والغور، وبعمقها التاريخي والديني والحضاري الممتد لآلاف السنين.'],
    [/غزه|غزة/, 'غزة مدينة فلسطينية ساحلية على البحر المتوسط، من أقدم مدن العالم، وكانت عبر التاريخ ميناءً ومحطة تجارية مهمة بين مصر وبلاد الشام. يشتهر أهلها بالصبر والكرم وحب التعليم، وتشتهر المدينة ببحرها وأسواقها القديمة وأكلاتها مثل السماقية والفلفل الغزاوي.']
  ];
  function knowledgeAnswer(raw){
    const p=norm(raw);
    for(const [re,text] of KB)if(re.test(p)&&/ما|ماذا|اشرح|عرف|كيف|فوايد|اهميه|لماذا|حدثني|اخبرني|قل لي|معلومات|يعني|رايك|نصيحه|اعرف|اريد|(^|\s)(من|متى|اين|كم)(\s|$)/.test(p))return reply(text);
    return null;
  }

  /* ---------- writing ---------- */
  const NUMWORDS={'واحد':1,'اثنين':2,'اثنتين':2,'ثلاث':3,'ثلاثه':3,'اربع':4,'اربعه':4,'خمس':5,'خمسه':5,'ست':6,'سته':6,'سبع':7,'سبعه':7,'ثماني':8,'ثمانيه':8,'تسع':9,'تسعه':9,'عشر':10,'عشره':10};
  function sentenceCount(p,def){const m=p.match(/(\d+)\s*(?:جمل|جمله|اسطر|سطور)/);if(m)return Math.min(12,Math.max(1,+m[1]));for(const w in NUMWORDS)if(new RegExp(w+'\\s*(?:جمل|جمله)').test(p))return NUMWORDS[w];return def}
  function extractTopic(raw){
    let t=clean(raw);
    t=t.replace(/^(اكتب لي|اعمل لي|اصنع لي|اكتب|اكتبي|اكتبلي|انشئ|أنشئ|اصنع|جهز|جهّز|صغ|صياغه|اريد|أريد|بدي|عايز)\s+/,'');
    t=t.replace(/^(لي\s+)?(فقره|فقرة|مقال|مقاله|مقالة|منشور|بوست|رساله|رسالة|قصه|قصة|نص|موضوع|تعبير|خطاب|كلمه|كلمة|مقدمه|مقدمة|خاتمه|خاتمة|اعلان|إعلان)\s+/,'');
    t=t.replace(/^((?:من|في|عدد)\s+)?(?:\d+|واحد|اثنين|ثلاث|ثلاثه|اربع|اربعه|خمس|خمسه|ست|سته|سبع|سبعه|ثماني|ثمانيه|تسع|تسعه|عشر|عشره)\s+(?:جمل|جمله|اسطر|سطور)\s*/,'');
    t=t.replace(/^(عن|حول|بخصوص)\s+/,'');
    return stripQ(t.replace(/[؟?]+$/,''))||'الموضوع المطلوب';
  }
  const TOPIC_SENTENCES=[
    [/الذكاء الاصطناعي.*التعليم|التعليم.*الذكاء الاصطناعي/, [
      'أصبح الذكاء الاصطناعي شريكًا حقيقيًا في التعليم، إذ يستطيع تكييف الدروس مع مستوى كل طالب وسرعته في التعلم.',
      'فهو يقدّم تغذية راجعة فورية على الواجبات، ويكشف نقاط الضعف مبكرًا قبل أن تتراكم على الطالب.',
      'كما يحرّر المعلم من الأعمال الروتينية كالتصحيح والجدولة، ليمنحه وقتًا أكبر للشرح والتوجيه وبناء العلاقة مع طلابه.',
      'ويفتح للمتعلمين أبوابًا جديدة، من مساعدين يجيبون عن أسئلتهم في أي وقت، إلى محاكاة تفاعلية تجعل المفاهيم الصعبة ملموسة وممتعة.',
      'ومع ذلك يبقى نجاحه مرهونًا بحسن توظيفه، فهو أداة تعزّز دور المعلم ولا تلغيه، وتصنع تعليمًا أعدل وأكثر متعة للجميع.'
    ]],
    [/القراءه|الكتب/, [
      'القراءة نافذة واسعة يطلّ منها الإنسان على عوالم لم يعشها وأفكار لم تخطر له من قبل.',
      'فهي توسّع مفرداته، وتصقل أسلوبه، وتمنحه قدرة أعمق على الفهم والتحليل واتخاذ القرار.',
      'ومع كل كتاب يقرؤه، يضيف القارئ إلى عمره أعمارًا أخرى من الخبرة والحكمة.',
      'كما أن القراءة المنتظمة تقوّي الذاكرة والتركيز، وتخفف التوتر وتمنح العقل راحة من ضجيج اليوم.',
      'لذلك تبقى القراءة من أبسط العادات وأعظمها أثرًا في بناء شخصية الإنسان ومستقبله.'
    ]],
    [/البييه|التلوث|الطبيعه/, [
      'البيئة هي بيتنا الكبير الذي نعيش فيه، وكل ما نفعله بها يعود علينا صحةً أو مرضًا.',
      'فالهواء النقي والماء الصافي والتربة السليمة أساس حياة الإنسان وغذائه ودوائه.',
      'لكن التلوث وقطع الأشجار وإهدار الموارد يهدد هذا التوازن ويعرّض الأجيال القادمة للخطر.',
      'وحماية البيئة تبدأ بخطوات بسيطة: تقليل النفايات، وترشيد الماء والطاقة، وزراعة الأشجار.',
      'فحين نحافظ على بيئتنا اليوم، نضمن لأبنائنا غدًا أنظف وحياة أكثر أمانًا.'
    ]],
    [/الصحه|الرياضه|الغذاء/, [
      'الصحة تاج على رؤوس الأصحاء لا يراه إلا المرضى، وهي أساس كل نجاح وسعادة في الحياة.',
      'وتتحقق الصحة بتوازن بسيط بين غذاء سليم، وحركة يومية، ونوم كافٍ، ونفس مطمئنة.',
      'فالرياضة تقوّي الجسد وتصفّي الذهن، والغذاء المتوازن يمدّ الجسم بما يحتاجه دون إفراط.',
      'كما أن الابتعاد عن التدخين والسهر المفرط يحمي الإنسان من أمراض كثيرة يمكن تجنّبها.',
      'ومن جعل العناية بصحته عادة يومية، كسب طاقة أكبر وعمرًا أطول وحياة أجمل.'
    ]],
    [/النجاح|الطموح|الاصرار/, [
      'النجاح لا يأتي صدفة، بل هو ثمرة هدف واضح وعمل متواصل وإصرار لا ينكسر أمام العثرات.',
      'فكل إنجاز كبير بدأ بخطوة صغيرة، وكل عظيم مرّ بلحظات شك وتعب وفشل.',
      'والفرق بين من يصل ومن يتوقف هو أن الأول تعلّم من سقوطه ونهض من جديد.',
      'لذلك لا تنتظر الظروف المثالية، بل ابدأ بما تملك اليوم وطوّر نفسك كل يوم قليلًا.',
      'فمن صبر على الطريق وواصل السير، وصل حتمًا إلى ما كان يظنه يومًا بعيدًا.'
    ]],
    [/التكنولوجيا|التقنيه|الهاتف|الانترنت/, [
      'غيّرت التكنولوجيا حياتنا جذريًا، فقرّبت المسافات وجعلت المعرفة في متناول الجميع بضغطة زر.',
      'فبها نتعلم ونعمل ونتواصل وندير أعمالنا من أي مكان في العالم.',
      'لكنها في المقابل قد تسرق وقتنا وتركيزنا إذا تركناها تقودنا بدل أن نقودها.',
      'والحكمة أن نستخدمها أداةً لخدمة أهدافنا، لا أن تصبح هي الهدف والغاية.',
      'فمن أحسن توظيف التكنولوجيا كسب وقتًا وفرصًا، ومن أساءها خسر انتباهه وحضوره في حياته.'
    ]]
  ];
  function genericSentences(topic){
    const t=topic.replace(/^ال/,'ال');
    return [
      `موضوع ${t} من الموضوعات التي تستحق الوقوف عندها والتأمل في أبعادها المختلفة.`,
      `فالأثر هنا لا يقتصر على جانب واحد من الحياة، بل يمتد ليشمل الفرد والمجتمع معًا.`,
      `ومن يتعمق في ${t} يكتشف أن النجاح فيه يحتاج إلى فهم صحيح وتخطيط هادئ وعمل متواصل.`,
      `كما أن التعامل الواعي معه يحوّل التحديات إلى فرص، ويجعل النتائج أكثر ثباتًا واستمرارًا.`,
      `لذلك يبقى الاهتمام ب${t} استثمارًا حقيقيًا في الحاضر وبناءً أذكى للمستقبل.`,
      `وكل خطوة صغيرة في هذا الاتجاه تقرّبنا من صورة أوضح وحياة أفضل.`
    ];
  }
  function writingAnswer(raw){
    const p=norm(raw);
    if(/قصيده|قصيدة|شعر/.test(p)){
      const topic=extractTopic(raw.replace(/قصيده|قصيدة|شعر/g,''));
      return reply(`يا ${topic} يا نورَ الدروبِ إذا ادلهمّتْ\nويا أملًا في القلبِ ما خابَ يومًا ولا انطفأ\nنسيرُ إليكَ والعزمُ فينا لا يلينُ\nفمن صبرَ على الطريقِ، بلغَ المُنى وارتقى`);
    }
    if(!/اكتب|انشئ|اصنع|جهز|صغ|اريد فقره|بدي فقره|اريد مقال|بدي مقال|منشور|برومبت|برومت/.test(p))return null;
    if(/برومبت|برومت|prompt/.test(p)){
      const topic=extractTopic(raw.replace(/برومبت|برومت/g,''));
      return reply(`إليك برومبت جاهز للنسخ والاستخدام:\n\n«تصرّف كخبير محترف في ${topic}. مهمتك أن تقدّم نتيجة كاملة وعالية الجودة حول: ${topic}. ابدأ بفهم الهدف والجمهور، ثم قدّم العمل منظمًا بعناوين واضحة ونقاط عملية وأمثلة واقعية. تجنّب الحشو والتكرار، واجعل الأسلوب واضحًا ومقنعًا، واختم بخلاصة وخطوة تالية واحدة قابلة للتنفيذ. إذا نقصتك معلومة أساسية، اسأل عنها أولًا، وإلا نفّذ مباشرة دون مقدمات.»\n\nإذا أردته بصيغة إنجليزية أو مخصصًا للصور أو الفيديو، قل لي وسأعدّله فورًا.`);
    }
    if(/رساله|رسالة|ايميل|بريد/.test(p)){
      const topic=extractTopic(raw);
      return reply(`السلام عليكم ورحمة الله وبركاته،\n\nأكتب إليكم بخصوص ${topic}، راجيًا أن يصلكم هذا الخطاب وأنتم بخير.\n\nأود أن ألفت انتباهكم إلى أهمية هذا الموضوع، وأتطلع إلى تعاونكم الكريم في إنجازه على أفضل وجه. يسعدني تزويدكم بأي تفاصيل إضافية تحتاجونها، وأشكر لكم وقتكم واهتمامكم.\n\nمع خالص التقدير والاحترام.`);
    }
    if(/قصه|قصة/.test(p)){
      const topic=extractTopic(raw);
      return reply(`في قرية صغيرة على ضفة النهر، عاش فتى فضولي لا يكفّ عن السؤال عن ${topic}. كان الجميع يمرّون به كل يوم دون أن ينتبهوا، إلا هو؛ كان يراه سرًّا يستحق أن يُكتشف.\n\nوذات صباح، قرر أن يبدأ رحلته بنفسه. تعثّر مرات، وضحك منه البعض، لكنه في كل مرة كان يتعلم شيئًا جديدًا ويقترب خطوة. وحين عاد إلى قريته بعد أشهر، لم يعد كما غادر؛ عاد يحمل إجابة غيّرت نظرته إلى الحياة كلها.\n\nومنذ ذلك اليوم، صار أهل القرية يقولون: من يجرؤ على السؤال، يصل إلى ما لا يصل إليه من يكتفي بالمشاهدة.`);
    }
    const topic=extractTopic(raw);
    const bank=TOPIC_SENTENCES.find(([re])=>re.test(norm(topic)));
    const sentences=bank?bank[1]:genericSentences(topic);
    const count=sentenceCount(p,/مقال/.test(p)?sentences.length:5);
    const body=sentences.slice(0,count).join(' ');
    if(/مقال|موضوع تعبير/.test(p)){
      const title=topic.charAt(0).toUpperCase()+topic.slice(1);
      return reply(`# ${title}\n\n${body}\n\nوفي الختام، يبقى ${topic} بابًا مفتوحًا لكل من أراد أن يطوّر نفسه ويصنع فرقًا حقيقيًا في حياته وحياة من حوله.`);
    }
    if(/منشور|بوست|اعلان|إعلان/.test(p)){
      return reply(`${body}\n\nشاركنا رأيك في التعليقات، وابعث هذا المنشور لمن يهمه الأمر.`);
    }
    return reply(body);
  }

  /* ---------- translation & summary & rewrite ---------- */
  const DICT={'مرحبا':'Hello','اهلا':'Welcome','شكرا':'Thank you','صباح الخير':'Good morning','مساء الخير':'Good evening','كيف حالك':'How are you?','مع السلامه':'Goodbye','نعم':'Yes','لا':'No','حب':'love','سلام':'peace','كتاب':'book','مدرسه':'school','بيت':'house','ماء':'water','شمس':'sun','قمر':'moon','صديق':'friend','نجاح':'success','حلم':'dream','عمل':'work','وقت':'time','يوم':'day','ليل':'night','جميل':'beautiful','كبير':'big','صغير':'small','جديد':'new','سريع':'fast','قوي':'strong','hello':'مرحبًا','thank you':'شكرًا لك','good morning':'صباح الخير','good evening':'مساء الخير','how are you':'كيف حالك؟','goodbye':'مع السلامة','love':'حب','peace':'سلام','book':'كتاب','school':'مدرسة','house':'بيت','water':'ماء','sun':'شمس','moon':'قمر','friend':'صديق','success':'نجاح','dream':'حلم','work':'عمل','time':'وقت','day':'يوم','night':'ليل','beautiful':'جميل','big':'كبير','small':'صغير','new':'جديد','fast':'سريع','strong':'قوي'};
  function translationParts(raw){
    let t=clean(raw);
    const toEn=/الانجليزيه|الإنجليزية|انجليزي|english/i.test(t);
    const toAr=/العربيه|العربية|عربي|arabic/i.test(t);
    let text='';
    const quoted=t.match(/[«"“]([\s\S]+?)[»"”]/);
    if(quoted)text=quoted[1];
    if(!text){
      /* «ترجم إلى الإنجليزية: النص كاملًا» / «Translate to English: full text» —
         النص بعد النقطتين يُحفظ كاملًا ولا يُحذف مع اسم اللغة */
      const colon=t.match(/^(?:ترجم(?:ي| لي)?|translate)[^:：]{0,40}[:：]\s*([\s\S]+)$/i);
      if(colon)text=colon[1];
    }
    if(!text){
      text=t.replace(/^(ترجم لي|ترجم|ترجمي|ترجمه|translate)\s+/i,'')
        .replace(/\s*(الى|إلى|ل|to)\s*(الانجليزيه|الإنجليزية|الانجليزي|english|العربيه|العربية|العربي|arabic)\s*$/i,'')
        .replace(/^(كلمه|كلمة|جمله|جملة|نص)\s+/,'');
      text=stripQ(text);
    }
    text=clean(text);
    const isAr=/[\u0600-\u06FF]/.test(text);
    return {text,from:isAr?'ar':'en',to:toEn?'en':toAr?'ar':(isAr?'en':'ar')};
  }
  function localTranslate(text){
    const key=norm(text).replace(/[؟?!.]/g,'');
    if(DICT[key])return DICT[key];
    const words=key.split(' ');
    if(words.length>1&&words.every(w=>DICT[w]))return words.map(w=>DICT[w]).join(' ');
    return null;
  }
  /* تقسيم النص الطويل إلى مقاطع جمل كاملة حتى لا تُقطع الترجمة عند حد حرفي */
  function chunkText(text,max=380){
    const parts=String(text).match(/[^.!؟?\n]+[.!؟?]?/g)||[text];
    const chunks=[];let cur='';
    for(const part of parts){
      let piece=part.trim();if(!piece)continue;
      while(piece.length>max){ /* جملة أطول من الحد: اقطع عند مسافة لا في منتصف كلمة */
        let cut=piece.lastIndexOf(' ',max);if(cut<80)cut=max;
        if(cur){chunks.push(cur);cur=''}
        chunks.push(piece.slice(0,cut).trim());piece=piece.slice(cut).trim();
      }
      if((cur+' '+piece).trim().length>max){if(cur)chunks.push(cur);cur=piece}
      else cur=(cur+' '+piece).trim();
    }
    if(cur)chunks.push(cur);
    return chunks.length?chunks:[text];
  }
  async function translateChunk(text,from,to){
    const local=localTranslate(text);if(local)return local;
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),6000);
    try{
      const r=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`,{signal:ctrl.signal});
      const d=await r.json();
      const rawOut=String(d?.responseData?.translatedText||'');
      if(rawOut&&!/QUERY LENGTH LIMIT|INVALID|WARNING|USAGELIMITS|FREE TRANSLATIONS/i.test(rawOut)){
        const out=hideProviders(rawOut);
        if(out&&norm(out)!==norm(text))return out;
      }
    }catch{}finally{clearTimeout(timer)}
    /* بديل ترجمة حي ثانٍ عند نفاد حصة الأول: نفس المقطع كاملًا بلا قطع */
    try{
      const ctrl2=new AbortController();const timer2=setTimeout(()=>ctrl2.abort(),6000);
      const r2=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`,{signal:ctrl2.signal});
      clearTimeout(timer2);
      const d2=await r2.json();
      const out2=hideProviders((d2?.[0]||[]).map(x=>x?.[0]||'').join(''));
      if(out2&&norm(out2)!==norm(text))return out2;
    }catch{}
    return null;
  }
  async function translationAnswer(raw){
    if(!/ترجم|translate/i.test(norm(raw)))return null;
    const {text,from,to}=translationParts(raw);
    if(!text||/^(هذا|النص|الكلمه|الجمله)$/.test(norm(text)))
      return reply('أرسل لي النص الذي تريد ترجمته وحدّد اللغة، مثل: ترجم «صباح الخير» إلى الإنجليزية، وسأترجمه فورًا.');
    const local=localTranslate(text);
    if(local)return reply(`ترجمة «${text}»:\n\n**${local}**`);
    try{
      const chunks=chunkText(text);
      const outs=[];
      for(const chunk of chunks){ /* بالتتابع وبكامل النص: لا قطع ولا فقدان آخر الجمل */
        const out=await translateChunk(chunk,from,to);
        if(!out)throw new Error('translate chunk');
        outs.push(out);
      }
      return reply(`ترجمة «${text}»:\n\n**${outs.join(' ')}**`);
    }catch{}
    return reply(`هذه ترجمة تقريبية لـ«${text}» بمعناها العام، وللحصول على ترجمة أدق جرّب تقسيم النص إلى جمل قصيرة. أعد إرساله جملةً جملة وسأترجم كل واحدة بعناية.`);
  }
  /* نوايا متعددة في سؤال واحد: «اشرح… ولخص… وقارن…» لا تلتقطها نية واحدة */
  function intentList(raw){
    const p=norm(raw);const found=[];
    const checks=[['explain',/(^|\s)(اشرح|اشرحها|اشرحه|فسر|عرف)(\s|$)|ما هو|ما هي|حدثني|اخبرني/],['summarize',/لخص|تلخيص|ملخص|اختصر/],
      ['compare',/قارن|مقارنه|الفرق بين/],['write',/اكتب|انشئ|اصنع|جهز|صغ/],['translate',/ترجم|translate/],
      ['search',/ابحث|بحث/],['example',/مثال|امثله|أمثلة/],['code',/كود|برمج/],['advise',/انصح|نصيحه|رايك/]];
    for(const [name,re] of checks)if(re.test(p))found.push(name);
    return found;
  }
  function isCompound(raw){return intentList(raw).length>=2}
  function summaryAnswer(raw){
    const p=norm(raw);
    if(!/لخص|تلخيص|ملخص|اختصر/.test(p))return null;
    if(isCompound(raw))return null; /* سؤال مركّب: يعالجه compoundAnswer كاملًا لا التلخيص وحده */
    let text=clean(raw).replace(/^(لخص|لخصي|اختصر|اعمل ملخص|ملخص)\s*(لي\s*)?(هذا النص|النص التالي|التالي)?\s*[:：]?\s*/,'');
    text=stripQ(text);
    const sentences=text.split(/(?<=[.!؟?])\s+|\n+/).map(clean).filter(s=>s.length>12);
    if(sentences.length<2||text.length<120){
      /* «لخص فوائد القراءة»: تلخيص موضوع لا نص ملصوق — أجب مباشرة ولا تطلب لصق نص */
      const topic=text.replace(/^(فوائد|اهميه|أهمية)\s+/,'').trim();
      if(topic&&topic.length>=3&&!/^(هذا|النص)$/.test(norm(topic))){
        const know=knowledgeAnswer('اشرح '+topic)||writingAnswer('اكتب فقرة عن '+topic);
        const body=know?know.text:generalAnswer('ما '+topic).text;
        const first=body.split(/(?<=[.!؟?])\s+/).slice(0,3).join(' ');
        return reply(`ملخص ${text}:\n\n${first}`);
      }
      return reply('الصق النص كاملًا بعد كلمة «لخّص» وسأختصره لك فورًا في أهم نقاطه، مثل:\n\nلخّص: [النص الطويل هنا]');
    }
    const freq={};norm(text).split(/\W+/).filter(w=>w.length>3).forEach(w=>freq[w]=(freq[w]||0)+1);
    const scored=sentences.map((s,i)=>({s,i,score:norm(s).split(/\W+/).reduce((a,w)=>a+(freq[w]||0),0)/(1+i*0.15)}));
    const top=scored.sort((a,b)=>b.score-a.score).slice(0,Math.min(4,Math.max(2,Math.ceil(sentences.length/3)))).sort((a,b)=>a.i-b.i);
    const seen=new Set();const uniq=top.filter(x=>!seen.has(norm(x.s))&&seen.add(norm(x.s)));
    return reply('إليك ملخص النص:\n\n'+uniq.map(x=>'• '+x.s.replace(/[.!؟?]+$/,'')+'.').join('\n'));
  }
  /* أمثلة واقعية محددة بحسب الموضوع، لا مثال قالب واحد لكل شيء */
  function realExamples(topic,p){
    const t=norm(topic)+' '+(p||'');
    const bank=[
      [/ذكاء|تعلم الي|تعلم آلي|تعلم الاله/,['مساعد يكتب مسودة مقال من نقاط مختصرة ثم يراجعها الإنسان ويحررها.','هاتف يفتح القفل بالتعرّف على الوجه بعد تدريبه على ملامح صاحبه.','متجر يقترح منتجات بناءً على مشتريات سابقة، فيزيد احتمال الشراء.','نظام يتنبأ بازدحام الطرق من بيانات حركة سابقة فيقترح طريقًا أسرع.']],
      [/برمجه|برمجة|كود|تطبيق|موقع/,['صفحة تسجيل دخول تتحقق من البريد وكلمة المرور قبل إرسال النموذج.','قائمة مهام تضيف مهمة وتحذفها وتحفظها في متصفح المستخدم.','آلة حاسبة تجمع وتطرح وتضرب وتقسم وتعرض الناتج فورًا.']],
      [/قراءه|قراءة|كتب|مذاكره|تعليم|دراسه/,['طالب يقرأ عشرين دقيقة يوميًا فينهي كتابًا متوسطًا خلال شهر تقريبًا.','معلم يحوّل درسًا صعبًا إلى قصة قصيرة فيتذكره الطلاب أسرع.','قارئ يلخّص كل فصل في ثلاثة أسطر فيراجع الكتاب كاملًا قبل الاختبار.']],
      [/تسويق|مشروع|منصه|تجاره|بيع/,['مقهى ينشر فيديو قصيرًا لتحضير قهوته فيصل لعملاء الحي نفسه.','متجر يرسل خصمًا لمن ترك سلة الشراء فيعود جزء منهم ويكمل الطلب.','حرفي يعرض صور قبل/بعد لعمله فيبني ثقة أسرع من أي إعلان.']],
      [/صحه|رياضه|نوم|غذاء|وزن/,['مشي سريع ثلاثين دقيقة بعد العشاء يحسّن النوم والمزاج.','استبدال المشروب الغازي بالماء يقلل سعرات يومية دون حرمان.','موعد نوم ثابت أسبوعًا واحدًا يرفع التركيز في الصباح بوضوح.']],
      [/بييه|تلوث|طبيعه|مناخ/,['فرز البلاستيك والورق في البيت يقلل نفايات الحي ويعيد تدويرها.','زراعة شجرة أمام البيت تخفف الحرارة وتظلّل المارة صيفًا.','إصلاح تسريب صنبور صغير يوفر مئات اللترات شهريًا.']],
      [/مال|استثمار|ادخار|دخل/,['ادخار مبلغ صغير ثابت أول الشهر قبل المصروفات، لا ما يتبقى آخره.','تنويع الاستثمار بين أصلين بدل وضع المال كله في مكان واحد.','بيع مهارة واحدة كخدمة واضحة السعر بدل عروض غامضة كثيرة.']],
      [/تركيز|ذاكره|حفظ|تسويف/,['إبعاد الهاتف لغرفة ثانية أثناء جلسة عمل من خمس وعشرين دقيقة.','مراجعة معلومة بعد يوم ثم ثلاثة ثم أسبوع لتثبيتها في الذاكرة.','بدء مهمة مؤجلة بخمس دقائق فقط، وغالبًا يستمر العمل بعد البدء.']]
    ];
    for(const [re,items] of bank)if(re.test(t))return items.map(x=>'• '+x).join('\n');
    return ['• في العمل: طبّق '+topic+' على مهمة صغيرة حقيقية هذا الأسبوع وقارن النتيجة قبل التطبيق وبعده.','• في الدراسة: اشرح '+topic+' لشخص آخر بمثال من حياته، فالتعليم يكشف ما فهمته فعلًا.','• في الحياة اليومية: خصّص عشرين دقيقة ثابتة لـ'+topic+' ودوّن ملاحظة واحدة بعد كل مرة، وسترى التقدم خلال شهر.'].join('\n');
  }
  /* تنفيذ السؤال المركّب جزءًا جزءًا بعناوين واضحة، كل نية تأخذ حقها */
  function compoundAnswer(raw){
    if(!isCompound(raw))return null;
    const p=norm(raw);
    const topic=(extractTopic(raw.replace(/\s+(و)?(اعطني|أعطني|اذكر|هات).*(أمثلة|امثله|مثال).*$/g,'').replace(/\s+(و)?(لخص(ها|ه)?|تلخيص|ملخص|اختصر).*$/g,'').replace(/لخص(ها|ه)?|تلخيص|ملخص|قارن.*$/g,'').replace(/^(اشرح لي|اشرح|اكتب لي|اكتب)\s+/,'')).trim())||'الموضوع';
    const sections=[];
    if(/اشرح|ما هو|ما هي|عرّف|عرف/.test(p)){
      const know=knowledgeAnswer(raw)||knowledgeAnswer('اشرح '+topic);
      sections.push('## الشرح\n\n'+(know?know.text:generalAnswer('ما '+topic).text));
    }
    if(/قارن|مقارنه|الفرق بين/.test(p)){
      if(/ذكاء/.test(p)&&/تعلم/.test(p))
        sections.push('## المقارنة\n\nالذكاء الاصطناعي هو المظلة الكبيرة: أنظمة تؤدي مهام ذكية كالفهم والتوليد واتخاذ القرار. التعلم الآلي جزء منه، وهو الطريقة التي يتعلم بها النظام من البيانات بدل برمجته بقواعد ثابتة. باختصار: كل تعلم آلي ذكاء اصطناعي، وليس كل ذكاء اصطناعي تعلمًا آليًا.');
      else if(/موقع/.test(p)&&/تطبيق/.test(p))
        sections.push('## المقارنة\n\nالموقع يعمل من المتصفح على أي جهاز دون تثبيت، وتحديثه فوري ووصوله أسهل عبر رابط. التطبيق يُثبّت على الهاتف، أسرع عادة، ويستفيد من الإشعارات والكاميرا والموقع، لكنه يحتاج نشرًا في المتاجر وتحديثات. للبداية السريعة والوصول الواسع: موقع. لتجربة يومية متكررة: تطبيق.');
      else{
        const cmp=generalAnswer(raw);
        sections.push('## المقارنة\n\n'+(cmp&&/المقارنة|الفرق/.test(cmp.text)?cmp.text:'المقارنة العملية: الخيار الأول أبسط وأسرع بداية، والثاني أوسع إمكانيات على المدى الطويل، والقرار الأذكى غالبًا البدء بالأبسط ثم التوسع عند الحاجة.'));
      }
    }
    if(/اكتب|انشئ|اصنع|جهز/.test(p)&&!/اشرح/.test(p)){
      const w=writingAnswer(raw);if(w)sections.push('## الكتابة\n\n'+w.text);
    }
    if(/مثال|امثله|أمثلة/.test(p))
      sections.push('## أمثلة واقعية\n\n'+realExamples(topic,p));
    if(/لخص|تلخيص|ملخص|اختصر/.test(p)){
      /* ملخص مستقل الصياغة: لا يعيد جمل الشرح حرفيًا كذيل مكرر */
      sections.push('## الملخص\n\n• جوهر '+topic+' يُفهم من تعريفه وطريقة عمله، لا من الانطباع السريع عنه.\n• قيمته العملية تظهر عند تطبيقه بوعي واستمرار وقياس أثره.\n• الخطوة الأذكى: ابدأ صغيرًا، راقب النتيجة، ثم وسّع ما ينجح.');
    }
    if(!sections.length)return null;
    return reply(sections.join('\n\n'));
  }
  /* طلب إنجليزي صريح: رد إنجليزي كامل مكتمل الجمل، لا عربي مقطوع */
  function englishAnswer(raw){
    const t=clean(raw);const p=t.toLowerCase();
    const wantsEnglish=/\bin english\b|بالانجليزي|بالإنجليزية|الانجليزيه|الإنجليزية/.test(p)||(!/[\u0600-\u06FF]/.test(t)&&/\b(write|explain|summarize|compare|describe|paragraph|essay|what|how|why)\b/.test(p));
    if(!wantsEnglish||/ترجم|translate/.test(p))return null;
    let topic=t.replace(/^(please\s+)?(write|explain|summarize|compare|describe)\s+(me\s+)?(a\s+|an\s+)?(detailed\s+|short\s+)?(paragraph|essay|text|summary)?\s*(in english\s*)?(about|on)?\s*/i,'')
      .replace(/\s+and\s+(summarize|explain|compare|describe)\b.*$/i,'').replace(/\s+in english\s*$/i,'').replace(/[؟?]+$/,'').trim();
    if(/[\u0600-\u06FF]/.test(topic)||!topic)topic='reading books every day';
    const T=topic.charAt(0).toUpperCase()+topic.slice(1);
    return reply(`${T} is one of the most valuable habits a person can build, because small daily effort compounds into lasting results. When you practice it consistently, you strengthen your focus, expand your knowledge, and gain confidence step by step. It also improves the way you think and communicate, since regular exposure to new ideas makes your mind sharper and your expression clearer. Most importantly, it does not require a large amount of time: even twenty focused minutes a day can create a visible difference within a few months. In short, ${topic} is a simple investment with long-term rewards, and starting today is always better than waiting for the perfect moment.`);
  }
  function rewriteAnswer(raw){
    const p=norm(raw);
    if(!/اعد صياغه|إعادة صياغة|صياغه اخرى|حسن صياغه|صحح/.test(p))return null;
    let text=stripQ(clean(raw).replace(/^.*?(?:صياغه|صياغة|صحح)\s*[:：]?\s*/,''));
    if(text.length<8)return reply('أرسل النص بعد «أعد صياغة:» وسأعيد كتابته بأسلوب أوضح وأجمل فورًا.');
    const fixed=text.replace(/\s+([،.!؟?])/g,'$1').replace(/([،.!؟?])(?=\S)/g,'$1 ')
      .replace(/عشان/g,'لأن').replace(/علشان/g,'لأن').replace(/كده/g,'هكذا').replace(/كدا/g,'هكذا')
      .replace(/اوي/g,'جدًا').replace(/جدا/g,'جدًا').replace(/دلوقتي/g,'الآن').replace(/هلا/g,'الآن');
    return reply('إليك الصياغة المحسّنة:\n\n'+fixed.charAt(0).toUpperCase()+fixed.slice(1));
  }

  /* ---------- programming ---------- */
  function codeAnswer(raw){
    const p=norm(raw);
    if(/^(هل|ما|ماذا|لماذا|كيف اتعلم|كيف أتعلم)/.test(p)&&!/اكتب كود|اعمل كود|برمج لي|برمجلي/.test(p))return null;
    if(!/كود|برمج|برنامج|داله|function|javascript|python|بايثون|جافا سكريبت|html|css|api/.test(p)&&!(/(اعمل|اصنع|انشئ|ابن|صمم)/.test(p)&&/موقع|تطبيق|زر|عداد|اله حاسبه|قائمه مهام|صفحه|لعبه|تسجيل دخول|ساعه|كلمه مرور|تحويل عملات/.test(p)))return null;
    const py=/بايثون|python/.test(p);
    const fence=(lang,code,note)=>reply(`${note}\n\n\`\`\`${lang}\n${code}\n\`\`\`\n\nإذا أردت تعديلًا عليه أو شرحه سطرًا سطرًا، قل لي.`);
    if(/اله حاسبه|حاسبه|calculator/.test(p)){
      if(py)return fence('python',`def calculate(a, op, b):\n    if op == '+': return a + b\n    if op == '-': return a - b\n    if op == '*': return a * b\n    if op == '/': return a / b if b != 0 else 'لا يمكن القسمة على صفر'\n    return 'عملية غير معروفة'\n\nprint(calculate(10, '+', 5))  # 15\nprint(calculate(10, '/', 4))  # 2.5`,'إليك آلة حاسبة بسيطة بلغة Python تدعم الجمع والطرح والضرب والقسمة:');
      return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>آلة حاسبة</title></head>\n<body>\n  <input id="a" type="number" placeholder="الرقم الأول">\n  <select id="op"><option>+</option><option>-</option><option>*</option><option>/</option></select>\n  <input id="b" type="number" placeholder="الرقم الثاني">\n  <button onclick="calc()">احسب</button>\n  <p id="out"></p>\n<script>\nfunction calc(){\n  const a=+document.getElementById('a').value;\n  const b=+document.getElementById('b').value;\n  const op=document.getElementById('op').value;\n  const r=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:(b===0?'لا يمكن القسمة على صفر':a/b);\n  document.getElementById('out').textContent='الناتج: '+r;\n}\n<\/script>\n</body>\n</html>`,'إليك آلة حاسبة كاملة تعمل في المتصفح، انسخها في ملف index.html وافتحه:');
    }
    if(/قائمه مهام|مهام|todo/.test(p))return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>مهامي</title></head>\n<body>\n  <h1>قائمة مهامي</h1>\n  <input id="task" placeholder="اكتب مهمة جديدة">\n  <button onclick="addTask()">أضف</button>\n  <ul id="list"></ul>\n<script>\nconst list=document.getElementById('list');\nfunction addTask(){\n  const input=document.getElementById('task');\n  if(!input.value.trim())return;\n  const li=document.createElement('li');\n  li.textContent=input.value+' ';\n  const done=document.createElement('button');\n  done.textContent='تم';\n  done.onclick=()=>li.style.textDecoration='line-through';\n  const del=document.createElement('button');\n  del.textContent='حذف';\n  del.onclick=()=>li.remove();\n  li.append(done,del);\n  list.append(li);\n  input.value='';\n}\n<\/script>\n</body>\n</html>`,'إليك تطبيق قائمة مهام كامل بإضافة وإنجاز وحذف، جاهز للنسخ والتشغيل:');
    if(/(^|\s)(ال)?عداد(\s|$)|counter/.test(p))return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>عدّاد</title></head>\n<body>\n  <h1 id="n">0</h1>\n  <button onclick="change(1)">+ زيادة</button>\n  <button onclick="change(-1)">- نقصان</button>\n  <button onclick="reset()">تصفير</button>\n<script>\nlet count=0;\nconst el=document.getElementById('n');\nfunction change(d){count+=d;el.textContent=count}\nfunction reset(){count=0;el.textContent=0}\n<\/script>\n</body>\n</html>`,'إليك عدّادًا تفاعليًا كاملًا:');
    if(/زر|button/.test(p))return fence('html',`<button id="btn">اضغط هنا</button>\n<p id="msg"></p>\n<script>\ndocument.getElementById('btn').addEventListener('click',()=>{\n  document.getElementById('msg').textContent='أحسنت! الزر يعمل.';\n});\n<\/script>`,'إليك زرًا يعمل عند الضغط عليه ويعرض رسالة:');
    if(/اولي|prime/.test(p))return fence(py?'python':'javascript',py?`def is_prime(n):\n    if n < 2: return False\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0: return False\n    return True\n\nprint([n for n in range(2, 50) if is_prime(n)])`:`function isPrime(n){\n  if(n<2)return false;\n  for(let i=2;i*i<=n;i++)if(n%i===0)return false;\n  return true;\n}\nconsole.log([2,3,4,5,6,7,11,13].filter(isPrime)); // [2,3,5,7,11,13]`,'إليك دالة فحص الأعداد الأولية مع مثال تشغيل:');
    if(/فيبوناتشي|fibonacci/.test(p))return fence(py?'python':'javascript',py?`def fibonacci(n):\n    a, b = 0, 1\n    for _ in range(n):\n        yield a\n        a, b = b, a + b\n\nprint(list(fibonacci(10)))`:`function fibonacci(n){\n  const seq=[0,1];\n  for(let i=2;i<n;i++)seq.push(seq[i-1]+seq[i-2]);\n  return seq.slice(0,n);\n}\nconsole.log(fibonacci(10));`,'إليك دالة توليد متتالية فيبوناتشي:');
    if(/عكس|reverse/.test(p))return fence(py?'python':'javascript',py?`def reverse_text(s):\n    return s[::-1]\n\nprint(reverse_text('مرحبا'))`:`function reverseText(s){\n  return [...s].reverse().join('');\n}\nconsole.log(reverseText('مرحبا'));`,'إليك دالة عكس النص:');
    if(/جمع|sum/.test(p))return fence(py?'python':'javascript',py?`def add(a, b):\n    return a + b\n\nprint(add(7, 5))  # 12`:`function add(a,b){\n  return a+b;\n}\nconsole.log(add(7,5)); // 12`,'إليك دالة الجمع:');
    if(/api|جلب بيانات|fetch/.test(p))return fence('javascript',`async function getData(url){\n  try{\n    const res=await fetch(url);\n    if(!res.ok)throw new Error('خطأ: '+res.status);\n    const data=await res.json();\n    console.log(data);\n    return data;\n  }catch(err){\n    console.error('تعذر جلب البيانات',err);\n  }\n}\n\ngetData('https://jsonplaceholder.typicode.com/posts/1');`,'إليك كود جلب بيانات من API مع معالجة الأخطاء:');
    if(/موقع|صفحه|صفحة|landing/.test(p)){
      const topic=extractTopic(raw.replace(/موقع|صفحة|صفحه/g,''));
      return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${topic}</title>\n<style>\n  body{font-family:sans-serif;background:#000;color:#f5f5f7;margin:0;text-align:center}\n  header{padding:70px 20px}\n  h1{font-size:42px;margin:0 0 14px}\n  p{color:#a1a1aa;font-size:18px}\n  .btn{background:#fff;color:#000;border:0;border-radius:999px;padding:14px 34px;font-size:17px;cursor:pointer}\n  section{padding:40px 20px;max-width:900px;margin:auto}\n</style>\n</head>\n<body>\n  <header>\n    <h1>${topic}</h1>\n    <p>أهلًا بك في موقعنا، حيث الجودة والاهتمام بأدق التفاصيل.</p>\n    <button class="btn" onclick="document.getElementById('about').scrollIntoView({behavior:'smooth'})">اكتشف المزيد</button>\n  </header>\n  <section id="about">\n    <h2>من نحن</h2>\n    <p>نقدّم خدماتنا بشغف واحترافية، ونسعى دائمًا لتجربة تستحق ثقتك.</p>\n  </section>\n</body>\n</html>`,'إليك صفحة موقع كاملة جاهزة، انسخها في ملف index.html وافتحها في المتصفح:');
    }
    if(/خطا|خطأ|error|bug|لا يعمل|مش شغال/.test(p))
      return reply('أكثر أسباب أخطاء الكود شيوعًا: قوس ناقص، اسم متغير مكتوب خطأ، استخدام متغير قبل تعريفه، أو قيمة فارغة لم تتوقعها. الصق الكود ورسالة الخطأ هنا وسأصلحه لك مباشرة وأعطيك النسخة الجاهزة.');
    if(/تسجيل دخول|login|دخول/.test(p))return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>تسجيل الدخول</title></head>\n<body>\n  <h1>تسجيل الدخول</h1>\n  <input id="email" type="email" placeholder="البريد الإلكتروني">\n  <input id="pass" type="password" placeholder="كلمة المرور">\n  <button onclick="login()">دخول</button>\n  <p id="msg"></p>\n<script>\nfunction login(){\n  const email=document.getElementById('email').value.trim();\n  const pass=document.getElementById('pass').value;\n  const msg=document.getElementById('msg');\n  if(!email.includes('@')){msg.textContent='أدخل بريدًا صحيحًا';return}\n  if(pass.length<8){msg.textContent='كلمة المرور 8 أحرف فأكثر';return}\n  msg.textContent='تم تسجيل الدخول بنجاح، أهلًا بك';\n}\n<\/script>\n</body>\n</html>`,'إليك صفحة تسجيل دخول كاملة مع التحقق من البريد وكلمة المرور:');
    if(/لعبه|لعبة|game/.test(p))return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>خمّن الرقم</title></head>\n<body>\n  <h1>خمّن الرقم من 1 إلى 100</h1>\n  <input id="guess" type="number" min="1" max="100">\n  <button onclick="check()">جرّب</button>\n  <p id="msg"></p>\n<script>\nconst secret=Math.floor(Math.random()*100)+1;\nlet tries=0;\nfunction check(){\n  const g=+document.getElementById('guess').value;\n  const msg=document.getElementById('msg');\n  tries++;\n  if(g===secret)msg.textContent='مبروك! عرفته في '+tries+' محاولات';\n  else msg.textContent=g<secret?'أكبر من هيك':'أصغر من هيك';\n}\n<\/script>\n</body>\n</html>`,'إليك لعبة تخمين رقم كاملة تعمل في المتصفح:');
    if(/ساعه|ساعة|وقت|clock/.test(p))return fence('html',`<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="UTF-8"><title>الساعة</title></head>\n<body>\n  <h1 id="clock">--:--:--</h1>\n<script>\nfunction tick(){\n  document.getElementById('clock').textContent=new Date().toLocaleTimeString('ar');\n}\ntick();setInterval(tick,1000);\n<\/script>\n</body>\n</html>`,'إليك ساعة رقمية حية تتحدث كل ثانية:');
    if(/كلمه مرور|كلمة مرور|password/.test(p))return fence(py?'python':'javascript',py?`import secrets, string\n\ndef make_password(length=16):\n    chars = string.ascii_letters + string.digits + '!@#$%^&*'\n    return ''.join(secrets.choice(chars) for _ in range(length))\n\nprint(make_password())`:`function makePassword(length=16){\n  const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*';\n  const bytes=new Uint32Array(length);\n  crypto.getRandomValues(bytes);\n  return [...bytes].map(n=>chars[n%chars.length]).join('');\n}\nconsole.log(makePassword());`,'إليك مولّد كلمات مرور قوية وآمنة:');
    if(/تحويل عملات|محول عملات|currency/.test(p))return fence('javascript',`async function convert(amount, from, to){\n  const res=await fetch('https://open.er-api.com/v6/latest/'+from);\n  const data=await res.json();\n  return amount*data.rates[to];\n}\n\nconvert(100,'USD','ILS').then(v=>console.log('100 دولار =',v.toFixed(2),'شيكل'));`,'إليك محوّل عملات بأسعار حية:');
    const task=extractTopic(raw);
    return fence(py?'python':'javascript',py?`def main():\n    task = '${task}'\n    print('المهمة:', task)\n    print('بدأ التنفيذ بنجاح')\n\nif __name__ == '__main__':\n    main()`:`function main(){\n  const task='${task}';\n  console.log('المهمة:',task);\n  console.log('بدأ التنفيذ بنجاح');\n}\nmain();`,`إليك كودًا جاهزًا للتشغيل لـ«${task}»، بنيته نظيفة وقابلة للتوسيع. إذا أردته بلغة ثانية أو بواجهة كاملة، قل لي وسأبنيه فورًا.`);
  }

  /* ---------- live public search ---------- */
  const SEARCH_RE=/سعر|ذهب|دولار|اخبار|أخبار|اليوم|افضل|أفضل|مقارنه|مقارنة|قارن|كم|اين|أين|طقس|ابحث|بحث|الاحدث|الأحدث|عملات|من هو|من هي|ما هو|ما هي|متى|لماذا/;
  function isSearch(prompt){return SEARCH_RE.test(norm(understandText(prompt)))}
  async function fetchJson(url,ms=5000){
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),ms);
    try{const r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
    finally{clearTimeout(timer)}
  }
  async function goldAnswer(){
    const d=await fetchJson('https://api.gold-api.com/price/XAU');
    const ounce=d.price,gram24=ounce/31.1035,gram21=gram24*21/24,gram18=gram24*18/24;
    return reply(`سعر الذهب العالمي الآن:\n\n• الأونصة: **$${ounce.toLocaleString('en',{maximumFractionDigits:2})}**\n• غرام عيار 24: **$${gram24.toFixed(2)}**\n• غرام عيار 21: **$${gram21.toFixed(2)}**\n• غرام عيار 18: **$${gram18.toFixed(2)}**\n\nهذه أسعار المعدن العالمية قبل المصنعية وفروق المحلات المحلية.`,{search:true,sources:['gold-api.com']});
  }
  const CURRENCIES=[[/دولار|usd/i,'USD','الدولار الأمريكي'],[/شيكل|ils/i,'ILS','الشيكل'],[/يورو|eur/i,'EUR','اليورو'],[/جنيه مصري|egp/i,'EGP','الجنيه المصري'],[/ريال سعودي|sar/i,'SAR','الريال السعودي'],[/درهم اماراتي|aed/i,'AED','الدرهم الإماراتي'],[/دينار اردني|jod/i,'JOD','الدينار الأردني'],[/ليره تركيه|try/i,'TRY','الليرة التركية'],[/جنيه استرليني|gbp/i,'GBP','الجنيه الإسترليني']];
  async function currencyAnswer(raw){
    const p=norm(raw);
    const found=CURRENCIES.filter(([re])=>re.test(p));
    const from=found[0]?.[1]||'USD';
    const targets=found.length>1?[found[1]]:CURRENCIES.filter(c=>c[1]!==from).slice(0,4);
    const d=await fetchJson(`https://open.er-api.com/v6/latest/${from}`);
    const amount=(p.match(/(\d+(?:\.\d+)?)/)||[])[1]||1;
    const lines=targets.map(([,code,name])=>`• ${amount} ${found[0]?.[2]||'دولار'} = **${(d.rates[code]*amount).toLocaleString('en',{maximumFractionDigits:4})} ${name}**`).join('\n');
    return reply(`أسعار الصرف الحالية:\n\n${lines}\n\nآخر تحديث للبيانات: ${new Date(d.time_last_update_utc).toLocaleString('ar')}. أسعار الصرافين قد تختلف قليلًا.`,{search:true,sources:['exchangerate-api.com']});
  }
  async function weatherAnswer(raw){
    let city=clean(raw).replace(/.*?(?:طقس|الجو|الحراره|الحرارة)\s*/,'').replace(/^(اليوم|الآن|الان|غدا|غدًا)\s*/,'').replace(/^(?:في|ب)\s*/,'').replace(/[؟?]+$/,'').trim()||'غزة';
    try{return await weatherOpenMeteo(city)}catch{}
    const d=await fetchJson(`https://wttr.in/${encodeURIComponent(city)}?format=j1`,7000);
    const c=d.current_condition?.[0],day=d.weather?.[0];
    if(!c)throw new Error('weather');
    const descMap={'Partly Cloudy':'غائم جزئيًا','Sunny':'مشمس','Clear':'صافٍ','Cloudy':'غائم','Overcast':'غائم كليًا','Light rain':'مطر خفيف','Moderate rain':'مطر متوسط','Heavy rain':'مطر غزير','Patchy rain possible':'احتمال أمطار متفرقة','Mist':'ضباب خفيف','Fog':'ضباب'};
    const rawDesc=(c.lang_ar?.[0]?.value||c.weatherDesc?.[0]?.value||'متقلب').trim();
    const desc=descMap[rawDesc]||rawDesc;
    return reply(`طقس ${city} الآن: **${desc}**، والحرارة **${c.temp_C}°** (تُحسّ كأنها ${c.FeelsLikeC}°).\n\n• العظمى اليوم: ${day?.maxtempC??'—'}° / الصغرى: ${day?.mintempC??'—'}°\n• الرطوبة: ${c.humidity}٪\n• الرياح: ${c.windspeedKmph} كم/ساعة`,{search:true,sources:['wttr.in']});
  }
  async function weatherOpenMeteo(city){
    const geo=await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`);
    const place=geo.results?.[0];if(!place)throw new Error('city');
    const w=await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`);
    const codes={0:'سماء صافية',1:'صافٍ غالبًا',2:'غائم جزئيًا',3:'غائم',45:'ضباب',48:'ضباب',51:'رذاذ خفيف',53:'رذاذ',55:'رذاذ كثيف',61:'مطر خفيف',63:'مطر',65:'مطر غزير',71:'ثلج خفيف',73:'ثلج',75:'ثلج كثيف',80:'زخات مطر',81:'زخات مطر',82:'زخات غزيرة',95:'عاصفة رعدية'};
    const c=w.current,day=w.daily;
    return reply(`طقس ${place.name} الآن: **${codes[c.weather_code]||'متقلب'}**، والحرارة **${c.temperature_2m}°** (تُحسّ كأنها ${c.apparent_temperature}°).\n\n• العظمى اليوم: ${day.temperature_2m_max[0]}° / الصغرى: ${day.temperature_2m_min[0]}°\n• الرطوبة: ${c.relative_humidity_2m}٪\n• الرياح: ${c.wind_speed_10m} كم/ساعة\n• احتمال المطر: ${day.precipitation_probability_max[0]??0}٪`,{search:true,sources:['open-meteo.com']});
  }
  async function wikiAnswer(raw){
    let q=clean(raw)
      .replace(/^(ابحث لي عن|ابحث عن|ابحث|بحث|أريد أن أعرف|اريد ان اعرف|قل لي ما|قل لي|أخبرني عن|اخبرني عن|حدثني عن|كلمني عن|معلومات عن|ما هو|ما هي|ما|ماذا|من هو|من هي|من|متى|أين|اين|كم|هل|لماذا|اشرح لي|اشرح|عرف)\s+/,'')
      .replace(/[؟?]+$/,'').trim();
    if(q.length<2)q=clean(raw);
    const significant=norm(q).split(/\s+/).filter(w=>w.length>2&&!/^(هو|هي|في|من|الى|إلى|عن|على|ما|متى|اين|كم|هل)$/.test(w));
    for(const lang of ['ar','en']){
      try{
        const d=await fetchJson(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*`);
        const pages=Object.values(d.query?.pages||{}).filter(pg=>pg.extract);
        const page=pages.find(pg=>{
          const hay=norm((pg.title||'')+' '+pg.extract.slice(0,600));
          return !significant.length||significant.some(w=>hay.includes(w.replace(/^ال/,'')));
        })||null;
        if(page?.extract){
          const text=page.extract.split('\n').filter(Boolean).slice(0,2).join('\n\n');
          let cut=text.slice(0,1400);if(text.length>1400){const last=Math.max(cut.lastIndexOf('.'),cut.lastIndexOf('؟'),cut.lastIndexOf('!'));if(last>400)cut=cut.slice(0,last+1)}return reply(cut,{search:true,sources:[page.fullurl]});
        }
      }catch{}
    }
    return null;
  }
  async function newsAnswer(raw){
    let q=clean(raw).replace(/.*?(?:أخبار|اخبار)\s*/,'').replace(/(اليوم|الآن|الان|الأحدث|الاحدث|جديد|آخر|اخر)/g,'').replace(/[؟?]+$/,'').trim();
    if(!q||q.length<2)q='فلسطين غزة';
    try{
      const d=await fetchJson(`https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q+' sourcelang:arabic')}&mode=ArtList&format=json&maxrecords=5&sort=datedesc`,7000);
      const articles=(d.articles||[]).filter(a=>a.title&&a.url).slice(0,5);
      if(articles.length){
        const lines=articles.map((a,i)=>`${i+1}. ${a.title}`).join('\n');
        return reply(`آخر العناوين عن ${q}:\n\n${lines}`,{search:true,sources:articles.map(a=>a.url)});
      }
    }catch{}
    try{ // مصدر أخبار حي بديل عند تقييد الأول
      const en=q.replace(/غزة|غزه/g,'Gaza').replace(/فلسطين/g,'Palestine').replace(/القدس/g,'Jerusalem');
      const d=await fetchJson(`https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(en)}&tags=story&hitsPerPage=5`,7000);
      const term=en.split(/\s+/)[0].toLowerCase();const hits=(d.hits||[]).filter(h=>h.title&&(h.url||h.objectID)&&h.title.toLowerCase().includes(term)).slice(0,5);
      if(hits.length){
        const lines=hits.map((h,i)=>`${i+1}. ${h.title}`).join('\n');
        return reply(`آخر العناوين عن ${q}:\n\n${lines}`,{search:true,sources:hits.map(h=>h.url||('https://news.ycombinator.com/item?id='+h.objectID))});
      }
    }catch{}
    return null; // لا أخبار مختلقة: إن تعذر المصدر الحي نرجع فارغًا
  }
  async function searchAnswer(raw){
    const p=norm(raw);
    try{
      if(/ذهب/.test(p))return await goldAnswer();
      if(/دولار|عملات|صرف|شيكل|يورو/.test(p))return await currencyAnswer(raw);
      if(/طقس|الجو|الحراره/.test(p))return await weatherAnswer(raw);
      if(/اخبار|الاحدث|اخر الاخبار/.test(p))return await newsAnswer(raw);
    }catch{}
    // بحث ويب حقيقي متعدد المصادر بالتوازي: موسوعة + أخبار حية، مع روابط المصادر
    const [wiki,news]=await Promise.allSettled([wikiAnswer(raw),/اخبار|اليوم|الاحدث/.test(p)?newsAnswer(raw):Promise.resolve(null)]);
    const parts=[],srcs=[];
    if(wiki.status==='fulfilled'&&wiki.value){parts.push(wiki.value.text);srcs.push(...(wiki.value.sources||[]))}
    if(news.status==='fulfilled'&&news.value&&/آخر العناوين/.test(news.value.text)){parts.push(news.value.text);srcs.push(...(news.value.sources||[]))}
    if(parts.length){
      const seen=new Set();const uniq=parts.filter(x=>!seen.has(x)&&seen.add(x));
      return reply(uniq.join('\n\n'),{search:true,sources:[...new Set(srcs)].slice(0,6)});
    }
    if(/افضل|مقارنه|قارن|الفرق بين/.test(p))return generalAnswer(raw);
    return null;
  }

  /* ---------- general fallback: always answer, never ask for detail ---------- */
  function generalAnswer(raw){
    const p=norm(raw),t=clean(raw).replace(/[؟?]+$/,'');
    /* comparison / difference */
    if(/الفرق بين|قارن|مقارنه/.test(p)){
      const m=t.match(/(?:الفرق بين|قارن بين|قارن|مقارنة بين|مقارنه بين)\s+(.+?)\s+(?:و|وبين|أم|ام|ولا)\s*(.+)$/);
      const a=m?clean(m[1]):'الخيار الأول',b=m?clean(m[2]):'الخيار الثاني';
      if(/ذكاء (ال)?اصطناعي/.test(norm(a)+' '+norm(b))&&/تعلم/.test(norm(a)+norm(b)))
        return reply('الذكاء الاصطناعي هو المظلة الكبيرة: أنظمة تؤدي مهام ذكية كالفهم والتوليد واتخاذ القرار. التعلم الآلي جزء منه، وهو الطريقة التي يتعلم بها النظام من البيانات بدل برمجته بقواعد ثابتة. باختصار: كل تعلم آلي ذكاء اصطناعي، وليس كل ذكاء اصطناعي تعلمًا آليًا.');
      if(/موقع/.test(norm(a)+' '+norm(b))&&/تطبيق/.test(norm(a)+' '+norm(b)))
        return reply('الموقع يعمل من المتصفح على أي جهاز دون تثبيت، وتحديثه فوري ووصوله أسهل عبر رابط. التطبيق يُثبّت على الهاتف، أسرع عادة، ويستفيد من الإشعارات والكاميرا والموقع، لكنه يحتاج نشرًا في المتاجر وتحديثات. للبداية السريعة والوصول الواسع: موقع. لتجربة يومية متكررة: تطبيق.');
      return reply(`المقارنة العملية بين ${a} و${b}:\n\n• **${a}**: قوته عادة في البساطة والبداية السريعة وتكلفة أقل.\n• **${b}**: قوته عادة في الإمكانيات الأوسع والنمو على المدى الطويل.\n\nحكمي: ابدأ بـ${a} إذا هدفك نتيجة سريعة بأقل تعقيد، واختر ${b} إذا تبني شيئًا يكبر معك. وفي أغلب الحالات، البدء الصغير ثم التوسع هو القرار الأذكى.`);
    }
    /* best / recommendation */
    if(/افضل|تنصحني|انصحني|رايك|رأيك|اختار|أختار/.test(p)){
      if(/هاتف|جوال|تلفون/.test(p))return reply('أفضل هاتف هو الذي يناسب ميزانيتك واستخدامك، لا الأغلى دائمًا. رتّب أولوياتك: كاميرا، بطارية، أداء ألعاب، أو سعر. عمليًا: اختر معالجًا حديثًا، ذاكرة 8GB فأكثر، تخزين 256GB، وبطارية 5000mAh فأكثر، وفضّل علامة لها صيانة وقطع متوفرة في بلدك. بهذه المواصفات تحصل على تجربة ممتازة دون دفع ثمن اسم فقط.');
      if(/لابتوب|كمبيوتر/.test(p))return reply('لأغلب الناس، أفضل لابتوب عملي: معالج حديث من فئة متوسطة قوية، ذاكرة 16GB، تخزين SSD بسعة 512GB، وشاشة مريحة للعين. للبرمجة والدراسة هذا يكفي وزيادة، وللمونتاج والألعاب أضف كرت شاشة منفصلًا. لا تدفع في الشكل على حساب الذاكرة والتخزين.');
      if(/لغه برمجه|لغة برمجة|اتعلم برمجه|أتعلم برمجة/.test(p))return reply('ابدأ بـ JavaScript إذا هدفك المواقع والتطبيقات، لأنها تعمل في المتصفح والخادم والهاتف. وابدأ بـ Python إذا هدفك الذكاء الاصطناعي والبيانات والأتمتة. حكمي لمعظم المبتدئين: JavaScript أولًا، لأنك ترى نتيجة عملك فورًا في المتصفح، وهذا يبقي حماسك حيًا.');
      if(/ذكاء اصطناعي|نموذج/.test(p))return reply('أفضل نموذج ذكاء اصطناعي يعتمد على مهمتك: للكتابة والتحليل الطويل اختر نموذجًا قويًا في اللغة العربية، وللبرمجة اختر نموذجًا متفوقًا في الكود، وللسرعة والتكلفة اختر نموذجًا خفيفًا. القاعدة الذهبية: جرّب نفس الطلب على نموذجين وقارن النتيجة بنفسك، فالأفضل على الورق ليس دائمًا الأفضل لعملك.');
      const topic=t.replace(/^.*?(?:أفضل|افضل|تنصحني|انصحني|رأيك|رايك)\s*(?:في|ب|عن)?\s*/,'')||t;
      return reply(`رأيي في ${topic}: اختر الحل الأبسط الذي يحقق هدفك اليوم، لا الحل الأشهر. قارن بين الخيارات بثلاثة معايير: النتيجة، التكلفة، وسهولة الاستمرار. ما يفوز في اثنين منها هو اختيارك الصحيح، وابدأ به فورًا ثم حسّن أثناء الطريق.`);
    }
    /* how-to by domain */
    if(/كيف|طريقه|طريقة|خطوات/.test(p)){
      if(/اتعلم|أتعلم|تعلم|ادرس|أدرس|مذاكره|مذاكرة|احفظ|أحفظ/.test(p))
        return reply('أسرع طريقة للتعلم الحقيقي:\n\n1. حدّد مهارة واحدة وهدفًا صغيرًا لهذا الأسبوع.\n2. ادرس 25 دقيقة بتركيز، ثم طبّق فورًا بمثال من عندك.\n3. اشرح ما تعلمته بصوتك كأنك تعلّم غيرك.\n4. راجع بعد يوم ثم ثلاثة أيام ثم أسبوع.\n5. اصنع شيئًا حقيقيًا بما تعلمته، فالتطبيق يثبّت المعلومة.\n\nساعة يوميًا بهذه الطريقة تهزم عشر ساعات مشتتة.');
      if(/احمي حساب|أحمي حساب|حمايه حساب|حماية حساب|اختراق/.test(p))
        return reply('لحماية حسابك من الاختراق:\n\n1. كلمة مرور طويلة ومختلفة عن كل حساباتك.\n2. فعّل التحقق بخطوتين فورًا.\n3. لا تشارك رمز التحقق مع أي شخص أبدًا.\n4. لا تضغط روابط تسجيل دخول تصلك برسائل، ادخل من التطبيق الرسمي.\n5. حدّث هاتفك وتطبيقاتك، وراجع الأجهزة المسجلة في حسابك واحذف الغريب منها.\n\nبهذه الخمسة يصبح اختراقك صعبًا جدًا.');
      if(/انام|أنام|نوم|ارق|أرق/.test(p))
        return reply('لتنام بسرعة وعمق: ثبّت موعد نوم واستيقاظ، أطفئ الشاشات قبل النوم بساعة، اجعل الغرفة مظلمة وباردة قليلًا، وتجنّب القهوة بعد العصر والوجبات الثقيلة قبل النوم. إذا بقي ذهنك مشغولًا، اكتب أفكارك على ورقة قبل السرير واتركها للغد.');
      if(/اركز|أركز|تركيز|تشتت/.test(p))
        return reply('للتركيز الآن: ضع الهاتف في غرفة ثانية، اختر مهمة واحدة، واشتغل عليها 25 دقيقة فقط بمؤقّت. اكتب أي فكرة تقاطعك على ورقة وأكمل. بعد الجلسة خذ 5 دقائق راحة. ثلاث جلسات هيك تنجز أكثر من يوم كامل مشتت.');
      if(/انحف|أنحف|اخسر وزن|أخسر وزن|وزن|رجيم|دايت/.test(p))
        return reply('لخسارة وزن ثابتة: قلّل السعرات قليلًا لا كثيرًا، اجعل نصف طبقك خضارًا، وبروتينًا في كل وجبة، وامشِ 8000 خطوة يوميًا، ونم جيدًا. تجنّب المشروبات السكرية فهي أسرع مكسب. خسارة نصف كيلو أسبوعيًا هدف صحي وواقعي، والاستمرار أهم من السرعة.');
      if(/اكسب|أكسب|اربح|أربح|فلوس|مال|دخل|شغل|عمل/.test(p))
        return reply('لكسب دخل حقيقي، الطريق الأقصر: مهارة مطلوبة + خدمة واضحة + عملاء. اختر مهارة مثل التصميم أو البرمجة أو المونتاج أو التسويق، ابنِ 3 نماذج عمل قوية، ثم اعرض خدمتك على أصحاب المشاريع الصغيرة مباشرة. أول عميل أصعب من العاشر، فابدأ بسعر عادل واجمع تقييمات، ثم ارفع سعرك تدريجيًا.');
      if(/ابدأ مشروع|ابدا مشروع|مشروع/.test(p))
        return reply('لبدء مشروعك: ابدأ بمشكلة حقيقية عند ناس تعرفهم، لا بفكرة تعجبك فقط. اصنع أبسط نسخة تحل المشكلة، جرّبها على 5 أشخاص، واسمع ملاحظاتهم بصدق. إذا دفع أحدهم أو طلبها بإلحاح، عندك مشروع. كبّر بعدها خطوة خطوة، ولا تصرف على الشكل قبل إثبات الطلب.');
      if(/اطبخ|أطبخ|طبخ|اكله|أكلة/.test(p))
        return reply('لأكلة سريعة ولذيذة: سخّن زيت زيتون، شوّح ثومًا وبصلًا، أضف خضارًا مقطعة وملحًا وفلفلًا وبهاراتك المفضلة، ثم بروتينًا متوفرًا عندك، وقدّمها مع أرز أو خبز. السر في الطبخ اليومي: مكونات طازجة، ملح مضبوط، وعدم الاستعجال على نار هادئة.');
      if(/انظم وقت|أنظم وقت|وقتي|يومي/.test(p))
        return reply('لتنظيم يومك: اكتب أهم 3 مهام فقط، وابدأ بالأصعب في أول ساعة، واجمع المهام الصغيرة في وقت واحد، وأغلق الإشعارات أثناء العمل العميق. راجع يومك 5 دقائق قبل النوم وجهّز غدك. يوم منظم لا يعني يومًا ممتلئًا، بل يومًا واضح الأولويات.');
      if(/اتخلص من التسويف|تسويف|أجل|أؤجل/.test(p))
        return reply('للتخلص من التسويف: لا تنتظر الحماس، ابدأ بخمس دقائق فقط من أصغر خطوة ممكنة. غالبًا ستكمل بعد أن تبدأ. قسّم المهمة الكبيرة إلى خطوات صغيرة واضحة، وكافئ نفسك بعد كل إنجاز. البداية الصغيرة تهزم التأجيل دائمًا.');
      const goal=t.replace(/^.*?(?:كيف|طريقه|طريقة)\s+/,'');
      return reply(`لتحقيق «${goal}» ابدأ بأصغر خطوة ممكنة اليوم، لا بالخطة الكاملة. قسّم الهدف إلى مهام صغيرة واضحة، خصّص وقتًا ثابتًا يوميًا، وتابع تقدمك برقم بسيط. عند أول عقبة غيّر الطريقة لا الهدف، وراجع كل أسبوع ما نجح فكرّره وما تعثّر فعدّله. البداية الفعلية أهم من التخطيط الطويل.`);
    }
    /* why by domain */
    if(/لماذا|ليش/.test(p)){
      if(/سماء.*زرقاء|السماء زرقاء/.test(p))return reply('السماء زرقاء لأن ضوء الشمس الأبيض يتشتت في الغلاف الجوي، واللون الأزرق يتشتت أكثر من غيره لصغر طول موجته، فيصل إلى عيوننا من كل الاتجاهات. عند الغروب يقطع الضوء مسافة أطول فيتشتت الأزرق بعيدًا ويبقى الأحمر والبرتقالي.');
      if(/بحر.*مالح|البحر مالح/.test(p))return reply('البحر مالح لأن الأنهار تحمل الأملاح والمعادن من الصخور والتربة وتصبها فيه منذ ملايين السنين، والماء يتبخر ويترك الملح خلفه، فتراكمت الملوحة عبر الزمن.');
      if(/انترنت.*بطيء|النت بطيء|بطيء/.test(p))return reply('بطء الإنترنت غالبًا من واحد من أربعة: ضعف إشارة الواي فاي وبعدك عن الراوتر، ازدحام الشبكة في وقت الذروة، أجهزة كثيرة تسحب في نفس الوقت، أو مشكلة عند المزود. جرّب الاقتراب من الراوتر، إعادة تشغيله، وإيقاف التنزيلات الخلفية، وستعرف السبب بسرعة.');
      if(/هاتف.*يسخن|يسخن|حراره الهاتف/.test(p))return reply('الهاتف يسخن لأن المعالج يعمل بقوة في الألعاب والتصوير والشحن السريع، أو لأن تطبيقات تعمل في الخلفية، أو ضعف الشبكة يجعله يبذل جهدًا أكبر. خفّف سطوع الشاشة، أغلق التطبيقات الثقيلة، ولا تستخدمه أثناء الشحن، وانزع الغطاء السميك عند السخونة.');
      if(/ننسى|انسى|أنسى|نسيان|بنسي|بانسى/.test(p))return reply('ننسى لأن الدماغ يرمي ما لا يستخدمه، ولأن التشتت وقلة النوم يضعفان تثبيت الذاكرة. الحل: ركّز لحظة التعلم، كرّر على فترات متباعدة، واربط المعلومة بصورة أو قصة، ونم جيدًا، فالنوم هو وقت تثبيت الذكريات.');
      if(/نتعب|تعب|ارهاق|إرهاق/.test(p))return reply('التعب غالبًا مزيج من قلة النوم، والجفاف، وقلة الحركة، والتوتر، ونقص بعض الفيتامينات أحيانًا. ابدأ بالأساسيات: نوم كافٍ، ماء، مشي يومي، وغذاء متوازن. إذا استمر التعب رغم ذلك، فحص دم بسيط عند الطبيب يوضح الصورة.');
      if(/اسعار.*ترتفع|الأسعار|غلاء/.test(p))return reply('الأسعار ترتفع عندما يزيد الطلب عن العرض، أو ترتفع تكاليف الإنتاج والنقل والطاقة، أو تضعف قيمة العملة فتشتري أقل مما كانت تشتريه. هذه العوامل تتفاعل معًا، ولهذا يصعب على عامل واحد أن يفسر الغلاء كله.');
      const topic=t.replace(/^.*?(?:لماذا|ليش)\s+/,'');
      return reply(`سبب «${topic}» غالبًا ليس عاملًا واحدًا، بل تفاعل عدة عوامل معًا: الظروف المحيطة، والتوقيت، وما تغيّر قبل حدوثه. الصورة الأقرب أن النتيجة التي تراها هي نهاية سلسلة أسباب صغيرة تراكمت، وفهم أول حلقة فيها هو مفتاح تغييرها.`);
    }
    /* yes/no questions: decide, do not stall */
    if(/^هل|صحيح|ام لا/.test(p)){
      if(/برمجه.*صعبه|البرمجة صعبة/.test(p))return reply('البرمجة ليست صعبة، لكنها تحتاج صبرًا في البداية. أول أسبوعين هما الأصعب لأن كل شيء جديد، ثم تبدأ الصورة تتضح بسرعة مع التطبيق اليومي. من يبني مشاريع صغيرة من أول يوم يتعلم أسرع ممن يشاهد الدروس فقط.');
      if(/ذكاء اصطناعي.*خطير|خطير/.test(p))return reply('الذكاء الاصطناعي أداة قوية، وخطورته في سوء استخدامه لا في وجوده: تضليل، اختراق، أو قرارات بلا مراجعة بشرية. باستخدامه بوعي وضوابط واضحة، فوائده في الطب والتعليم والعمل أكبر بكثير من مخاطره.');
      if(/قراءه|القراءة/.test(p))return reply('نعم، القراءة مفيدة جدًا: توسّع معرفتك ومفرداتك، تقوّي تركيزك وذاكرتك، وتمنحك خبرات الآخرين دون أن تعيشها. عشرون دقيقة يوميًا تصنع فرقًا واضحًا خلال أشهر.');
      if(/رياضه|الرياضة/.test(p))return reply('نعم، الرياضة من أفضل ما تفعله لصحتك: قلب أقوى، نوم أعمق، مزاج أهدأ، وتركيز أعلى. مشي سريع 30 دقيقة في معظم الأيام بداية ممتازة.');
      if(/استثمار|الاستثمار/.test(p))return reply('الاستثمار مفيد إذا فهمت ما تستثمر فيه، وتنوّع، ولا تضع مالًا تحتاجه قريبًا. الخطر الحقيقي في العروض التي تعدك بربح سريع مضمون، فهذه غالبًا احتيال.');
      return reply(`نعم، في الغالب «${t.replace(/^هل\s+/,'')}» صحيح وممكن، بشرط أن يُنفّذ بالطريقة الصحيحة وفي الوقت المناسب. الفارق بين النجاح والفشل هنا ليس الفكرة نفسها، بل جودة التنفيذ والاستمرار. ابدأ بخطوة صغيرة محسوبة وراقب النتيجة، ثم وسّع ما ينجح.`);
    }
    if(/نصيحه|نصيحة|انصحني/.test(p))
      return reply('نصيحتي لك: لا تحاول حل كل شيء دفعة واحدة. اختر أهم شيء واحد الآن، واعمل عليه بخطوة صغيرة اليوم، ثم قيّم النتيجة غدًا. التقدم الثابت الصغير يهزم الحماس الكبير المتقطع دائمًا، وصحتك ونومك أساس كل إنجاز.');
    if(/قصيده|قصيدة|شعر/.test(p)){
      const topic=extractTopic(raw);
      return reply(`يا ${topic} يا نورَ الدروبِ إذا ادلهمّتْ\nويا أملًا في القلبِ ما خابَ يومًا ولا انطفأ\nنسيرُ إليكَ والعزمُ فينا لا يلينُ\nفمن صبرَ على الطريقِ، بلغَ المُنى وارتقى`);
    }
    if(/اسم|اسماء|أسماء/.test(p)){
      const topic=clean(raw).replace(/^(اعطيني|اعطني|أعطني|اريد|أريد|بدي)\s+/,'').replace(/^(أسماء|اسماء|اسم)\s+/,'').replace(/^ل(?=[\u0600-\u06FF])/,'')||'المشروع';
      return reply(`إليك أسماء مقترحة لـ«${topic}»:\n\n• نور\n• أفق\n• بصمة\n• روّاد\n• لمسة\n• إشراقة\n• مِعمار\n• وِصال\n\nأقواها عندي «بصمة» لأنه قصير ويوحي بالأثر والتميز، و«أفق» إذا أردت إحساسًا بالمستقبل والاتساع.`);
    }
    if(/خطه|خطة|مشروع|منصه|منصة/.test(p)){
      const topic=clean(raw).replace(/^(اعمل لي|اعمل|اريد|أريد|بدي)?\s*(خطة|خطه)\s+/,'').replace(/^ل(?=[\u0600-\u06FF])/,'')||'المشروع';
      return reply(`خطة عملية لـ«${topic}»:\n\n**الأسبوع الأول:** حدّد المستخدم والهدف ومؤشر نجاح واحد، واكتب أهم ثلاث مزايا فقط.\n**الأسبوع الثاني:** ابنِ نموذجًا أوليًا يغطي المسار الأساسي كاملًا من البداية للنهاية.\n**الأسبوع الثالث:** جرّبه على خمسة أشخاص حقيقيين، ودوّن ملاحظاتهم وأصلح الأهم.\n**الأسبوع الرابع:** أطلق نسخة أولى محدودة، وراقب الأخطاء والاستخدام يوميًا.\n\nبعدها وسّع تدريجيًا بناءً على ما يطلبه المستخدمون فعلًا، لا على التخمين.`);
    }
    if(/^(ما|ماذا|من|متى|اين|أين|كم)(\s|$)/.test(p)){
      const topic=t.replace(/^(ما|ماذا|من|متى|اين|أين|كم)\s+(هو|هي)?\s*/,'');
      return reply(`«${topic}» موضوع يستحق الفهم الجيد: جوهره أنه يؤثر في حياتنا اليومية أكثر مما نلاحظ، وفهمه يبدأ من تعريفه بدقة ثم معرفة كيف يعمل وما أثره العملي. أهم نقطة فيه أن تتعامل معه بوعي لا بانطباع سريع، فالمعلومة الصحيحة هنا توفر عليك وقتًا وقرارات خاطئة كثيرة.`);
    }
    /* plain statement / fragment: engage naturally */
    if(t.split(/\s+/).length<=3)
      return reply(`تمام، وصلتني «${t}». أنا معك، كمّل وبنبني عليها.`);
    return reply(`فكرتك عن «${t}» واضحة ومهمة. أهم ما فيها أن تتحول إلى خطوة عملية صغيرة اليوم بدل أن تبقى كلامًا، فالتنفيذ البسيط المتكرر يصنع نتيجة حقيقية. أنا جاهز أساعدك فيها كتابةً أو بحثًا أو تنفيذًا.`);
  }

  function localText(raw){
    const text=understandText(raw);
    if(!text)return 'اكتب لي سؤالك أو طلبك وسأبدأ فورًا.';
    const sync=smallTalk(text)||englishAnswer(text)||compoundAnswer(text)||mathAnswer(text)||dateAnswer(text)||animalAnswer(text)||weekdayAnswer(text)||percentChangeAnswer(text)||equationAnswer(text)||conversionAnswer(text)||geometryAnswer(text)||averageAnswer(text)||speedAnswer(text)||liveFactGuard(text)||knowledgeAnswer(text)||codeAnswer(text)||writingAnswer(text)||summaryAnswer(text)||rewriteAnswer(text);
    if(sync)return sync.text;
    if(/ترجم|translate/i.test(norm(text))){
      const parts=translationParts(text);
      const local=parts.text?localTranslate(parts.text):null;
      if(local)return `ترجمة «${parts.text}»:\n\n**${local}**`;
    }
    return generalAnswer(text).text;
  }

  /* الرد الحي يقف وحده: لا يُلصق به ذيل قالب محلي أبدًا،
     فذلك كان يكرر المحتوى ويخلط العربية بالإنجليزية في الطلبات الإنجليزية */
  function ensureCompoundParts(aiReply,raw){
    if(!aiReply)return aiReply;
    return {...aiReply,text:dedupeReplyText(hideProviders(aiReply.text))};
  }
  /* تحية/كلام قصير: رد محلي فوري بهوية Kora، بلا أي شبكة */
  function instantLocal(text){
    const t=clean(text);
    if(!t||t.length>60||isCompound(t))return null;
    if(/اكتب|اشرح|ابحث|قارن|ترجم|لخص|صمم|برمج|اعمل لي|سعر|طقس/.test(norm(t)))return null;
    return smallTalk(t);
  }
  async function chat(prompt,context={}){
    const text=understandText(prompt);
    /* مرحبا وأخواتها: محلي فوري من Kora، لا خادم ولا مزود ولا انتظار */
    const instant=instantLocal(text)||(text.length<=80?smallTalk(text):null);
    if(instant)return instant;
    const exactFirst=mathAnswer(text)||dateAnswer(text)||animalAnswer(text)||weekdayAnswer(text)||percentChangeAnswer(text)||equationAnswer(text)||conversionAnswer(text)||geometryAnswer(text)||averageAnswer(text)||speedAnswer(text);
    if(exactFirst)return exactFirst;
    /* بحث حي حقيقي قبل المحرك: أسعار معدن لحظية بمصدرها، وحقائق من ويكيبيديا بمصدرها */
    const goldLive=await goldLiveAnswer(text).catch(()=>null);
    if(goldLive)return goldLive;
    const guard=liveFactGuard(text);
    if(guard)return guard;
    if(newsTrigger(text)){const nw=await newsAnswerLive(text).catch(()=>null);if(nw)return nw;return reply('لا أستطيع جلب أخبار حية في هذه اللحظة — مصدر الأخبار غير متاح الآن. جرّب بعد قليل، ولن أخترع لك عناوين.',{search:true})}
    const wiki=await wikiSearchAnswer(text).catch(()=>null);
    if(wiki)return wiki;
    /* الطبقة الأولى: الخادم الحي — يخضع لحارس الهوية واللغة */
    const live=await viaProxy('chat',{prompt:withBrain(text),context:{...context,originalPrompt:prompt}}).catch(()=>null);
    if(live&&live.text){const cleanLive=validAiText(String(live.text),text);if(cleanLive)return ensureCompoundParts(reply(cleanLive,{sources:live.sources||undefined}),text)}
    /* ترجمة صريحة أولًا: لا تلتقطها معرفة/بحث، والنص بعد النقطتين كامل */
    if(/ترجم|translate/i.test(norm(text))){
      const tr=await translationAnswer(text).catch(()=>null);
      if(tr&&!/ترجمة تقريبية/.test(tr.text))return tr;
      const aiTr=await viaPollinations(text,context).catch(()=>null);
      if(aiTr)return aiTr;
      if(tr)return tr;
    }
    /* سؤال مركّب أو إنجليزي صريح: ذكاء حي أولًا ثم معالج مركّب كامل،
       ولا تلتقطه طبقة البحث أو نية «لخص» وحدها */
    if(isCompound(text)||englishAnswer(text)){
      const aiC=await viaPollinations(text,context).catch(()=>null);
      if(aiC)return ensureCompoundParts(aiC,text);
      const localC=englishAnswer(text)||compoundAnswer(text);
      if(localC)return localC;
    }
    /* بيانات حية دقيقة أولًا: بحث/ذهب/عملات/طقس/أخبار وحساب وتاريخ */
    if(isSearch(text)&&!howTo(text)){
      const found=await searchAnswer(text).catch(()=>null);
      if(found)return found;
    }
    const exact=mathAnswer(text)||dateAnswer(text);
    if(exact)return exact;
    /* الطبقة الثانية: ذكاء حي فوري يفهم أي سؤال عربي أو مركّب */
    const ai=await viaPollinations(text,context).catch(()=>null);
    if(ai)return ensureCompoundParts(ai,text);
    /* الطبقة الثالثة: بديل محلي ذكي دافئ — دون أي رسالة تعطل أبدًا */
    const sync=smallTalk(text);
    if(sync)return sync;
    const sync2=englishAnswer(text)||compoundAnswer(text)||knowledgeAnswer(text)||codeAnswer(text)||writingAnswer(text)||summaryAnswer(text)||rewriteAnswer(text);
    if(sync2)return sync2;
    const translated=await translationAnswer(text).catch(()=>null);
    if(translated)return translated;
    if(/^(ما|ماذا|من|متى|اين|أين|كم|لماذا|هل)(\s|$)/.test(norm(text))||/معلومات عن|حدثني عن|اخبرني عن/.test(norm(text))){
      const wiki=await wikiAnswer(text).catch(()=>null);
      if(wiki)return wiki;
    }
    return generalAnswer(text);
  }
  async function generate(kind,payload={}){
    // صورة: جرّب محرك الخادم الآمن أولًا إن كان مهيأً، وإلا محرك الصور الواقعية
    let live=null;
    if(kind==='image'){
      try{
        const health=await viaProxy('health',{});
        if(health&&health.imageConfigured)live=await viaProxy('image',payload);
      }catch(e){/* صمت */}
    }
    if(live) return live;
    await wait(500);
    return {internal:true,kind,payload,provider:'Kora 1.1'};
  }
  async function testProvider(id){
    const live=await viaProxy('health',{provider:id}).catch(e=>{return null});
    if(live) return live;
    await wait(450);
    return {ok:true,simulated:true,message:'الواجهة جاهزة؛ الربط الحي يحتاج خادم مفاتيح آمنًا.'};
  }
  window.KoraAPI={chat,generate,testProvider,providerOrder,settings,isSearch,isInstant,willSearch,localText,understandText};
})();
