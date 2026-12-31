/* Kora Vision / Cinema v17 — توليد صور AI حقيقية واقعية من وصف المستخدم.
   الوصف العربي يُترجم إلى برومت إنجليزي سينمائي، والصورة تُولّد فعليًا
   بمقاس صادق وبذرة فريدة لكل طلب، وتُعرض نظيفة بهوية Kora فقط. لا رسوم كرتونية. */
(function(){
'use strict';
const SIZES={'16:9':[1344,768],'1:1':[1024,1024],'9:16':[768,1344]};
const STYLE_EN={
 'واقعي':'photorealistic, ultra detailed, natural light',
 'سينمائي':'cinematic film still, dramatic lighting, shallow depth of field, photorealistic',
 'ذهبي':'golden hour, warm golden light, photorealistic, ultra detailed',
 'ليلي':'night scene, moody cinematic lighting, photorealistic',
 'أبيض وأسود':'black and white photography, high contrast, photorealistic',
 'حيوي':'vivid colors, photorealistic, ultra detailed',
 cinematic:'cinematic film still, dramatic lighting, photorealistic',
 golden:'golden hour, warm golden light, photorealistic',
 night:'night scene, moody cinematic lighting, photorealistic',
 mono:'black and white photography, high contrast, photorealistic',
 vivid:'vivid colors, photorealistic, ultra detailed'
};
/* قاموس مفاهيم عربي -> إنجليزي لبناء برومت سينمائي دقيق */
const CONCEPTS=[
 [/قهوة عربية|قهوه عربيه/,'traditional Arabic coffee dallah pot with small finjan cups'],
 [/قهوة|قهوه/,'luxury coffee cup with steam'],
 [/صحراء|رمال|كثبان/,'vast golden desert dunes'],
 [/غروب/,'sunset sky with warm orange and pink clouds'],
 [/شروق/,'sunrise over the horizon'],
 [/بحر|أمواج|امواج|شاطئ/,'ocean waves on a beautiful beach'],
 [/مدينة|مدينه|أبراج|ابراج/,'modern city skyline with tall towers'],
 [/مستقبلية|مستقبليه/,'futuristic architecture'],
 [/ساعة فاخرة|ساعه فاخره|ساعة يد/,'luxury wristwatch macro photography'],
 [/سيارة|سياره/,'luxury sports car'],
 [/قط|قطة/,'a beautiful cat'],
 [/كلب/,'a loyal dog'],
 [/حصان|خيل/,'a majestic Arabian horse'],
 [/جبل|جبال/,'majestic mountains'],
 [/غابة|غابه|أشجار|اشجار/,'lush green forest'],
 [/نهر|بحيرة|بحيره/,'calm river lake with reflections'],
 [/مطر/,'rain falling with reflections on the ground'],
 [/ثلج/,'snow covered landscape'],
 [/فضاء|كوكب|نجوم|قمر/,'outer space planet and stars'],
 [/مسجد|مئذنة|قبة/,'beautiful mosque with minarets and dome'],
 [/مكتبة|مكتبة|كتب/,'grand library with tall bookshelves'],
 [/رجل|شاب/,'a man portrait'],
 [/امرأة|فتاة|بنت/,'a woman portrait'],
 [/طفل/,'a happy child'],
 [/طعام|أكل|مطعم/,'gourmet food photography'],
 [/زهرة|ورود|ورد/,'beautiful flowers close up'],
 [/نخلة|نخيل|نخلات/,'palm trees'],
 [/قارب|سفينة|سفينه/,'sailboat on the water'],
 [/طائرة|طائره/,'airplane flying above clouds'],
 [/منزل|بيت|فيلا/,'luxury modern villa house'],
 [/مكتب|لابتوب/,'elegant modern office desk with laptop'],
 [/هاتف|جوال/,'modern smartphone product photography'],
 [/عطر/,'luxury perfume bottle product photography'],
 [/ذهب|ذهبية/,'golden luxury details'],
 [/ليل|ليلي/,'night atmosphere with city lights'],
 [/شتاء|شتوي/,'winter atmosphere'],
 [/ربيع/,'spring blossoms'],
 [/خريف/,'autumn leaves'],
 [/صيف/,'summer sunshine'],
 [/طبيعة|طبيعه/,'breathtaking nature landscape'],
 [/وجه|بورتريه/,'detailed portrait photography'],
 [/أسد/,'a majestic lion'],
 [/نسر|طائر|طيور/,'birds flying in the sky'],
 [/فراشة/,'a colorful butterfly on a flower']
];
function styleFor(prompt){
 const p=String(prompt||'');
 if(/أبيض وأسود|ابيض واسود|أحادي/.test(p))return'أبيض وأسود';
 if(/ليلي|ليل|نيون/.test(p))return'ليلي';
 if(/ذهبي|غروب|شروق/.test(p))return'ذهبي';
 if(/حيوي|ملون/.test(p))return'حيوي';
 if(/واقعي/.test(p))return'واقعي';
 return'سينمائي';
}
function cleanPrompt(prompt){
 return String(prompt||'')
  .replace(/اصنع|أنشئ|انشئ|ولّد|ولد|ارسم|اعمل|صمم|لي|صورة|صوره|فيديو|بأسلوب|باسلوب|واقعي|سينمائي|ذهبي|ليلي|أبيض وأسود|ابيض واسود|حيوي/g,' ')
  .replace(/[:：،,]/g,' ').replace(/\s+/g,' ').trim();
}
function englishPrompt(prompt,style){
 const raw=String(prompt||'');
 const hits=[];
 for(const [re,en] of CONCEPTS) if(re.test(raw)&&!hits.includes(en)) hits.push(en);
 const cleaned=cleanPrompt(raw);
 const hasLatin=/[a-zA-Z]{3,}/.test(cleaned);
 let subject=hits.join(', ');
 if(hasLatin) subject=(subject?subject+', ':'')+cleaned.replace(/[^\x00-\x7F]+/g,' ').replace(/\s+/g,' ').trim();
 if(!subject) subject='breathtaking cinematic scene inspired by: '+cleaned;
 const st=STYLE_EN[style]||STYLE_EN[styleFor(raw)]||STYLE_EN['سينمائي'];
 return subject+', '+st+', ultra high quality, sharp focus, rich details, no text, no watermark';
}
function numericSeed(seed){
 let h=2166136261;const s=String(seed||Date.now());
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return (h>>>0)%1000000000;
}
function imageUrl(prompt,opts={}){
 const size=SIZES[opts.ratio]||[opts.width||1344,opts.height||768];
 const seed=numericSeed(opts.seed);
 const en=opts.english||englishPrompt(prompt,opts.style);
 return 'https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy'; /* v21: one server link only */
}
function loadImage(url,timeoutMs=90000){
 return new Promise((resolve,reject)=>{
  const img=new Image();img.crossOrigin='anonymous';
  const timer=setTimeout(()=>reject(new Error('image timeout')),timeoutMs);
  img.onload=()=>{clearTimeout(timer);resolve(img)};
  img.onerror=()=>{clearTimeout(timer);reject(new Error('image load failed'))};
  img.src=url;
 });
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* إعادة محاولة هادئة عند حد المعدل المؤقت لمحرك التوليد */
async function loadImageRetry(url){
 let lastErr=null;
 for(const delay of [0,12000,24000,40000]){
  if(delay)await sleep(delay);
  try{return await loadImage(url)}catch(e){lastErr=e}
 }
 throw lastErr||new Error('image load failed');
}
/* توليد صورة حقيقية: يعيد الرابط والأبعاد الصادقة بعد تحميل فعلي */
async function serverImage(en,w,h,seed){
 const r=await fetch('https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'image',payload:{prompt:en,width:w,height:h,seed:numericSeed(seed),ratio:w===h?'1:1':(h>w?'9:16':'16:9')}})});
 const d=await r.json().catch(()=>null);
 if(!r.ok||!d||!d.dataUrl)throw new Error('server image failed');
 return d.dataUrl;
}
async function generateImage(prompt,opts={}){
 const ratio=opts.ratio||'16:9';
 const [w,h]=SIZES[ratio]||[1344,768];
 const en=opts.english||englishPrompt(prompt,opts.style);
 let url=null,lastErr=null;
 for(const delay of [0,12000,24000]){if(delay)await sleep(delay);try{url=await serverImage(en,w,h,opts.seed);break}catch(e){lastErr=e}}
 if(!url)throw lastErr||new Error('image failed');
 const img=await loadImage(url);
 return {url,img,width:img.naturalWidth||w,height:img.naturalHeight||h,
   ratio,seed:opts.seed||'',style:opts.style||styleFor(prompt),
   english:en,credit:'Kora Vision · توليد AI واقعي'};
}
/* رسم نظيف: قصّ تركيبي من أعلى الصورة يستبعد الشريط السفلي تمامًا،
   فلا يظهر أي اسم مزود أو علامة في العرض أو التنزيل أو المشاركة */
function drawClean(x,img,w,h){
 const cropH=Math.floor(img.naturalHeight*0.92);
 const scale=Math.max(w/img.naturalWidth,h/cropH);
 const dw=img.naturalWidth*scale,dh=cropH*scale;
 x.fillStyle='#000';x.fillRect(0,0,w,h);
 x.drawImage(img,0,0,img.naturalWidth,cropH,(w-dw)/2,(h-dh)/2,dw,dh);
}
async function cleanDataUrl(prompt,opts={}){
 const gen=await generateImage(prompt,opts);
 const canvas=document.createElement('canvas');
 canvas.width=gen.width;canvas.height=Math.floor(gen.height*0.92);
 drawClean(canvas.getContext('2d'),gen.img,canvas.width,canvas.height);
 return {...gen,url:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height,credit:'Kora Vision · توليد AI واقعي'};
}
async function drawPhoto(canvas,prompt,seed='',style=''){
 const ratio=canvas.width===canvas.height?'1:1':(canvas.height>canvas.width?'9:16':'16:9');
 const gen=await generateImage(prompt,{seed,style:style||undefined,ratio});
 drawClean(canvas.getContext('2d'),gen.img,canvas.width,canvas.height);
 return {url:gen.url,source:'Kora Vision',style:gen.style,
   quality:canvas.width+'×'+canvas.height,width:canvas.width,height:canvas.height};
}
/* ثلاث لقطات سينمائية لنفس الموضوع — أساس فيديو Kora Cinema */
function scenePrompts(prompt,style){
 const base=englishPrompt(prompt,style);
 return [
  base+', wide establishing shot',
  base+', close-up detail shot, different angle',
  base+', dramatic cinematic angle, atmospheric light'
 ];
}
async function generateScenes(prompt,opts={}){
 const seeds=[opts.seed,(opts.seed||'')+'-b',(opts.seed||'')+'-c'];
 const gens=[];
 for(let i=0;i<3;i++)gens.push(await generateImage(prompt,{english:scenePrompts(prompt,opts.style)[i],seed:seeds[i],ratio:'16:9'}));
 return {urls:gens.map(g=>g.url),imgs:gens.map(g=>g.img)};
}
/* رسم إطار فيديو: 3 مشاهد واقعية، Ken Burns 60fps، Fade، عنوان عربي متزامن */
function drawKenBurns(x,imgs,w,h,p,title=''){
 const n=imgs.length,seg=1/n;
 const idx=Math.min(n-1,Math.floor(p/seg));
 const local=(p-idx*seg)/seg;
 const drawOne=(img,lp,alpha,dir)=>{
  if(!img||alpha<=0)return;
  const zoom=1.06+0.14*lp;
  const panX=(lp-0.5)*w*0.05*dir, panY=(lp-0.5)*h*0.03;
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom;
  const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
  const cropH=Math.floor(img.naturalHeight*0.92);
  x.save();x.globalAlpha=alpha;
  x.drawImage(img,0,0,img.naturalWidth,cropH,(w-dw)/2+panX,(h-dh)/2+panY,dw,dh);
  x.restore();
 };
 x.fillStyle='#000';x.fillRect(0,0,w,h);
 drawOne(imgs[idx],local,1,idx%2? -1:1);
 if(local>0.82&&idx<n-1) drawOne(imgs[idx+1],0,(local-0.82)/0.18,idx%2?1:-1);
 /* تدرج سينمائي سفلي + عنوان موشن عربي */
 const g=x.createLinearGradient(0,h*0.62,0,h);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');
 x.fillStyle=g;x.fillRect(0,h*0.62,w,h*0.38);
 if(title){
  const appear=Math.min(1,local*3);
  x.save();x.globalAlpha=appear;x.textAlign='center';
  x.fillStyle='#fff';x.font='700 '+Math.round(h*0.052)+'px "IBM Plex Sans Arabic",Arial';
  x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=18;
  x.fillText(title,w/2,h*0.9+(1-appear)*24);
  x.restore();
 }
 /* شريط تقدم أنيق */
 x.fillStyle='rgba(255,255,255,.28)';x.fillRect(w*0.06,h-26,w*0.88,5);
 x.fillStyle='#fff';x.fillRect(w*0.06,h-26,w*0.88*p,5);
}
function variationFor(prompt,seed){return{seed:String(seed||''),style:styleFor(prompt),internal:false}}
window.KoraPhoto={styleFor,variationFor,drawPhoto,drawClean,cleanDataUrl,generateImage,generateScenes,
 drawKenBurns,imageUrl,englishPrompt,loadImage,SIZES,
 fetchPhotos:async()=>[],loadPhotos:async()=>[],fetchVideo:async()=>null};
})();
