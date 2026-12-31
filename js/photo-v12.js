/* Kora Photo v12 — صور فوتوغرافية حقيقية مفتوحة مطابقة للوصف.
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
function seedNum(seed){let h=2166136261;const s=String(seed||'kora');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
async function fetchCommons(q){
  const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*'
    +'&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch='+encodeURIComponent('filetype:bitmap '+q)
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
async function fetchOpenverse(q){
  const u='https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size=20&filter_dead=false&license_type=all';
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
const U=id=>'https://images.unsplash.com/photo-'+id+'?w=1280&q=82&auto=format&fit=crop';
const POOLS=[
 [/مدينة.*(بحر|شاط)|(?:بحر|شاط).*مدينة|مدينة.*غروب|غروب.*مدينة/,['1477959858617-67f85cf4f1df','1514565131-fce0801e5785','1449824913935-59a10b8d2000','1496442226666-8d4d0e62e6e9']],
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
  const p=String(prompt||'');
  for(const [re,ids] of POOLS){
    if(re.test(p)){
      const start=seedNum(seed)%ids.length,out=[];
      for(let i=0;i<ids.length&&out.length<count;i++){
        const id=ids[(start+i)%ids.length];
        out.push({title:'صورة واقعية',url:U(id),full:U(id),page:'https://unsplash.com',width:1280,height:720,ow:2400,oh:1350,mime:'image/jpeg',license:'Unsplash License',author:'',source:'Unsplash',index:i});
      }
      return out;
    }
  }
  return null;
}

const cache=new Map();
async function fetchPhotos(prompt,seed='',count=3){
  const q=queryFor(prompt);
  const key=q+'|'+seed;
  if(cache.has(key))return cache.get(key);
  const job=(async()=>{
    const curated=curatedFor(prompt,seed,count);
    if(curated)return curated;
    let list=[];
    try{list=rank(await fetchCommons(q),q)}catch(e){}
    if(list.length<3){try{list=list.concat(rank(await fetchOpenverse(q),q))}catch(e){}}
    if(!list.length&&q!=='beautiful landscape photography'){
      try{list=rank(await fetchCommons(q.split(' ').slice(0,2).join(' ')),q)}catch(e){}
    }
    if(!list.length)return[];
    const start=seedNum(seed)%Math.min(list.length,6);
    const picked=[];
    for(let i=0;i<list.length&&picked.length<count;i++)picked.push(list[(start+i)%list.length]);
    return picked;
  })();
  cache.set(key,job);
  return job;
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
function drawCover(x,img,w,h,zoom=1,panX=0,panY=0,alpha=1){
  const ir=img.naturalWidth/img.naturalHeight,cr=w/h;
  let dw,dh;
  if(ir>cr){dh=h*zoom;dw=dh*ir}else{dw=w*zoom;dh=dw/ir}
  const dx=(w-dw)/2+panX*(dw-w)/2,dy=(h-dh)/2+panY*(dh-h)/2;
  x.save();x.globalAlpha=alpha;
  try{x.filter='saturate(1.12) contrast(1.05) brightness(1.02)'}catch(e){}
  x.drawImage(img,dx,dy,dw,dh);
  x.restore();
}
function grade(x,w,h){
  const v=x.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.72);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.28)');
  x.fillStyle=v;x.fillRect(0,0,w,h);
}
async function drawPhoto(canvas,prompt,seed=''){
  const photos=await loadPhotos(prompt,seed,1);
  if(!photos.length)return null;
  const x=canvas.getContext('2d');
  drawCover(x,photos[0].img,canvas.width,canvas.height,1.02);
  grade(x,canvas.width,canvas.height);
  return photos[0].meta;
}
/* إطار فيديو واقعي: Ken Burns + انتقالات بين صور حقيقية + لمعان ماء للبحر */
function drawVideoFrame(x,photos,w,h,p,prompt='',now=0){
  if(!photos.length)return false;
  const n=photos.length,seg=1/n;
  const idx=Math.min(n-1,Math.floor(p/seg)),local=(p-idx*seg)/seg;
  const ease=t=>t*t*(3-2*t);
  const zoom=1.06+ease(local)*0.14;
  const dir=idx%2?1:-1;
  drawCover(x,photos[idx].img,w,h,zoom,dir*(ease(local)-.5)*.7,(idx%2?-.12:.12)*ease(local));
  if(idx<n-1&&local>.82){
    drawCover(x,photos[idx+1].img,w,h,1.06,-dir*.35,0,(local-.82)/.18);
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
  grade(x,w,h);
  return true;
}
window.KoraPhoto={queryFor,fetchPhotos,loadPhotos,drawPhoto,drawVideoFrame,drawCover};
})();
