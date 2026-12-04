/* Geometric solar position: Julian-century Meeus/NOAA equations.
   Atmosphere, procedural clouds and faint-star density are visual studies, not weather records. */
const RAD=Math.PI/180;
function solarState(pos){
 const jd=pos.time/86400000+2440587.5,T=(jd-2451545)/36525;
 const L=((280.46646+T*(36000.76983+.0003032*T))%360+360)%360;
 const M=(357.52911+T*(35999.05029-.0001537*T))*RAD;
 const ecc=.016708634-T*(.000042037+.0000001267*T);
 const C=Math.sin(M)*(1.914602-T*(.004817+.000014*T))+Math.sin(2*M)*(.019993-.000101*T)+Math.sin(3*M)*.000289;
 const omega=(125.04-1934.136*T)*RAD;
 const lambda=(L+C-.00569-.00478*Math.sin(omega))*RAD;
 const eps=(23+(26+(21.448-T*(46.815+T*(.00059-T*.001813)))/60)/60+.00256*Math.cos(omega))*RAD;
 const dec=Math.asin(Math.sin(eps)*Math.sin(lambda));
 const y=Math.tan(eps/2)**2;
 const eq=4/RAD*(y*Math.sin(2*L*RAD)-2*ecc*Math.sin(M)+4*ecc*y*Math.sin(M)*Math.cos(2*L*RAD)-.5*y*y*Math.sin(4*L*RAD)-1.25*ecc*ecc*Math.sin(2*M));
 const d=new Date(pos.time),utc=d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60+d.getUTCMilliseconds()/60000;
 const ha=((((utc+eq+4*pos.lon)%1440)+1440)%1440/4-180)*RAD,lat=pos.lat*RAD;
 const elevation=Math.asin(clamp(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha),-1,1))/RAD;
 const azimuth=(Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat))/RAD+180+360)%360;
 return {elevation,azimuth,declination:dec/RAD};
}
function solar(pos){return solarState(pos).elevation}
function horizontal(ra,dec,pos){
 const jd=pos.time/86400000+2440587.5,T=(jd-2451545)/36525;
 const sid=(280.46061837+360.98564736629*(jd-2451545)+.000387933*T*T-T*T*T/38710000+pos.lon)*RAD;
 const h=sid-ra*RAD,d=dec*RAD,l=pos.lat*RAD;
 return {alt:Math.asin(clamp(Math.sin(l)*Math.sin(d)+Math.cos(l)*Math.cos(d)*Math.cos(h),-1,1))/RAD,az:(Math.atan2(Math.sin(h),Math.cos(h)*Math.sin(l)-Math.tan(d)*Math.cos(l))/RAD+540)%360};
}
function seed(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const skyCanvas=$('sky-canvas'),skyCtx=skyCanvas.getContext('2d');
let lastSkyProgress=-1;
// Bright-star J2000 positions. Remaining faint field is explicitly procedural.
const brightStars=[[101.287,-16.716,-1.46],[95.988,-52.696,-.74],[213.915,19.182,-.05],[279.235,38.784,.03],[79.172,45.998,.08],[78.634,-8.202,.13],[114.825,5.225,.34],[24.429,-57.237,.46],[88.793,7.407,.5],[297.696,8.868,.77],[68.98,16.509,.85],[201.298,-11.161,.98],[247.352,-26.432,1.06],[116.329,28.026,1.14],[344.413,-29.622,1.16],[310.358,45.28,1.25],[37.954,89.264,1.98]];
const faintStars=Array.from({length:4200},(_,i)=>[seed(i+5)*360,Math.asin(seed(i+800)*2-1)/RAD,2.8+Math.pow(seed(i+2000),.45)*4.0]);
function skyDescription(f,p){
 const pos=position(f,p),s=solarState(pos),step=1/duration(f),before=solar(position(f,clamp(p-step))),after=solar(position(f,clamp(p+step)));
 const rising=after>=before,e=s.elevation;
 const phase=e<-18?'Night':e<-12?'Astronomical twilight':e<-6?'Nautical twilight':e<0?(rising?'Dawn':'Dusk'):e<6?(rising?'Low sun · Rising':'Low sun · Setting'):'Daylight';
 return {pos,...s,rising,phase};
}
function routeBearing(f,p){
 const step=1/Math.max(1,duration(f)),a=position(f,clamp(p-step)),b=position(f,clamp(p+step));
 const lat1=a.lat*RAD,lat2=b.lat*RAD,dl=(b.lon-a.lon)*RAD;
 if(Math.hypot(b.lat-a.lat,b.lon-a.lon)<1e-7){
  const time=position(f,p).time,leg=f.legs.find(l=>time<=+new Date(l[3]))||f.legs.at(-1),o=airports[leg[0]],d=airports[leg[1]];
  return bearingBetween(o,d);
 }
 return (Math.atan2(Math.sin(dl)*Math.cos(lat2),Math.cos(lat1)*Math.sin(lat2)-Math.sin(lat1)*Math.cos(lat2)*Math.cos(dl))/RAD+360)%360;
}
function bearingBetween(a,b){const dl=(b.lon-a.lon)*RAD;return (Math.atan2(Math.sin(dl)*Math.cos(b.lat*RAD),Math.cos(a.lat*RAD)*Math.sin(b.lat*RAD)-Math.sin(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.cos(dl))/RAD+360)%360}
function viewingAzimuth(f,p){
 // Only the documented 26H flight has a researched right-side scenario.
 // Aisle position does not prove the actual direction the passenger looked.
 return (routeBearing(f,p)+(f.seat==='26H'?90:0))%360;
}
let skyOptics={elevation:-20,sunX:.5,stars:[]},timeState=null;
function flightTimeState(f,p){
 const s=skyDescription(f,p),view=viewingAzimuth(f,p),delta=((s.azimuth-view+540)%360)-180;
 return {...s,id:f.id,progress:p,utc:s.pos.time,elapsedMinutes:duration(f)*p,view,delta,
  sunX:.5+delta/155,sunY:H*.83-s.elevation/90*H*.72,
  night:clamp((-s.elevation-2)/12),day:clamp((s.elevation+2)/18),
  twilight:Math.exp(-(((s.elevation+3)/8)**2)),
  sunVisible:s.elevation>-.27&&Math.abs(delta)<77.5};
}
function lightColorAt(x,y,s){
 const height=(horizonAt(x)-y)/H;
 const theta=(x/W-.5)*155;
 const separation=(((theta-s.delta+540)%360)-180)*RAD;
 const alignment=(1+Math.cos(separation))*.5;
 const directional=.12+.88*Math.pow(alignment,1.7);
 const spread=Math.exp(-(((height-.20)/.43)**2));
 const dusk=s.twilight*directional*spread;
 // A continuous family of palettes: solar altitude, direction, rising/setting
 // and seasonal declination vary the mixture, without prescribing weather.
 const warmth=Math.exp(-((height-.055)**2/.025))*Math.pow(alignment,2);
 const pink=Math.exp(-((height-.16)**2/.065))*(.65+.35*alignment);
 const total=warmth+pink+.4;
 const season=(s.declination+23.44)/46.88;
 const warm=[255,170+35*alignment,82+season*24],rose=s.rising?[246,110+season*20,160]:[247,85+season*25,157];
 const twilightColor=warm.map((v,i)=>(v*warmth+rose[i]*pink+[91,49,123][i]*.4)/total);
 const cold=[80+126*s.day,119+111*s.day,181+65*s.day];
 const blend=clamp(dusk*2.05);
 return {rgb:cold.map((v,i)=>v+(twilightColor[i]-v)*blend),alpha:clamp(.17+s.day*.8+dusk*1.08)};
}
function fiberLightColor(f,y){
 const a=f.lightSamples;if(!a)return [160,185,222];
 const pos=clamp(y/H)*32,j=Math.min(31,Math.floor(pos)),u=pos-j;
 return a[j].map((v,i)=>v+(a[j+1][i]-v)*u);
}
function paintSky(p){
 if(!current)return;lastSkyProgress=p;
 const s=(timeState&&timeState.id===current.id&&timeState.progress===p)?timeState:flightTimeState(current,p);
 timeState=s;skyOptics={...s,stars:[]};$('experience').classList.toggle('daylight',s.day>.55);
 const g=skyCtx;g.clearRect(0,0,W,H);
 // The field is never itself displayed. It is sampled through material transmission.
 for(let x=0;x<W;x+=20){const grad=g.createLinearGradient(0,0,0,H);
  for(let k=0;k<=48;k++){const l=lightColorAt(x+10,k/48*H,s);grad.addColorStop(k/48,`rgba(${l.rgb.map(Math.round).join(',')},${l.alpha})`)}
  g.fillStyle=grad;g.fillRect(x,0,20,H);
 }
 for(const f of fiberPaths)f.lightSamples=Array.from({length:33},(_,k)=>lightColorAt(f.x,k/32*H,s).rgb);
 // A compact recognizable bright source with a vertically refracted shoulder.
 // Disc and scatter share the same s; there is no independent sunset switch.
 if(s.sunVisible){
  const x=W*s.sunX,y=horizonAt(x)-s.elevation/90*H*.72,r=Math.max(13,W*.011),a=clamp((s.elevation+.27)/.8);
  g.save();g.translate(x,y);g.scale(1,2.4);
  const halo=g.createRadialGradient(0,0,0,0,0,r*7);halo.addColorStop(0,`rgba(255,239,202,${a})`);halo.addColorStop(.18,`rgba(255,193,132,${a*.48})`);halo.addColorStop(1,'rgba(255,143,118,0)');g.fillStyle=halo;g.fillRect(-r*7,-r*7,r*14,r*14);g.restore();
  const core=g.createRadialGradient(x,y,0,x,y,r);core.addColorStop(0,`rgba(255,255,242,${a})`);core.addColorStop(.6,`rgba(255,243,206,${a})`);core.addColorStop(1,'rgba(255,210,151,0)');g.fillStyle=core;g.fillRect(x-r,y-r,r*2,r*2);
 }
 if(s.night>.01)for(const star of [...faintStars,...brightStars]){
  const q=horizontal(star[0],star[1],s.pos),d=((q.az-s.view+540)%360)-180,x=W*(.5+d/155),y=H*.78-q.alt/90*H*.72;
  if(q.alt<1||x<0||x>W||y<0||y>H*.78)continue;
  const alpha=Math.sqrt(clamp((7.3-star[2])/4))*s.night*clamp(q.alt/10),size=star[2]<1?2.8:star[2]<2?1.8:.68;
  skyOptics.stars.push({x,y,alpha,size});
  const radius=size*11,glow=g.createRadialGradient(x,y,0,x,y,radius);glow.addColorStop(0,`rgba(255,255,255,${alpha})`);glow.addColorStop(.09,`rgba(249,252,255,${alpha*.98})`);glow.addColorStop(.2,`rgba(194,216,255,${alpha*.13})`);glow.addColorStop(1,'rgba(169,199,255,0)');g.fillStyle=glow;g.fillRect(x-radius,y-radius,radius*2,radius*2);
  if(size>1){const stretch=radius*2.2,glint=g.createLinearGradient(0,y-stretch,0,y+stretch);glint.addColorStop(0,'rgba(185,213,255,0)');glint.addColorStop(.46,`rgba(210,231,255,${alpha*.3})`);glint.addColorStop(.5,`rgba(249,253,255,${alpha})`);glint.addColorStop(.54,`rgba(210,231,255,${alpha*.3})`);glint.addColorStop(1,'rgba(185,213,255,0)');g.fillStyle=glint;g.fillRect(x-.65,y-stretch,1.3,stretch*2);}
 }
}
