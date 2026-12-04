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
 const s=skyDescription(current,progress);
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
 for(const c of [canvas,skyCanvas]){c.width=Math.round(W*d);c.height=Math.round(H*d);c.getContext('2d').setTransform(d,0,0,d,0,0)}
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
  return {x:(i+.5)/count*W,phase:seed(i+39)*6.28,depth:seed(i+202),width:.22+Math.pow(seed(i+129),5)*2.6,offset:seed(i+88),index:i,
   beads:Array.from({length:Math.ceil(H/spacing)},(_,j)=>({y:(j+.15+seed(i*71+j)*.7)*spacing,size:.22+Math.pow(seed(i*73+j+500),6)*1.4,alpha:.1+seed(i*37+j)*.4}))};
 });
}
function baseX(f,y){return f.x+Math.sin(y/H*3.5+f.phase)*9+Math.sin(y/H*1.4+f.phase)*15}
function curtainPoint(f,y,opening){
 let x=baseX(f,y);const w=localWeight(x,y)*opening;
 const dx=x-focus.x;
 return {x:x+dx*w*.6,y:y+(y-focus.y)*w*.13};
}
function horizonAt(x){const r=Math.max(W*.95,H*1.25);return H*.83+r-Math.sqrt(Math.max(0,r*r-(x-W*.5)**2))}
function sunsetStrength(x,y){
 const dusk=Math.exp(-(((skyOptics.elevation+3)/10)**2));
 const horizontal=.3+.7*Math.exp(-(((x/W-skyOptics.sunX)/.42)**2));
 return dusk*horizontal*Math.exp(-((((horizonAt(x)-y)/H-.13)/.26)**2));
}
function curtainColor(f,y=H*.65){
 const e=skyOptics.elevation,day=clamp((e+2)/20),height=(horizonAt(f.x)-y)/H;
 const dx=(f.x/W-skyOptics.sunX),warmth=sunsetStrength(f.x,y);
 // Overlapping scattering lobes, no discrete color bands or height thresholds.
 const amber=Math.exp(-(dx*dx/.2+(height-.035)**2/.016));
 const rose=Math.exp(-(dx*dx/.42+(height-.16)**2/.035));
 const violet=Math.exp(-(dx*dx/.7+(height-.33)**2/.065));
 const total=amber+rose+violet+.001;
 const warm=[0,1,2].map(i=>([255,210,131][i]*amber+[244,132,162][i]*rose+[128,137,220][i]*violet)/total);
 const cold=[[105,167,223],[184,204,239],[98,118,183],[150,128,191]][f.index%4];
 const mix=clamp(warmth*1.65+day*.25);
 return cold.map((v,i)=>Math.round(v+(warm[i]-v)*mix)).join(',');
}
function starGlow(x,y,r,alpha,rgb){
 if(alpha<.015)return;
 if(r>.52){const halo=ctx.createRadialGradient(x,y,0,x,y,r*5.5);halo.addColorStop(0,`rgba(${rgb},${alpha*.34})`);halo.addColorStop(.22,`rgba(${rgb},${alpha*.13})`);halo.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=halo;ctx.fillRect(x-r*5.5,y-r*5.5,r*11,r*11)}
 ctx.beginPath();ctx.arc(x,y,Math.max(.18,r*.55),0,Math.PI*2);ctx.fillStyle=`rgba(${rgb},${alpha})`;ctx.fill();
}
function advanceCurtain(dt){
 for(const f of fiberPaths)for(const b of f.beads){
  const w=localWeight(baseX(f,b.y),b.y)*lens;
  b.y=(b.y+dt*(5+f.depth*3+38*w))%(H+15);
 }
}
function draw(time){
 ctx.clearRect(0,0,W,H);if(!current)return;
 ctx.globalCompositeOperation='lighter';
 for(const f of fiberPaths){
  const grad=ctx.createLinearGradient(0,0,0,H);
  for(let k=0;k<=24;k++){const y=k/24*H,w=localWeight(baseX(f,y),y)*lens,fade=clamp(y/65)*clamp((H*.97-y)/(H*.12));
   grad.addColorStop(k/24,`rgba(${curtainColor(f,y)},${(.012+f.depth*.022+w*.65+sunsetStrength(f.x,y)*.32)*fade})`);}
  ctx.beginPath();for(let j=0;j<=80;j++){const p=curtainPoint(f,H*j/80,lens);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}
  ctx.strokeStyle=grad;ctx.lineWidth=f.width;ctx.stroke();
  // Translucent glass shoulders and narrow white-gold specular cores.
  if(f.index%5===0){ctx.globalAlpha=.12;ctx.lineWidth=f.width*6;ctx.stroke();ctx.globalAlpha=1;}
  if(lens>.001&&Math.abs(f.x-focus.x)<Math.max(65,Math.min(110,W*.075))+25){
   const gold=ctx.createLinearGradient(0,0,0,H);
   for(let k=0;k<=32;k++){const y=k/32*H,w=localWeight(baseX(f,y),y)*lens;gold.addColorStop(k/32,`rgba(255,228,172,${w*.72})`)}
   // Actual glass ribbons widen locally; the rest of each strand keeps its width.
   for(const [spread,opacity] of [[3.6,.075],[1,.58],[.18,.95]]){
    const points=[];for(let j=0;j<=100;j++){const y=H*j/100,p=curtainPoint(f,y,lens),w=localWeight(baseX(f,y),y)*lens;points.push({...p,half:f.width*(.4+w*6)*spread})}
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x-p.half,p.y):ctx.moveTo(p.x-p.half,p.y));for(let j=points.length-1;j>=0;j--)ctx.lineTo(points[j].x+points[j].half,points[j].y);ctx.closePath();ctx.fillStyle=gold;ctx.globalAlpha=opacity;ctx.fill();
   }ctx.globalAlpha=1;
  }
  for(const b of f.beads){const p=curtainPoint(f,b.y,lens),w=localWeight(baseX(f,b.y),b.y)*lens,fade=clamp(b.y/65)*clamp((H*.92-b.y)/(H*.15));
   starGlow(p.x,p.y,b.size*(1.25+w*3.8),b.alpha*fade*(.4+w*2+sunsetStrength(f.x,b.y)*.65),curtainColor(f,b.y));}
 }
 for(const star of skyOptics.stars)starGlow(star.x,star.y,star.size*1.5,star.alpha,'215,231,255');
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
 if(skyDirty&&ms-lastSkyFrame>50){paintSky(progress);lastSkyFrame=ms;skyDirty=false;}
 draw(clock);if(!paused)raf=requestAnimationFrame(frame);
}
route();
