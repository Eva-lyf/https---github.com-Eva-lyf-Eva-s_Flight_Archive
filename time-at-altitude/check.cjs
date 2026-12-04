const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const elements=new Map();
const context=new Proxy({}, {get:(t,k)=>k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):(...args)=>{for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),`Non-finite canvas ${k}`)},set:()=>true});
function el(){return {style:{},children:[],classList:{toggle(){}},append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},focus(){},getContext(){return context},clientHeight:900,hidden:false,textContent:''}}
const sandbox={console,Date,Math,window:{addEventListener(){}},document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el},matchMedia:()=>({matches:false}),location:{hash:''},innerWidth:1440,devicePixelRatio:1,requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(__dirname+'/data/flights.js','utf8'),sandbox);vm.runInContext(fs.readFileSync(__dirname+'/app.js','utf8').replace('/* SKY_IMPLEMENTATION */',fs.readFileSync(__dirname+'/sky.js','utf8')),sandbox);
vm.runInContext(`
const expected=[410,814,719,143,170,770,1032,170,165,220,215,643,1158];
flights.forEach((f,i)=>{
 if(duration(f)!==expected[i])throw Error('Duration '+f.id);
 for(const l of f.legs){const dep=new Intl.DateTimeFormat('en-GB',{timeZone:airports[l[0]].zone,hour:'2-digit',minute:'2-digit'}).format(new Date(l[2]));const arr=new Intl.DateTimeFormat('en-GB',{timeZone:airports[l[1]].zone,hour:'2-digit',minute:'2-digit'}).format(new Date(l[3]));if(dep!==l[2].slice(11,16)||arr!==l[3].slice(11,16))throw Error('Timezone mismatch '+f.id)}
 openFlight(f);
 for(const p of [0,.1,.25,.5,.75,.999,1]){inspect(p);draw(12);const pos=position(f,p);if(pos&&!Number.isFinite(solar(pos)))throw Error('Solar '+f.id)}
 if(Math.abs(events[0].a)>1e-9||Math.abs(events.at(-1).b-1)>1e-9)throw Error('Event coverage');
 events.forEach((e,j)=>{if(j&&Math.abs(events[j-1].b-e.a)>1e-9)throw Error('Activity gap')});
 console.log(f.id,duration(f));
});
if(Math.abs(solar({lat:0,lon:0,time:Date.parse('2026-03-20T12:00:00Z')}))<85)throw Error('Equinox solar sanity');
// Independent reference: NREL/TP-560-34302 Table A5.1. Our geometric elevation
// omits the reference's atmospheric refraction; tolerance is deliberately 0.06 degrees.
const reference=solarState({lat:39.742476,lon:-105.1786,time:Date.parse('2003-10-17T19:30:30Z')});
if(Math.abs(reference.elevation-(90-50.11162))>.06||Math.abs(reference.azimuth-194.34024)>.06)throw Error('Solar reference regression');
const pvg=flights.find(f=>f.id==='shanghai-gatwick');
if(solar(position(pvg,140/719))>=-6)throw Error('PVG nautical twilight regression');
if(solar(position(pvg,300/719))<=0)throw Error('PVG daylight regression');
// Interaction regressions for the vertical curtain.
openFlight(flights[0]);
const wake=events.find(e=>e.label==='Takeoff'),sleep=events.find(e=>e.label==='Sleep');
pointer={x:720,y:440,active:true};
targetProgress=(wake.a+wake.b)/2;inspect(targetProgress);last=1000;const initialClock=clock;frame(1016);
if(clock<=initialClock||lens<=0)throw Error('Waking hover must animate and open');
targetProgress=(sleep.a+sleep.b)/2;inspect(targetProgress);const sleepClock=clock;frame(1032);
if(clock!==sleepClock||lens<=0)throw Error('Sleep must ease out without advancing the global clock');
for(let n=1;n<=30;n++)frame(1032+n*50);
if(lens!==0)throw Error('Sleep transition must settle to still');
targetProgress=(wake.a+wake.b)/2;inspect(targetProgress);pointer.active=false;frame(1048);
if(clock!==sleepClock||lens!==0)throw Error('No hover must remain static');
pointer.active=true;paused=true;frame(1064);
if(clock!==sleepClock)throw Error('Pause must freeze flow');paused=false;
const f=fiberPaths[Math.floor(fiberPaths.length/2)],a=curtainPoint(f,440,0),b=curtainPoint(f,440,1);
if(!Number.isFinite(a.x+b.x))throw Error('Invalid glass projection');
if(fiberPaths[0].x>W*.01||fiberPaths.at(-1).x<W*.99)throw Error('Curtain must span viewport');
focus={x:720,y:440};lens=1;
const far=fiberPaths[0].beads[4],oldY=far.y;advanceCurtain(.05);
if(far.y<=oldY||far.y-oldY>.5)throw Error('Background flow must stay slow');
if(localWeight(0,440)!==0||localWeight(720,440)!==1)throw Error('Compact hover region');
console.log('PASS: slow background and local enhanced motion, compact lens, gradual sleep settling, viewport coverage and pause.');
// Material lens is local and bounded; data coordinates remain stable.
focus={x:f.x,y:440};lens=0;const narrow=materialHalfWidth(f,440);lens=1;
const storedX=f.x;focus.x=f.x-30;const bent=curtainPoint(f,440,1);
if(bent.x<=f.x||bent.x-f.x>30||f.x!==storedX)throw Error('Liquid lens must bend locally without mutating data');
if(curtainPoint(f,0,1).x!==f.x)throw Error('Liquid lens affected distant material');
focus.x=f.x;
if(materialHalfWidth(f,440)<=narrow*2)throw Error('Hover failed to thicken glass');
const before=fiberPaths,beads=f.beads;targetProgress=.23;inspect(targetProgress);draw(clock);
if(fiberPaths!==before||f.beads!==beads)throw Error('Pointer regenerated geometry');
if(timeState.utc!==position(current,progress).time||skyOptics.progress!==progress)throw Error('Light and time disagree');
let visible=false,offscreenTwilight=false;
for(const flight of flights)for(let k=0;k<=40;k++){
 const state=flightTimeState(flight,k/40);
 if(state.sunVisible)visible=true;
 if(Math.abs(state.delta)>=77.5){if(state.sunVisible)throw Error('Offscreen Sun forced into view');if(state.twilight>.2)offscreenTwilight=true;}
}
if(!visible||!offscreenTwilight)throw Error('Missing day/twilight coverage');
console.log('PASS: bounded liquid lens, local thickness, stable particle identity, unified UTC/light state, offscreen Sun handling.');
const visualState={delta:0,twilight:0,declination:0,rising:true,day:0};
const nightExposure=lightColorAt(W*.5,H*.35,visualState);
const dayExposure=lightColorAt(W*.5,H*.35,{...visualState,day:1});
if(dayExposure.alpha<nightExposure.alpha*3||dayExposure.rgb[0]<nightExposure.rgb[0]+80)throw Error('Day/night exposure separation');
console.log('PASS: bright daylight exposure preserved for the optical screen.');
console.log('PASS: 13 durations, IANA timezone round-trips, activity coverage, route/solar calculations and render smoke checks. Not a browser visual test.');
`,sandbox);
fs.writeFileSync(__dirname+'/data/flights.json',JSON.stringify(sandbox.window.FLIGHT_DATA,null,2)+'\n');
module.exports=sandbox;
