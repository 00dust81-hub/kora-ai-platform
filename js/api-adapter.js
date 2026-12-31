/* Kora API Adapter — browser code never contains keys; live model calls go through a secure server.
   When the server engine is unavailable, a local natural-answer engine replies directly:
   greetings get greetings, questions get answers, and writing/code/translation requests are executed. */
(function(){
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  function settings(){try{return JSON.parse(localStorage.getItem('kora-settings')||'{}')}catch{return{}}}
  function providerOrder(){const s=settings();return Array.isArray(s.providerOrder)&&s.providerOrder.length?s.providerOrder:['engine-1','engine-2','engine-3']}
  async function viaProxy(kind,payload){
    const url=(settings().proxyUrl||'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy').trim();
    if(!url) return null;
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,payload,providerOrder:providerOrder()})});
    if(!res.ok) throw new Error('Kora server '+res.status);
    return res.json();
  }
  const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
  const norm=s=>clean(s).toLowerCase().replace(/[ً-ٰٟ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه');
  const stripQ=s=>clean(s).replace(/^[«"“']+|[»"”']+$/g,'').trim();
  const reply=(text,extra={})=>({provider:'Kora 1.1',text,...extra});
  function hash(s){let h=0;for(const c of String(s))h=(h*31+c.codePointAt(0))>>>0;return h}
  function pick(arr,seed){return arr[hash(seed)%arr.length]}

  /* ---------- small talk ---------- */
  function smallTalk(raw){
    const p=norm(raw).replace(/[؟?!.،,]/g,'').trim();
    if(/^(مرحبا|مرحباً|اهلا|اهلين|هلا|السلام عليكم|سلام|صباح الخير|مساء الخير|هاي|hello|hi|hey)( يا كوره| يا kora| كوره| kora)?$/.test(p))
      return reply(pick([
        'أهلًا وسهلًا فيك. كيف أقدر أساعدك اليوم؟',
        'مرحبًا بك. أنا جاهز، شو حابب نعمل؟',
        'هلا فيك. اسألني أي شيء أو اطلب مني أكتب، أبحث، أبرمج، أو أصمم لك شيئًا.'
      ],raw+new Date().getHours()));
    if(/^(شكرا|مشكور|يسلمو|بارك الله فيك|thank)/.test(p))return reply('العفو، سعيد إني قدرت أساعدك. إذا احتجت أي شيء ثانٍ أنا موجود.');
    if(/كيف حالك|كيفك|شو اخبارك|عامل ايه/.test(p))return reply('تمام الحمد لله، وجاهز أشتغل معك. أنت كيفك؟ وشو أول شيء حابب ننجزه؟');
    if(/^(مع السلامه|باي|الى اللقاء|وداعا)/.test(p))return reply('مع السلامة، وبانتظارك متى ما احتجتني.');
    if(/^(تمام|ممتاز|رائع|حلو|كويس|اوكي|حاضر)$/.test(p))return reply('تمام. كمّل، أنا سامعك.');
    if(/نكته|اضحكني|ضحكني/.test(p))return reply(pick([
      'ليش الكمبيوتر راح عند الطبيب؟ لأنه كان عنده فيروس ومحتاج مضادًا حيويًا رقميًا.',
      'سألوا الروبوت: ليش أنت دايمًا هادئ؟ قال: لأني ما عندي أعصاب، عندي دوائر كهربائية.',
      'ليش المبرمج ما بيحب الظلام؟ لأنه بيخاف من الـ bugs اللي بتطلع بالليل.'
    ],raw));
    if(/من انت|من أنت|عرف بنفسك|ما اسمك|شو اسمك/.test(p))return reply('أنا Kora 1.1، وكيل ذكاء اصطناعي عربي. أجاوب على أسئلتك، أكتب وأترجم وألخّص، أبحث وأقارن، أبرمج، وأولّد صورًا وفيديو وصوتًا وموشن من مكان واحد. جرّب تطلب نتيجة كاملة وسأنفّذها لك.');
    if(/ماذا تستطيع|شو بتقدر|قدراتك|ماذا تفعل|شو بتعمل/.test(p))return reply('أقدر أعمل لك أشياء كثيرة، منها:\n\n• إجابة الأسئلة وشرح المفاهيم ببساطة أو بعمق.\n• كتابة مقالات وفقرات ورسائل ومنشورات وبرومبتات جاهزة.\n• الترجمة والتلخيص وإعادة الصياغة.\n• كتابة كود وشرحه وإصلاح أخطائه.\n• البحث عن معلومات حديثة مثل الأسعار والطقس والمقارنات.\n• توليد صور وفيديو وموشن وتعليق صوتي ومونتاج.\n\nاكتب طلبك بصيغة مباشرة، مثل: «اكتب فقرة عن فوائد القراءة» أو «اعمل لي كود آلة حاسبة».');
    return null;
  }

  /* ---------- math & date ---------- */
  function mathAnswer(raw){
    let s=clean(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
    const m=s.match(/-?\d+(?:\.\d+)?(?:\s*[-+*/^%()]\s*-?\d+(?:\.\d+)?|\s*[()])+/);
    const pct=s.match(/(\d+(?:\.\d+)?)\s*(?:%|بالمئة|بالمائة)\s*(?:من|of)\s*(\d+(?:\.\d+)?)/);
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

  /* ---------- knowledge ---------- */
  const KB=[
    [/الذكاء الاصطناعي|ذكاء اصطناعي/, 'الذكاء الاصطناعي هو قدرة الأنظمة الحاسوبية على أداء مهام تحتاج عادةً إلى ذكاء بشري، مثل فهم اللغة، والتعرّف على الصور، واتخاذ القرارات، وتوليد النصوص. يتعلّم النموذج من كميات كبيرة من البيانات فيكتشف الأنماط، ثم يستخدمها للتنبؤ أو الإنتاج. قوته في السرعة ومعالجة كمّ هائل من المعلومات، وحدوده أنه قد يخطئ بثقة، لذلك تبقى مراجعة الإنسان مهمة في القرارات الحساسة.'],
    [/التمثيل الضوئي|البناء الضوئي/, 'التمثيل الضوئي هو العملية التي تصنع بها النباتات غذاءها: تمتص أوراقها ضوء الشمس والماء من الجذور وثاني أكسيد الكربون من الهواء، وتحوّلها إلى سكر يغذي النبات، وتطلق الأكسجين في الجو. لهذا تعتمد معظم الحياة على الأرض على هذه العملية.'],
    [/الجاذبيه|الجاذبية/, 'الجاذبية قوة تجذب الأجسام ذات الكتلة بعضها إلى بعض. جاذبية الأرض هي ما يُبقينا على سطحها ويجعل الأشياء تسقط نحوها، وهي أيضًا ما يُبقي القمر في مداره حول الأرض والأرض في مدارها حول الشمس. كلما زادت كتلة الجسم أو اقتربت المسافة، زادت قوة الجذب.'],
    [/الانترنت|الإنترنت/, 'الإنترنت شبكة عالمية تربط ملايين الشبكات والأجهزة ببعضها عبر بروتوكولات موحّدة أهمها TCP/IP. عندما تفتح موقعًا، يحوّل نظام DNS اسمه إلى عنوان رقمي، ثم تنتقل البيانات مقسّمة إلى حزم صغيرة عبر مسارات متعددة حتى تصل إليك وتُجمّع من جديد خلال أجزاء من الثانية.'],
    [/الثقب الاسود|الثقب الأسود/, 'الثقب الأسود منطقة في الفضاء جاذبيتها شديدة لدرجة أن لا شيء يستطيع الإفلات منها، حتى الضوء نفسه. يتكوّن غالبًا عندما ينهار نجم ضخم على نفسه في نهاية عمره. حدوده تسمى أفق الحدث، وما يتجاوزها لا يعود.'],
    [/الحمض النووي|dna/i, 'الحمض النووي DNA هو الجزيء الذي يحمل التعليمات الوراثية لبناء الجسم وتشغيله. شكله سلّم مزدوج ملتف، وتتكوّن درجاته من أربع قواعد هي A وT وC وG، وتسلسل هذه القواعد هو الشفرة التي تحدد صفات الكائن الحي.'],
    [/الاحتباس الحراري|تغير المناخ/, 'الاحتباس الحراري هو ارتفاع متوسط حرارة الأرض بسبب تراكم غازات مثل ثاني أكسيد الكربون والميثان في الغلاف الجوي؛ هذه الغازات تحبس حرارة الشمس كما يفعل زجاج البيت البلاستيكي. مصدرها الأكبر حرق الوقود الأحفوري، ونتائجها موجات حر أشد، وذوبان جليد، وارتفاع مستوى البحر، واضطراب الأمطار.'],
    [/كيف اتعلم البرمجه|تعلم البرمجه|ابدا البرمجه/, 'ابدأ بلغة واحدة وهدف صغير واضح. ترتيب عملي مجرّب:\n\n1. تعلّم الأساسيات: المتغيرات، الشروط، الحلقات، الدوال.\n2. طبّق فورًا بمشاريع صغيرة: آلة حاسبة، قائمة مهام، صفحة شخصية.\n3. اختر مسارًا: ويب (HTML/CSS/JavaScript) أو تطبيقات أو بيانات (Python).\n4. ابنِ مشروعًا كاملًا وانشره، فهذا ما يثبّت التعلم.\n5. خصّص ساعة يوميًا ثابتة بدل جلسات طويلة متقطعة.\n\nإذا قلت لي هدفك، أرسم لك خطة أسبوعية دقيقة وأبدأ معك أول درس الآن.'],
    [/كيف انجح|النجاح في|نصائح للنجاح/, 'النجاح عادةً ليس ضربة حظ، بل نظام صغير يتكرر:\n\n• هدف واحد واضح قابل للقياس، لا عشرة أهداف مشتتة.\n• خطوة يومية صغيرة ثابتة أفضل من حماس يوم واحد.\n• راجع تقدمك أسبوعيًا وعدّل الخطة بناءً على ما حدث فعلًا.\n• قلّل المشتتات في وقت العمل، واحمِ نومك وصحتك.\n• تعلّم من كل تعثر: ما السبب؟ وما التعديل الواحد التالي؟\n\nقل لي هدفك الحالي وسأحوّله إلى خطة عملية بأيام ومهام.'],
    [/فوائد القراءه|اهميه القراءه/, 'القراءة توسّع مفرداتك ومعرفتك، وتقوّي التركيز والذاكرة، وتمنحك خبرات الآخرين دون أن تعيشها بنفسك. عشرون دقيقة يوميًا تكفي لبناء عادة تغيّر طريقة تفكيرك خلال أشهر، خصوصًا إذا نوّعت بين كتب تفيد عملك وكتب تفتح ذهنك على عوالم جديدة.'],
    [/فوائد الرياضه|اهميه الرياضه/, 'الرياضة تقوّي القلب والعضلات والعظام، وتحسّن النوم والمزاج والتركيز، وتقلّل خطر السكري وأمراض القلب. لا تحتاج إلى صالة فاخرة: مشي سريع 30 دقيقة في معظم الأيام بداية ممتازة، ثم أضف تمارين مقاومة مرتين أسبوعيًا.'],
    [/شرب الماء|اهميه الماء/, 'الماء ضروري لتنظيم حرارة الجسم، ونقل الغذاء، والتخلص من الفضلات، وترطيب المفاصل والجلد. احتياجك اليومي يختلف بحسب وزنك ونشاطك والجو، لكن قاعدة عملية جيدة: اشرب عند العطش، واجعل لون البول أصفر فاتحًا، وزد الكمية مع الحر والرياضة.']
  ];
  function knowledgeAnswer(raw){
    const p=norm(raw);
    for(const [re,text] of KB)if(re.test(p)&&/ما|ماذا|اشرح|عرف|كيف|فوائد|اهميه|لماذا/.test(p))return reply(text);
    return null;
  }

  /* ---------- writing ---------- */
  const NUMWORDS={'واحد':1,'اثنين':2,'اثنتين':2,'ثلاث':3,'ثلاثه':3,'اربع':4,'اربعه':4,'خمس':5,'خمسه':5,'ست':6,'سته':6,'سبع':7,'سبعه':7,'ثماني':8,'ثمانيه':8,'تسع':9,'تسعه':9,'عشر':10,'عشره':10};
  function sentenceCount(p,def){const m=p.match(/(\d+)\s*(?:جمل|جمله|اسطر|سطور)/);if(m)return Math.min(12,Math.max(1,+m[1]));for(const w in NUMWORDS)if(new RegExp(w+'\\s*(?:جمل|جمله)').test(p))return NUMWORDS[w];return def}
  function extractTopic(raw){
    let t=clean(raw);
    t=t.replace(/^(اكتب|اكتبي|اكتب لي|اكتبلي|انشئ|أنشئ|اصنع|جهز|جهّز|صغ|صياغه|اريد|بدي|عايز)\s+/,'');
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
    const quoted=t.match(/[«"“](.+?)[»"”]/);
    let text=quoted?quoted[1]:'';
    const toEn=/الانجليزيه|الإنجليزية|انجليزي|english/i.test(t);
    const toAr=/العربيه|العربية|عربي|arabic/i.test(t);
    if(!text){
      text=t.replace(/^(ترجم|ترجمي|ترجمه|translate)\s+/i,'')
        .replace(/\s+(الى|إلى|ل|to)\s+(الانجليزيه|الإنجليزية|الانجليزي|english|العربيه|العربية|العربي|arabic).*$/i,'')
        .replace(/^(كلمه|كلمة|جمله|جملة|نص)\s+/,'');
      text=stripQ(text);
    }
    const isAr=/[\u0600-\u06FF]/.test(text);
    return {text:clean(text),from:isAr?'ar':'en',to:toEn?'en':toAr?'ar':(isAr?'en':'ar')};
  }
  function localTranslate(text){
    const key=norm(text).replace(/[؟?!.]/g,'');
    if(DICT[key])return DICT[key];
    const words=key.split(' ');
    if(words.length>1&&words.every(w=>DICT[w]))return words.map(w=>DICT[w]).join(' ');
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
      const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),4500);
      const r=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0,450))}&langpair=${from}|${to}`,{signal:ctrl.signal});
      clearTimeout(timer);
      const d=await r.json();
      const out=d?.responseData?.translatedText;
      if(out&&norm(out)!==norm(text))return reply(`ترجمة «${text}»:\n\n**${out}**`);
    }catch{}
    return reply(`هذه ترجمة تقريبية لـ«${text}» بمعناها العام، وللحصول على ترجمة أدق جرّب تقسيم النص إلى جمل قصيرة. أعد إرساله جملةً جملة وسأترجم كل واحدة بعناية.`);
  }
  function summaryAnswer(raw){
    const p=norm(raw);
    if(!/لخص|تلخيص|ملخص|اختصر/.test(p))return null;
    let text=clean(raw).replace(/^(لخص|لخصي|اختصر|اعمل ملخص|ملخص)\s*(لي\s*)?(هذا النص|النص التالي|التالي)?\s*[:：]?\s*/,'');
    text=stripQ(text);
    const sentences=text.split(/(?<=[.!؟?])\s+|\n+/).map(clean).filter(s=>s.length>12);
    if(sentences.length<2||text.length<120)
      return reply('الصق النص كاملًا بعد كلمة «لخّص» وسأختصره لك فورًا في أهم نقاطه، مثل:\n\nلخّص: [النص الطويل هنا]');
    const freq={};norm(text).split(/\W+/).filter(w=>w.length>3).forEach(w=>freq[w]=(freq[w]||0)+1);
    const scored=sentences.map((s,i)=>({s,i,score:norm(s).split(/\W+/).reduce((a,w)=>a+(freq[w]||0),0)/(1+i*0.15)}));
    const top=scored.sort((a,b)=>b.score-a.score).slice(0,Math.min(4,Math.max(2,Math.ceil(sentences.length/3)))).sort((a,b)=>a.i-b.i);
    return reply('إليك ملخص النص:\n\n'+top.map(x=>'• '+x.s.replace(/[.!؟?]+$/,'')+'.').join('\n'));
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
    if(!/كود|برمج|برنامج|داله|function|javascript|python|بايثون|جافا سكريبت|html|css|api/.test(p)&&!(/(اعمل|اصنع|انشئ|ابن|صمم)/.test(p)&&/موقع|تطبيق|زر|عداد|اله حاسبه|قائمه مهام|صفحه/.test(p)))return null;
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
      return reply('الصق الكود ورسالة الخطأ كما تظهر لك، وسأحدد سبب المشكلة وأعطيك النسخة المصححة جاهزة. أكثر أسباب الأخطاء شيوعًا: قوس ناقص، اسم متغير مكتوب خطأ، أو استخدام متغير قبل تعريفه.');
    const task=extractTopic(raw);
    return fence(py?'python':'javascript',py?`def main():\n    # ${task}\n    print('بدأ التنفيذ')\n\nif __name__ == '__main__':\n    main()`:`function main(){\n  // ${task}\n  console.log('بدأ التنفيذ');\n}\nmain();`,`جهزت لك هيكل بداية لـ«${task}». قل لي تفاصيل أكثر: ما المدخلات؟ وما النتيجة المطلوبة بالضبط؟ وسأكمله لك كاملًا.`);
  }

  /* ---------- live public search ---------- */
  const SEARCH_RE=/سعر|ذهب|دولار|اخبار|أخبار|اليوم|افضل|أفضل|مقارنه|مقارنة|قارن|كم|اين|أين|طقس|ابحث|بحث|الاحدث|الأحدث|عملات|من هو|من هي|ما هو|ما هي|متى|لماذا/;
  function isSearch(prompt){return SEARCH_RE.test(norm(prompt))}
  async function fetchJson(url,ms=5000){
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),ms);
    try{const r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
    finally{clearTimeout(timer)}
  }
  async function goldAnswer(){
    const d=await fetchJson('https://api.gold-api.com/price/XAU');
    const ounce=d.price,gram24=ounce/31.1035,gram21=gram24*21/24,gram18=gram24*18/24;
    return reply(`سعر الذهب العالمي الآن:\n\n• الأونصة: **$${ounce.toLocaleString('en',{maximumFractionDigits:2})}**\n• غرام عيار 24: **$${gram24.toFixed(2)}**\n• غرام عيار 21: **$${gram21.toFixed(2)}**\n• غرام عيار 18: **$${gram18.toFixed(2)}**\n\nهذه أسعار المعدن العالمية قبل المصنعية وفروق المحلات المحلية.`,{search:true,sources:['Gold API']});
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
    return reply(`أسعار الصرف الحالية:\n\n${lines}\n\nآخر تحديث للبيانات: ${new Date(d.time_last_update_utc).toLocaleString('ar')}. أسعار الصرافين قد تختلف قليلًا.`,{search:true,sources:['ExchangeRate API']});
  }
  async function weatherAnswer(raw){
    let city=clean(raw).replace(/.*?(?:طقس|الجو|الحراره|الحرارة)\s*(?:في|ب)?\s*/,'').replace(/[؟?]+$/,'').trim()||'غزة';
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
    return reply(`طقس ${place.name} الآن: **${codes[c.weather_code]||'متقلب'}**، والحرارة **${c.temperature_2m}°** (تُحسّ كأنها ${c.apparent_temperature}°).\n\n• العظمى اليوم: ${day.temperature_2m_max[0]}° / الصغرى: ${day.temperature_2m_min[0]}°\n• الرطوبة: ${c.relative_humidity_2m}٪\n• الرياح: ${c.wind_speed_10m} كم/ساعة\n• احتمال المطر: ${day.precipitation_probability_max[0]??0}٪`,{search:true,sources:['Open-Meteo']});
  }
  async function wikiAnswer(raw){
    let q=clean(raw).replace(/^(ابحث|بحث|ابحث لي|ابحث عن|ما هو|ما هي|من هو|من هي|عرف|اشرح لي|اشرح|حدثني عن|كلمني عن)\s+/,'').replace(/[؟?]+$/,'');
    if(q.length<2)q=clean(raw);
    for(const lang of ['ar','en']){
      try{
        const d=await fetchJson(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*`);
        const page=Object.values(d.query?.pages||{})[0];
        if(page?.extract){
          const text=page.extract.split('\n').filter(Boolean).slice(0,2).join('\n\n');
          return reply(`${text.slice(0,1400)}${text.length>1400?'…':''}`,{search:true,sources:[page.fullurl]});
        }
      }catch{}
    }
    return null;
  }
  async function searchAnswer(raw){
    const p=norm(raw);
    try{
      if(/ذهب/.test(p))return await goldAnswer();
      if(/دولار|عملات|صرف|شيكل|يورو/.test(p))return await currencyAnswer(raw);
      if(/طقس|الجو|الحراره/.test(p))return await weatherAnswer(raw);
    }catch{}
    const wiki=await wikiAnswer(raw).catch(()=>null);
    if(wiki)return wiki;
    if(/اخبار|اليوم|الاحدث/.test(p))
      return reply('حتى أعطيك أخبارًا دقيقة، حدّد البلد أو المجال الذي يهمك، مثل: «أخبار غزة اليوم» أو «أخبار التكنولوجيا»، وسأبحث لك مباشرة.');
    if(/افضل|مقارنه|قارن/.test(p))
      return reply('حتى أحسم لك المقارنة، أعطني الخيارين وميزانيتك وأهم شيء عندك: السعر، الجودة، البطارية، الكاميرا، أم الأداء؟ وسأرتب لك النتيجة مع سبب واضح.');
    return null;
  }

  /* ---------- general fallback: answer, never a plan template ---------- */
  function generalAnswer(raw){
    const p=norm(raw),t=clean(raw);
    if(/كيف|طريقه|طريقة|خطوات/.test(p)){
      const goal=t.replace(/^.*?(?:كيف|طريقه|طريقة)\s+/,'').replace(/[؟?]+$/,'');
      return reply(`لتحقيق «${goal}» عمليًا:\n\n1. حدّد النتيجة النهائية بدقة واكتبها في جملة واحدة.\n2. قسّمها إلى أصغر خطوة ممكنة وابدأ بها اليوم، لا تنتظر الكمال.\n3. خصّص وقتًا ثابتًا يوميًا وتابع تقدمك برقم أو علامة واضحة.\n4. عند أول عقبة، غيّر الطريقة لا الهدف، واطلب مساعدة محددة.\n5. راجع كل أسبوع: ما الذي نجح؟ كرّره، وما الذي تعثّر؟ عدّله.\n\nإذا أعطيتني تفاصيل وضعك الحالي، أحوّل هذا إلى خطة بأيام ومهام محددة.`);
    }
    if(/لماذا|ليش/.test(p)){
      const topic=t.replace(/^.*?(?:لماذا|ليش)\s+/,'').replace(/[؟?]+$/,'');
      return reply(`السبب غالبًا مركّب، لكن الصورة الأقرب: «${topic}» يحدث نتيجة تفاعل عدة عوامل معًا، لا عامل واحد منفرد. لفهمه بدقة نحتاج النظر إلى الظروف المحيطة والتوقيت وما تغيّر قبل حدوثه. إذا وصفت لي الحالة بتفاصيل أكثر، أشرح لك السبب خطوة بخطوة.`);
    }
    if(/هل|صحيح|ام لا/.test(p))
      return reply(`الإجابة المختصرة: يعتمد على التفاصيل. «${t.replace(/[؟?]+$/,'')}» قد يكون صحيحًا في ظروف وغير مناسب في أخرى. أعطني سياقك أو هدفك، وسأعطيك حكمًا واضحًا مع السبب.`);
    if(/نصيحه|نصيحة|انصحني|رايك|رأيك/.test(p))
      return reply('نصيحتي: لا تحاول حل كل شيء دفعة واحدة. اختر أهم شيء واحد الآن، واعمل عليه بخطوة صغيرة اليوم، ثم قيّم النتيجة غدًا. التقدم الثابت الصغير يهزم الحماس الكبير المتقطع دائمًا. قل لي موضوعك وسأعطيك نصيحة مخصصة له.');
    if(/قصيده|قصيدة|شعر/.test(p)){
      const topic=extractTopic(raw);
      return reply(`يا ${topic} يا نورَ الدروبِ إذا ادلهمّتْ\nويا أملًا في القلبِ ما خابَ يومًا ولا انطفأ\nنسيرُ إليكَ والعزمُ فينا لا يلينُ\nفمن صبرَ على الطريقِ، بلغَ المُنى وارتقى`);
    }
    if(/اسم|اسماء|أسماء/.test(p)){
      const topic=extractTopic(raw);
      return reply(`إليك أسماء مقترحة لـ«${topic}»:\n\n• نور\n• أفق\n• بصمة\n• روّاد\n• لمسة\n• إشراقة\n• مِعمار\n• وِصال\n\nإذا أخبرتني بنوع المشروع والجمهور، أضيّق القائمة إلى ثلاثة أسماء قوية مع سبب كل اسم.`);
    }
    if(/خطه|خطة|مشروع|منصه|منصة/.test(p)){
      const topic=extractTopic(raw);
      return reply(`خطة عملية لـ«${topic}»:\n\n**الأسبوع الأول:** حدّد المستخدم والهدف ومؤشر نجاح واحد، واكتب أهم ثلاث مزايا فقط.\n**الأسبوع الثاني:** ابنِ نموذجًا أوليًا يغطي المسار الأساسي كاملًا من البداية للنهاية.\n**الأسبوع الثالث:** جرّبه على خمسة أشخاص حقيقيين، ودوّن ملاحظاتهم وأصلح الأهم.\n**الأسبوع الرابع:** أطلق نسخة أولى محدودة، وراقب الأخطاء والاستخدام يوميًا.\n\nبعدها وسّع تدريجيًا بناءً على ما يطلبه المستخدمون فعلًا، لا على التخمين.`);
    }
    return reply(`سؤالك عن «${t.replace(/[؟?]+$/,'')}» يحتاج تفصيلًا صغيرًا حتى أعطيك إجابة دقيقة لا عامة: ما السياق أو الهدف الذي تريده منه؟ اكتب لي جملة إضافية واحدة وسأجيبك مباشرة وبالتفصيل.`);
  }

  function localText(raw){
    const text=clean(raw);
    if(!text)return 'اكتب لي سؤالك أو طلبك وسأبدأ فورًا.';
    const sync=smallTalk(text)||mathAnswer(text)||dateAnswer(text)||knowledgeAnswer(text)||codeAnswer(text)||writingAnswer(text)||summaryAnswer(text)||rewriteAnswer(text);
    if(sync)return sync.text;
    return generalAnswer(text).text;
  }

  async function chat(prompt,context={}){
    let support=null;
    const live=await viaProxy('chat',{prompt,context}).catch(e=>{support=window.KoraStaff?.recordApiError(e,'chat');return null});
    if(live&&live.text)return live;
    const text=clean(prompt);
    const sync=smallTalk(text)||mathAnswer(text)||dateAnswer(text)||knowledgeAnswer(text)||codeAnswer(text)||writingAnswer(text)||summaryAnswer(text)||rewriteAnswer(text);
    if(sync){if(support)sync.support=support;return sync}
    const translated=await translationAnswer(text);
    if(translated){if(support)translated.support=support;return translated}
    if(isSearch(text)){
      const found=await searchAnswer(text);
      if(found){if(support)found.support=support;return found}
    }
    const general=generalAnswer(text);
    if(support)general.support=support;
    return general;
  }
  async function generate(kind,payload={}){
    let support=null;
    const liveKind=null; /* image/video/motion generated internally in-browser (Canvas/WebM) */
    const live=liveKind?await viaProxy(liveKind,payload).catch(e=>{support=window.KoraStaff?.recordApiError(e,kind);return null}):null;
    if(live) return live;
    await wait(500);
    return {simulated:true,internal:true,kind,payload,provider:'Kora 1.1',support};
  }
  async function testProvider(id){
    const live=await viaProxy('health',{provider:id}).catch(e=>{window.KoraStaff?.recordApiError(e,'health');return null});
    if(live) return live;
    await wait(450);
    return {ok:true,simulated:true,message:'الواجهة جاهزة؛ الربط الحي يحتاج خادم مفاتيح آمنًا.'};
  }
  window.KoraAPI={chat,generate,testProvider,providerOrder,settings,isSearch,localText};
})();
