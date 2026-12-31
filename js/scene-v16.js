/* Kora internal generation engine v16: every image/video is generated from scratch inside Kora by its teams. No libraries, no external media. */
(function(global){
'use strict';
const TAU=Math.PI*2;
function hash(str){let h=2166136261;for(const ch of String(str||'Kora')){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=hash(seed)||1;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function norm(s){return String(s||'').toLowerCase().replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')}
function classify(prompt){
 const p=norm(prompt), has=(...ws)=>ws.some(w=>p.includes(norm(w)));
 const f={
  city:has('مدينه','مدينة','city','عماره','مباني','برج','ناطحات','شارع'),
  sea:has('بحر','محيط','شاطي','شاطئ','امواج','موج','ساحل','sea','ocean','beach','waves'),
  sunset:has('غروب','sunset','مساء','ذهبي'),
  sunrise:has('شروق','فجر','sunrise','صباح'),
  night:has('ليل','نجوم','قمر','night','moon','stars'),
  space:has('فضاء','كوكب','مجره','مجرة','رائد','صاروخ','space','planet','galaxy','rocket','astronaut'),
  nature:has('طبيعه','طبيعة','غابه','غابة','جبل','جبال','وادي','نهر','بحيره','بحيرة','شجر','اشجار','ورد','زهر','حديقه','حديقة','forest','mountain','river','lake','nature','garden','flowers'),
  desert:has('صحراء','رمال','كثبان','desert','dunes','جمل'),
  cat:has('قط','قطه','قطة','cat','kitten'),
  dog:has('كلب','dog','puppy'),
  bird:has('طير','طائر','عصفور','حمامه','bird'),
  car:has('سياره','سيارة','عربيه','car','vehicle'),
  coffee:has('قهوه','قهوة','كوفي','كافيه','coffee','cafe'),
  food:has('طعام','اكل','كيك','حلويات','food','cake'),
  tech:has('ذكاء اصطناعي','تقنيه','تقنية','روبوت','منصه','منصة','تطبيق','مستقبلي','tech','robot','ai','future','وكيل سحابي'),
  rain:has('مطر','ممطر','rain'),
  snow:has('ثلج','شتاء','snow','winter'),
  bridge:has('جسر','bridge'),
  palm:has('نخيل','نخله','نخلة','palm'),
  boat:has('قارب','سفينه','سفينة','boat','ship'),
  portrait:has('رجل','امراه','امرأة','شخص','فتاه','فتاة','ولد','portrait','person','woman','man')
 };
 if(f.space)f.night=true;
 if(f.sea&&!f.sunset&&!f.sunrise&&!f.night)f.sunset=true;
 if(!Object.values(f).some(Boolean))f.nature=true;
 return f;
}
function grad(x,x0,y0,x1,y1,stops){const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function radial(x,cx,cy,r,stops){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function rr(x,px,py,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}
function ellipse(x,cx,cy,rx,ry,rot=0){x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,TAU)}
function cloud(x,cx,cy,s,color,alpha){
 x.save();x.globalAlpha=alpha;x.fillStyle=color;
 [[0,0,1.5,.48],[-.85,.12,1,.36],[.85,.14,1.05,.38],[-.35,-.25,1.05,.45],[.45,-.22,.95,.42]].forEach(a=>{ellipse(x,cx+a[0]*s,cy+a[1]*s,a[2]*s,a[3]*s);x.fill()});
 x.restore();
}
function bird(x,cx,cy,s,flap,color){x.save();x.strokeStyle=color;x.lineWidth=Math.max(2,s*.14);x.lineCap='round';x.beginPath();x.moveTo(cx-s,cy+flap*s*.35);x.quadraticCurveTo(cx-s*.45,cy-s*.45-flap*s*.2,cx,cy);x.quadraticCurveTo(cx+s*.45,cy-s*.45+flap*s*.2,cx+s,cy-flap*s*.35);x.stroke();x.restore()}
function pine(x,cx,base,h,color,trunk='#3b2417'){
 x.fillStyle=trunk;x.fillRect(cx-h*.025,base-h*.18,h*.05,h*.18);x.fillStyle=color;
 for(let i=0;i<4;i++){const w=h*(.34-i*.055),y=base-h*.12-i*h*.2;x.beginPath();x.moveTo(cx-w/2,y);x.lineTo(cx,y-h*.34);x.lineTo(cx+w/2,y);x.closePath();x.fill()}
}
function roundTree(x,cx,base,h,leaf,trunk='#4a2c1a',sway=0){
 x.strokeStyle=trunk;x.lineWidth=h*.055;x.lineCap='round';x.beginPath();x.moveTo(cx,base);x.quadraticCurveTo(cx+sway,base-h*.45,cx+sway*1.6,base-h*.68);x.stroke();
 x.fillStyle=leaf;[[-.22,-.72,.3],[.2,-.76,.32],[0,-.94,.38],[-.34,-.58,.24],[.36,-.58,.25]].forEach(a=>{ellipse(x,cx+(a[0]*h)+sway,base+a[1]*h,a[2]*h,a[2]*h*.82);x.fill()});
}
function palm(x,cx,base,h,sway=0){
 x.strokeStyle='#5b3a22';x.lineWidth=h*.045;x.lineCap='round';x.beginPath();x.moveTo(cx,base);x.quadraticCurveTo(cx+h*.08,base-h*.55,cx+h*.22+sway,base-h);x.stroke();
 const tx=cx+h*.22+sway,ty=base-h;x.strokeStyle='#1d7a4f';x.lineWidth=h*.035;
 for(let i=0;i<9;i++){const a=Math.PI*(.08+i*.105);x.beginPath();x.moveTo(tx,ty);x.quadraticCurveTo(tx+Math.cos(a)*h*.34,ty-Math.sin(a)*h*.22,tx+Math.cos(a)*h*.52,ty-Math.sin(a)*h*.08+h*.16);x.stroke()}
 x.fillStyle='#6b4423';ellipse(x,tx-h*.035,ty+h*.035,h*.045,h*.055);x.fill();ellipse(x,tx+h*.045,ty+h*.04,h*.04,h*.05);x.fill();
}
function mountains(x,w,h,base,rand,color,snow=false){
 x.fillStyle=color;x.beginPath();x.moveTo(-w*.05,base);
 const pts=[];for(let i=0;i<=8;i++){const px=w*i/8-w*.02,py=base-h*(.1+rand()*.2);pts.push([px,py]);x.lineTo(px,py);x.lineTo(px+w*.07,base-h*(.05+rand()*.1))}
 x.lineTo(w*1.05,base);x.closePath();x.fill();
 if(snow){x.fillStyle='rgba(255,255,255,.88)';pts.forEach(([px,py])=>{x.beginPath();x.moveTo(px-w*.025,py+h*.055);x.lineTo(px,py);x.lineTo(px+w*.028,py+h*.06);x.lineTo(px+w*.01,py+h*.04);x.lineTo(px,py+h*.065);x.lineTo(px-w*.012,py+h*.04);x.closePath();x.fill()})}
}
function buildings(x,w,h,base,rand,palette,windowColor,t,scale=1){
 let cx=-w*.03;
 while(cx<w*1.03){
  const bw=w*(.045+rand()*.075)*scale,bh=h*(.2+rand()*.42)*scale,by=base-bh;
  x.fillStyle=palette[Math.floor(rand()*palette.length)];x.fillRect(cx,by,bw,bh);
  if(rand()>.55){x.beginPath();x.moveTo(cx,by);x.lineTo(cx+bw/2,by-bh*.12);x.lineTo(cx+bw,by);x.closePath();x.fill()}
  if(rand()>.72){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.moveTo(cx+bw/2,by);x.lineTo(cx+bw/2,by-h*.07);x.stroke();x.fillStyle='#ff5a5a';ellipse(x,cx+bw/2,by-h*.075,3,3);x.fill()}
  const cols=Math.max(2,Math.floor(bw/18)),rows=Math.max(3,Math.floor(bh/24));
  for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
   const lit=rand()>.38,flick=.72+.28*Math.sin(t*TAU*2+c*1.7+r);
   x.fillStyle=lit?windowColor:`rgba(255,255,255,${.08*flick})`;
   x.globalAlpha=lit?.55+.4*flick:1;x.fillRect(cx+6+c*(bw-12)/cols,by+10+r*(bh-18)/rows,Math.max(3,bw/cols*.42),Math.max(4,bh/rows*.38));x.globalAlpha=1;
  }
  cx+=bw+w*.006;
 }
}
function water(x,w,h,top,palette,sunX,t,rand){
 x.fillStyle=grad(x,0,top,0,h,palette);x.fillRect(0,top,w,h-top);
 // sun/moon reflection
 for(let i=0;i<90;i++){const yy=top+rand()*(h-top),spread=18+(yy-top)*.22,xx=sunX+(rand()-.5)*spread*2+Math.sin(t*TAU*2+i)*8;
  x.fillStyle=`rgba(255,${190+Math.floor(rand()*50)},120,${.12+rand()*.5})`;x.fillRect(xx,yy,18+rand()*70,2+rand()*3)}
 for(let r=0;r<16;r++){const yy=top+8+r*(h-top)/16;x.strokeStyle=`rgba(255,255,255,${.1+.16*Math.abs(Math.sin(r+t*TAU))})`;x.lineWidth=2;
  x.beginPath();for(let px=-20;px<=w+20;px+=18){const yy2=yy+Math.sin(px/75+t*TAU*2+r*1.3)*4;px===-20?x.moveTo(px,yy2):x.lineTo(px,yy2)}x.stroke()}
 // rolling wave crests travelling toward the shore — the scene itself moves
 for(let band=0;band<7;band++){
  const phase=((t*1.4+band/7)%1),yy=top+(h-top)*(.12+phase*.82),amp=3+phase*14;
  x.strokeStyle=`rgba(255,255,255,${.08+phase*.5})`;x.lineWidth=2+phase*5;x.beginPath();
  for(let px=-20;px<=w+20;px+=16){const y2=yy+Math.sin(px/90+t*TAU*3+band*2.1)*amp*.35;px===-20?x.moveTo(px,y2):x.lineTo(px,y2)}
  x.stroke();
  x.fillStyle=`rgba(255,255,255,${phase*.35})`;
  for(let i=0;i<26;i++){const fx=((i*173+band*97)%w),fy=yy+Math.sin(fx/90+t*TAU*3+band*2.1)*amp*.35;ellipse(x,fx,fy,6+phase*22,2+phase*4);x.fill()}
 }
 // foam sparkles
 x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<110;i++){const px=rand()*w,py=top+rand()*(h-top);x.globalAlpha=.15+rand()*.65;ellipse(x,px,py,2+rand()*7,1+rand()*2);x.fill()}x.globalAlpha=1;
}
function boat(x,cx,cy,s,t){
 const bob=Math.sin(t*TAU*2)*s*.04;x.save();x.translate(cx,cy+bob);x.rotate(Math.sin(t*TAU*2)*.025);
 x.fillStyle='#17212b';x.beginPath();x.moveTo(-s,0);x.lineTo(s,0);x.lineTo(s*.72,s*.34);x.lineTo(-s*.68,s*.34);x.closePath();x.fill();
 x.strokeStyle='#6b4423';x.lineWidth=s*.055;x.beginPath();x.moveTo(0,0);x.lineTo(0,-s*1.35);x.stroke();
 x.fillStyle='rgba(255,248,230,.96)';x.beginPath();x.moveTo(s*.06,-s*1.3);x.lineTo(s*.06,-s*.12);x.lineTo(s*.82,-s*.12);x.closePath();x.fill();
 x.fillStyle='rgba(255,190,110,.95)';x.beginPath();x.moveTo(-s*.06,-s*1.18);x.lineTo(-s*.06,-s*.14);x.lineTo(-s*.62,-s*.14);x.closePath();x.fill();x.restore();
}
function cat(x,cx,base,s,color='#20242c'){
 x.save();x.translate(cx,base);x.fillStyle=color;
 ellipse(x,0,-s*.42,s*.48,s*.55);x.fill();ellipse(x,0,-s*1.05,s*.42,s*.38);x.fill();
 [[-1],[1]].forEach(([side])=>{x.beginPath();x.moveTo(side*s*.36,-s*1.28);x.lineTo(side*s*.3,-s*1.72);x.lineTo(side*s*.02,-s*1.38);x.closePath();x.fill();x.fillStyle='#e56b7a';x.beginPath();x.moveTo(side*s*.29,-s*1.34);x.lineTo(side*s*.27,-s*1.58);x.lineTo(side*s*.1,-s*1.38);x.closePath();x.fill();x.fillStyle=color});
 x.strokeStyle=color;x.lineWidth=s*.16;x.lineCap='round';x.beginPath();x.moveTo(s*.38,-s*.18);x.quadraticCurveTo(s*1.05,-s*.25,s*.92,-s*.95);x.stroke();
 x.fillStyle='#ffd166';ellipse(x,-s*.15,-s*1.08,s*.055,s*.09);x.fill();ellipse(x,s*.15,-s*1.08,s*.055,s*.09);x.fill();
 x.fillStyle='#111';ellipse(x,-s*.15,-s*1.08,s*.018,s*.06);x.fill();ellipse(x,s*.15,-s*1.08,s*.018,s*.06);x.fill();
 x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=Math.max(1.5,s*.018);
 [-1,1].forEach(side=>{for(let i=0;i<3;i++){x.beginPath();x.moveTo(side*s*.08,-s*(.92+i*.05));x.lineTo(side*s*.52,-s*(.98+i*.08));x.stroke()}});
 x.restore();
}
function dog(x,cx,base,s,color='#8a5a33'){
 x.save();x.translate(cx,base);x.fillStyle=color;ellipse(x,0,-s*.45,s*.58,s*.48);x.fill();ellipse(x,s*.48,-s*.92,s*.4,s*.36);x.fill();
 ellipse(x,s*.78,-s*.82,s*.28,s*.2);x.fill();ellipse(x,s*.28,-s*1.02,s*.16,s*.38,.35);x.fill();
 x.strokeStyle=color;x.lineWidth=s*.14;x.lineCap='round';x.beginPath();x.moveTo(-s*.52,-s*.55);x.quadraticCurveTo(-s*1.05,-s*.8,-s*.9,-s*1.15);x.stroke();
 x.fillRect(-s*.42,-s*.28,s*.16,s*.28);x.fillRect(s*.28,-s*.28,s*.16,s*.28);
 x.fillStyle='#171717';ellipse(x,s*.55,-s*.98,s*.045,s*.06);x.fill();ellipse(x,s*1.02,-s*.84,s*.07,s*.055);x.fill();
 x.fillStyle='#e56b7a';ellipse(x,s*.82,-s*.66,s*.09,s*.16,.3);x.fill();x.restore();
}
function car(x,cx,base,s,t){
 const bounce=Math.sin(t*TAU*8)*s*.008;x.save();x.translate(cx,base+bounce);
 x.fillStyle='rgba(0,0,0,.35)';ellipse(x,0,s*.06,s*1.25,s*.12);x.fill();
 const body=grad(x,-s,-s*.8,s,0,[[0,'#7dd3fc'],[.45,'#2563eb'],[1,'#172554']]);x.fillStyle=body;
 x.beginPath();x.moveTo(-s*1.15,-s*.18);x.quadraticCurveTo(-s*1.05,-s*.48,-s*.62,-s*.52);x.quadraticCurveTo(-s*.35,-s*.92,s*.12,-s*.94);x.quadraticCurveTo(s*.58,-s*.9,s*.78,-s*.55);x.quadraticCurveTo(s*1.18,-s*.45,s*1.2,-s*.18);x.lineTo(s*1.08,-s*.05);x.lineTo(-s*1.02,-s*.05);x.closePath();x.fill();
 x.fillStyle='rgba(190,235,255,.92)';x.beginPath();x.moveTo(-s*.42,-s*.55);x.quadraticCurveTo(-s*.2,-s*.84,s*.08,-s*.84);x.lineTo(s*.08,-s*.55);x.closePath();x.fill();
 x.beginPath();x.moveTo(s*.16,-s*.84);x.quadraticCurveTo(s*.48,-s*.82,s*.62,-s*.55);x.lineTo(s*.16,-s*.55);x.closePath();x.fill();
 x.fillStyle='#fff7ae';ellipse(x,s*1.08,-s*.32,s*.13,s*.07,-.2);x.fill();
 x.fillStyle='rgba(255,247,174,.2)';x.beginPath();x.moveTo(s*1.15,-s*.34);x.lineTo(s*2.1,-s*.12);x.lineTo(s*2.1,s*.12);x.lineTo(s*1.12,-s*.18);x.closePath();x.fill();
 [-s*.68,s*.68].forEach(wx=>{x.fillStyle='#090b10';ellipse(x,wx,-s*.02,s*.24,s*.24);x.fill();x.strokeStyle='#dbeafe';x.lineWidth=s*.035;for(let i=0;i<5;i++){const a=t*TAU*3+i*TAU/5;x.beginPath();x.moveTo(wx,-s*.02);x.lineTo(wx+Math.cos(a)*s*.17,-s*.02+Math.sin(a)*s*.17);x.stroke()}x.fillStyle='#e5e7eb';ellipse(x,wx,-s*.02,s*.055,s*.055);x.fill()});
 x.restore();
}
function coffeeScene(x,w,h,t,rand){
 x.fillStyle=grad(x,0,0,0,h,[[0,'#2b1b12'],[.55,'#5a3620'],[1,'#1c100a']]);x.fillRect(0,0,w,h);
 // cafe window
 x.fillStyle=grad(x,w*.08,h*.08,w*.62,h*.68,[[0,'#f7c98b'],[.55,'#b96a43'],[1,'#4b2b3a']]);rr(x,w*.08,h*.08,w*.54,h*.6,24);x.fill();
 x.strokeStyle='#2a180f';x.lineWidth=12;rr(x,w*.08,h*.08,w*.54,h*.6,24);x.stroke();x.beginPath();x.moveTo(w*.35,h*.08);x.lineTo(w*.35,h*.68);x.moveTo(w*.08,h*.38);x.lineTo(w*.62,h*.38);x.stroke();
 for(let i=0;i<18;i++){x.fillStyle=`rgba(255,220,150,${.25+rand()*.6})`;ellipse(x,w*(.1+rand()*.48),h*(.12+rand()*.5),3+rand()*7,3+rand()*7);x.fill()}
 // table
 x.fillStyle='#3a2114';x.fillRect(0,h*.72,w,h*.28);x.fillStyle='#6b4024';x.fillRect(0,h*.7,w,h*.035);
 const cx=w*.58,cy=h*.7,s=Math.min(w,h);
 x.fillStyle='rgba(0,0,0,.35)';ellipse(x,cx,cy+s*.035,s*.34,s*.055);x.fill();
 x.fillStyle='#f4eadc';ellipse(x,cx,cy,s*.3,s*.065);x.fill();
 x.fillStyle=grad(x,cx-s*.2,cy-s*.3,cx+s*.2,cy,[[0,'#fffaf0'],[1,'#d8c3aa']]);rr(x,cx-s*.2,cy-s*.3,s*.4,s*.29,s*.07);x.fill();
 x.strokeStyle='#e8dcc9';x.lineWidth=s*.045;x.beginPath();x.arc(cx+s*.25,cy-s*.16,s*.11,-1.2,1.25);x.stroke();
 x.fillStyle='#4a2412';ellipse(x,cx,cy-s*.3,s*.19,s*.045);x.fill();x.fillStyle='#8a542c';ellipse(x,cx-s*.04,cy-s*.305,s*.1,s*.025,-.15);x.fill();
 x.strokeStyle='rgba(255,255,255,.72)';x.lineWidth=s*.018;x.lineCap='round';
 [-.09,0,.09].forEach((off,i)=>{x.beginPath();for(let k=0;k<=20;k++){const yy=cy-s*.36-k*s*.018,xx=cx+off*s+Math.sin(k*.55+t*TAU*2+i)*s*.025;k===0?x.moveTo(xx,yy):x.lineTo(xx,yy)}x.stroke()});
 // croissant + beans
 x.fillStyle='#c9823e';ellipse(x,w*.25,h*.76,s*.16,s*.075,-.25);x.fill();x.fillStyle='#e0a458';ellipse(x,w*.25,h*.745,s*.11,s*.06,-.25);x.fill();
 x.strokeStyle='#8a4d20';x.lineWidth=4;[-.06,0,.06].forEach(off=>{x.beginPath();x.arc(w*.25+off*s,h*.75,s*.055,3.4,5.8);x.stroke()});
 for(let i=0;i<24;i++){x.save();x.translate(w*(.08+rand()*.84),h*(.8+rand()*.16));x.rotate(rand()*TAU);x.fillStyle='#3a1d0e';ellipse(x,0,0,9,6);x.fill();x.strokeStyle='#8a5a33';x.beginPath();x.moveTo(-7,0);x.quadraticCurveTo(0,3,7,0);x.stroke();x.restore()}
}
function person(x,cx,base,s,t){
 x.save();x.translate(cx,base);
 x.fillStyle='rgba(0,0,0,.3)';ellipse(x,0,s*.03,s*.42,s*.07);x.fill();
 x.fillStyle='#243447';rr(x,-s*.3,-s*1.05,s*.6,s*.78,s*.18);x.fill();
 x.strokeStyle='#243447';x.lineWidth=s*.16;x.lineCap='round';
 x.beginPath();x.moveTo(-s*.28,-s*.92);x.quadraticCurveTo(-s*.55,-s*.55,-s*.42,-s*.25+Math.sin(t*TAU)*s*.03);x.stroke();
 x.beginPath();x.moveTo(s*.28,-s*.92);x.quadraticCurveTo(s*.58,-s*1.05,s*.62,-s*1.32+Math.sin(t*TAU*2)*s*.04);x.stroke();
 x.fillStyle='#1b2735';x.fillRect(-s*.24,-s*.32,s*.17,s*.32);x.fillRect(s*.08,-s*.32,s*.17,s*.32);
 x.fillStyle='#c98d64';ellipse(x,0,-s*1.28,s*.27,s*.31);x.fill();
 x.fillStyle='#201612';x.beginPath();x.arc(0,-s*1.38,s*.28,Math.PI,TAU);x.fill();x.fillRect(-s*.28,-s*1.4,s*.56,s*.12);
 x.fillStyle='#171717';ellipse(x,-s*.09,-s*1.27,s*.025,s*.035);x.fill();ellipse(x,s*.09,-s*1.27,s*.025,s*.035);x.fill();
 x.strokeStyle='#7c3f2a';x.lineWidth=s*.025;x.beginPath();x.arc(0,-s*1.16,s*.1,.25,Math.PI-.25);x.stroke();x.restore();
}
function draw(ctx,w,h,prompt,t=0,seed='',style=''){
 const x=ctx,f=classify(prompt),rand=rng(String(prompt||'')+'|'+String(seed||''));
 const mono=/احادي|أحادي|اسود|أسود|mono/i.test(String(style||'')+' '+String(prompt||''));
 x.save();x.clearRect(0,0,w,h);
 // لا حركة كاميرا: عناصر المشهد نفسها تتحرك (أمواج، سحب، طيور، قارب، أضواء)
 if(f.coffee&&!f.city&&!f.sea){coffeeScene(x,w,h,t,rand);finish(x,w,h,rand,mono);x.restore();return}
 let sky;
 if(f.space)sky=[[0,'#02020a'],[.55,'#090b26'],[1,'#1b1035']];
 else if(f.sunset)sky=[[0,'#2b2a63'],[.34,'#8b3f72'],[.62,'#e96a4b'],[.82,'#ffb36b'],[1,'#ffe3a3']];
 else if(f.sunrise)sky=[[0,'#315a8a'],[.42,'#7fb2d9'],[.72,'#f7c98b'],[1,'#fff0c2']];
 else if(f.night)sky=[[0,'#030712'],[.6,'#0b1d3a'],[1,'#17365d']];
 else sky=[[0,'#2f7fc4'],[.48,'#79bfe8'],[.78,'#c9ecff'],[1,'#fff3cf']];
 x.fillStyle=grad(x,0,0,0,h,sky);x.fillRect(-w*.06,-h*.06,w*1.12,h*1.12);
 const horizon=f.sea?h*.66:(f.city?h*.78:h*.74);
 const sunX=w*(.62+rand()*.18),sunY=f.sunset?horizon-h*.16:(f.sunrise?horizon-h*.2:h*.2);
 // stars / nebula
 if(f.night||f.space){
  if(f.space){for(let i=0;i<9;i++){const cx=rand()*w,cy=rand()*h*.72,r=w*(.12+rand()*.24);x.fillStyle=radial(x,cx,cy,r,[[0,['rgba(124,58,237,.34)','rgba(14,165,233,.3)','rgba(236,72,153,.24)'][i%3]],[1,'rgba(0,0,0,0)']]);x.fillRect(cx-r,cy-r,r*2,r*2)}}
  for(let i=0;i<260;i++){const sx=rand()*w,sy=rand()*h*.78,tw=.35+.65*Math.abs(Math.sin(t*TAU*2+i));x.fillStyle=`rgba(255,255,255,${(.25+rand()*.75)*tw})`;ellipse(x,sx,sy,rand()*1.8+.5,rand()*1.8+.5);x.fill()}
 }
 // celestial body
 if(f.space){
  const px=w*.7,py=h*.34,pr=Math.min(w,h)*.19;
  x.fillStyle=radial(x,px-pr*.35,py-pr*.35,pr*1.25,[[0,'#ffe8c7'],[.35,'#e59a63'],[.68,'#9a4f68'],[1,'#3b244d']]);ellipse(x,px,py,pr,pr);x.fill();
  x.save();ellipse(x,px,py,pr,pr);x.clip();for(let i=0;i<8;i++){x.fillStyle=`rgba(255,255,255,${.05+rand()*.1})`;ellipse(x,px+(rand()-.5)*pr,py-pr*.75+i*pr*.2,pr*(.7+rand()*.5),pr*.07,-.12);x.fill()}x.restore();
  x.strokeStyle='rgba(255,220,170,.82)';x.lineWidth=pr*.09;ellipse(x,px,py,pr*1.55,pr*.38,-.22);x.stroke();
  x.strokeStyle='rgba(147,197,253,.55)';x.lineWidth=pr*.035;ellipse(x,px,py,pr*1.78,pr*.46,-.22);x.stroke();
  const mx=w*.2,my=h*.22,mr=Math.min(w,h)*.075;x.fillStyle='#d9dee8';ellipse(x,mx,my,mr,mr);x.fill();x.fillStyle='rgba(100,116,139,.45)';for(let i=0;i<9;i++){ellipse(x,mx+(rand()-.5)*mr*1.3,my+(rand()-.5)*mr*1.3,mr*(.08+rand()*.16),mr*(.08+rand()*.16));x.fill()}
  // rocket travelling across frame
  const rx=w*(.12+t*.62),ry=h*(.78-t*.5),rs=Math.min(w,h)*.11;x.save();x.translate(rx,ry);x.rotate(-.72);
  x.fillStyle='rgba(255,160,60,.75)';x.beginPath();x.moveTo(-rs*.22,rs*.72);x.lineTo(0,rs*(1.25+.18*Math.sin(t*TAU*8)));x.lineTo(rs*.22,rs*.72);x.closePath();x.fill();
  x.fillStyle='#eef2f7';x.beginPath();x.moveTo(0,-rs);x.quadraticCurveTo(rs*.42,-rs*.35,rs*.34,rs*.72);x.lineTo(-rs*.34,rs*.72);x.quadraticCurveTo(-rs*.42,-rs*.35,0,-rs);x.fill();
  x.fillStyle='#38bdf8';ellipse(x,0,-rs*.28,rs*.17,rs*.2);x.fill();x.fillStyle='#e11d48';
  x.beginPath();x.moveTo(-rs*.32,rs*.35);x.lineTo(-rs*.72,rs*.82);x.lineTo(-rs*.28,rs*.72);x.closePath();x.fill();
  x.beginPath();x.moveTo(rs*.32,rs*.35);x.lineTo(rs*.72,rs*.82);x.lineTo(rs*.28,rs*.72);x.closePath();x.fill();x.restore();
 }else{
  const isMoon=f.night,sr=Math.min(w,h)*(isMoon?.075:.105);
  x.fillStyle=radial(x,sunX,sunY,w*.42,[[0,isMoon?'rgba(226,232,240,.5)':'rgba(255,190,90,.72)'],[.22,isMoon?'rgba(148,163,184,.2)':'rgba(255,120,70,.3)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,w,h);
  x.fillStyle=isMoon?'#e8edf5':grad(x,sunX,sunY-sr,sunX,sunY+sr,[[0,'#fff7c2'],[.55,'#ffd166'],[1,'#ff7b54']]);ellipse(x,sunX,sunY,sr,sr);x.fill();
  if(isMoon){x.fillStyle='rgba(100,116,139,.38)';for(let i=0;i<8;i++){ellipse(x,sunX+(rand()-.5)*sr*1.25,sunY+(rand()-.5)*sr*1.25,sr*(.08+rand()*.15),sr*(.08+rand()*.15));x.fill()}}
 }
 // clouds drift
 const cloudColor=f.sunset?'rgba(255,190,160,.9)':(f.night?'rgba(148,163,184,.55)':'rgba(255,255,255,.94)');
 if(!f.space)for(let i=0;i<8;i++){const baseX=rand()*w*1.25-w*.12,cx=((baseX+t*w*.08*(.5+rand()))%(w*1.25))-w*.12,cy=h*(.08+rand()*.3),s=w*(.028+rand()*.042);cloud(x,cx,cy,s,cloudColor,.22+rand()*.3)}
 // birds
 if(!f.space)for(let i=0;i<11;i++){const bx=((rand()*w+t*w*(.18+rand()*.16))%(w*1.15))-w*.07,by=h*(.14+rand()*.3)+Math.sin(t*TAU*3+i)*8;bird(x,bx,by,10+rand()*15,Math.sin(t*TAU*6+i),f.sunset||f.night?'rgba(25,20,35,.85)':'rgba(30,55,80,.8)')}
 // distant land
 if(!f.space){
  mountains(x,w,h,horizon,rand,f.sunset?'rgba(74,44,82,.72)':(f.night?'rgba(15,35,58,.9)':'rgba(72,111,140,.62)'),f.snow||f.nature);
  if(f.city)buildings(x,w,h,horizon,rand,f.sunset?['rgba(62,42,78,.82)','rgba(45,38,70,.88)']:['rgba(52,78,105,.75)','rgba(40,62,88,.82)'],'rgba(255,205,120,.9)',t,.72);
 }
 // ground / water
 if(f.space){
  x.fillStyle=grad(x,0,h*.82,0,h,[[0,'#24183d'],[1,'#090714']]);x.beginPath();x.moveTo(-w*.05,h);x.quadraticCurveTo(w*.25,h*.78,w*.55,h*.88);x.quadraticCurveTo(w*.82,h*.96,w*1.05,h*.84);x.lineTo(w*1.05,h);x.closePath();x.fill();
  for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${.12+rand()*.5})`;ellipse(x,rand()*w,h*(.86+rand()*.13),2+rand()*5,1+rand()*2);x.fill()}
 }else if(f.sea){
  water(x,w,h,horizon,f.sunset?[[0,'#f2a65a'],[.18,'#7c4a78'],[.55,'#243b6b'],[1,'#0b1d3a']]:[[0,'#7dd3fc'],[.35,'#168aad'],[1,'#064e6e']],sunX,t,rand);
  if(f.boat||rand()>.35)boat(x,w*(.2+t*.08),horizon+h*.1,Math.min(w,h)*.075,t);
  // sandy foreground corner
  x.fillStyle=grad(x,0,h*.86,0,h,[[0,'#f4d58d'],[1,'#c98f4e']]);x.beginPath();x.moveTo(-w*.05,h);x.quadraticCurveTo(w*.2,h*.84,w*.48,h*.94);x.quadraticCurveTo(w*.25,h*1.02,-w*.05,h);x.fill();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;x.beginPath();x.moveTo(-w*.02,h*.985);x.quadraticCurveTo(w*.2,h*.855,w*.47,h*.94);x.stroke();
 }else if(f.desert){
  for(let i=0;i<4;i++){x.fillStyle=['#e9b872','#dda15e','#c97f3f','#a85f2c'][i];x.beginPath();x.moveTo(-w*.05,h);x.quadraticCurveTo(w*(.2+i*.14),h*(.68+i*.07),w*1.05,h*(.8+i*.05));x.lineTo(w*1.05,h);x.closePath();x.fill()}
  x.strokeStyle='#2f7d4f';x.lineWidth=Math.min(w,h)*.035;x.lineCap='round';
  [[.16,.9,.22],[.86,.94,.28]].forEach(a=>{const cx=w*a[0],base=h*a[1],hh=h*a[2];x.beginPath();x.moveTo(cx,base);x.lineTo(cx,base-hh);x.moveTo(cx,base-hh*.55);x.quadraticCurveTo(cx-hh*.32,base-hh*.55,cx-hh*.32,base-hh*.82);x.moveTo(cx,base-hh*.42);x.quadraticCurveTo(cx+hh*.3,base-hh*.42,cx+hh*.3,base-hh*.72);x.stroke()});
 }else{
  const ground=f.snow?[[0,'#eef6ff'],[1,'#b9d2e8']]:(f.sunset?[[0,'#31513d'],[1,'#12251c']]:[[0,'#58a05c'],[.55,'#2f7d46'],[1,'#17452c']]);
  x.fillStyle=grad(x,0,horizon,0,h,ground);x.beginPath();x.moveTo(-w*.05,h);x.quadraticCurveTo(w*.28,horizon-h*.03,w*.58,horizon+h*.06);x.quadraticCurveTo(w*.84,horizon+h*.12,w*1.05,horizon+h*.03);x.lineTo(w*1.05,h);x.closePath();x.fill();
  if(f.nature&&!f.city){ // lake/river reflection
   x.fillStyle=grad(x,0,h*.8,0,h,[[0,'rgba(125,211,252,.9)'],[1,'rgba(14,90,130,.95)']]);x.beginPath();x.moveTo(w*.18,h);x.quadraticCurveTo(w*.42,h*.8,w*.68,h*.86);x.quadraticCurveTo(w*.86,h*.9,w*.96,h);x.closePath();x.fill();
   for(let i=0;i<36;i++){x.strokeStyle=`rgba(255,255,255,${.15+rand()*.4})`;x.lineWidth=2;const yy=h*(.86+rand()*.13),xx=w*(.3+rand()*.55);x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+25+rand()*70,yy+Math.sin(t*TAU*2+i)*2);x.stroke()}
  }
 }
 // city foreground + bridge + lights
 if(f.city&&!f.space){
  const base=f.sea?horizon+h*.035:h*.9;
  buildings(x,w,h,base,rand,f.sunset?['#241b38','#2e2145','#19142b','#3a2750']:(f.night?['#0b1728','#10233a','#08111f']:['#33526e','#29465f','#3d637e']),'rgba(255,214,130,.96)',t,1);
  if(f.bridge||f.sea){const by=horizon+h*.075;x.strokeStyle='rgba(255,220,170,.9)';x.lineWidth=5;x.beginPath();x.moveTo(0,by);x.quadraticCurveTo(w/2,by-h*.09,w,by);x.stroke();
   x.lineWidth=3;for(let i=0;i<=16;i++){const px=w*i/16,py=by-Math.sin(i/16*Math.PI)*h*.09;x.beginPath();x.moveTo(px,py);x.lineTo(px,by+h*.035);x.stroke()}
   x.fillStyle='#1d1830';x.fillRect(w*.18,by-h*.16,10,h*.2);x.fillRect(w*.8,by-h*.16,10,h*.2)}
  if(f.sea){ // building light reflections shimmering on the water
   for(let i=0;i<130;i++){const rx=rand()*w,ry=horizon+6+rand()*(h-horizon)*.5;
    x.fillStyle=`rgba(255,${190+Math.floor(rand()*50)},120,${.1+rand()*.45})`;
    x.fillRect(rx+Math.sin(t*TAU*3+i)*6,ry,8+rand()*42,2)}}
  for(let i=0;i<26;i++){const lx=rand()*w,ly=base+rand()*h*.07;x.fillStyle=radial(x,lx,ly,22,[[0,'rgba(255,210,130,.85)'],[1,'rgba(255,210,130,0)']]);x.fillRect(lx-22,ly-22,44,44)}
 }
 // vegetation layers
 if(!f.space&&!f.desert){
  const sway=Math.sin(t*TAU*2)*5;
  for(let i=0;i<26;i++){const tx=rand()*w,base=h*(.78+rand()*.2),th=h*(.1+rand()*.18);
   if(f.sea||f.palm){if(i<7)palm(x,w*(.04+rand()*.34),h*(.9+rand()*.08),th*1.15,sway)}
   else if(rand()>.42)pine(x,tx,base,th,f.sunset?'#173d2c':'#14532d');
   else roundTree(x,tx,base,th,f.sunset?'#1d5c3a':'#2e8b57','#4a2c1a',sway*.4)}
 }
 // road + car
 if(f.car){
  x.fillStyle='#20242c';x.beginPath();x.moveTo(0,h);x.lineTo(w*.28,h*.78);x.lineTo(w*.78,h*.78);x.lineTo(w,h);x.closePath();x.fill();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=7;x.setLineDash([42,34]);x.lineDashOffset=-t*260;x.beginPath();x.moveTo(w*.52,h*.79);x.lineTo(w*.5,h);x.stroke();x.setLineDash([]);
  car(x,w*(.34+t*.3),h*.9,Math.min(w,h)*.22,t);
 }
 // subjects
 if(f.cat)cat(x,w*.72,h*.94,Math.min(w,h)*.24,f.sunset?'#17131f':'#2b3442');
 if(f.dog)dog(x,w*.68,h*.94,Math.min(w,h)*.22);
 if(f.portrait&&!f.cat&&!f.dog)person(x,w*.7,h*.96,Math.min(w,h)*.34,t);
 if(f.bird&&!f.cat){const bx=w*(.28+t*.4),by=h*.34+Math.sin(t*TAU*3)*h*.035,s=Math.min(w,h)*.09;
  x.save();x.translate(bx,by);x.fillStyle='#2563eb';ellipse(x,0,0,s,s*.48,-.15);x.fill();ellipse(x,s*.82,-s*.28,s*.42,s*.38);x.fill();
  x.fillStyle='#f59e0b';x.beginPath();x.moveTo(s*1.18,-s*.3);x.lineTo(s*1.62,-s*.12);x.lineTo(s*1.16,-s*.02);x.closePath();x.fill();
  x.fillStyle='#1d4ed8';x.beginPath();x.moveTo(-s*.1,-s*.1);x.quadraticCurveTo(-s*.5,-s*(1+.25*Math.sin(t*TAU*8)),-s*1.15,-s*.55);x.quadraticCurveTo(-s*.45,s*.12,-s*.05,s*.25);x.closePath();x.fill();
  x.fillStyle='#fff';ellipse(x,s*.9,-s*.38,s*.11,s*.11);x.fill();x.fillStyle='#111';ellipse(x,s*.93,-s*.38,s*.05,s*.05);x.fill();x.restore()}
 if(f.tech&&!f.space){
  const cx=w*.82,cy=h*.24,r=Math.min(w,h)*.1;
  x.fillStyle=radial(x,cx,cy,r*2.2,[[0,'rgba(56,189,248,.5)'],[1,'rgba(56,189,248,0)']]);x.fillRect(cx-r*2.2,cy-r*2.2,r*4.4,r*4.4);
  x.strokeStyle='rgba(125,211,252,.9)';x.lineWidth=4;ellipse(x,cx,cy,r,r);x.stroke();ellipse(x,cx,cy,r*.45,r);x.stroke();ellipse(x,cx,cy,r,r*.42);x.stroke();
  for(let i=0;i<12;i++){const a=t*TAU+i*TAU/12,px=cx+Math.cos(a)*r*1.35,py=cy+Math.sin(a)*r*.55;x.fillStyle='#bae6fd';ellipse(x,px,py,5,5);x.fill();x.strokeStyle='rgba(125,211,252,.45)';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy);x.lineTo(px,py);x.stroke()}
 }
 // flowers / grass foreground
 if(f.nature&&!f.sea&&!f.space){for(let i=0;i<130;i++){const fx=rand()*w,fy=h*(.84+rand()*.15),s=3+rand()*7;
   x.strokeStyle='rgba(34,120,60,.9)';x.lineWidth=2;x.beginPath();x.moveTo(fx,fy+12);x.lineTo(fx+Math.sin(t*TAU*2+i)*3,fy);x.stroke();
   x.fillStyle=['#f472b6','#facc15','#ffffff','#fb7185','#a78bfa'][i%5];for(let k=0;k<5;k++){ellipse(x,fx+Math.cos(k*TAU/5)*s*.55,fy+Math.sin(k*TAU/5)*s*.55,s*.45,s*.45);x.fill()}
   x.fillStyle='#f59e0b';ellipse(x,fx,fy,s*.32,s*.32);x.fill()}}
 // weather
 if(f.rain){x.strokeStyle='rgba(190,225,255,.62)';x.lineWidth=2;for(let i=0;i<180;i++){const rx=(rand()*w+t*w*.12)%w,ry=(rand()*h+t*h*.55)%h;x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-8,ry+26);x.stroke()}}
 if(f.snow){x.fillStyle='rgba(255,255,255,.92)';for(let i=0;i<220;i++){const sx=(rand()*w+Math.sin(t*TAU*2+i)*18)%w,sy=(rand()*h+t*h*.22)%h;ellipse(x,sx,sy,1.5+rand()*3.5,1.5+rand()*3.5);x.fill()}}
 finish(x,w,h,rand,mono);
 x.restore();
}
function finish(x,w,h,rand,mono){
 // subtle film grain + vignette; monochrome style if requested
 x.fillStyle=radial(x,w/2,h/2,Math.max(w,h)*.72,[[0,'rgba(0,0,0,0)'],[.72,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.34)']]);x.fillRect(0,0,w,h);
 for(let i=0;i<450;i++){x.fillStyle=`rgba(255,255,255,${rand()*.045})`;x.fillRect(rand()*w,rand()*h,1.4,1.4)}
 if(mono){x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
}
const api={draw,classify};
global.KoraScene=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
