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
function paintSky(p){
 if(!current)return;lastSkyProgress=p;
 const g=skyCtx,s=skyDescription(current,p),e=s.elevation;
 const night=clamp((-e-2)/12),day=clamp((e+2)/18),twilight=Math.exp(-(((e+3)/7)**2));
 const view=viewingAzimuth(current,p),delta=((s.azimuth-view+540)%360)-180;
 const facing=.38+.62*(.5+.5*Math.cos(delta*RAD));
 g.clearRect(0,0,W,H);
 const sky=g.createLinearGradient(0,0,0,H);
 const tone=(dark,light)=>dark.map((v,i)=>Math.round(v+(light[i]-v)*day)).join(',');
 sky.addColorStop(0,`rgb(${tone([1,2,5],[73,158,224])})`);
 sky.addColorStop(.48,`rgb(${tone([2,4,10],[120,192,239])})`);
 sky.addColorStop(.83,`rgb(${tone([3,6,12],[221,238,247])})`);
 sky.addColorStop(1,`rgb(${tone([1,2,4],[232,243,249])})`);
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 const baseY=H*.73,radius=Math.max(W*1.65,H*2),tilt=Math.sin(view*RAD)*.009*H;
 const horizon=x=>baseY+radius-Math.sqrt(Math.max(0,radius*radius-(x-W*.5)**2))+tilt*(x/W-.5);
 function projectSky(ra,dec){const q=horizontal(ra,dec,s.pos),d=((q.az-view+540)%360)-180;return {x:W*(.5+d/155),alt:q.alt,y:baseY-q.alt/90*H*.72}}
 // A distinct luminous band surrounded by black: cobalt, cyan, violet, rose and amber.
 // Color saturation is artistic; event timing still comes from calculated solar altitude.
 for(let x=0;x<W;x+=6){
  const y=horizon(x),sunFocus=.15+.85*Math.exp(-((x/W-(.5+delta/155))**2)/.065);
  const warm=twilight*facing*sunFocus,blue=.2*night+.7*twilight+.85*day;
  const band=g.createLinearGradient(0,y-H*.36,0,y+H*.04);
  const colors=[
   [0,[5,10,30],0],[.18,[28,37,116],blue*.12],[.38,[17,93,190],blue*.48],
   [.53,[23,184,218],blue*.72],[.64,[149,128,216],(.25*day+.65*twilight)*facing],
   [.73,[243,139,156],warm*.78],[.84,[255,139,76],warm],[.93,[255,202,119],warm*.9+day*.25],[1,[0,0,0],0]
  ];
  for(let i=0;i<=96;i++){
   const t=i/96;let j=1;while(j<colors.length-1&&colors[j][0]<t)j++;
   const a=colors[j-1],b=colors[j],u=clamp((t-a[0])/(b[0]-a[0])),q=u*u*(3-2*u);
   const rgb=a[1].map((v,k)=>Math.round(v+(b[1][k]-v)*q));const alpha=a[2]+(b[2]-a[2])*q;
   band.addColorStop(t,`rgba(${rgb.join(',')},${alpha})`);
  }
  g.fillStyle=band;g.fillRect(x,y-H*.36,6,H*.4);

 }
 // Feather the curved foreground into atmospheric light, never a hard black cut.
 for(let x=0;x<W;x+=8){
  const y=horizon(x),ground=g.createLinearGradient(0,y-H*.012,0,y+H*.09);
  ground.addColorStop(0,'rgba(4,5,12,0)');ground.addColorStop(.28,'rgba(7,7,16,.25)');ground.addColorStop(.6,'rgba(5,6,12,.88)');ground.addColorStop(1,'rgb(3,5,10)');
  g.fillStyle=ground;g.fillRect(x,y-H*.012,8,H-y+H*.012);
 }
 // Solar disc uses the same azimuth/elevation projection as the stars.
 // No disc is shown when it is below the horizon or behind the viewing direction.
 if(e>-.27&&Math.abs(delta)<77.5){
  const x=W*(.5+delta/155),y=baseY-e/90*H*.72;
  if(y>0&&y<horizon(x)+3){
   const visibility=clamp((e+.27)/1.2),r=Math.max(2,W*.533/155/2),halo=Math.min(W,H)*(.11+.055*twilight);
   const glow=g.createRadialGradient(x,y,0,x,y,halo);
   glow.addColorStop(0,`rgba(255,245,211,${visibility*.7})`);glow.addColorStop(.08,`rgba(255,221,158,${visibility*.32})`);glow.addColorStop(.4,`rgba(255,192,144,${visibility*.09})`);glow.addColorStop(1,'rgba(255,207,164,0)');
   g.fillStyle=glow;g.fillRect(x-halo,y-halo,halo*2,halo*2);
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=`rgba(255,253,231,${visibility})`;g.fill();
  }
 }
 if(night>.01){
  // No diffuse artificial galaxy: retain crisp, sparse points.
  for(const star of [...faintStars,...brightStars]){
   const q=projectSky(star[0],star[1]);if(q.alt<1||q.x<0||q.x>W||q.y>horizon(q.x)-8)continue;
   const alpha=clamp((7.3-star[2])/4)*night*clamp(q.alt/10),size=star[2]<1?1.5:star[2]<2?1.05:.3+Math.max(0,6.8-star[2])*.13;
   if(star[2]<2){const grad=g.createRadialGradient(q.x,q.y,0,q.x,q.y,size*5);grad.addColorStop(0,`rgba(181,207,255,${alpha*.45})`);grad.addColorStop(1,'rgba(181,207,255,0)');g.fillStyle=grad;g.fillRect(q.x-size*5,q.y-size*5,size*10,size*10)}
   g.beginPath();g.arc(q.x,q.y,size,0,Math.PI*2);g.fillStyle=`rgba(232,238,255,${alpha})`;g.fill();
  }
 }
}
