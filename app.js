const $=selector=>document.querySelector(selector);
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 chat:'M21.5 11.75A9.5 9.5 0 0 1 7.6 20.2L2 22l1.7-5.45a9.5 9.5 0 1 1 17.8-4.8ZM8 7.5c-2 2 2 8 7 9l1.5-2-3-1.5-1 1a9 9 0 0 1-3-3l1-1-1.5-3Z',
 phone:'M22 17v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7l.7 3A2 2 0 0 1 9.2 9L8 10.2a16 16 0 0 0 5.8 5.8l1.3-1.3a2 2 0 0 1 2-.5l3.2.8A2 2 0 0 1 22 17Z',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 menu:'M3 5h18M3 12h18M3 19h18',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1a8 6 0 0 1 16 0v1',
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

const mapToggle=$('.map-toggle');
mapToggle.hidden=false;
mapToggle.onclick=()=>{
 const expanded=mapToggle.getAttribute('aria-expanded')!=='true';
 mapToggle.setAttribute('aria-expanded',String(expanded));
 mapToggle.querySelector('span').textContent=expanded?'Collapse map':'Expand map';
 if(expanded)$('.location').scrollIntoView({block:'nearest'});
};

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

// Replay the same soft entrance after a section has fully left the screen.
if ('IntersectionObserver' in window) {
 const sections=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,intersectionRatio} of entries){
   if(!isIntersecting)target.classList.remove('in-view');
   else if(intersectionRatio>=.07)target.classList.add('in-view');
  }
 },{threshold:[0,.07],rootMargin:'-50px 0px 0px'});
 document.querySelectorAll('.story > *, #why, #reviews, #faq, footer > .wrap').forEach(section=>{
  section.classList.add('reveal');
  sections.observe(section);
 });
}
