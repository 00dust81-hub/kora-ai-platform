/* Kora Photo v15 — منع تكرار فعلي + مطابقة صارمة لكل مفاهيم الوصف — كل طلب ناتج جديد فريد: سجل منع تكرار + بذرة/تركيب/أسلوب مختلف — أقوى: مرشحات متعددة، تقييم مطابقة، تحسين حدة/ألوان، فيديو واقعي متحرك — صور فوتوغرافية حقيقية مفتوحة مطابقة للوصف.
   المصدر الأساسي Wikimedia Commons (بحث حي + ترخيص/مؤلف)، واحتياطي Openverse.
   الفيديو: حركة Ken Burns سينمائية على الصور الواقعية نفسها + لمعان أمواج للبحر. */
(function(){
'use strict';
const DICT=[
 [/مدينة مستقبلية|مستقبلية/,'futuristic city skyline'],[/مدينة|مدينه/,'city skyline'],[/غروب/,'sunset'],[/شروق/,'sunrise'],
 [/بحر|شاطئ|شاطي|أمواج|امواج|موج/,'ocean sea waves beach'],[/نهر/,'river'],[/بحيرة|بحيره/,'lake'],[/شلال/,'waterfall'],
 [/جبل|جبال/,'mountains'],[/غابة|غابه|شجر|أشجار/,'forest trees'],[/طبيعة|طبيعه/,'nature landscape'],[/ورد|زهور|زهرة/,'flowers'],
 [/صحراء|رمال/,'desert dunes'],[/ثلج|شتاء/,'snow winter'],[/مطر/,'rain'],[/سماء|غيوم|سحاب/,'sky clouds'],
 [/فضاء|كوكب|نجوم|مجرة/,'space planet stars'],[/قمر/,'moon'],[/صاروخ/,'rocket launch'],
 [/قط|قطة|قطه/,'cat'],[/كلب/,'dog'],[/طائر|طيور|عصفور/,'bird'],[/حصان/,'horse'],[/أسد|اسد/,'lion'],[/فراشة/,'butterfly'],
 [/سيارة|سياره/,'car road'],[/طائرة|طياره/,'airplane'],[/قارب|سفينة|سفينه/,'boat ship'],[/قطار/,'train'],
 [/قهوة|قهوه/,'coffee cup'],[/طعام|أكل|اكل/,'food'],[/بيت|منزل/,'house'],[/قصر/,'palace'],[/مسجد/,'mosque'],[/كنيسة/,'church'],
 [/شارع/,'street'],[/جسر/,'bridge'],[/مكتب/,'office desk'],[/حاسوب|لابتوب|كمبيوتر/,'laptop computer'],[/هاتف|جوال/,'smartphone'],
 [/شخص|رجل|امرأة|امراه|إنسان|انسان/,'person portrait'],[/طفل/,'child'],[/كتاب|كتب|مكتبة|مكتبه/,'books library'],
 [/ليل|ليلي/,'night'],[/نهار/,'daylight'],[/ربيع/,'spring'],[/خريف/,'autumn'],[/صيف/,'summer'],
 [/غزة|غزه/,'Gaza'],[/فلسطين/,'Palestine'],[/القدس/,'Jerusalem'],[/مصر|القاهرة/,'Cairo Egypt'],[/دبي/,'Dubai'],[/باريس/,'Paris'],[/لندن/,'London'],[/نيويورك/,'New York']
];
const BAD=/\b(map|diagram|logo|icon|chart|flag|coat of arms|screenshot|painting|drawing|illustration|poster|stamp|banknote|coin|seal|emblem|plan|blueprint|graph|timeline|collage|montage|text|sign|label|infographic)\b/i;
function queryFor(prompt){
  const p=String(prompt||'');
  const terms=[];
  for(const [re,en] of DICT){if(re.test(p)&&!terms.includes(en))terms.push(en)}
  // كلمات إنجليزية كتبها المستخدم نفسه
  const latin=(p.match(/[a-zA-Z]{3,}(?:\s+[a-zA-Z]{3,})*/g)||[]).join(' ')
    .replace(/\b(make|create|generate|draw|image|photo|picture|video|please|the|and|with|for|kora)\b/gi,' ').replace(/\s+/g,' ').trim();
  if(latin)terms.unshift(latin);
  if(!terms.length)terms.push('beautiful landscape photography');
  return terms.slice(0,4).join(' ');
}
const STYLES=[[/سينمائي|سينما|درامي/,'cinematic'],[/ذهبي|دافئ|دافي/,'golden'],[/ليلي|ليل|نيون/,'night'],[/أبيض وأسود|ابيض واسود|أحادي/,'mono'],[/هادئ|ناعم|حالم/,'soft'],[/حيوي|ملون|مشرق/,'vivid']];
function styleFor(prompt){const p=String(prompt||'');for(const[re,st]of STYLES)if(re.test(p))return st;return /غروب|شروق/.test(p)?'golden':'cinematic'}
function conceptsFor(prompt){const p=String(prompt||'');const out=[];for(const[re,en]of DICT)if(re.test(p))out.push(en);return out}
function seedNum(seed){let h=2166136261;const s=String(seed||'kora');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
/* v14: منع التكرار — سجل دائم لكل مصدر استُخدم، فلا يرجع نفس الصورة/الفيديو لنفس الوصف */
/* v15: مطابقة صارمة — المرشح يجب أن يحقق كل مفاهيم الوصف، لا بعضها */
const GROUPS=[
 ['city',/مدينة|مدينه|مستقبلية/,/\b(city|skyline|urban|downtown|skyscrapers?|metropolis|buildings?)\b/i],
 ['waves',/أمواج|امواج|موج/,/\b(waves?|surf|breaking)\b/i],
 ['sea',/بحر|شاطئ|شاطي|أمواج|امواج|موج/,/\b(ocean|sea|waves?|beach|coast(al)?|shore|surf|seaside|waterfront|harbou?r|bay)\b/i],
 ['sunset',/غروب|شروق/,/\b(sunset|sunrise|dusk|golden hour|twilight)\b/i],
 ['cat',/قط|قطة|قطه/,/\b(cat|kitten)\b/i],['dog',/كلب/,/\b(dog|puppy)\b/i],
 ['bird',/طائر|طيور|عصفور/,/\b(bird|birds)\b/i],['horse',/حصان/,/\bhorse\b/i],
 ['car',/سيارة|سياره/,/\b(car|automobile)\b/i],['plane',/طائرة|طياره/,/\b(airplane|aircraft|plane)\b/i],
 ['boat',/قارب|سفينة|سفينه/,/\b(boat|ship|sailboat|yacht)\b/i],['coffee',/قهوة|قهوه/,/\bcoffee\b/i],
 ['forest',/غابة|غابه|شجر|أشجار/,/\b(forest|trees?|woods)\b/i],['mountain',/جبل|جبال/,/\b(mountains?|alpine|peak)\b/i],
 ['lake',/بحيرة|بحيره/,/\blake\b/i],['river',/نهر/,/\briver\b/i],['waterfall',/شلال/,/\bwaterfalls?\b/i],
 ['desert',/صحراء|رمال/,/\b(desert|dunes?)\b/i],['snow',/ثلج|شتاء/,/\b(snow|winter)\b/i],
 ['rain',/مطر/,/\brain\b/i],['flowers',/ورد|زهور|زهرة/,/\b(flowers?|blossom)\b/i],
 ['space',/فضاء|كوكب|نجوم|مجرة/,/\b(space|planet|stars?|galaxy|nebula)\b/i],['moon',/قمر/,/\bmoon\b/i],
 ['mosque',/مسجد/,/\bmosque\b/i],['bridge',/جسر/,/\bbridge\b/i],['house',/بيت|منزل/,/\b(house|home|cottage)\b/i],
 ['night',/ليل|ليلي/,/\b(night|nighttime|city lights)\b/i],['nature',/طبيعة|طبيعه/,/\b(nature|landscape|meadow|valley)\b/i]
];
function queryVariants(prompt){
  const keys=requiredGroups(prompt).map(g=>g[0]).sort().join('+');
  const map={
   'city+sea+sunset':['coastal city sunset','city waterfront sunset','skyline sea sunset','harbor city dusk','seaside city sunset'],
   'city+sea':['coastal city','city waterfront','skyline harbor','seaside city'],
   'sea+sunset':['ocean sunset','beach sunset','sea dusk waves','coast sunset'],
   'city+sunset':['city skyline sunset','downtown dusk','urban sunset'],
   'sea+waves':['sea waves','waves','beach waves','surf waves'],'sea':['sea waves','ocean coast','beach shore'],
   'sunset':['sunset landscape','golden hour sky','dusk horizon'],
   'city':['city skyline','downtown buildings','urban skyline']
  };
  return map[keys]||[queryFor(prompt)];
}
function requiredGroups(prompt){const p=String(prompt||'');return GROUPS.filter(g=>g[1].test(p))}
function strictMatch(x,prompt){
  const req=requiredGroups(prompt);if(!req.length)return true;
  const text=((x.title||'')+' '+(x.tags||[]).join(' ')).toLowerCase();
  return req.every(g=>g[2].test(text)||(x.tags||[]).includes(g[0]));
}
/* هوية قانونية للمصدر: نفس الملف بصيغ/روابط مختلفة = نفس الناتج ويُمنع تكراره */
function canonId(x){
  const raw=typeof x==='string'?x:((x&&(x.full||x.url))||'');
  let u=String(raw).split('#')[0].split('?')[0];
  try{u=decodeURIComponent(u)}catch(e){}
  const uns=u.match(/photo-([0-9]+-[a-z0-9]+)/i);if(uns)return 'unsplash:'+uns[1].toLowerCase();
  let base=u.split('/').pop().toLowerCase().replace(/^\d+px-/,'').replace(/\.(webm|mp4|mov|jpe?g|png|webp)(\.jpe?g)?$/,'');
  return base||u.toLowerCase();
}
const USED_KEY='kora_media_used_v15';
const memUsed={image:new Set(),video:new Set()};
function loadUsed(){try{
  for(const key of[USED_KEY,'kora_media_used_v14']){
    const o=JSON.parse(localStorage.getItem(key)||'{}');
    for(const k of['image','video'])(o[k]||[]).forEach(u=>memUsed[k].add(canonId(u)));
  }}catch(e){}}
loadUsed();
function isUsed(kind,x){return !!x&&memUsed[kind].has(canonId(x))}
function markUsed(kind,x){if(!x)return;const id=canonId(x);memUsed[kind].add(id);
  try{const o=JSON.parse(localStorage.getItem(USED_KEY)||'{}');o[kind]=[...(o[kind]||[]).filter(u=>u!==id),id].slice(-500);localStorage.setItem(USED_KEY,JSON.stringify(o))}catch(e){}}
function rngFor(seed){let a=seedNum(seed)||1;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* تركيب فريد لكل بذرة: قص/زاوية/أسلوب/تدرج/بداية فيديو مختلفة حتى لو تشابه الوصف */
function variationFor(prompt,seed){
  const r=rngFor(seed+'|'+prompt);
  const explicit=STYLES.some(([re])=>re.test(prompt||''));
  const styles=explicit?[styleFor(prompt)]:['cinematic','golden','vivid','soft','cinematic','golden'];
  return {seed:String(seed||''),zoom:1.03+r()*0.20,panX:(r()*2-1)*0.75,panY:(r()*2-1)*0.55,
    style:styles[Math.floor(r()*styles.length)],warm:0.04+r()*0.14,vignette:0.20+r()*0.24,
    grain:Math.floor(r()*1e9),startAt:Math.floor(r()*14),rate:0.92+r()*0.16,
    filter:`saturate(${(1.05+r()*0.25).toFixed(2)}) contrast(${(1.03+r()*0.12).toFixed(2)}) brightness(${(0.98+r()*0.08).toFixed(2)})`};
}
function weightedPick(list,rng,topN=12){
  const top=list.slice(0,Math.min(topN,list.length));if(!top.length)return null;
  const weights=top.map((x,i)=>Math.pow(Math.max(1,(x.score||0)-(top[top.length-1].score||0)+4),1.6)/(1+i*0.8));
  let roll=rng()*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<top.length;i++){roll-=weights[i];if(roll<=0)return top[i]}
  return top[top.length-1];
}
async function fetchCommons(q,offset=0){
  const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*'
    +'&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset='+offset+'&gsrsearch='+encodeURIComponent('filetype:bitmap '+q)
    +'&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiurlwidth=1280'
    +'&iiextmetadatafilter=LicenseShortName%7CArtist';
  const r=await fetch(u,{headers:{'Api-User-Agent':'KoraAI/1.1 (https://00dust81-hub.github.io/kora-ai-platform/)'}});
  if(!r.ok)throw new Error('commons '+r.status);
  const j=await r.json();
  const pages=(j.query&&j.query.pages)||[];
  return pages.map(pg=>{
    const ii=(pg.imageinfo||[])[0];if(!ii)return null;
    const meta=ii.extmetadata||{};
    const strip=v=>String((v&&v.value)||'').replace(/<[^>]*>/g,'').trim();
    return {title:pg.title.replace(/^File:/,''),url:ii.thumburl||ii.url,full:ii.url,page:ii.descriptionurl,
      width:ii.thumbwidth||ii.width,height:ii.thumbheight||ii.height,ow:ii.width,oh:ii.height,mime:ii.mime,
      license:strip(meta.LicenseShortName),author:strip(meta.Artist),source:'Wikimedia Commons',index:pg.index||99};
  }).filter(Boolean);
}
async function fetchOpenverse(q,page=1){
  const u='https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size=30&page='+page+'&filter_dead=false&license_type=all';
  const r=await fetch(u);if(!r.ok)throw new Error('openverse '+r.status);
  const j=await r.json();
  return (j.results||[]).map((x,i)=>({title:x.title||'',url:x.url,full:x.url,page:x.foreign_landing_url,
    width:x.width,height:x.height,ow:x.width,oh:x.height,mime:'image/jpeg',
    license:(x.license||'').toUpperCase(),author:x.creator||'',source:'Openverse',index:i}));
}
function rank(list,q){
  const words=q.toLowerCase().split(/\s+/).filter(w=>w.length>2);
  return list.filter(x=>{
    if(!x.url||!/^https:/.test(x.url))return false;
    if(x.mime&&!/image\/(jpeg|jpg)/.test(x.mime))return false;
    if(BAD.test(x.title))return false;
    if((x.ow||0)<900)return false;
    if(x.ow&&x.oh&&x.ow<x.oh*1.05)return false; // أفقي مناسب 16:9
    return true;
  }).map(x=>{
    const t=x.title.toLowerCase();
    let s=100-x.index;
    for(const w of words)if(t.includes(w))s+=18;
    if(x.ow>=2400)s+=10;else if(x.ow>=1600)s+=6;
    if(/sunset|sunrise|golden/.test(t)&&/sunset|sunrise/.test(q))s+=14;
    return {...x,score:s};
  }).sort((a,b)=>b.score-a.score);
}

/* مجموعات فوتوغرافية منتقاة (Unsplash) — مطابقة مضمونة للفئات الشائعة */
const U=id=>'https://images.unsplash.com/photo-'+id+'?w=1920&q=90&auto=format&fit=crop';
const POOLS=[
 [/مدينة.*(بحر|شاط)|(?:بحر|شاط).*مدينة|مدينة.*غروب|غروب.*مدينة/,['1477959858617-67f85cf4f1df','1514565131-fce0801e5785']],
 [/أمواج|امواج|موج|بحر|شاطئ|شاطي/,['1500375592092-40eb2168fd21','1518837695005-2083093ee35b','1507525428034-b723cf961d3e','1519046904884-53103b34b206','1505142468610-359e7d316be0']],
 [/غروب|شروق/,['1507525428034-b723cf961d3e','1470252649378-9c29740c9fa8','1495616811223-4d98c6e9c869','1419242902214-272b3f66ee7a']],
 [/مدينة|مدينه|مستقبلية/,['1477959858617-67f85cf4f1df','1514565131-fce0801e5785','1449824913935-59a10b8d2000','1480714378408-67cf0d13bc1b','1519501025264-65ba15a82390']],
 [/غابة|غابه|شجر|طبيعة|طبيعه/,['1441974231531-c6227db76b6e','1470071459604-3b5ec3a7fe05','1447752875215-b2761acb3c5d','1472214103451-9374bd1c798e']],
 [/جبل|جبال/,['1506905925346-21bda4d32df4','1469474968028-56623f02e42e','1454496522488-7a8e488e8606']],
 [/بحيرة|بحيره|نهر/,['1439066615861-d1af74d74000','1437482078695-73f5ca6c96e2','1476514525535-07fb3b4ae5f1']],
 [/شلال/,['1432405972618-c60b0225b8f9','1433086966358-54859d0ed716']],
 [/فضاء|كوكب|نجوم|مجرة|قمر/,['1451187580459-43490279c0fa','1462331940025-496dfbfc7564','1419242902214-272b3f66ee7a','1446776877081-d282a0f896e2']],
 [/صحراء|رمال/,['1509316785289-025f5b846b35','1473580044384-7ba9967e16a0','1547234935-80c7145ec969']],
 [/ثلج|شتاء/,['1418985991508-e47386d96a71','1477601263568-180e2c6d046e','1483664852095-d6cc6870702d']],
 [/مطر/,['1428592953211-077101b2021b','1519692933481-e162a57d6721']],
 [/ورد|زهور|زهرة/,['1490750967868-88aa4486c946','1469259943454-aa100abba749','1457089328109-e5d9bd499191']],
 [/قط|قطة|قطه/,['1514888286974-6c03e2ca1dba','1495360010541-f48722b34f7d','1533738363-b7f9aef128ce']],
 [/كلب/,['1543466835-00a7907e9de1','1583511655857-d19b40a7a54e','1477884213360-7e9d7dcc1e48']],
 [/طائر|طيور|عصفور/,['1444464666168-49d633b86797','1555169062-013468b47731']],
 [/حصان/,['1553284965-83fd3e82fa5a']],
 [/سيارة|سياره/,['1503376780353-7e6692767b70','1494976388531-d1058494cdd8','1502877338535-766e1452684a']],
 [/طائرة|طياره/,['1436491865332-7a61a109cc05','1474302770737-173ee21bab63']],
 [/قارب|سفينة|سفينه/,['1544551763-46a013bb70d5','1500514966906-fe245eea9344']],
 [/قهوة|قهوه/,['1495474472287-4d71bcdd2085','1509042239860-f550ce710b93','1447933601403-0c6688de566e']],
 [/طعام|أكل|اكل/,['1504674900247-0877df9cc836','1512621776951-a57141f2eefd']],
 [/جسر/,['1449034446853-66c86144b0ad','1477959858617-67f85cf4f1df']],
 [/شارع|ليل/,['1519501025264-65ba15a82390','1477959858617-67f85cf4f1df','1514565131-fce0801e5785']],
 [/حاسوب|لابتوب|كمبيوتر|مكتب/,['1496181133206-80ce9b88a853','1519389950473-47ba0277781c']],
 [/كتاب|كتب|مكتبة|مكتبه/,['1481627834876-b7833e8f5570','1507842217343-583bb7270b66']],
 [/شخص|رجل|امرأة|امراه|بورتريه/,['1507003211169-0a1dd7228f2d','1494790108377-be9c29b29330','1500648767791-00dcc994a43e']],
 [/بيت|منزل/,['1568605114967-8130f3a36994','1570129477492-45c003edd2be']],
 [/باريس/,['1502602898657-3e91760cbb34','1499856871958-5b9627545d1a']],
 [/لندن/,['1513635269975-59663e0ac1ad','1486299267070-83823f5448dd']],
 [/دبي/,['1512453979798-5ea266f8880c','1518684079-3c830dcef090']]
];
function curatedFor(prompt,seed,count){
  const p=String(prompt||''),seen=new Set(),out=[];
  let matchIdx=0;
  POOLS.forEach(([re,ids],poolIdx)=>{
    if(!re.test(p))return;
    const subject=/قط|كلب|طائر|حصان|سيارة|طائرة|قارب|قهوة|شخص|بيت|مسجد/.test(re.source)?34:0;
    const priority=Math.max(0,26-matchIdx*9)+subject;matchIdx++;
    const start=seedNum(seed+poolIdx)%ids.length;
    ids.forEach((id,j)=>{
      const key=ids[(start+j)%ids.length];if(seen.has(key))return;seen.add(key);
      const tags=requiredGroups(p).filter(g=>re.test(p)&&g[1].test(re.source.replace(/\\/g,''))||false).map(g=>g[0]);
      // وسوم صريحة حسب مجموعة المصدر: مجموعة المركّب الأولى وحدها تحقق مدينة+بحر+غروب معًا
      const poolTags=poolIdx===0?['city','sea','sunset']:GROUPS.filter(g=>g[1].test(re.source)).map(g=>g[0]);
      out.push({title:'curated '+poolTags.join(' '),tags:poolTags,url:U(key),full:U(key),page:'https://unsplash.com',width:1920,height:1080,ow:3200,oh:1800,mime:'image/jpeg',license:'Unsplash License',author:'',source:'Unsplash',index:poolIdx*3+j,curated:true,priority});
    });
  });
  return out.length?out:null;
}
function scorePhoto(x,prompt){
  const q=queryFor(prompt),words=q.toLowerCase().split(/\s+/).filter(w=>w.length>2);
  const t=(x.title||'').toLowerCase();let s=(x.curated?30:30)+(x.priority||0);
  for(const w of words)if(t.includes(w))s+=16;
  for(const c of conceptsFor(prompt))for(const w of c.split(' '))if(t.includes(w))s+=7;
  if(x.ow>=3000)s+=14;else if(x.ow>=2000)s+=10;else if(x.ow>=1400)s+=5;
  if(x.ow&&x.oh){const ar=x.ow/x.oh;s+=Math.max(0,12-Math.abs(ar-16/9)*14)}
  if(/sunset|sunrise|golden|dusk/.test(t)&&/غروب|شروق/.test(prompt))s+=18;
  if(/night|city lights/.test(t)&&/ليل/.test(prompt))s+=14;
  s-=Math.min(10,(x.index||0)*.6);
  return s;
}

const cache=new Map();
function uniformPick(list,seed){
  if(!list.length)return null;
  const top=list.filter(x=>x.score>=list[0].score-30).slice(0,24);
  return top[seedNum(seed+'|pick|'+top.length)%top.length];
}
async function fetchPhotos(prompt,seed='',count=3){
  const q=queryFor(prompt);
  const key=prompt+'|'+seed; // نفس الطلب = نفس الناتج عند إعادة الرسم، وطلب جديد ببذرة جديدة = ناتج جديد
  if(cache.has(key))return cache.get(key);
  const job=(async()=>{
    const rng=rngFor(seed+'|photos|'+q);
    let list=[...(curatedFor(prompt,seed,4)||[])];
    const clean=arr=>{const seen=new Set();return arr.filter(x=>x.url&&strictMatch(x,prompt)&&!seen.has(canonId(x))&&seen.add(canonId(x)))
      .map(x=>({...x,score:scorePhoto(x,prompt)}))
      .sort((a,b)=>b.score-a.score)};
    const vars=queryVariants(prompt);
    const rounds=[
      [()=>fetchCommons(vars[0],Math.floor(rng()*2)*40),()=>fetchOpenverse(vars[0],1+Math.floor(rng()*3)),()=>fetchCommons(vars[1]||vars[0],0)],
      [()=>fetchCommons(vars[2]||vars[0],Math.floor(rng()*3)*40),()=>fetchOpenverse(vars[1]||vars[0],4+Math.floor(rng()*4)),()=>fetchCommons(vars[3]||vars[0],40)],
      [()=>fetchCommons(vars[4]||vars[0],Math.floor(rng()*4)*40),()=>fetchOpenverse(vars[2]||vars[0],8+Math.floor(rng()*5)),()=>fetchCommons(vars[0],240+Math.floor(rng()*4)*40)]
    ];
    let fresh=[];
    for(const round of rounds){
      const res=await Promise.allSettled(round.map(f=>f()));
      for(const e of res)if(e.status==='fulfilled')list=list.concat(rank(e.value,q));
      list=clean(list);
      fresh=list.filter(x=>!isUsed('image',x));
      if(fresh.length>=Math.max(count,3))break;
    }
    // لا رجوع أبدًا لصورة مستخدمة أو خارج الوصف: عند النفاد يرجع فارغًا فيُعرض مشهد مولّد فريد مطابق
    if(!fresh.length)return[];
    const picked=[],rest=[...fresh];
    while(picked.length<count&&rest.length){
      const choice=uniformPick(rest,seed+'-'+picked.length);if(!choice)break;
      picked.push({...choice,variation:variationFor(prompt,seed+'-'+picked.length),uniqueSeed:String(seed)});
      rest.splice(rest.indexOf(choice),1);
    }
    picked.forEach(x=>markUsed('image',x));
    return picked;
  })();
  cache.set(key,job);
  return job;
}
/* فيديو واقعي متحرك فعليًا من Wikimedia Commons */
const VIDEO_BAD=/\b(ice|arctic|cira|nolabels|satellite|nasa|svs\d*|sea level|global mean|climate|satellite|visualization|simulation|data|chart|graph|pollution|draining|promo|trailer|news|interview|lecture|screen|animation|cartoon|diagram|map|timelapse of earth)\b/i;

/* فيديوهات واقعية منتقاة ومتحقق منها — المشهد نفسه يتحرك، لا كاميرا على صورة */
const VIDEO_POOLS=[
 [/أمواج|امواج|موج|بحر|شاطئ|شاطي/,[
  {title:'Ocean waves at Lækjavik beach, Iceland',url:'https://upload.wikimedia.org/wikipedia/commons/9/9b/Ocean_waves_at_L%C3%A6kjavik_beach%2C_Iceland.webm',poster:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Ocean_waves_at_L%C3%A6kjavik_beach%2C_Iceland.webm/960px-Ocean_waves_at_L%C3%A6kjavik_beach%2C_Iceland.webm.jpg',width:1920,height:1080,size:2200000,mime:'video/webm',license:'CC BY 3.0',author:'',source:'Wikimedia Commons',index:0,priority:26},
  {title:'Strong waves at White Crest Beach',url:'https://upload.wikimedia.org/wikipedia/commons/8/87/Strong_waves_from_hurricane_Erin_at_white_crest_beach%2C_Wellfleet%2C_MA_august_22%2C_2025.webm',poster:'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Strong_waves_from_hurricane_Erin_at_white_crest_beach%2C_Wellfleet%2C_MA_august_22%2C_2025.webm/960px-Strong_waves_from_hurricane_Erin_at_white_crest_beach%2C_Wellfleet%2C_MA_august_22%2C_2025.webm.jpg',width:1920,height:1080,size:18500000,mime:'video/webm',license:'CC BY 4.0',author:'',source:'Wikimedia Commons',index:1},
  {title:'Ocean in Sommaroy',url:'https://upload.wikimedia.org/wikipedia/commons/5/5d/Ocean_in_Sommaroy.webm',poster:'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Ocean_in_Sommaroy.webm/960px-Ocean_in_Sommaroy.webm.jpg',width:1920,height:1080,size:2900000,mime:'video/webm',license:'CC0',author:'',source:'Wikimedia Commons',index:2}]],
 [/مدينة|مدينه/,[
  {title:'Toronto Skyline',url:'https://upload.wikimedia.org/wikipedia/commons/9/94/Toronto_Skyline.webm',poster:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Toronto_Skyline.webm/960px-Toronto_Skyline.webm.jpg',width:1920,height:1080,size:2300000,mime:'video/webm',license:'CC BY 4.0',author:'',source:'Wikimedia Commons',index:0}]],
 [/غروب|شروق/,[
  {title:'Sunset timelapse in Funchal',url:'https://upload.wikimedia.org/wikipedia/commons/e/e5/Sunset_timelapse_in_Funchal_-_2014.webm',poster:'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Sunset_timelapse_in_Funchal_-_2014.webm/960px-Sunset_timelapse_in_Funchal_-_2014.webm.jpg',width:1920,height:1080,size:17500000,mime:'video/webm',license:'CC BY 3.0',author:'',source:'Wikimedia Commons',index:0}]]
];
async function fetchVideo(prompt,seed=''){
  const concepts=conceptsFor(prompt);
  const qw=queryFor(prompt).toLowerCase().split(/\s+/).filter(w=>w.length>2);
  const bigrams=[];for(let i=0;i<qw.length-1;i++)bigrams.push(qw[i]+' '+qw[i+1]);
  const queries=[...new Set([...queryVariants(prompt),...bigrams,...concepts].filter(Boolean))].slice(0,6);
  let all=[];for(const[re,vids]of VIDEO_POOLS)if(re.test(prompt))all.push(...vids.map(v=>({...v,curated:true,tags:GROUPS.filter(g=>g[1].test(re.source)).map(g=>g[0])})));
  for(const q of queries){
    try{
      const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*'
        +'&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset='+((seedNum(seed+q)%2)*40)+'&gsrsearch='+encodeURIComponent('filetype:video '+q)
        +'&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata%7Cderivatives&iiurlwidth=960'
        +'&iiextmetadatafilter=LicenseShortName%7CArtist';
      const r=await fetch(u,{headers:{'Api-User-Agent':'KoraAI/1.1 (https://00dust81-hub.github.io/kora-ai-platform/)'}});
      if(!r.ok)continue;
      const j=await r.json();
      for(const pg of (j.query&&j.query.pages)||[]){
        const ii=(pg.imageinfo||[])[0];if(!ii)continue;
        const meta=ii.extmetadata||{},strip=v=>String((v&&v.value)||'').replace(/<[^>]*>/g,'').trim();
        const deriv=(ii.derivatives||[]).filter(d=>/video\/(webm|mp4)/.test(d.mimetype||'')&&d.width>=960&&(!d.size||d.size<=42000000)).sort((a,b)=>(b.width-a.width))[0];
        const useDeriv=deriv&&!/video\/(webm|mp4)/.test(ii.mime||'');
        all.push({title:pg.title.replace(/^File:/,''),url:((useDeriv?deriv.src:ii.url)||'').split('?')[0],poster:(ii.thumburl||'').split('?')[0],page:ii.descriptionurl,
          width:useDeriv?deriv.width:ii.width,height:useDeriv?deriv.height:ii.height,size:useDeriv?deriv.size:ii.size,mime:useDeriv?deriv.mimetype:ii.mime,
          license:strip(meta.LicenseShortName),author:strip(meta.Artist),source:'Wikimedia Commons',index:pg.index||99});
      }
    }catch(e){}
  }
  const words=queryFor(prompt).toLowerCase().split(/\s+/).filter(w=>w.length>2);
  const seen=new Set();
  all=all.filter(x=>x.url&&strictMatch(x,prompt)&&!seen.has(canonId(x))&&seen.add(canonId(x))
      &&/video\/(webm|mp4)/.test(x.mime||'')
      &&x.width>=960&&x.width>x.height*1.15
      &&(!x.size||x.size<=42000000)
      &&!VIDEO_BAD.test(x.title))
    .map(x=>{const t=x.title.toLowerCase();let sc=60-Math.min(20,x.index||0); // لا هيمنة لمصدر مفضل: كل مطابق صارم له فرصة حقيقية
      for(const w of words)if(t.includes(w))sc+=20;
      if(x.width>=1920)sc+=14;else if(x.width>=1280)sc+=8;
      if(x.size&&x.size<8000000)sc+=10;else if(x.size&&x.size<16000000)sc+=4;else if(x.size&&x.size>25000000)sc-=14; // أسرع على اتصال ضعيف
      return {...x,score:sc}})
    .sort((a,b)=>b.score-a.score);
  if(!all.length)return null;
  // v14: لا نفس الفيديو أبدًا — استبعد المستخدم سابقًا واختر مرجّحًا من أفضل المرشحين ببذرة الطلب
  const fresh=all.filter(x=>!isUsed('video',x));
  if(!fresh.length)return null; // لا نفس الفيديو أبدًا: الاحتياطي مشهد مولّد فريد
  const choice=uniformPick(fresh,seed+'|video|'+prompt);
  markUsed('video',choice);
  return {...choice,variation:variationFor(prompt,seed),uniqueSeed:String(seed)};
}
function loadImage(url){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.crossOrigin='anonymous';
    img.onload=()=>resolve(img);img.onerror=reject;img.src=url;
  });
}
async function loadPhotos(prompt,seed='',count=3){
  const metas=await fetchPhotos(prompt,seed,count);
  const out=[];
  for(const m of metas){try{out.push({meta:m,img:await loadImage(m.url)})}catch(e){}}
  return out;
}
function drawCover(x,img,w,h,zoom=1,panX=0,panY=0,alpha=1,style='cinematic'){
  const ir=img.naturalWidth/img.naturalHeight,cr=w/h;
  let dw,dh;
  if(ir>cr){dh=h*zoom;dw=dh*ir}else{dw=w*zoom;dh=dw/ir}
  const dx=(w-dw)/2+panX*(dw-w)/2,dy=(h-dh)/2+panY*(dh-h)/2;
  x.save();x.globalAlpha=alpha;
  try{x.filter={cinematic:'saturate(1.16) contrast(1.09) brightness(1.02)',golden:'saturate(1.22) contrast(1.06) brightness(1.05) sepia(.18)',night:'saturate(1.12) contrast(1.14) brightness(.96)',mono:'grayscale(1) contrast(1.16) brightness(1.03)',soft:'saturate(1.05) contrast(1.02) brightness(1.06)',vivid:'saturate(1.32) contrast(1.08) brightness(1.04)'}[style]||'saturate(1.14) contrast(1.07)'}catch(e){}
  x.drawImage(img,dx,dy,dw,dh);
  x.restore();
}
function grade(x,w,h,style='cinematic',vn=null){
  const v=x.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.74);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,style==='night'?'rgba(0,0,10,.42)':'rgba(0,0,0,'+((vn&&vn.vignette)||.30)+')');
  x.fillStyle=v;x.fillRect(0,0,w,h);
  if(style==='golden'||style==='cinematic'){
    const g=x.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'rgba(255,170,80,'+((vn&&vn.warm)||.10)+')');g.addColorStop(.55,'rgba(255,170,80,0)');g.addColorStop(1,'rgba(20,40,90,.12)');
    x.save();x.globalCompositeOperation='overlay';x.fillStyle=g;x.fillRect(0,0,w,h);x.restore();
  }
  if(style==='cinematic'){ // حبيبات فيلم خفيفة
    x.save();x.globalAlpha=.05;
const gr=rngFor((vn&&vn.grain)||'grain');for(let i=0;i<900;i++){x.fillStyle=gr()>.5?'#fff':'#000';x.fillRect(gr()*w,gr()*h,1.4,1.4)}
    x.restore();
  }
}
function sharpen(canvas,amount=.55){
  try{
    const w=canvas.width,h=canvas.height,x=canvas.getContext('2d');
    const blur=document.createElement('canvas');blur.width=w;blur.height=h;
    const bx=blur.getContext('2d');bx.filter='blur(2px)';bx.drawImage(canvas,0,0);
    x.save();x.globalAlpha=amount;x.globalCompositeOperation='overlay';x.drawImage(canvas,0,0);
    x.globalAlpha=amount*.6;x.globalCompositeOperation='soft-light';x.drawImage(blur,0,0);x.restore();
  }catch(e){}
}
async function drawPhoto(canvas,prompt,seed='',style=''){
  const photos=await loadPhotos(prompt,seed,1);
  if(!photos.length)return null;
  const v=photos[0].meta.variation||variationFor(prompt,seed);
  const st=style||v.style||styleFor(prompt),x=canvas.getContext('2d');
  drawCover(x,photos[0].img,canvas.width,canvas.height,v.zoom,v.panX,v.panY,1,st);
  sharpen(canvas,.5);
  grade(x,canvas.width,canvas.height,st,v);
  return {...photos[0].meta,style:st,variation:v,quality:canvas.width+'×'+canvas.height};
}
/* إطار فيديو واقعي: Ken Burns + انتقالات بين صور حقيقية + لمعان ماء للبحر */
function drawVideoFrame(x,photos,w,h,p,prompt='',now=0){
  if(!photos.length)return false;
  const n=photos.length,seg=1/n;
  const idx=Math.min(n-1,Math.floor(p/seg)),local=(p-idx*seg)/seg;
  const ease=t=>t*t*(3-2*t);
  const zoom=1.06+ease(local)*0.14;
  const dir=idx%2?1:-1;
  drawCover(x,photos[idx].img,w,h,zoom,dir*(ease(local)-.5)*.8,(idx%2?-.14:.14)*ease(local),1,styleFor(prompt));
  if(idx<n-1&&local>.78){
    drawCover(x,photos[idx+1].img,w,h,1.06,-dir*.4,0,(local-.78)/.22,styleFor(prompt));
  }
  if(/بحر|شاط|أمواج|امواج|موج|ocean|sea|wave|beach/i.test(prompt)){
    x.save();x.globalCompositeOperation='overlay';
    for(let i=0;i<26;i++){
      const yy=h*.58+((i*37)%Math.floor(h*.4));
      const xx=((i*173+now*.045*(1+i%3))%(w+260))-130;
      const g=x.createLinearGradient(xx,yy,xx+150,yy);
      g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,240,210,.20)');g.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=g;x.fillRect(xx,yy,150,2.2);
    }
    x.restore();
  }
  grade(x,w,h,styleFor(prompt));
  return true;
}
async function drawPhotoUrl(canvas,url,prompt,seed='',style=''){
  const img=await loadImage(url);const v=variationFor(prompt,seed);
  const st=style||v.style||styleFor(prompt),x=canvas.getContext('2d');
  drawCover(x,img,canvas.width,canvas.height,v.zoom,v.panX,v.panY,1,st);
  sharpen(canvas,.5);grade(x,canvas.width,canvas.height,st,v);
  return {url,style:st,variation:v,quality:canvas.width+'×'+canvas.height};
}
window.KoraPhoto={queryFor,conceptsFor,styleFor,fetchPhotos,loadPhotos,drawPhoto,drawPhotoUrl,drawVideoFrame,drawCover,fetchVideo,sharpen,variationFor,isUsed,markUsed,strictMatch,canonId};
})();
