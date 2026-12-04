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
 targetProgress=.32;lastSkyProgress=-1;resize();inspect(.32);cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(frame);$('back').focus({preventScroll:true});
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
$('experience').addEventListener('pointermove',e=>{const r=$('experience').getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top,active:true};});
$('experience').addEventListener('pointerleave',()=>{pointer.active=false});
let fiberPaths=[];
let widthEvents=null,widthKnots=[];
function fullness(t){
 // Smoothly interpolate activity centers. The whole journey starts/ends fully awake;
 // every leg's takeoff/landing also retains a full-width plateau.
 if(widthEvents!==events){
 const knots=[{t:0,v:1},...events.map(e=>({t:(e.a+e.b)/2,v:e.awake})),{t:1,v:1}];
 for(const e of events)if(e.label==='Takeoff'||e.label==='Landing'){
  knots.push({t:e.label==='Takeoff'?e.a:e.b,v:1});
 }
 knots.sort((a,b)=>a.t-b.t);
 widthKnots=knots;widthEvents=events;
 }
 const knots=widthKnots;
 for(let i=1;i<knots.length;i++)if(t<=knots[i].t){const a=knots[i-1],b=knots[i],u=clamp((t-a.t)/(b.t-a.t||1)),v=u*u*(3-2*u);return a.v+(b.v-a.v)*v}
 return 1;
}
function shape(t,lane,phase){
 const v=fullness(t),center=H*(.565-.025*Math.sin(t*Math.PI*1.8)+.008*Math.sin(t*15));
 const shell=lane*H*.165*v*(1+.12*Math.sin(lane*2));
 return center+shell+Math.sin(t*9+phase)*H*.004*v*(1-v);
}
function prepareFibers(){
 const count=W<600?120:190,span=W*.86;
 fiberPaths=Array.from({length:count},(_,i)=>{
  const lane=2*i/(count-1)-1,phase=i*2.399963;
  const f={lane,phase,length:span*(.18+seed(i+140)*.31),offset:seed(i+801),width:.35+Math.pow(seed(i+387),3)*6.8,threshold:Math.abs(lane)**1.4*.52,color:i%13===0?'143,231,222':i%17===0?'201,181,255':i%19===0?'255,159,191':'255,206,145',samples:[]};
  let distance=0,prev=null;
  for(let j=0;j<=1200;j++){const t=j/1200,x=W*.07+t*span,y=shape(t,lane,phase);if(prev)distance+=Math.hypot(x-prev.x,y-prev.y);const point={x,y,t,d:distance};f.samples.push(point);prev=point}
  f.total=distance;return f;
 });
}
function pointAtDistance(f,d){
 const samples=f.samples;d=clamp(d,0,f.total);let lo=0,hi=samples.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].d<d)lo=mid;else hi=mid}
 const a=samples[lo],b=samples[hi],q=(d-a.d)/(b.d-a.d||1),len=Math.hypot(b.x-a.x,b.y-a.y);
 return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q,t:a.t+(b.t-a.t)*q,nx:-(b.y-a.y)/len,ny:(b.x-a.x)/len};
}
function fiberSpeed(){return Math.max(38,Math.min(90,W*.052))}
function draw(time){
 ctx.clearRect(0,0,W,H);if(!current)return;
 ctx.globalCompositeOperation='lighter';
 ctx.beginPath();for(let j=0;j<=400;j++){const t=j/400,x=W*.07+t*W*.86,y=shape(t,0,0);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle='rgba(250,224,183,.42)';ctx.lineWidth=1.25;ctx.stroke();
 for(const f of fiberPaths){
  const period=f.total+f.length+160,head=((time*fiberSpeed()+f.offset*period)%period)-80,start=head-f.length;
  const lo=Math.max(0,start),hi=Math.min(f.total,head);if(hi<=lo)continue;
  const points=[];
  for(let j=0;j<=70;j++){
   const d=lo+(hi-lo)*j/70,q=clamp((d-start)/f.length),p=pointAtDistance(f,d),v=fullness(p.t);
   const density=clamp((v-f.threshold)/.15),fade=density*density*(3-2*density);
   points.push({...p,width:Math.sin(Math.PI*q)**1.55*fade*(.35+.65*clamp(v*2)),q});
  }
  // Arc-length parameterization: exactly the same px/sec on every curve, at every width.
  for(const [spread,opacity,rgb,blur] of [[9,.025,f.color,7],[4,.08,f.color,3],[1.25,.55,f.color,0],[.42,.95,'255,250,236',0]]){
   const a=points[0],b=points.at(-1),gradient=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
   for(let k=0;k<=8;k++){const u=k/8,q=clamp((lo+(hi-lo)*u-start)/f.length),light=Math.sin(Math.PI*q)**1.5;gradient.addColorStop(u,`rgba(${rgb},${opacity*light})`)}
   ctx.shadowColor=`rgba(${f.color},.65)`;ctx.shadowBlur=f.width>3.5?blur:0;
   ctx.beginPath();points.forEach((p,i)=>{const w=p.width*f.width*spread*.5;i?ctx.lineTo(p.x+p.nx*w,p.y+p.ny*w):ctx.moveTo(p.x+p.nx*w,p.y+p.ny*w)});
   for(let j=points.length-1;j>=0;j--){const p=points[j],w=p.width*f.width*spread*.5;ctx.lineTo(p.x-p.nx*w,p.y-p.ny*w)}ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  }
  ctx.shadowBlur=0;
 }
 // Fine beads follow the same arc-length speed as the optical strands.
 for(let i=0;i<fiberPaths.length;i+=2){
  const f=fiberPaths[i],spacing=22+seed(i+223)*28;
  for(let j=0;j<Math.ceil(f.total/spacing);j++){
   const d=(j*spacing+time*fiberSpeed()+f.offset*f.total)%f.total,p=pointAtDistance(f,d);
   const density=clamp((fullness(p.t)-f.threshold)/.15);if(density<.02)continue;
   const key=i*101+j,size=.35+Math.pow(seed(key+410),5)*2.1;
   let x=p.x,y=p.y,boost=0;
   if(pointer.active){const dx=x-pointer.x,dy=y-pointer.y,r=Math.hypot(dx,dy),force=Math.exp(-r*r/6500);x+=dx/(r+1)*force*12;y+=dy/(r+1)*force*12;boost=force*.25;}
   const alpha=(.2+seed(key+182)*.55+boost)*density;
   ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=`rgba(${i%6===0?'135,207,245':i%10===0?'244,143,107':'255,217,157'},${alpha})`;ctx.fill();
   if(size>1.6){ctx.beginPath();ctx.arc(x,y,size*2.5,0,Math.PI*2);ctx.fillStyle=`rgba(255,208,150,${alpha*.08})`;ctx.fill();}
  }
 }
 ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
}
function frame(ms){
 if(!current)return;const dt=last?Math.min((ms-last)/1000,.05):0;last=ms;clock+=dt;
 if(Math.abs(targetProgress-progress)>.00001)inspect(targetProgress);
 if(skyDirty&&ms-lastSkyFrame>50){paintSky(progress);lastSkyFrame=ms;skyDirty=false;}
 draw(clock);if(!paused)raf=requestAnimationFrame(frame);
}

route();
