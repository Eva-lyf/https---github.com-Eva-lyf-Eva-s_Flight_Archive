'use strict';
const {airports,flights}=window.FLIGHT_DATA;
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const minutes=(a,b)=>(new Date(b)-new Date(a))/60000;
const duration=f=>f.legs.length?minutes(f.legs[0][2],f.legs.at(-1)[3]):null;
const fmt=m=>`${Math.floor(m/60)}h ${String(Math.round(m%60)).padStart(2,'0')}m`;
let pointer={x:-1000,y:-1000,active:false},skyDirty=true,lastSkyFrame=0;
let targetProgress=.32,current=null,progress=.32,events=[],paused=matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0,clock=0,last=0;
const canvas=$('fibers'),ctx=canvas.getContext('2d');let W=0,H=0;
$('flight-list').replaceChildren();
for(const f of flights){
 const b=document.createElement('button');b.className='flight-row'+(!f.legs.length?' pending':'');
 b.setAttribute('aria-label',`${f.route.map(a=>airports[a].name).join(' to ')}${duration(f)?', '+fmt(duration(f)):', duration pending'}`);
 const start=f.legs.length?new Date(f.legs[0][2]):null;
 const line=(left,width,kind='')=>{const s=document.createElement('span');s.className='track '+kind;s.style.left=left+'%';s.style.width=width+'%';b.append(s)};
 const airport=(code,left,kind='')=>{const s=document.createElement('span');s.className='airport '+kind;s.style.left=left+'%';s.textContent=code;s.title=airports[code].name;b.append(s)};
 if(start){f.legs.forEach((leg,i)=>{const x=minutes(start,leg[2])/1440*100;line(x,minutes(leg[2],leg[3])/1440*100);if(i)line(minutes(start,f.legs[i-1][3])/1440*100,minutes(f.legs[i-1][3],leg[2])/1440*100,'ground');airport(leg[0],x,i?'stop':'')});airport(f.route.at(-1),duration(f)/1440*100,'end')}
 else{line(0,18);airport('JFK',0);airport('LHR',18,'end');const s=document.createElement('span');s.className='pending-label';s.textContent='Duration to confirm';b.append(s)}
 b.onclick=()=>{location.hash=f.id;route()};$('flight-list').append(b);
}
function schedule(f){
 const total=duration(f);if(!total)return [{a:0,b:1,label:'Record awaiting confirmation',awake:0}];
 const result=[];const start=new Date(f.legs[0][2]);
 f.legs.forEach((leg,i)=>{
  const offset=minutes(start,leg[2]),d=minutes(leg[2],leg[3]);
  if(i){const prev=minutes(start,f.legs[i-1][3]);result.push({a:prev/total,b:offset/total,label:`Transfer · ${leg[0]}`,awake:.25})}
  const parts=d>360?[[.04,'Takeoff',1],[.10,'Meal',.62],[.18,'Sleep',.06],[.34,'Watching films',.8],[.10,'Meal',.53],[.15,'Sleep',.06],[.04,'Waking up',.65],[.05,'Landing',1]]:[[.08,'Takeoff',1],[.20,'Looking outside',.65],[.40,'Sorting photos',.72],[.18,'Resting',.1],[.06,'Waking up',.6],[.08,'Landing',1]];
  let p=0;for(const [length,label,awake] of parts){result.push({a:(offset+p*d)/total,b:(offset+(p+length)*d)/total,label,awake,detail:label==='Watching films'?(f.movieTitle||''):''});p+=length}

 });return result;
}
function position(f,p){
 if(!f.legs.length)return null;
 const time=+new Date(f.legs[0][2])+duration(f)*60000*p;
 let leg=f.legs.find(l=>time<=+new Date(l[3]))||f.legs.at(-1);
 const a=airports[leg[0]],b=airports[leg[1]];if(a.lat==null||b.lat==null)return null;
 const t=clamp((time-new Date(leg[2]))/(new Date(leg[3])-new Date(leg[2])));
 const rad=Math.PI/180;const vector=q=>[Math.cos(q.lat*rad)*Math.cos(q.lon*rad),Math.cos(q.lat*rad)*Math.sin(q.lon*rad),Math.sin(q.lat*rad)];
 const u=vector(a),v=vector(b),angle=Math.acos(clamp(u.reduce((s,x,i)=>s+x*v[i],0),-1,1));
 const v3=u.map((x,i)=>angle<1e-6?x:(Math.sin((1-t)*angle)*x+Math.sin(t*angle)*v[i])/Math.sin(angle));
 return {lat:Math.atan2(v3[2],Math.hypot(v3[0],v3[1]))/rad,lon:Math.atan2(v3[1],v3[0])/rad,time};
}
/* SKY_IMPLEMENTATION */
function updateSky(){
 const s=flightTimeState(current,progress);timeState=s;
 skyDirty=true;if(paused){paintSky(progress);skyDirty=false;}
}
let overSleepTag=false, showingSnow=false, lastSnowFrame=-Infinity, snowPixels=null;
let snowSeed=32749, nextJam=Infinity, jamStart=-Infinity;
const between=(low,high)=>low+Math.random()*(high-low);
let jamLength=300, slip=4;
const syncWave=Array.from({length:32},(_,i)=>28+24*Math.sin(i*Math.PI/8)+14*Math.cos(i*Math.PI/4));
function updateSleepStatic(ms){
 const visible=!!current&&(overSleepTag||(pointer.active&&activeEvent()?.label==='Sleep'));
 $('experience').classList.toggle('sleeping',visible);
 const entering=visible&&!showingSnow;
 showingSnow=visible;
 if(!visible||(!entering&&(paused||ms-lastSnowFrame<70)))return;
 const snow=$('snow'),g=snow.getContext('2d');
 const width=Math.max(1,Math.min(1200,Math.round(W*.8)));
 const height=Math.max(1,Math.round(width*H/Math.max(W,1)));
 if(!snowPixels||snow.width!==width||snow.height!==height){
  snow.width=width;snow.height=height;snowPixels=g.createImageData(width,height);
 }
 if(entering){nextJam=ms+between(1200,3600);jamStart=-Infinity}
 if(ms>=nextJam){
  jamStart=ms;jamLength=between(175,420);slip=Math.round(between(2,7))*(Math.random()<.5?-1:1);nextJam=ms+between(2400,6500);
 }
 const age=ms-jamStart;
 if(age<jamLength){
  // Hold the same film frame, slip by a few pixels, then catch the sprocket.
  const offset=age<jamLength*.34?0:age<jamLength*.72?slip:-Math.sign(slip)*2;
  g.putImageData(snowPixels,0,offset);
  if(offset)g.putImageData(snowPixels,0,offset-Math.sign(offset)*height);
  lastSnowFrame=ms;return;
 }
 const pixels=new Uint32Array(snowPixels.data.buffer);
 // A bent horizontal-sync carrier runs through the fine grain.
 const wave=syncWave;
 for(let y=0;y<height;y++){
  const rowShift=Math.round(6*Math.sin(y*.14+ms*.003)+4*Math.sin(y*.047-ms*.002));
  const band=15*Math.sin(y*.026+ms*.0018);
  for(let x=0;x<width;x++){
   snowSeed=(Math.imul(1664525,snowSeed)+1013904223)>>>0;
   const grain=snowSeed>>>24;
   const signal=wave[(x+rowShift)&31];
   const value=Math.min(255,Math.max(0,Math.round(grain*.54+signal+band+(y%3===0?-18:0))));
   pixels[y*width+x]=0xff000000|value*0x010101;
  }
 }
 g.putImageData(snowPixels,0,0);lastSnowFrame=ms;
}
function inspect(p){
 progress=clamp(p);const event=events.find(e=>progress>=e.a&&progress<e.b)||events.at(-1);
 $('guide').style.left=progress*100+'%';$('activity').textContent=event.label+(event.detail?' · '+event.detail:'');
 [...$('activities').children].forEach((el,i)=>el.classList.toggle('active',events[i]===event));
 const elapsed=Math.round(duration(current)*progress);
 $('cursor-time').textContent=`${Math.floor(elapsed/60)} h ${String(elapsed%60).padStart(2,'0')} min`;
 $('guide').classList.toggle('note-left',progress>.65);
 $('inspect').setAttribute('aria-valuenow',Math.round(progress*100));
 $('inspect').setAttribute('aria-valuetext',`${$('cursor-time').textContent}, ${event.label}`);
 updateSky();if(paused)draw(clock);
}
function localClock(date,zone){return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(date))}
const carrierLogo={DL:'assets/DL.png',CA:'assets/CA.png',BA:'assets/BA.png',FR:'assets/FR.png',RK:'assets/RK.png'};
function item(parent,tag,text,cls){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text)el.textContent=text;
 parent.append(el);
 return el;
}
function flightFact(f,leg,index){
 const card=item($('flight-facts'),'div','','leg-fact');
 const times=item(card,'div');
 item(times,'small',leg[2].slice(0,10).replaceAll('-','.'));
 item(times,'div',leg[0]+' '+leg[2].slice(11,16),'airport-time');
 const days=(Date.parse(leg[3].slice(0,10))-Date.parse(leg[2].slice(0,10)))/86400000;
 item(times,'div',leg[1]+' '+leg[3].slice(11,16)+(days>0?' +'+days:days<0?' '+days:''),'airport-time');
 const ticket=item(card,'div');
 const number=f.flightNumbers?.[index];
 const carrier=item(ticket,'div',[number,f.airline].filter(Boolean).join(' · ')||'Carrier unrecorded','carrier');
 const logo=carrierLogo[number?.slice(0,2)];
 if(logo){const img=item(carrier,'img');img.alt='';img.src=logo}
 const seat=f.seats?.[index]||(f.legs.length===1?f.seat:null);
 if(!seat){item(ticket,'small','Seat unrecorded');return}
 {
  const row=item(ticket,'div',seat,'seat');
  const side=f.windowSides?.[index];
  const icon=item(row,'span','','seat-icon');
  icon.setAttribute('aria-label',side?side+' window seat':'Seat');
  icon.setAttribute('role','img');
  if(side==='left'||side==='right')icon.className+=' window-'+side;
 }
}
function elapsedClock(f,p){
 const m=Math.round(duration(f)*p);
 return [Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
}
// Default journal copy for the estimated activity schedule.
function journalDescription(event,flight,index){
 const recorded=flight.activityNotes?.[index];
 if(recorded)return recorded;
 if(event.label.startsWith('Transfer'))return 'Changing planes at '+event.label.split(' · ')[1]+' before the next leg.';
 const descriptions={
  'Takeoff':'Leaving the runway and climbing above the departure airport.',
  'Meal':'A break for the cabin meal service, from the tray arriving to the dishes being cleared.',
  'Sleep':'A stretch of sleep. The next waking activity marks how much of the flight has passed.',
  'Watching films':event.detail?'Watching '+event.detail+' on the cabin screen.':'Time with the in-flight film selection, browsing the titles and settling in to watch.',
  'Looking outside':'Following the changing light outside the cabin as the flight progresses.',
  'Sorting photos':'Looking through the camera roll on the phone, grouping food photos and snapshots from the trip.',
  'Resting':'A quiet interval in the seat between activities.',
  'Waking up':'Getting oriented again and checking how much flying time is left.',
  'Landing':'The final descent, touchdown and the slow roll along the runway.'
 };
 return descriptions[event.label]||event.label;
}
function openFlight(f){
 current=f;overSleepTag=false;showingSnow=false;$('experience').classList.toggle('sleeping',false);events=schedule(f);$('archive').hidden=true;$('experience').hidden=false;
 document.title=f.route.join(' — ')+" · Eva's flight";$('route-title').textContent=f.route.join(' — ');
 $('flight-facts').replaceChildren();
 $('activities').replaceChildren();
 $('route-menu').open=false;$('timeline-menu').open=false;
 $('journal-list').replaceChildren();
 $('guide').style.setProperty?.('--readout-y','52%');
 for(const [index,event] of events.entries()){
  const tag=document.createElement('div');tag.className='activity-segment';tag.style.flexGrow=String((event.b-event.a)*100);
  const label=document.createElement('span');label.textContent=event.label;tag.append(label);
  const row=item($('journal-list'),'li');
  item(row,'span',elapsedClock(f,event.a)+' – '+elapsedClock(f,event.b),'range');
  item(row,'span',journalDescription(event,f,index));
  if(event.label==='Sleep'){
   tag.addEventListener('pointerenter',()=>{overSleepTag=true;targetProgress=(event.a+event.b)/2;inspect(targetProgress);updateSleepStatic(performance.now())});
   tag.addEventListener('pointerleave',()=>{overSleepTag=false;updateSleepStatic(performance.now())});
  }
  tag.title=event.label+' · '+fmt(Math.round(event.a*duration(f)))+' – '+fmt(Math.round(event.b*duration(f)))+' · Illustrative';$('activities').append(tag);
 }

 f.legs.forEach((leg,i)=>flightFact(f,leg,i));
 $('total').textContent=`Total ${fmt(duration(f))}${f.legs.length>1?' · Including transfer':''} · Local airport times${f.status==='scheduled'?' · Ticket schedule':''}`;
 pointer.active=false;clock=0;lens=0;focus={x:-1000,y:-1000};targetProgress=.32;lastSkyProgress=-1;resize();inspect(.32);cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(frame);$('back').focus({preventScroll:true});
}
function route(){const f=flights.find(f=>f.id===location.hash.slice(1));if(f){if(current!==f)openFlight(f)}else{current=null;cancelAnimationFrame(raf);$('archive').hidden=false;$('experience').hidden=true;document.title="Eva's flight"}}
$('back').onclick=()=>{location.hash='';route()};window.addEventListener('hashchange',route);
$('inspect').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();$('guide').style.setProperty('--readout-y',Math.max(28,Math.min(r.height-28,e.clientY-r.top))+'px');targetProgress=clamp((e.clientX-r.left)/r.width);$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)});
$('inspect').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect();$('guide').style.setProperty('--readout-y',Math.max(28,Math.min(r.height-28,e.clientY-r.top))+'px');targetProgress=clamp((e.clientX-r.left)/r.width);$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)});
$('inspect').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();targetProgress=clamp(e.key==='Home'?0:e.key==='End'?1:targetProgress+(e.key==='ArrowRight'?.01:-.01));$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)location.hash=''});
$('experience').classList.toggle('motion-paused',paused);
for(const [id,other] of [['route-menu','timeline-menu'],['timeline-menu','route-menu']]){
 $(id).addEventListener('toggle',()=>{if($(id).open)$(other).open=false});
 $(id).addEventListener('keydown',e=>{if(e.key==='Escape'&&$(id).open){e.stopPropagation();$(id).open=false;$(id).querySelector('summary').focus()}});
}
function resize(){
 W=innerWidth;H=$('experience').clientHeight;const d=Math.min(devicePixelRatio||1,2);
 for(const c of [canvas,skyCanvas,fiberMask,refractedLight]){c.width=Math.round(W*d);c.height=Math.round(H*d);c.getContext('2d').setTransform(d,0,0,d,0,0)}
 if(current){prepareFibers();paintSky(progress);draw(clock)}
}
window.addEventListener('resize',resize);
window.addEventListener('glass-ready',()=>{if(current)draw(clock)});
$('inspect').addEventListener('pointermove',e=>{const r=$('experience').getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top,active:true};if(paused)updateSleepStatic(performance.now());});
$('inspect').addEventListener('pointerleave',()=>{pointer.active=false;updateSleepStatic(performance.now())});
let fiberPaths=[],lens=0,focus={x:-1000,y:-1000};
function activeEvent(){return events.find(e=>progress>=e.a&&progress<e.b)||events.at(-1)}
function awakeHover(){const e=activeEvent();return !!(pointer.active&&e&&!['Sleep','Resting'].includes(e.label))}
function localWeight(x,y){
 const rx=Math.max(65,Math.min(110,W*.075)),ry=Math.max(100,Math.min(170,H*.2));
 const d=Math.hypot((x-focus.x)/rx,(y-focus.y)/ry);
 const u=clamp(1-d);return u*u*(3-2*u);
}
function prepareFibers(){
 const count=Math.round(Math.min(560,Math.max(180,W/2.8)));
 fiberPaths=Array.from({length:count},(_,i)=>{
  const spacing=18+seed(i+333)*31;
  return {x:(i+.5)/count*W,phase:seed(i+39)*6.28,depth:seed(i+202),width:.22+Math.pow(seed(i+129),5)*2.6,glassScale:i%17===0?2.4:1,offset:seed(i+88),index:i,
   beads:Array.from({length:Math.ceil(H/spacing)},(_,j)=>({y:(j+.15+seed(i*71+j)*.7)*spacing,size:.22+Math.pow(seed(i*73+j+500),6)*1.4,alpha:.1+seed(i*37+j)*.4}))};
 });
}
// These buffers are allocated once, resized only with the viewport.
const fiberMask=document.createElement('canvas'),maskCtx=fiberMask.getContext('2d');
const refractedLight=document.createElement('canvas'),lightCtx=refractedLight.getContext('2d');
function baseX(f,y){return f.x}
function curtainPoint(f,y,opening){
 const dx=f.x-focus.x,w=localWeight(f.x,y)*opening;
 // A bounded liquid lens bends the material, without changing its data position.
 return {x:f.x+Math.tanh(dx/18)*w*30,y};
}
function materialHalfWidth(f,y){
 const w=localWeight(f.x,y)*lens;
 // Perception mapping stays in lens/awakeHover; material scale does not alter time.
 return (.18+f.width*.65)*f.glassScale*(1+w*7.4)*(1+.12*Math.sin(y/H*5+f.phase));
}
function horizonAt(x){const r=Math.max(W*.95,H*1.25);return H*.83+r-Math.sqrt(Math.max(0,r*r-(x-W*.5)**2))}
function fiberOutline(g,f){
 g.beginPath();for(let j=0;j<=48;j++){const y=H*j/48,h=materialHalfWidth(f,y);j?g.lineTo(f.x-h,y):g.moveTo(f.x-h,y)}
 for(let j=48;j>=0;j--){const y=H*j/48;g.lineTo(f.x+materialHalfWidth(f,y),y)}g.closePath();
}
function starGlow(x,y,r,alpha,rgb){
 if(alpha<.015)return;
 if(r>.6){const halo=ctx.createRadialGradient(x,y,0,x,y,r*9);halo.addColorStop(0,`rgba(${rgb},${alpha*.4})`);halo.addColorStop(.3,`rgba(${rgb},${alpha*.12})`);halo.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=halo;ctx.fillRect(x-r*9,y-r*9,r*18,r*18)}
 ctx.beginPath();ctx.arc(x,y,Math.min(.55,Math.max(.22,r*.12)),0,Math.PI*2);ctx.fillStyle=`rgba(${rgb},${alpha})`;ctx.fill();
}
function advanceCurtain(dt){
 for(const f of fiberPaths)for(const b of f.beads){
  const w=localWeight(baseX(f,b.y),b.y)*lens;
  b.y=(b.y+dt*(5+f.depth*3+38*w))%(H+15);
 }
}
// Screen-space cylindrical refraction: sample the existing solar light field
// through curved strips. This is a 2D optical approximation, not a 3D glass shader.
function drawRefractiveGlass(){
 const d=skyCanvas.width/W;
 ctx.save();
 for(const f of fiberPaths){
  if(f.index%11!==0)continue;
  const base=9+f.depth*18+f.width*5;
  for(let y=0;y<H*.93;y+=12){
   const weight=localWeight(f.x,y)*lens,half=base*(1+weight*1.8);
   const x=curtainPoint(f,y,lens).x;
   const wave=.5+.5*Math.sin(y/H*5+f.phase);
   const opacity=(.3+.38*wave)*clamp(y/70)*clamp((H*.94-y)/90);
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=opacity;
   for(let k=0;k<8;k++){
    const u=(k+.5)/8*2-1;
    // Curved cross-section compresses and reverses the transmitted scene at edges.
    const shift=u*(1-Math.sqrt(Math.max(0,1-u*u)))*half*3;
    const sx=clamp(f.x+u*half+shift,0,W-2);
    const sy=clamp(y+Math.sin(f.phase+y/H*3)*half*.3,0,H-13);
    ctx.drawImage(skyCanvas,sx*d,sy*d,Math.max(1,half/4)*d,12*d,x-half+k*half/4,y,half/4+.5,12.5);
   }
   ctx.globalAlpha=1;
   const tint=fiberLightColor(f,y).map(Math.round).join(',');
   const sheen=ctx.createLinearGradient(x-half,0,x+half,0);
   sheen.addColorStop(0,`rgba(${tint},0)`);
   sheen.addColorStop(.045,`rgba(235,245,255,${opacity*.65})`);
   sheen.addColorStop(.10,`rgba(${tint},${opacity*.22})`);
   sheen.addColorStop(.25,'rgba(5,10,24,.16)');
   sheen.addColorStop(.65,`rgba(${tint},.025)`);
   sheen.addColorStop(.88,`rgba(${tint},${opacity*.3})`);
   sheen.addColorStop(.96,`rgba(255,246,222,${opacity*.75})`);
   sheen.addColorStop(1,`rgba(${tint},0)`);
   ctx.fillStyle=sheen;ctx.fillRect(x-half,y,half*2,12.5);
  }
 }
 ctx.restore();
}
function draw(time){
 if(!current)return;
 if(skyDirty||lastSkyProgress!==progress){paintSky(progress);skyDirty=false;}
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#061020';ctx.fillRect(0,0,W,H);
 ctx.drawImage(skyCanvas,0,0,skyCanvas.width,skyCanvas.height,0,0,W,H);
 if(window.glassRenderer){
  // WebGL mirrors the live sky and moving lights before transmission.
  window.glassRenderer.draw({W,H,paths:fiberPaths,solar:skyOptics,weight:localWeight,point:curtainPoint,lens,focus,horizon:horizonAt});
  return;
 }

 drawRefractiveGlass();
 ctx.globalCompositeOperation='screen';
 for(const f of fiberPaths){
  // Narrow optical columns: no leaf-shaped polygons or broad filled patches.
  const tint=fiberLightColor(f,H*.6).map(Math.round).join(',');
  const column=ctx.createLinearGradient(0,0,0,H);
  for(let k=0;k<=16;k++){const y=k/16*H,fade=clamp(y/55)*clamp((H*.94-y)/(H*.12)),variation=.2+.8*Math.pow(.5+.5*Math.sin(k*.8+f.phase),3);column.addColorStop(k/16,`rgba(${tint},${fade*variation*(.025+f.depth*.13)})`)}
  ctx.fillStyle=column;ctx.fillRect(f.x-.25,0,.5+f.width*.2,H);
  // Render fewer, longer glass reflections; underlying strand/particle data stays intact.
  if(f.index%6!==0)continue;
  for(let j=0;j<f.beads.length;j+=7){
   const bead=f.beads[j],y=bead.y,w=localWeight(f.x,y)*lens;
   const length=100+f.depth*160+bead.size*55,top=y-length,bottom=y+length*.3;
   const rgb=fiberLightColor(f,y).map(Math.round).join(',');
   const warm=skyOptics.night>.5?'222,239,255':'255,244,222';
   const alpha=clamp((.18+bead.alpha*.65+w*.35)*clamp(y/50)*clamp((H*.92-y)/(H*.1)));
   const width=(2.4+f.width*2.8)*(1+w*3.8);
   // Transparent body, a darker inner seam, and a sharp offset specular edge.
   for(const [spread,opacity,color,edge] of [[2.5,.045,rgb,0],[1,.22,rgb,0],[.42,.22,warm,-.16],[.08,.92,warm,.43],[.035,.35,rgb,-.44]]){
    const glint=ctx.createLinearGradient(0,top,0,bottom);
    glint.addColorStop(0,`rgba(${color},0)`);glint.addColorStop(.3,`rgba(${color},${alpha*opacity*.28})`);glint.addColorStop(.72,`rgba(${color},${alpha*opacity})`);glint.addColorStop(1,`rgba(${color},0)`);
    ctx.strokeStyle=glint;ctx.lineWidth=Math.max(.35,width*spread);ctx.beginPath();
    for(let k=0;k<=18;k++){
     const yy=top+(bottom-top)*k/18,point=curtainPoint(f,yy,lens);
     const xx=point.x+edge*width;
     k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
    }
    ctx.stroke();
   }
   // Sparse optical glows, not a grid of separate solid particles.
   if(f.index%12===0&&bead.size>.85){
    const point=curtainPoint(f,y,lens);
    starGlow(point.x,y,bead.size*(1.5+w*3),alpha*.65,rgb);
   }
  }
 }
 ctx.globalCompositeOperation='source-over';drawPlanet();
}
// Downsample the live sky before mirroring it so only its broad colours survive.
const globeSky=document.createElement('canvas');
globeSky.width=64;globeSky.height=32;
const globeSkyCtx=globeSky.getContext('2d');
let reflectionSkyKey='';
function drawPlanet(){
 const radius=Math.max(W*.95,H*1.25),cx=W*.5,cy=H*.83+radius;
 const key=current.id+'|'+progress+'|'+W+'|'+H;
 if(key!==reflectionSkyKey){
  globeSkyCtx.clearRect(0,0,64,32);
  globeSkyCtx.drawImage(skyCanvas,0,0,64,32);
  reflectionSkyKey=key;
 }
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.clip();
 ctx.fillStyle='#03050a';ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=.30;ctx.imageSmoothingEnabled=true;
 for(let x=0;x<W;x+=8){
  const width=Math.min(8,W-x),rim=horizonAt(x+width*.5);
  ctx.save();ctx.translate(0,rim);ctx.scale(1,-.58);ctx.translate(0,-rim);
  ctx.drawImage(globeSky,x/W*64,0,width/W*64,rim/H*32,x,0,width,rim);
  ctx.restore();
 }
 ctx.globalAlpha=1;
 const fade=ctx.createLinearGradient(0,H*.83,0,H);
 fade.addColorStop(0,'rgba(3,5,10,0)');fade.addColorStop(1,'rgba(3,5,10,.82)');
 ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);ctx.restore();
}
function frame(ms){
 if(!current)return;const dt=last?Math.min((ms-last)/1000,.05):0;last=ms;
 if(Math.abs(targetProgress-progress)>.00001)inspect(targetProgress);
 const active=awakeHover()&&!paused;
 if(active)clock+=dt;
 // Ease out over a short interval, without starting any new motion in sleep.
 lens+=(Number(active)-lens)*(1-Math.exp(-dt*(active?10:8)));
 if(!active&&lens<.002)lens=0;
 if(pointer.active){if(focus.x<0){focus={x:pointer.x,y:pointer.y}}else{const blend=1-Math.exp(-dt*32);focus.x+=(pointer.x-focus.x)*blend;focus.y+=(pointer.y-focus.y)*blend;}}
 if(!paused)advanceCurtain(dt);
 if(skyDirty){paintSky(progress);lastSkyFrame=ms;skyDirty=false;}
 updateSleepStatic(ms);draw(clock);if(!paused)raf=requestAnimationFrame(frame);
}
route();
