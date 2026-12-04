/* Soft photographic light study. Click or Space pauses. */
(()=>{
'use strict';
const canvas=document.querySelector('#fiber-canvas'),ctx=canvas.getContext('2d',{alpha:true});
const allocation=globalThis.fiberAllocation;
const config={count:allocation.totalFibers,baseSpeed:.165,rightSpeed:1.2,leftSpeed:.6};
// Interleave categories evenly without changing the exact calculated counts.
const categoryAt=i=>Math.floor((i+1)*allocation.elapsedCount/config.count)>Math.floor(i*allocation.elapsedCount/config.count)?'ELAPSED':'TIMEZONE';
const screenDirection=category=>category==='ELAPSED'?1:allocation.timezoneDirection==='left'?-1:1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=1,h=1,t=0,last=0,raf=0,paused=reduced.matches,seed=5678;
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
// Weighted, interspersed warm palette; colors never follow a rainbow lane order.
const palette=[[226,149,73],[220,113,56],[227,196,146],[199,217,206],[100,178,173],[151,137,187]];
const chooseColor=()=>{const r=rand();return r<.32?0:r<.50?1:r<.76?2:r<.84?3:r<.94?4:5;};
const beams=Array.from({length:config.count},(_,i)=>({
 category:categoryAt(i),screenDir:screenDirection(categoryAt(i)),
 // Keep the established journey parameter (departure on the right).
 // Drawing converts to screen coordinates; the canvas itself is not mirrored.
 dir:-screenDirection(categoryAt(i)),lane:(rand()+rand()+rand()-1.5)/1.5,
 phase:rand()*Math.PI*2,offset:rand(),length:.20+Math.pow(rand(),.7)*1.10,
 thickness:6+Math.pow(rand(),2.3)*104,alpha:.48+Math.pow(rand(),.65)*.50,
 travel:0,speed:.95+rand()*.10,detail:i%3!==0,color:chooseColor()
}));
// Six equal spatial hours; smooth transitions keep the established light material intact.
const moods=[{brightness:.22,width:.56,speed:1.34},{brightness:.07,width:.49,speed:1.4},{brightness:.14,width:.63,speed:1.27},{brightness:1.0,width:1.12,speed:.94},{brightness:.48,width:.78,speed:1.12},{brightness:.90,width:.94,speed:1}];
function moodAt(x){
 const position=Math.max(0,Math.min(5,x*6-.5));
 const i=Math.floor(position),j=Math.min(i+1,5),f=position-i,u=f*f*(3-2*f);
 const mood=Object.fromEntries(['brightness','width','speed'].map(key=>[key,moods[i][key]*(1-u)+moods[j][key]*u]));
 // Small spatial pockets of sleep and waking in hour five, without temporal flicker.
 const journey=x,within=(journey-4/6)*6;
 if(within>0&&within<1){const envelope=Math.sin(Math.PI*within)**2,variation=Math.sin(within*Math.PI*6)*envelope;mood.brightness*=1+.26*variation;mood.width*=1+.12*variation;}
 return mood;
}
// Brightness belongs to each strand, with staggered transitions and local pockets.
// There is no shared screen-wide shadow or dark compositing layer.
function strandLight(at,f){
 const edge=Math.max(0,Math.min(1,at/.085,(1-at)/.085));
 const progress=1-at+.028*Math.sin(f.phase)+f.lane*.018;
 const pocket=.58+.42*Math.pow(Math.sin(at*(19+f.length*9)+f.phase-t*.45),2);
 return edge*edge*(3-2*edge)*moodAt(progress).brightness*pocket;
}
function headOf(f){return ((f.offset*2.4+f.travel)%2.4+2.4)%2.4-.7;}
function paint(){
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 const {left,right}=FiberArc.endpoints(),span=right.x-left.x,band=Math.min(h*.15,span*.22);
 for(const f of beams){
  const head=headOf(f),mood=moodAt(head),screenHead=1-head;
  // Long overlapping optical exposures. Each strand has its own length and brightness
  // rhythm; avoid a shared compact head that reads as a projectile.
  const length=.12+f.length*.46,shift=f.lane*band+Math.sin(t*.22+f.phase)*3;
  const start=screenHead-f.screenDir*length*.77,end=screenHead+f.screenDir*length*.23;
  const y=x=>FiberArc.y(x/w,h)+shift*Math.sin(Math.PI*(x-left.x)/span);
  // A very fine carrier belongs to this same fiber (not an additional moving beam).
  // It keeps the optical field legible between travelling bright sections.
  const c=palette[f.color],carrier=ctx.createLinearGradient(left.x,0,right.x,0);
  for(let j=0;j<=32;j++){const at=j/32;carrier.addColorStop(at,`rgba(${c.join(',')},${.065*f.alpha*strandLight(at,f)})`);}
  const mid=(left.x+right.x)/2;
  ctx.beginPath();ctx.moveTo(left.x,y(left.x));ctx.quadraticCurveTo(mid,2*y(mid)-(y(left.x)+y(right.x))/2,right.x,y(right.x));
  ctx.lineWidth=.45+f.thickness*.004;ctx.strokeStyle=carrier;ctx.lineCap='round';ctx.stroke();
  const lo=Math.max(0,Math.min(start,end)),hi=Math.min(1,Math.max(start,end));if(hi<=lo)continue;
  // Sample the actual curved strand once; use its normal to build a tapered body.
  const ribbon=[];
  for(let j=0;j<=48;j++){
   const screenAt=lo+(hi-lo)*j/48,x=left.x+screenAt*span;
   const local=Math.max(0,Math.min(1,(screenAt-start)/(end-start)));
   const taper=Math.pow(Math.sin(Math.PI*local),1.45);
   const fullness=.78+.22*Math.sin(local*Math.PI*2+f.phase);
   const slope=(y(x+.5)-y(x-.5)),normal=Math.hypot(1,slope);
   ribbon.push({x,y:y(x),nx:-slope/normal,ny:1/normal,shape:taper*fullness});
  }
  const thick=2.0*f.thickness*Math.max(.75,Math.min(1.5,h/800))*mood.width;
  const pulse=.82+.18*Math.sin(t*.75+f.phase),alpha=Math.min(1,1.85*f.alpha*pulse);
   // Distributed bright sections with long fading tails; no single white hot nose.
   const crest=.38+.16*Math.sin(f.phase),second=.76+.06*Math.cos(f.phase);
   const stops=[];
   const envelope=[[0,0],[.08,.09],[.2,.27],[crest,.82],[.61,.32],[second,1],[.9,.34],[1,0]];
   for(let j=0;j<=64;j++){
    const at=j/64,screenAt=start+(end-start)*at;
    let k=1;while(k<envelope.length-1&&envelope[k][0]<at)k++;
    const [u,a]=envelope[k-1],[v,b]=envelope[k],level=a+(b-a)*(at-u)/(v-u);
    stops.push([at,level*alpha*strandLight(screenAt,f)]);
   }
  for(const [width,strength,white] of [[Math.min(68,thick*.52),.025,0],[Math.min(46,thick*.36),.055,0],[Math.min(28,thick*.23),.13,.1],[Math.max(1.2,Math.min(16,thick*.10)),.48,.32],[Math.max(.8,Math.min(8,thick*.047)),.8,.7],[Math.max(.45,Math.min(2.5,thick*.015)),.85,.9]]){
   const rgb=c.map((v,i)=>Math.round(v+white*([255,249,235][i]-v))).join(',');
   const gradient=ctx.createLinearGradient(left.x+start*span,y(left.x+start*span),left.x+end*span,y(left.x+end*span));
   for(const [at,level] of stops)gradient.addColorStop(at,`rgba(${rgb},${level*strength})`);
   ctx.shadowColor=`rgba(${rgb},${alpha*.5})`;ctx.shadowBlur=0;
   // Feathered nested ribbons: broad luminous middle, fine tapered ends.
   // These are cross-section layers of this fiber, not extra counted beams.
   ctx.beginPath();
   for(let j=0;j<ribbon.length;j++){const p=ribbon[j],r=width*p.shape*.5;const x=p.x+p.nx*r,y=p.y+p.ny*r;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
   for(let j=ribbon.length-1;j>=0;j--){const p=ribbon[j],r=width*p.shape*.5;ctx.lineTo(p.x-p.nx*r,p.y-p.ny*r);}
   ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  }
 }
 ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
}
function resize(){w=innerWidth;h=innerHeight;const dpr=(devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);paint();}
// Directional baselines with stable per-strand ±5% variation; no speed jumps.
function advance(dt){
 t+=dt;
 for(const f of beams){
  const speed=f.screenDir===1?config.rightSpeed:config.leftSpeed;
  f.travel=(f.travel+dt*config.baseSpeed*speed*f.speed*f.dir)%2.4;
 }
}
function loop(now){if(paused||document.hidden){raf=0;return;}if(last)advance(Math.min((now-last)/1000,.05));last=now;paint();raf=requestAnimationFrame(loop);}
function sync(){cancelAnimationFrame(raf);last=0;if(!paused&&!document.hidden)raf=requestAnimationFrame(loop);else paint();}

addEventListener('keydown',e=>{if(e.code==='Space' && e.target.tagName!=='BUTTON'){e.preventDefault();paused=!paused;sync();}});
addEventListener('fiber-route-change',()=>paint());addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});resize();sync();
})();
