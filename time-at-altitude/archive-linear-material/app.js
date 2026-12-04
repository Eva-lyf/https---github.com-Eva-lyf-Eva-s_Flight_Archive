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
  let p=0;for(const [length,label,awake] of parts){result.push({a:(offset+p*d)/total,b:(offset+(p+length)*d)/total,label,awake,detail:label==='Watching films'?(f.movieTitle||'Film title to add'):''});p+=length}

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
 const angle=((s.azimuth-viewingAzimuth(current,progress)+540)%360)-180;
 const direction=Math.abs(angle)>90?'Behind view':Math.abs(angle)<12?'Ahead':angle<0?'Left of view':'Right of view';
 $('sky-state').textContent=`${direction} / ${s.phase} · Sun ${s.elevation.toFixed(1)}°`;

 skyDirty=true;if(paused){paintSky(progress);skyDirty=false;}
}
function inspect(p){
 progress=clamp(p);const event=events.find(e=>progress>=e.a&&progress<e.b)||events.at(-1);
 $('guide').style.left=progress*100+'%';$('activity').textContent=event.label+(event.detail?' · '+event.detail:'');
 [...$('activities').children].forEach((el,i)=>el.classList.toggle('active',events[i]===event));
 $('activity').style.transform=progress>.72?'translateX(calc(-100% - 24px))':'';
 const elapsed=Math.round(duration(current)*progress);
 $('cursor-time').textContent=`${Math.floor(elapsed/60)} h ${String(elapsed%60).padStart(2,'0')} min`;
 $('cursor-time').style.transform=progress>.83?'translateX(calc(-100% + 1px))':progress<.12?'translateX(0)':'translateX(-50%)';
 $('inspect').setAttribute('aria-valuenow',Math.round(progress*100));
 $('inspect').setAttribute('aria-valuetext',`${$('cursor-time').textContent}, ${event.label}`);
 const now=+new Date(current.legs[0][2])+duration(current)*60000*progress;
 const leg=current.legs.find(l=>now<=+new Date(l[3]))||current.legs.at(-1);
 $('local-clocks').style.transform=progress>.83?'translateX(-100%)':progress<.12?'translateX(0)':'translateX(-50%)';
 $('local-clocks').textContent=`${leg[0]} ${localClock(now,airports[leg[0]].zone)} / ${leg[1]} ${localClock(now,airports[leg[1]].zone)}`;
 updateSky();if(paused)draw(clock);
}
function localClock(date,zone){return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(date))}
function openFlight(f){
 current=f;events=schedule(f);$('archive').hidden=true;$('experience').hidden=false;
 document.title=f.route.join(' — ')+' · Time at altitude';$('route-title').textContent=f.route.join(' — ');
 $('flight-facts').replaceChildren();
 $('activities').replaceChildren();
 for(const event of events){
  const tag=document.createElement('div');tag.className='activity-segment';tag.style.flexGrow=String((event.b-event.a)*100);
  const label=document.createElement('span');label.textContent=event.label;tag.append(label);
  if(event.detail){const sub=document.createElement('small');sub.textContent=event.detail;tag.append(sub)}
  tag.title=event.label+' · '+fmt(Math.round(event.a*duration(f)))+' – '+fmt(Math.round(event.b*duration(f)))+' · Illustrative';$('activities').append(tag);
 }

 f.legs.forEach((l,i)=>{
  const box=document.createElement('div');box.className='leg-fact';
  const number=document.createElement('span');number.className='fact-number';number.textContent=`${(f.flightNumbers||[])[i]||'Flight number pending'} · ${f.airline||'Airline pending'}`;
  const route=document.createElement('span');route.className='fact-route';route.textContent=`${l[0]} ${localClock(l[2],airports[l[0]].zone)} — ${l[1]} ${localClock(l[3],airports[l[1]].zone)}`;
  const durationLabel=document.createElement('span');durationLabel.className='fact-duration';
  const nextDay=l[3].slice(0,10)!==l[2].slice(0,10)?' · Arrives next day':'';
  durationLabel.textContent=`${l[2].slice(0,10)} · ${fmt(minutes(l[2],l[3]))}${nextDay}`;
  box.append(number);box.append(route);box.append(durationLabel);$('flight-facts').append(box);
  if(i<f.legs.length-1){const transfer=document.createElement('span');transfer.className='transfer-fact';transfer.textContent=`${l[1]} transfer · ${fmt(minutes(l[3],f.legs[i+1][2]))}`;$('flight-facts').append(transfer)}
 });
 $('total').textContent=`Total ${fmt(duration(f))}${f.legs.length>1?' · Including transfer':''} · Local airport times${f.status==='scheduled'?' · Ticket schedule':''}`;
 $('data-note').textContent=(f.seat==='26H'?'Assumed right-side view':'Assumed forward view')+' · Illustrative activities';
 pointer.active=false;clock=0;lens=0;focus={x:-1000,y:-1000};targetProgress=.32;lastSkyProgress=-1;resize();inspect(.32);cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(frame);$('back').focus({preventScroll:true});
}
function route(){const f=flights.find(f=>f.id===location.hash.slice(1));if(f){if(current!==f)openFlight(f)}else{current=null;cancelAnimationFrame(raf);$('archive').hidden=false;$('experience').hidden=true;document.title='Time at altitude'}}
$('back').onclick=()=>{location.hash='';route()};window.addEventListener('hashchange',route);
$('inspect').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();targetProgress=clamp((e.clientX-r.left)/r.width);$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)});
$('inspect').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect();targetProgress=clamp((e.clientX-r.left)/r.width);$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)});
$('inspect').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();targetProgress=clamp(e.key==='Home'?0:e.key==='End'?1:targetProgress+(e.key==='ArrowRight'?.01:-.01));$('guide').style.left=targetProgress*100+'%';if(paused)inspect(targetProgress)}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)location.hash=''});
function syncMotion(){$('motion').textContent=paused?'Resume motion':'Pause motion';$('motion').setAttribute('aria-pressed',paused)}
$('motion').onclick=()=>{paused=!paused;syncMotion();if(!paused&&current){last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}};syncMotion();
function resize(){
 W=innerWidth;H=$('experience').clientHeight;const d=Math.min(devicePixelRatio||1,2);
 for(const c of [canvas,skyCanvas,fiberMask,refractedLight]){c.width=Math.round(W*d);c.height=Math.round(H*d);c.getContext('2d').setTransform(d,0,0,d,0,0)}
 if(current){prepareFibers();paintSky(progress);draw(clock)}
}
window.addEventListener('resize',resize);
$('inspect').addEventListener('pointermove',e=>{const r=$('experience').getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top,active:true};});
$('inspect').addEventListener('pointerleave',()=>{pointer.active=false});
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
function curtainPoint(f,y,opening){return {x:f.x,y}}
function materialHalfWidth(f,y){
 const w=localWeight(f.x,y)*lens;
 // Perception mapping stays in lens/awakeHover; material scale does not alter time.
 return (.18+f.width*.65)*f.glassScale*(1+w*5.5)*(1+.12*Math.sin(y/H*5+f.phase));
}
function horizonAt(x){const r=Math.max(W*.95,H*1.25);return H*.83+r-Math.sqrt(Math.max(0,r*r-(x-W*.5)**2))}
function fiberOutline(g,f){
 g.beginPath();for(let j=0;j<=48;j++){const y=H*j/48,h=materialHalfWidth(f,y);j?g.lineTo(f.x-h,y):g.moveTo(f.x-h,y)}
 for(let j=48;j>=0;j--){const y=H*j/48;g.lineTo(f.x+materialHalfWidth(f,y),y)}g.closePath();
}
function starGlow(x,y,r,alpha,rgb){
 if(alpha<.015)return;
 if(r>.6){const halo=ctx.createRadialGradient(x,y,0,x,y,r*3.2);halo.addColorStop(0,`rgba(${rgb},${alpha*.24})`);halo.addColorStop(.3,`rgba(${rgb},${alpha*.075})`);halo.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=halo;ctx.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4)}
 ctx.beginPath();ctx.arc(x,y,Math.max(.17,r*.48),0,Math.PI*2);ctx.fillStyle=`rgba(${rgb},${alpha})`;ctx.fill();
}
function advanceCurtain(dt){
 for(const f of fiberPaths)for(const b of f.beads){
  const w=localWeight(baseX(f,b.y),b.y)*lens;
  b.y=(b.y+dt*(5+f.depth*3+38*w))%(H+15);
 }
}
function draw(time){
 if(!current)return;
 // One progress state drives annotation, solar field and the final material pass.
 if(skyDirty||lastSkyProgress!==progress){paintSky(progress);skyDirty=false;}
 ctx.clearRect(0,0,W,H);maskCtx.clearRect(0,0,W,H);lightCtx.clearRect(0,0,W,H);
 const scale=skyCanvas.width/W;
 for(const f of fiberPaths){
  const hovered=localWeight(f.x,focus.y)*lens;
  const maxHalf=(.18+f.width*.65)*f.glassScale*(1+hovered*5.5)*1.12;
  // A narrow source strip is refracted per strand. Never copy a full image per fiber.
  const shift=(f.offset-.5)*(1.2+hovered*2),sx=clamp(f.x-maxHalf+shift,0,W-1),sw=Math.min(maxHalf*2,W-sx);
  lightCtx.drawImage(skyCanvas,sx*scale,0,sw*scale,skyCanvas.height,f.x-maxHalf,0,maxHalf*2,H);
  fiberOutline(maskCtx,f);
  const transmission=maskCtx.createLinearGradient(0,0,0,H);
  for(let k=0;k<=12;k++){const y=k/12*H,w=localWeight(f.x,y)*lens;transmission.addColorStop(k/12,`rgba(255,255,255,${clamp(.34+f.depth*.28+w*.35+.12*Math.sin(k*.7+f.phase))})`)}
  maskCtx.fillStyle=transmission;maskCtx.fill();
  ctx.save();fiberOutline(ctx,f);ctx.clip();
  // Hollow transparent body, a darker core and two asymmetric Fresnel-like edges.
  const body=ctx.createLinearGradient(f.x-maxHalf,0,f.x+maxHalf,0);
  body.addColorStop(0,'rgba(178,196,229,.18)');body.addColorStop(.13,'rgba(78,98,142,.035)');body.addColorStop(.48,'rgba(6,10,20,.015)');body.addColorStop(.78,'rgba(112,126,160,.06)');body.addColorStop(.95,'rgba(228,222,211,.28)');body.addColorStop(1,'rgba(98,128,182,.08)');
  ctx.fillStyle=body;ctx.fillRect(f.x-maxHalf,0,maxHalf*2,H);
  const glint=ctx.createLinearGradient(0,0,0,H);
  for(let k=0;k<=16;k++){const y=k/16*H,w=localWeight(f.x,y)*lens,variation=.5+.5*Math.sin(k*.72+f.phase);glint.addColorStop(k/16,`rgba(233,230,218,${(.025+variation*.065+w*.42)*clamp(y/40)})`)}
  ctx.strokeStyle=glint;ctx.lineWidth=.35+f.width*.13;
  ctx.beginPath();for(let j=0;j<=48;j++){const y=j/48*H,x=f.x+materialHalfWidth(f,y)*.78;j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
  // Dispersion belongs only to a few reflective edges, not a rainbow on every fiber.
  if(f.index%13===0){
   const color=f.index%26===0?'153,188,244':'241,164,185';ctx.strokeStyle=`rgba(${color},${.055+hovered*.2})`;ctx.lineWidth=.38;
   ctx.beginPath();for(let j=0;j<=48;j++){const y=j/48*H,x=f.x-materialHalfWidth(f,y)*.72;j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
  }
  ctx.globalCompositeOperation='screen';
  for(const b of f.beads){const w=localWeight(f.x,b.y)*lens,fade=clamp(b.y/60)*clamp((H*.94-b.y)/(H*.15));
   const rgb=fiberLightColor(f,b.y).map(Math.round).join(',');
   const a=b.alpha*fade*(.22+w*1.5),radius=b.size*(1.2+w*3.2);
   starGlow(f.x,b.y,radius,a,rgb);
   if(b.size>.9){const g=ctx.createLinearGradient(0,b.y-18-f.depth*22,0,b.y+4);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.85,`rgba(${rgb},${a*.55})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(f.x-.25,b.y-18-f.depth*22,.5,22+f.depth*22)}
  }
  ctx.restore();
 }
 // One final alpha mask: Sun, twilight and all stars disappear in every fiber gap.
 lightCtx.globalCompositeOperation='destination-in';lightCtx.drawImage(fiberMask,0,0,fiberMask.width,fiberMask.height,0,0,W,H);
 lightCtx.globalCompositeOperation='source-over';
 ctx.globalCompositeOperation='screen';ctx.drawImage(refractedLight,0,0,refractedLight.width,refractedLight.height,0,0,W,H);
 ctx.globalCompositeOperation='source-over';drawPlanet();
}
function drawPlanet(){
 const r=Math.max(W*.95,H*1.25),cx=W*.5,cy=H*.83+r;
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 const rotation=progress*Math.PI*2,lightX=cx+Math.sin(rotation)*r*.65;
 const shade=ctx.createRadialGradient(lightX,cy-r*.76,r*.02,cx,cy-r*.25,r*1.1);
 shade.addColorStop(0,'#293039');shade.addColorStop(.25,'#151a24');shade.addColorStop(.65,'#060911');shade.addColorStop(1,'#010207');ctx.fillStyle=shade;ctx.fillRect(0,H*.7,W,H*.3);
 // Broad, almost invisible surface shading makes rotation legible without maps.
 for(let i=0;i<3;i++){const x=cx+Math.sin(rotation+i*2.1)*r*.65,g=ctx.createRadialGradient(x,cy-r*.72,0,x,cy-r*.72,r*.43);g.addColorStop(0,'rgba(94,101,132,.065)');g.addColorStop(1,'rgba(20,24,40,0)');ctx.fillStyle=g;ctx.fillRect(0,H*.7,W,H*.3)}
 ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,Math.PI*1.12,Math.PI*1.88);ctx.strokeStyle='rgba(145,161,206,.13)';ctx.lineWidth=1.5;ctx.stroke();
}
function frame(ms){
 if(!current)return;const dt=last?Math.min((ms-last)/1000,.05):0;last=ms;
 if(Math.abs(targetProgress-progress)>.00001)inspect(targetProgress);
 const active=awakeHover()&&!paused;
 if(active)clock+=dt;
 // Ease out over a short interval, without starting any new motion in sleep.
 lens+=(Number(active)-lens)*(1-Math.exp(-dt*(active?10:8)));
 if(!active&&lens<.002)lens=0;
 if(pointer.active){if(focus.x<0){focus={x:pointer.x,y:pointer.y}}else{const blend=1-Math.exp(-dt*24);focus.x+=(pointer.x-focus.x)*blend;focus.y+=(pointer.y-focus.y)*blend;}}
 if(!paused)advanceCurtain(dt);
 if(skyDirty){paintSky(progress);lastSkyFrame=ms;skyDirty=false;}
 draw(clock);if(!paused)raf=requestAnimationFrame(frame);
}
route();
