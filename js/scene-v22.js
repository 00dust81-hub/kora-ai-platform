/* Kora v17 — أُزيلت الرسوم الكرتونية نهائيًا.
   هذا الملف بقايا توافق فقط: خلفية سوداء فخمة لأي استدعاء قديم،
   والتوليد الحقيقي كله في KoraPhoto (Kora Vision / Cinema). */
(function(){
'use strict';
function draw(x,w,h){
 const g=x.createRadialGradient(w*0.72,h*0.24,20,w/2,h/2,Math.max(w,h)*0.85);
 g.addColorStop(0,'#1c1c22');g.addColorStop(0.55,'#08080a');g.addColorStop(1,'#000');
 x.fillStyle=g;x.fillRect(0,0,w,h);
}
window.KoraScene={draw};
})();
