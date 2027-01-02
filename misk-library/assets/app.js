const SITE_CONFIG={whatsapp:"972594470073",phone1:"00970567188189",phone2:"00972594470073",facebook:"https://www.facebook.com/",instagram:"https://www.instagram.com/",address:"مواصي خانيونس – شارع الرشيد، شمال مفترق النص بـ 50 متر، بجوار صيدلية الأقصى",hours:"السبت – الخميس: 9 صباحًا – 8 مساءً"};
const wa=t=>`https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
document.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa));
document.querySelectorAll('[data-fb]').forEach(a=>a.href=SITE_CONFIG.facebook);
const b=document.querySelector('.burger');if(b)b.onclick=()=>document.querySelector('.links').classList.toggle('open');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('.num').forEach(el=>{let t=+el.dataset.n,s=0;let iv=setInterval(()=>{s+=Math.ceil(t/40);if(s>=t){s=t;clearInterval(iv)}el.textContent=s.toLocaleString('ar')+'+'},40)});
document.querySelectorAll('.filters button').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('on'));btn.classList.add('on');document.querySelectorAll('[data-cat]').forEach(c=>c.style.display=(btn.dataset.f=='all'||c.dataset.cat==btn.dataset.f)?'':'none')});
const modal=document.querySelector('.modal');
document.querySelectorAll('[data-work]').forEach(c=>c.onclick=()=>{if(!modal)return;modal.querySelector('.modalimg').style.backgroundImage=getComputedStyle(c.querySelector('.cardimg')).backgroundImage;modal.querySelector('h3').textContent=c.dataset.work;modal.querySelector('p').textContent=c.dataset.desc;modal.querySelector('a').href=wa('مرحبًا مكتبة مسك، أريد طلب عمل مشابه: '+c.dataset.work);modal.classList.add('open')});
if(modal)modal.onclick=e=>{if(e.target==modal)modal.classList.remove('open')};
const _sl=[...document.querySelectorAll('.slide')],_dots=[...document.querySelectorAll('.slidebar i')];let _si=0;function _show(n){_sl.forEach((s,i)=>s.classList.toggle('on',i===n));_dots.forEach((d,i)=>d.classList.toggle('on',i===n))}if(_sl.length){_show(0);setInterval(()=>{_si=(_si+1)%_sl.length;_show(_si)},1000)}
const form=document.querySelector('#quote');if(form)form.onsubmit=e=>{e.preventDefault();const f=new FormData(form);location.href=wa(`طلب طباعة جديد – مكتبة مسك\nالاسم: ${f.get('name')}\nالنوع: ${f.get('type')}\nالكمية: ${f.get('qty')}\nالمقاس/ملاحظات: ${f.get('notes')}`)};
