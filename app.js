const $=selector=>document.querySelector(selector);
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 tools:'M14 6a6 6 0 0 0-7 7l-5 5 4 4 5-5a6 6 0 0 0 7-7l-4 3-3-3 3-4Z',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 10h18M9 15l2 2 4-4',
 chat:'M21.5 11.75A9.5 9.5 0 0 1 7.6 20.2L2 22l1.7-5.45a9.5 9.5 0 1 1 17.8-4.8ZM8 7.5c-2 2 2 8 7 9l1.5-2-3-1.5-1 1a9 9 0 0 1-3-3l1-1-1.5-3Z',
 phone:'M22 17v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7l.7 3A2 2 0 0 1 9.2 9L8 10.2a16 16 0 0 0 5.8 5.8l1.3-1.3a2 2 0 0 1 2-.5l3.2.8A2 2 0 0 1 22 17Z',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 menu:'M3 5h18M3 12h18M3 19h18',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
const item=$('#item'),modal=$('dialog'),picker=$('#picker');
const repairs=Array.from(item.options).slice(1);
const form=$('form'), fields=form.elements;
function updateProblem(){
 const selected=item.selectedOptions[0];
 $('#selected-title').textContent=selected?.value||'';
 $('#selected-summary').textContent=selected?.dataset.summary||'';
 $('.selected-service').hidden=!item.value;
 const other=item.value==='Other AC problem';
 $('#extra').hidden=!other;
 fields.description.disabled=!other;
 fields.description.required=other;
}
item.onchange=updateProblem;
function enquire(problem){
 item.value=problem;
 updateProblem();
 modal.showModal();
 modal.scrollTop=0;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[el.dataset.icon]+'"/></svg>');
$('#close').onclick=()=>modal.close();
function validate(field){
 const value=field.value.trim();
 let error='';
 if(field.required&&!value)error='Please complete this field.';
 else if(field.name==='whatsapp'&&!/^\+?[0-9]{10,15}$/.test(value.replace(/[\s()-]/g,''))){
  error='Enter a WhatsApp number with 10 to 15 digits, including the country code if needed.';
 }
 field.setCustomValidity(error);
}
form.oninput=e=>validate(e.target);
form.onsubmit=e=>{
 e.preventDefault();
 for(const field of form.elements)if(field.willValidate)validate(field);
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const lines=['Hello The Cool Hub, I’d like to book an AC repair.',
  'Full name: '+data.get('fullName').trim(),
  'WhatsApp number: '+data.get('whatsapp').trim(),
  ...(data.get('email').trim()?['Email ID: '+data.get('email').trim()]:[]),
  'Full address: '+data.get('address').trim(),
  'AC problem: '+data.get('problem')];
 if(data.has('description'))lines.push('Details: '+data.get('description').trim());
 window.open('https://wa.me/919930781174?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
};
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
const closeMenu=()=>{if($('nav').classList.contains('open'))$('.menu').click()};
matchMedia('(max-width:1050px)').addEventListener('change',closeMenu);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('nav').classList.contains('open')){closeMenu();$('.menu').focus()}
});
document.addEventListener('click',event=>{if(!event.target.closest('header'))closeMenu()});
$('nav').onclick=closeMenu;


$('.scene-book').onclick=event=>enquire(event.currentTarget.value);
function chooseService(event){
 event.preventDefault();
 closeMenu();
 picker.showModal();
 picker.scrollTop=0;
}
$('.choose').onclick=chooseService;
document.querySelectorAll('a[href="#services"]').forEach(link=>{
 link.setAttribute('aria-haspopup','dialog');
 link.onclick=chooseService;
});
$('.dismiss').onclick=()=>picker.close();

// Use layout positions so a moving element never affects its own scroll progress.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const stacked=matchMedia('(max-width:820px)');
 const tracks=[];
 function track(selector,style,delay=0){
  document.querySelectorAll(selector).forEach((el,i)=>{
   el.classList.add('reveal',style);
   tracks.push({el,delay:i*delay})
  })
 }
 track('.portrait','open-photo');
 track('.story>div:last-child','from-right');
 track('#why>.eyebrow,#why>h2','from-left');
 track('.reasons article','reason',.055);
 track('#reviews','expand');
 track('#faq>div:first-child','from-left');
 track('.questions details','answer',.013);
 track('footer>.wrap:first-child>div','arrive',.06);
 track('.map-area','map-reveal');
 track('.footer-base','arrive');

 // Draw a shallow stream of air across the space between sections.
 const ns='http://www.w3.org/2000/svg';
 for(const section of document.querySelectorAll('#about,#why,#contact')){
  const air=document.createElementNS(ns,'svg');
  air.setAttribute('viewBox','0 0 1200 100');
  air.setAttribute('preserveAspectRatio','none');
  air.setAttribute('aria-hidden','true');
  air.classList.add('air-lines');
  for(let i=0;i<8;i++){
   const line=document.createElementNS(ns,'path');
   line.setAttribute('d',`M0 ${18+i*8} C320 ${118-i*10} 420 ${-64+i*15} 690 ${45+i*4} S1000 ${88-i*12} 1200 ${26+i*6}`);
   line.setAttribute('pathLength','100');
   air.append(line)
  }
  section.append(air);
  tracks.push({el:air,air:true})
 }
 const hero=$('.cycle-pin');
 const breeze=$('#about .air-lines').cloneNode(true);
 hero.append(breeze);
 const root=document.documentElement;
 let height,limit,heroEnd,frame=0;
 function measure(){
  height=innerHeight;
  limit=Math.max(0,root.scrollHeight-height);
  heroEnd=$('.cycle-story').offsetHeight-hero.offsetHeight;
  for(const node of tracks){
   node.last=null;
   const el=node.el;
   if(node.air){
    node.top=el.parentElement.getBoundingClientRect().top+scrollY;
    node.size=0;
   }else{
    let y=0;
    for(let p=el;p;p=p.offsetParent)y+=p.offsetTop;
    node.top=y;
    node.size=el.offsetHeight
   }
  }
  schedule()
 }
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>x*x*(3-2*x);
 function paint(){
  frame=0;
  if(reduced.matches)return;
  const y=Math.min(limit,Math.max(0,scrollY));
  if(y<=heroEnd+height){
   breeze.style.setProperty('--travel',(y/height).toFixed(4))
  }
  const depart=ease(clamp((y-heroEnd)/height)).toFixed(3);
  if(hero.style.getPropertyValue('--depart')!==depart)hero.style.setProperty('--depart',depart);
  for(const node of tracks){
   const {el,top,size,air}=node;
   const progress=clamp((y+height-top)/(height+size));
   if(progress===node.last)continue;
   node.last=progress;
   if(air||el.id==='reviews')el.style.setProperty('--travel',progress.toFixed(4));
   if(air)continue;
   // Finish entrances by the bottom of the document, even on short screens.
   const delay=stacked.matches?0:node.delay*height;
   const start=top-height+delay;
   const span=Math.min(height*.34,135+size*.36);
   const enter=1-ease(clamp((y-start)/Math.max(1,Math.min(span,limit-start))));
   const exit=1-ease(clamp((top+size-y-height*.06)/(span*.76)));
   el.style.setProperty('--edge',Math.max(enter,exit).toFixed(4));
   el.style.setProperty('--shift',(enter-exit).toFixed(4))
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',measure);
 reduced.addEventListener('change',measure);
 new ResizeObserver(measure).observe(document.body);
 document.fonts.ready.then(measure);
 measure()
})();
