/* Kora v21 — minimal safety guard only. No staff, no workforce, no assistants.
   All AI providers live behind ONE server link (Supabase kora-proxy). */
(function(){
'use strict';
const SERVER='https://zstuswkvrkceyagjhccl.supabase.co/functions/v1/kora-proxy';
const DANGER=[/<script[\s>]/i,/union\s+select/i,/drop\s+table/i,/;\s*delete\s+from/i,/\.\.\/\.\.\//,/(api[_-]?key|secret|password)\s*[:=]\s*['"][^'"]{8,}/i];
function inspect(text){
  const t=String(text||'');
  if(DANGER.some(re=>re.test(t)))return{action:'warn'};
  return{action:'ok'};
}
async function health(){
  try{const r=await fetch(SERVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'health',payload:{}})});
    const d=await r.json().catch(()=>null);return{ok:!!(d&&d.ok),server:d};}
  catch(e){return{ok:false,server:null}}
}
window.KoraGuard={inspect,health,SERVER};
window.KORA_SERVER=SERVER;
})();
