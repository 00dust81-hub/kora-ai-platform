# Kora AI 1.1

منصة وكيل سحابي عربية بالأسود الخالص `#000000`، دون إيموجي ملونة، وبأيقونات SVG أحادية بسمك 1.6.

- بوابة دخول ذكية مرتبطة بحساب Klear عند وجوده على الجهاز، مع إنشاء حساب وتحقق OTP وصفحة سياسات سوداء.
- واجهة محادثة نظيفة للجوال واللابتوب، باقة إرفاق من 5 أيقونات، وإملاء صوتي وردود متدفقة.
- 57 مهارة وتكاملًا و7 استوديوهات ولابتوب سحابي مرئي.
- محرك الواجهة معزول في `js/api-adapter.js`؛ الربط الحي يتم عبر خادم آمن ولا توضع مفاتيح في المتصفح.
- v4: موظف دعم وصيانة يرصد عطل API ويشخّص ويجهز تقرير تصعيد لـ Muse (نسخ/رابط GitHub)، وموظف أمن سيبراني يفحص الرسائل ويحظر محليًا تلقائيًا عند الحقن/الإساءة مع سجل وفك حظر برمز مالك.
- الربط الحي: انشر `supabase/functions/kora-proxy` كدالة Supabase باسم `kora-proxy`، وضع المفاتيح في أسرار الخادم فقط: `OPENROUTER_API_KEY` و`GROQ_API_KEY` و`MISTRAL_API_KEY` و`DEEPSEEK_API_KEY` للمحادثة مع بدائل تلقائية، و`STABILITY_API_KEY` للصور، و`ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID` للصوت. الواجهة مربوطة افتراضيًا بـ `https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy` ويمكن تغييره من صفحة «الموظفون». لا مفاتيح في المتصفح أو GitHub.
- حدود صريحة: الحظر الحالي محلي على الجهاز/المتصفح؛ الحظر الشامل للحساب/IP والاستدعاء التلقائي لـ Muse يحتاجان خادمًا وقاعدة بيانات وقناة إشعارات. الفيديو الحي يحتاج مزود فيديو منفصلًا.

- v7: المعالجة الداخلية مخفية تمامًا عن المستخدم؛ Kora ترد طبيعيًا فقط، ومساحة الإدارة الداخلية للمالك فقط عبر #owner بعد دخوله.
- v11: محرك مشاهد Canvas غني مطابق للوصف (مدينة/غروب/بحر/طبيعة/فضاء/صحراء/حيوانات/سيارة/قهوة) بصورة PNG وفيديو WebM متحرك فعليًا عبر MediaRecorder، مع تنزيل ومشاركة وإعادة توليد ببذرة جديدة.

- v13: صورة وفيديو أقوى — صورة 1920×1080 بمطابقة أدق (مرشحات متعددة وتقييم مفاهيم) وتحسين حدة وألوان وأزرار أسلوب (واقعي/سينمائي/ذهبي/ليلي/أبيض وأسود)، ومحاولة محرك خادم آمن أولًا إن هُيئت أسراره. الفيديو مشهد واقعي يتحرك فعليًا (أمواج/عناصر حقيقية من Wikimedia Commons) لا تحريك كاميرا على صورة، مع احتياطي WebM سينمائي عند غياب مشهد مطابق.

- v14: كل طلب صورة/فيديو ناتج جديد فريد لا يتكرر لنفس الوصف — بذرة مضمونة بعدّاد دائم وعشوائي تشفيري، سجل دائم في الجهاز للمصادر المستخدمة يستبعدها من الطلبات التالية، بحث أوسع بصفحات مختلفة، وتركيب/قص/أسلوب/تدرج مختلف لكل صورة وبداية/سرعة/فلتر مختلف لكل فيديو. اختُبر: 4 صور و6 فيديوهات بنفس الوصف، كلها مختلفة.

- v15: منع تكرار فعلي ومطابقة صارمة — هوية قانونية للمصدر وسجل دائم يستبعد أي مصدر مستخدم (بكل صيغ رابطه)، لا رجوع أبدًا لمصدر مستخدم أو خارج الوصف (الاحتياطي مشهد مولّد فريد)، المرشح يجب أن يحقق كل مفاهيم الوصف معًا (مدينة+بحر+غروب، أمواج تعني موجًا فعليًا)، اختيار موحّد بلا هيمنة مصدر مفضل، جلب واحد للصورة وحفظ مصدرها مع الرسالة فلا تتغير عند إعادة الرسم.

- v16: توليد داخلي فقط — فريق Kora يولّد كل صورة وفيديو من الصفر داخل المنصة ببذرة فريدة، لا مكتبات ولا وسائط جاهزة ولا جلب خارجي للوسائط، وعناصر المشهد نفسها تتحرك دون حركة كاميرا. منع تكرار الكلام مرتين في الردود، بحث ويب حقيقي متعدد المصادر (ذهب/عملات/طقس/موسوعة/أخبار حية مع روابط)، ووكلاء ينفذون المهام فعليًا مع فحص أمن وجودة وتسجيل حالة المهمة.

## Kora server — one link, 16 providers (v21)
Server URL: https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy
POST {"kind":"health"} | {"kind":"chat","payload":{"prompt":"..."}} | {"kind":"image","payload":{"prompt":"..."}} | {"kind":"voice","payload":{"text":"..."}}
Providers in fallback order: OpenRouter, Groq, Mistral AI, DeepSeek, OpenAI, Google Gemini,
Anthropic Claude, Together AI, Cerebras, SambaNova, Fireworks AI, Cohere, xAI Grok,
Perplexity, Hugging Face, free fallback (no key).
Keys ONLY as Supabase Edge Function secrets: OPENROUTER_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY,
DEEPSEEK_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY, TOGETHER_API_KEY,
CEREBRAS_API_KEY, SAMBANOVA_API_KEY, FIREWORKS_API_KEY, COHERE_API_KEY, XAI_API_KEY,
PERPLEXITY_API_KEY, HUGGINGFACE_API_KEY, STABILITY_API_KEY, ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID.
Never put keys in GitHub, browser code, or chat. Missing secret = provider skipped automatically.

## v22 — video reliability fix
- Server image generation walks backup engines (optional Stability / Cloudflare Workers AI /
  Hugging Face / Pollinations key secrets, then two free server-side routes/models), validates
  real image bytes, and retries a second round with a new seed.
- Cinema keeps successful scenes and retries only the fallen scene (4 rounds, fresh seed).
- Rejected scene promises are evicted from cache, so repeating a request retries for real.
- Real error (including rate-limit) is shown instead of a generic reply.
- Honest limit: output remains 3 AI scenes animated as an 8s WebM; true photographic
  video still needs a separate video provider/key.
