/* One existing Globe.GL renderer; flat two-tone land/ocean surface; no atmosphere or solar rendering. */
(()=>{
 const container=document.querySelector('#globe-background');
 let globe,route,base,target,current,follow=false,frameId=0,last=0,initTimer,resizeTimer,latestProgress=0;
 let altitude=1.05;
 const airport=code=>{const p=AirportCoordinates[String(code).toUpperCase()];if(!p)throw new RangeError('Unknown airport coordinates: '+code);return p;};
 const visible=p=>{
  const normal=GlobeView.vector(current),front=GlobeView.dot(normal,GlobeView.vector(p))>1/(1+altitude)+.01;
  const q=globe.getScreenCoords(p.lat,p.lng,.003),w=container.clientWidth,h=container.clientHeight;
  return front&&q.x>w*.10&&q.x<w*.90&&q.y>h*.25&&q.y<h*.58;
 };
 function landOceanSurface(){
  // One lightweight flat-color map from the existing Natural Earth land polygons.
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#050505';ctx.fillRect(0,0,1536,768);ctx.fillStyle='#202020';
  for(const feature of GlobeLand.features){
   const g=feature.geometry,polygons=g.type==='MultiPolygon'?g.coordinates:[g.coordinates];
   for(const polygon of polygons){ctx.beginPath();for(const ring of polygon){ring.forEach(([lon,lat],i)=>{const x=(lon+180)/360*1536,y=(90-lat)/180*768;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.closePath();}ctx.fill('evenodd');}
  }
  return canvas.toDataURL('image/png');
 }
 // Geographic positions remain immutable; this interface contains actual camera projections only.
 const markerNodes=[0,1].map(()=>{const el=document.createElement('span');el.className='endpoint-marker';el.hidden=true;return el;});
 const adminCache=new Map();let boundaryKey='',regionKey='';
 const coast=GlobeLand.features.flatMap(f=>(f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]).flatMap(p=>p.map(r=>r.map(([lng,lat])=>[lat,lng]))));
 function updateBoundaries(){
  const region=Math.round(current.lat/10)+':'+Math.round(current.lng/10);if(region===regionKey)return;regionKey=region;
  const selected=Object.keys(AdminBoundaryChunks).filter(code=>{
   const first=AdminBoundaryCenters[code];
   return first&&GlobeView.dot(GlobeView.vector(current),GlobeView.vector({lat:first[0],lng:first[1]}))>-.15;
  });
  const key=selected.join(',');if(key===boundaryKey)return;boundaryKey=key;
  for(const code of selected)if(!adminCache.has(code))adminCache.set(code,JSON.parse(AdminBoundaryChunks[code]));
  globe.pathsData([...coast.map(points=>({points,kind:'coast'})),...CountryInteriorBorders.map(points=>({points,kind:'country'})),...selected.flatMap(code=>adminCache.get(code).map(points=>({points,kind:'admin'})))]);
 }
 function projectAirports(){
  const entries=[route.origin,route.destination].map(geographic=>{
   const screen=globe.getScreenCoords(geographic.lat,geographic.lng,.001);
   const visible=GlobeView.dot(GlobeView.vector(current),GlobeView.vector(geographic))>1/(1+altitude)+.02;
   return {geographic,screen,visible};
  });
  entries.forEach((p,i)=>{const el=markerNodes[i];el.hidden=!p.visible||p.screen.x<0||p.screen.x>innerWidth||p.screen.y<0||p.screen.y>innerHeight*.69;el.style.left=p.screen.x+'px';el.style.top=p.screen.y+'px';});
  globalThis.airportProjection={origin:entries[0],destination:entries[1]};
  if(!follow&&entries.every(p=>p.visible))FiberArc.setEndpoints(entries[0].screen,entries[1].screen);
 }
 function render(){globe.camera().updateMatrixWorld();projectAirports();globe.renderer().render(globe.scene(),globe.camera());}
 function positionAt(progress){return greatCircleInterpolate(route.origin,route.destination,progress);}
 function fit(points){
  const middle=points.length===2?GlobeView.routeView(points[0],points[1]):points[0];
  let best={lat:middle.lat-35,lng:middle.lng,score:Infinity};
  const w=container.clientWidth,h=container.clientHeight,framing=horizonFrame(w,h,1+altitude);
  const horizonAt=x=>framing.cy-Math.sqrt(Math.max(0,framing.radius**2-(x-framing.cx)**2));
  for(let dlat=-55;dlat<=20;dlat+=2)for(let dlng=-65;dlng<=65;dlng+=2){
   const candidate={lat:Math.max(-80,Math.min(80,middle.lat+dlat)),lng:middle.lng+dlng};
   const normal=GlobeView.vector(candidate);
   if(points.some(p=>GlobeView.dot(normal,GlobeView.vector(p))<=1/(1+altitude)+.07))continue;
   globe.pointOfView({...candidate,altitude},0);globe.camera().updateMatrixWorld();
   const projected=points.map(p=>globe.getScreenCoords(p.lat,p.lng,.003));
   const outside=projected.reduce((s,q)=>s+Math.max(0,w*.10-q.x,q.x-w*.90)**2+Math.max(0,h*.25-q.y,q.y-h*.58)**2,0);
   const mx=projected.reduce((s,p)=>s+p.x,0)/points.length,my=projected.reduce((s,p)=>s+p.y,0)/points.length;
   // Keep endpoints visibly inside the near surface, away from the foreshortened limb.
   const limbPenalty=projected.reduce((sum,q)=>sum+Math.max(0,horizonAt(q.x)+h*.10-q.y)**2,0);
   const score=outside*100+limbPenalty*250+(mx-w*.5)**2+(my-h*.47)**2;
   if(score<best.score)best={...candidate,score};
  }
  return {lat:best.lat,lng:best.lng};
 }
 function layout(){
  if(!globe||!route)return;
  cancelAnimationFrame(frameId);frameId=0;
  const w=container.clientWidth,h=container.clientHeight;
  if(w<560||h<500){globe.pauseAnimation();return;}
  altitude=w/h<1.05?2.2:1.05;
  globe.width(w).height(h);globe.renderer().setPixelRatio((devicePixelRatio||1));
  const framing=horizonFrame(w,h,1+altitude);globe.camera().fov=framing.fov;globe.globeOffset(framing.offset);
  // Globe.GL batches dimension/offset setters: synchronize before any projection-based fitting.
  const camera=globe.camera();camera.aspect=w/h;
  camera.setViewOffset(w,h,-framing.offset[0],-framing.offset[1],w,h);
  camera.updateProjectionMatrix();globe.renderer().setSize(w,h);
  base=fit([route.origin,route.destination]);current=base;
  globe.pointOfView({...current,altitude},0);globe.camera().updateMatrixWorld();
  // Explicit geographic threshold: EWR–LAX and all shorter routes never rotate.
  follow=MapPolicy.requiresFollow(route.origin,route.destination);
  if(follow)base=fit([greatCircleInterpolate(route.origin,route.destination,latestProgress)]);
  current={...base};target={...base};globe.pointOfView({...current,altitude},0);updateBoundaries();render();
  clearTimeout(initTimer);initTimer=setTimeout(()=>{globe.pauseAnimation();render();},100);
 }
 function tick(now){
  frameId=0;if(document.hidden)return;
  const dt=last?Math.min((now-last)/1000,.1):1/30;last=now;
  current=greatCircleInterpolate(current,target,1-Math.exp(-dt*9));
  globe.pointOfView({...current,altitude},0);updateBoundaries();render();
  const error=Math.abs(current.lat-target.lat)+Math.abs(((current.lng-target.lng+540)%360)-180);
  if(error>.025)frameId=requestAnimationFrame(tick);else{current={...target};globe.pointOfView({...current,altitude},0);render();last=0;}
 }
 function inspect(progress){
  latestProgress=Math.max(0,Math.min(1,progress));if(!globe||!route||!current)return;
  const p=positionAt(latestProgress);
  if(!follow)return;
  if(follow&&!visible(p)){
   // Reuse the initial orientation offset, with a deadband: turn only when the point leaves view.
   const first=greatCircleInterpolate(route.origin,route.destination,layoutProgress);
   target={lat:Math.max(-80,Math.min(80,p.lat+(base.lat-first.lat))),lng:p.lng+(base.lng-first.lng)};
  }
  if(!frameId){last=0;frameId=requestAnimationFrame(tick);}
 }
 let layoutProgress=0;
 function setFlight(flight){route={origin:airport(flight.departureAirport),destination:airport(flight.arrivalAirport)};latestProgress=0;layoutProgress=0;layout();}
 try{
  globe=new Globe(container,{animateIn:false,rendererConfig:{antialias:true,alpha:true,powerPreference:'low-power'}})
   .backgroundColor('rgba(0,0,0,0)').showAtmosphere(false).showGraticules(false).enablePointerInteraction(false).globeCurvatureResolution(3)
   .pathsData([]).pathPoints(d=>d.points).pathPointAlt(.001).pathResolution(2).pathColor(d=>d.kind==='admin'?'#454545':d.kind==='country'?'#686868':'#494949').pathStroke(null).pathTransitionDuration(0)
   .globeImageUrl(landOceanSurface()).pointsData([]);
  // Globe.GL clears its host during initialization. Mount screen overlays afterwards.
  markerNodes.forEach(el=>container.appendChild(el));
  const material=globe.globeMaterial();material.color.set('#aaaaaa');material.shininess=0;material.specular.set('#000000');
  const controls=globe.controls();controls.enabled=false;controls.enableDamping=false;controls.autoRotate=false;
  globe.onGlobeReady(()=>layout());setFlight(globalThis.flightData);
  addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{layoutProgress=latestProgress;layout();},80);});
  document.addEventListener('fullscreenchange',()=>{layoutProgress=latestProgress;layout();});
  addEventListener('flight-progress',e=>inspect(e.detail.progress));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;globe.pauseAnimation();}else inspect(latestProgress);});
 }catch(error){container.classList.add('unavailable');console.warn('Globe unavailable; spectrum remains independent.',error);}
 globalThis.flightGlobe={setFlight,setProgress:inspect,getRoute:()=>route,getMode:()=>follow?'follow':'static'};
})();
