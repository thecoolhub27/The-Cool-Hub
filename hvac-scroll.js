// Photo coordinates are shared by the WebGL stage and the detail compositor.
(()=>{
 'use strict';
 const sceneRoot=new URL('.',document.currentScript.src);
 const find=s=>document.querySelector(s);
 const story=find('.cycle-story'),pin=find('.cycle-pin'),frame=find('.equipment');
 const viewport=find('.viewport'),caption=find('.caption');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const W=1672,H=941,{sin,cos,PI}=Math;
 const chapters=[
  ['airflow',.95,'Cooling','& Airflow',find('h1 + p').textContent],
  ['cooling',.97,'Not','Cooling','If the air feels warm, we check the vent temperature, cooling coil and refrigerant circuit.'],
  ['filter',.68,'Weak','Airflow','Dust can block the filter and slow the flow of air. We inspect the filter, coil and blower for obstructions.'],
  ['pressure',.96,'Gas','Repair','We check the refrigerant pressure and look for leaks before deciding whether your AC needs a refill.'],
  ['condenser',.51,'Outdoor Unit','Repair','A stalled fan or a faulty compressor can stop the outdoor unit from releasing heat. We check both.'],
  ['drain',.96,'Water','Leakage','Water dripping indoors? We trace the drain line and check the pan for blockages and overflow.'],
  ['fault',.88,'Error','Code','The code on your AC helps narrow down the fault. Share a photo of the display when you book.'],
  ['power',.98,'AC Keeps','Switching Off','If the AC stops before the room cools, we check the electrical supply, sensors and controls.'],
  ['noise',.84,'Unusual','Noise','A rattle, buzz or grinding sound can point to loose fittings, a worn bearing or a blower that’s rubbing.'],
  ['start',.93,'AC Won’t','Start','If your AC won’t respond, we check the remote, power supply and control board to find out why.'],
  ['ice',.9,'Ice','Buildup','Frost along the coil can restrict cooling. We check airflow, coil condition and refrigerant levels.'],
  ['inspection',.94,'Other AC','Problem','Tell us what you’ve noticed and when it started. We’ll inspect your AC and explain what needs attention.']
 ];
 const labels=['Book airflow repair','Fix poor cooling','Fix weak airflow','Book gas repair','Book outdoor unit repair','Fix water leakage','Check an error code','Fix AC shutdowns','Fix unusual noise','Book a start-up check','Fix ice buildup','Book an inspection'];
 const count=chapters.length;
 const book=find('.scene-book');
 const canvas=find('#hvac-scene');
 const c=find('#details').getContext('2d');
 let image=frame.querySelector('img');
 const photos=[image];
 function load(i){
  if(!photos[i]){
   const img=new Image(W,H);
   img.alt='';
   const url=new URL(chapters[i][0]+'.jpg',sceneRoot);
   if(chapters[i][0]==='condenser')url.search='v=1998f5a51e';
   img.src=url.href;
   photos[i]=img;
  }
  return photos[i]
 }

 // The outlet vanes pivot about their rear edge. The moving air is a
 // tessellated surface tied to that same hinge, with layered travelling eddies.
 function createStage(T){
  if(!T)return null;
  let renderer;
  try{
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  }catch{return null}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,W,H,0,.1,1500);
  camera.position.z=900;
  scene.add(new T.HemisphereLight(0xf5fbff,0x817872,1.05));
  const key=new T.DirectionalLight(0xfff6e8,.95);
  key.position.set(-1,3,2);scene.add(key);
  const vanes=[];
  function vane(i,x,y,x1,y1,depth,color){
   const width=Math.hypot(x1-x,y1-y);
   const hinge=new T.Group();
   hinge.position.set(x,H-y,0);
   hinge.rotation.z=Math.atan2(y-y1,x1-x);
   const blade=new T.Mesh(new T.BoxGeometry(width,1.6,depth),
    new T.MeshPhongMaterial({color,shininess:28,specular:0x18191b,transparent:true,opacity:.77}));
   blade.position.set(width/2,0,depth/2);
   const pivot=new T.Group();
   pivot.add(blade);hinge.add(pivot);scene.add(hinge);
   vanes.push({i,hinge,pivot});
  }
  vane(0,897,342,1485,307,18,0x677985);
  vane(1,1288,242,1546,202,11,0x796f67);
  vane(6,571,336,1194,336,10,0x716e6a);
  const uniforms={time:{value:0},angle:{value:0}};
  const air=new T.Mesh(new T.PlaneGeometry(1,1,58,52),new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
    varying vec2 v;
    uniform float time,angle;
    void main(){
     float u=uv.x, d=uv.y;
     v=uv;
     float x=902.+585.*u-(430.-290.*u)*pow(d,1.42)-90.*d;
     float y=352.-34.*u+(275.+150.*u+angle*46.)*d;
     x+=18.*d*sin(14.*u+time-4.*d);
     y+=10.*d*sin(11.*u-time*1.4+6.*d);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(x,941.-y,80.*d,1.);
    }`,
   fragmentShader:`
    varying vec2 v;
    uniform float time;
    void main(){
     float d=v.y;
     float wave=d*14.-time*3.2;
     float a=v.x+.012*sin(wave+v.x*15.)+.006*sin(1.5*wave-v.x*13.);
     float soft=.5+.5*sin(42.*a+sin(19.*a)+.6*wave);
     float line=pow(.5+.5*sin(156.*a+.42*wave),7.);
     float pulse=.55+.45*sin(wave-6.*a);
     float falloff=smoothstep(0.,.14,v.x)*smoothstep(0.,.12,1.-v.x)
        *smoothstep(0.,.04,d)*pow(1.-d,1.8);
     gl_FragColor=vec4(.69,.90,1.,falloff*(.1+(.24*soft+.13*line)*pulse));
    }`
  }));
  air.frustumCulled=false;scene.add(air);
  // The fixed, pale guard stays in front of the darker rotating blades.
  const rotor=new T.Group(),shaft=new T.Group();
  const sweep=new T.Shape();
  sweep.moveTo(20,-18);sweep.bezierCurveTo(49,-39,130,-67,158,-36);
  sweep.bezierCurveTo(171,-7,157,45,143,70);
  sweep.bezierCurveTo(101,25,73,9,20,14);
  const geo=new T.ExtrudeGeometry(sweep,{depth:3,bevelSize:2,bevelThickness:2,bevelSegments:3});
  const finish=new T.MeshPhongMaterial({color:0x354047,transparent:true,opacity:.54,shininess:6});
  for(let j=0;j<3;j++){
   const blade=new T.Mesh(geo,finish);
   blade.rotation.order='ZXY';blade.rotation.z=2*PI*j/3;blade.rotation.x=.34;
   shaft.add(blade)
  }
  rotor.add(shaft);rotor.scale.set(.89,1.21,1);rotor.position.set(823,H-377,0);scene.add(rotor);
  return (i,t)=>{
   const equipment=[0,1,4,6].includes(i);
   canvas.hidden=!equipment;
   if(!equipment)return;
   canvas.style.mixBlendMode=i===4?'lighten':'normal';
   const tilt=.46+.29*sin(t*1.3);
   for(const {i:id,hinge,pivot} of vanes){
    hinge.visible=i===id;pivot.rotation.x=tilt;
   }
   air.visible=i===0;rotor.visible=i===4;

   shaft.rotation.z=-t*3.6+.3*sin(t);
   uniforms.time.value=t;uniforms.angle.value=tilt;
   renderer.render(scene,camera);
  }
 }
 let render;

 function glow(x,y,r,color){
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function dial(x,y,angle){
  // Replace the resting pointer with neighbouring dial paper, retaining the scale.
  c.save();c.translate(x,y);c.rotate(-.8);
  c.save();c.beginPath();c.rect(-34,-3,40,6);c.rect(-4,-5,22,10);c.clip();
  c.rotate(.58);c.drawImage(image,-x,-y);c.restore();
  c.rotate(angle);
  c.fillStyle='#272522';c.fillRect(-33,-.8,46,1.6);c.fillRect(4,-1.8,10,3.6);
  c.beginPath();c.arc(0,0,4,0,2*PI);c.fill();c.fillStyle='#cfb78f';c.beginPath();c.arc(-.4,-.4,2,0,2*PI);c.fill();
  c.restore()
 }
 function water(t){
  c.drawImage(image,1430,535,21,196,1403,535,21,196);
  for(let k=0;k<4;k++){
   const phase=(t*1.23+k/4)%1;
   const x=1413+1.4*sin(k*11+t),y=536+195*phase**2;
   const r=3.4+sin(k*13);
   c.save();c.translate(x,y);c.scale(1,1.2+phase*.83);
   const drop=c.createRadialGradient(-1,-1,0,0,0,r);
   drop.addColorStop(0,'#ffffff88');drop.addColorStop(.58,'#83847c26');drop.addColorStop(.87,'#403f386b');drop.addColorStop(1,'#faffffda');
   c.fillStyle=drop;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();
   c.fillStyle='#fffe';c.fillRect(-2,-2,1,2);c.restore();
   const f=phase*4;
   if(f<1){c.strokeStyle='rgba(255,255,255,'+(1-f)+')';c.beginPath();c.ellipse(1413,732,26*f,4*f,0,0,2*PI);c.stroke()}
  }
 }
 // A soft moving reflection follows the glass. All LCD markings, pixels
 // and the original edge lighting remain part of the photographed device.
 function reflection(t,points){
  const [x,y,x2,y2,x3,y3,x4,y4]=points;
  const w=x2-x;
  c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineTo(x3,y3);c.lineTo(x4,y4);c.closePath();c.clip();
  const pos=x+w*(.52+.83*sin(.87*t));
  const g=c.createLinearGradient(pos-w*.55,y,pos+w*.55,y+w*.29);
  g.addColorStop(0,'#eaffff00');g.addColorStop(.53,'#eaffff19');g.addColorStop(1,'#eaffff00');
  c.globalCompositeOperation='screen';c.fillStyle=g;c.fill();c.restore()
 }
 function details(i,t){
  c.clearRect(0,0,W,H);
  switch(i){
   case 0:
    for(let k=0;k<66;k++){
     const f=(k*.618+t*(.34+.07*cos(k)))%1;
     const u=.5+.47*sin(k*17);
     const x=901+585*u-(545-275*u)*f**1.38;
     const y=353-35*u+(310+130*u)*f;
     c.fillStyle='rgba(222,249,255,'+(.46*sin(f*PI))+')';
     c.beginPath();c.arc(x,y,.94+.55*sin(k*10),0,2*PI);c.fill()
    }
    break;
   case 1:
    // A thermometer's aiming point travels across the vent lip.
    if(t%3.8<3.35){
     const x=1320+34*sin(t*1.67),y=217-(x-1320)*.15;
     glow(x,y,13,'#ff3117cc');glow(x,y,3,'#fff9d9');
    }
    break;
   case 2:
    glow(915+132*sin(t*1.3),350+33*cos(t*1.3),106,'#fffbdf45');
    for(let k=0;k<106;k++){
     const f=(t*.29+k*.71)%1;
     const x=774+340*(.5+.48*sin(k*22.7))-f*65+8*sin(t+k),y=247+150*(.5+.5*cos(k))+155*f*f;
     c.fillStyle='rgba(255,238,210,'+(.77*sin(f*PI))+')';
     c.beginPath();c.arc(x,y,1+.77*cos(k*2.3),0,2*PI);c.fill()
    }break;
   case 3:
    dial(1227,395,.85+.53*sin(t*1.32)+.021*sin(t*23));
    dial(1329,392,.55+.36*sin(t*1.32-.7)+.018*cos(t*19));break;
   case 5:water(t);break;
   case 6:
    // Keep the original fault-code glyphs visible through the fascia.
    glow(1235,211,29,'rgba(255,62,38,'+(.1+.09*cos(3*t))+')');
    break;
   case 8:glow(1587,304,14,'rgba(255,245,216,'+(.25+.18*cos(t*4))+')');break;
   case 9:reflection(t,[1141,371,1263,365,1276,476,1148,480]);break;
   case 10:
    for(const [x,y,delay] of [[840,713,0],[1053,701,.54],[1208,719,1.37]]){
     const f=(t+delay)%2.3;
     c.save();c.translate(x,y+3700*Math.max(0,f-2)**2);
     c.scale(.3+.38*Math.min(f,2),.3+.6*Math.min(f,2));
     const bead=c.createRadialGradient(-1,-2,1,0,0,6);
     bead.addColorStop(0,'#fffd');bead.addColorStop(.65,'#4b677057');bead.addColorStop(1,'#e5f8ffce');
     c.fillStyle=bead;c.beginPath();c.arc(0,0,6,0,2*PI);c.fill();c.restore()
    }break;
   case 11:
    glow(1555,281+14*sin(t*1.48),88,'#e2f5ff99');break;
   case 7:reflection(t,[1224,443,1291,453,1283,487,1217,476]);break;
  }
 }

 let current=0,target=0,position=0,active=true,top=0,range=0,raf=0,last=0;
 // Reuse the neighboring players. Only the active clip and a brief crossfade play.
 const players=new Map();
 let film=null,previous=null,fade=null,waitForFrame=0,warmTimer=0;
 const enabled=()=>!reduce.matches&&!navigator.connection?.saveData;
 const visible=()=>active&&!document.hidden&&!modal.open&&!picker.open;
 function release(i,clip){
  players.delete(i);
  clip.downloadController?.abort();
  if(clip.src.startsWith('blob:'))URL.revokeObjectURL(clip.src);
  clip.pause();
  clip.remove();
  clip.removeAttribute('src');
  clip.load()
 }
 function prune(){
  for(const [i,clip] of players){
   if(clip!==previous&&clip!==film&&(!enabled()||(i!==target&&Math.abs(i-current)>1)))release(i,clip)
  }
 }
 function player(i){
  if(players.has(i))return players.get(i);
  const clip=document.createElement('video');
  clip.muted=clip.defaultMuted=clip.loop=clip.playsInline=true;
  clip.setAttribute('muted','');
  clip.disablePictureInPicture=true;
  clip.preload='auto';
  players.set(i,clip);
  const src=repairs[i].dataset.video;
  clip.dataset.scene=src;
  if(location.protocol==='file:')clip.src=src;
  else bufferClip(i,clip,src);
  return clip
 }
 // Buffer a complete short clip to avoid range requests during replay.
 async function bufferClip(i,clip,src){
  const controller=new AbortController();
  clip.downloadController=controller;
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await fetch(src,{signal:controller.signal});
   if(!response.ok)throw Error('Video unavailable');
   const bytes=await response.blob();
   if(players.get(i)!==clip)return;
   clip.src=URL.createObjectURL(bytes)
  }catch{
   if(players.get(i)!==clip)return;
   clip.src=src
  }finally{
   clearTimeout(timeout)
  }
  if(clip===film)syncFilm()
 }
 function prepareNeighbors(){
  if(!visible()||!enabled()||!film||film.readyState<3)return;
  for(const i of [current+1,current-1]){
   if(repairs[i]?.dataset.video)player(i)
  }
 }
 function retire(el){
  if(el instanceof HTMLVideoElement){
   el.onplaying=el.onerror=el.ontimeupdate=null;
   el.pause()
  }
  el.remove();
  el.className='';
  el.removeAttribute('style')
 }
 function finishFade(){
  clearTimeout(waitForFrame);
  if(fade)fade.onfinish=null;
  fade?.cancel();
  fade=null;
  if(previous)retire(previous);
  previous=null;
  prune()
 }
 function dissolve(){
  clearTimeout(waitForFrame);
  if(!previous||fade)return;
  fade=previous.animate([{opacity:1},{opacity:0}],{
   duration:680,easing:'cubic-bezier(.37,0,.63,1)',fill:'forwards'
  });
  fade.onfinish=()=>{
   finishFade();
   if(target!==current)show(target)
  }
 }
 function switchScene(useFade){
  clearTimeout(warmTimer);
  // When scrolling past an unready clip, keep the last visible frame on top.
  if(useFade&&previous&&!fade&&players.get(target)!==previous){
   if(film)retire(film);
   film=null;
   return
  }
  const returning=useFade&&players.get(target)===previous?previous:null;
  finishFade();
  if(returning){
   // A quick reversal reuses the already visible video without flashing its poster.
   returning.className='playing';
   useFade=false
  }
  if(useFade){
   previous=film?.classList.contains('playing')?film:image.cloneNode();
   if(previous===film){
    previous.onplaying=previous.onerror=previous.ontimeupdate=null;
    film=null
   }
   previous.className='outgoing';
   previous.style.cssText=frame.style.cssText;
   previous.style.position='absolute';
   // A state-preserving move keeps the decoder running through the transition.
   if(viewport.moveBefore&&previous.isConnected)viewport.moveBefore(previous,null);
   else{
    viewport.append(previous);
    if(previous instanceof HTMLVideoElement&&visible())previous.play().catch(()=>{})
   }
   // Fall back to the matching photo if playback stalls.
   waitForFrame=setTimeout(dissolve,enabled()?1100:0)
  }
  if(film)retire(film);
  film=null
 }
 function syncFilm(){
  if(!enabled()||!repairs[current].dataset.video){
   switchScene(false);
   prune();
   return
  }
  if(!visible()){
   film?.pause();
   finishFade();
   return
  }
  if(!film){
   const clip=player(current);
   film=clip;
   canvas.hidden=true;
   c.clearRect(0,0,W,H);
   frame.style.transform='none';
   const reveal=()=>{
    if(clip!==film||clip.readyState<2)return;
    clip.ontimeupdate=null;
    clip.classList.add('playing');
    dissolve();
    clearTimeout(warmTimer);
    warmTimer=setTimeout(prepareNeighbors,200)
   };
   clip.onplaying=()=>{
    if(clip.requestVideoFrameCallback)clip.requestVideoFrameCallback(reveal);
    else reveal()
   };
   clip.ontimeupdate=()=>{if(clip.currentTime>0)reveal()};
   clip.onerror=()=>{
    if(clip!==film)return;
    film=null;
    release(current,clip);
    dissolve();play()
   };
   frame.append(clip);
   prune()
  }
  const clip=film;
  if(clip.src&&clip.paused)clip.play().catch(error=>{
   if(clip!==film||!visible()||error.name==='AbortError')return;
   if(error.name==='NotAllowedError'){
    document.addEventListener('pointerdown',resume,{once:true});
    document.addEventListener('keydown',resume,{once:true})
   }else clip.onerror?.()
  })
 }
 const choices=repairs.map((option,i)=>{
  const button=document.createElement('button');
  button.textContent=option.value;
  button.onclick=()=>{
   picker.close();go(i);
   book.focus({preventScroll:true});
  };
  find('.choices').append(button);
  return button
 });
 const links=[...document.querySelectorAll('nav a')];
 function place(){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  const scale=Math.max(w/W,h/H);
  // Preserve the working area on low, wide displays.
  const lift=[0,0,.34,.5,.37,.82,.24,.7,.38,.4,.74,.28][current];
  const focus=w/h<1.25?[.95,.90,.75,.8,.59,.96,.89,.82,.77,.93,.9,.82][current]:chapters[current][1];
  Object.assign(frame.style,{width:W*scale+'px',height:H*scale+'px',
   top:(h-H*scale)*lift+'px',left:(w-W*scale)*focus+'px',transformOrigin:focus*100+'% '+(15+lift*70)+'%'});
 }
 function show(i){
  const next=load(i);
  // Finish the current blend without cutting it off. Skip intermediate scroll targets.
  if(fade&&visible()&&!reduce.matches&&i!==current){
   fade.updatePlaybackRate(2);
   if(enabled()&&repairs[i].dataset.video){prune();player(i)}
   return
  }
  if(!next.complete&&i!==current&&!players.get(i)?.readyState){
   if(enabled()&&visible()&&repairs[i].dataset.video){prune();player(i)}
   book.disabled=true;
   next.onload=next.onerror=()=>{if(i===target)show(i)};return;
  }
  book.disabled=false;
  // A missing photo must never prevent booking the selected service.
  frame.hidden=next.complete&&!next.naturalWidth&&!enabled();
  if(!next.complete)next.onload=next.onerror=()=>{if(i===target)show(i)};
  if(i!==current){
   canvas.hidden=true;c.clearRect(0,0,W,H);
   const useFade=visible()&&!reduce.matches&&(previous||image.naturalWidth||film?.classList.contains('playing'));
   switchScene(useFade);
   if(useFade){
    [...caption.children].forEach((line,n)=>{
     line.getAnimations().forEach(a=>a.cancel());
     line.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:520,delay:75*n,fill:'backwards',easing:'cubic-bezier(.18,.75,.28,1)'})
    });
   }
   frame.style.transform='none';
   image.replaceWith(next);image=next;current=i;
   const [, ,a,b,copy]=chapters[i];
   const em=document.createElement('em');em.textContent=b;
   find('h1').replaceChildren(a+' ',em);find('.caption p').textContent=copy;
   caption.classList.toggle('long',[4,7,8,9,11].includes(i));
  }
  choices.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  book.value=repairs[i].value;
  book.querySelector('span').textContent=labels[i];
  place();load((i+1)%count);
  if(i>0)load(i-1);
  last=0;syncFilm();prune();play();
 }
 function go(i){
  i=(i+count)%count;
  window.scrollTo({top:reduce.matches?0:top+range*i/(count-1),behavior:'instant'});
  target=position=i;show(i)
 }
 pin.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();go(target+(e.key==='ArrowRight'?1:-1))
  }
 });
 const progress=find('.progress');
 function sync(){
  const maxScroll=document.documentElement.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,maxScroll)))+')';
  if(!reduce.matches&&range>0){
   position=Math.max(0,Math.min(count-1,(window.scrollY-top)*(count-1)/range));
   const i=Math.round(position);
   if(target!==i){target=i;show(i)}
  }
  let selected=position>.01||current>0?1:0;
  for(let n=2;n<links.length;n++)if(find(links[n].hash).getBoundingClientRect().top<=innerHeight*.37)selected=n;
  if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)selected=links.length-1;
  links.forEach((a,n)=>{
   a.classList.toggle('active',n===selected);
   if(n===selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
  })
 }
 function resize(){
  top=story.getBoundingClientRect().top+scrollY;
  range=story.offsetHeight-pin.offsetHeight;
  place();sync()
 }
 function play(){
  if(!film&&!raf&&active&&!document.hidden&&!(modal.open||picker.open))raf=requestAnimationFrame(draw)
 }
 function draw(now){
  raf=0;
  if(!active||document.hidden||(modal.open||picker.open))return;
  if(reduce.matches){
   frame.style.transform='none';canvas.hidden=true;c.clearRect(0,0,W,H);return
  }
  if(film||!image.naturalWidth)return;
  if(now-last>=30){
   last=now;
   const t=now/1000+position*.32;
   const distance=Math.max(0,Math.min(1,position-current+(current===0?0:.5)));
   // Keep the camera locked on jobs involving a technician or a handheld device.
   frame.style.transform=[0,5,10].includes(current)
    ?'scale('+(1+.048*distance+.006*(1-cos(now/2700)))+')':'none';
   if(render===undefined)render=createStage(window.THREE);
   render?.(current,t);details(current,t)
  }
  play()
 }
 function resume(){
  if(visible()&&target!==current)show(target);
  syncFilm();play()
 }
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resume()}).observe(pin);
 document.addEventListener('visibilitychange',resume);
 const dialogs=new MutationObserver(resume);
 for(const dialog of [modal,picker])dialogs.observe(dialog,{attributes:true,attributeFilter:['open']});
 reduce.addEventListener('change',()=>{resize();resume()});
 function home(){
  if(modal.open)modal.close();
  if(picker.open)picker.close();
  closeMenu();
  if(location.hash)history.replaceState(history.state,'',location.href.split('#')[0]);
  window.scrollTo({top:0,left:0,behavior:'instant'});
  target=position=0;show(0);sync()
 }
 window.addEventListener('pageshow',home);
 document.querySelectorAll('a[href="#home"]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();home()
 }));
 window.addEventListener('scroll',sync,{passive:true});
 window.addEventListener('resize',resize);
 book.value=repairs[0].value;
 resize();show(target);play()
})();
