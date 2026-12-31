/* Kora internal media v16 — توليد داخلي فقط.
   فريق Kora يولّد كل صورة وفيديو من الصفر داخل المنصة ببذرة فريدة.
   لا مكتبات، لا صور جاهزة، لا فيديوهات جاهزة، لا أي جلب خارجي للوسائط. */
(function(){
'use strict';
function styleFor(prompt){const p=String(prompt||'');
 if(/أبيض وأسود|ابيض واسود|أحادي/.test(p))return'mono';
 if(/ليلي|ليل|نيون/.test(p))return'night';
 if(/ذهبي|غروب|شروق/.test(p))return'golden';
 if(/حيوي|ملون/.test(p))return'vivid';
 return'cinematic'}
function variationFor(prompt,seed){return{seed:String(seed||''),style:styleFor(prompt),internal:true}}
async function drawPhoto(canvas,prompt,seed='',style=''){
 window.KoraScene.draw(canvas.getContext('2d'),canvas.width,canvas.height,prompt,.18,seed,style);
 return{internal:true,source:'Kora',style:style||styleFor(prompt),quality:canvas.width+'×'+canvas.height};
}
window.KoraPhoto={styleFor,variationFor,drawPhoto,
 fetchPhotos:async()=>[],loadPhotos:async()=>[],fetchVideo:async()=>null,
 drawVideoFrame:(x,photos,w,h,p,prompt)=>{window.KoraScene.draw(x,w,h,prompt,p,'');return true}};
})();
