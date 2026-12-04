// Stable responsive spectrum layout. Globe camera movement never changes these anchors.
(()=>{
 let anchors=null;
 const defaults=()=>{
  const flight=globalThis.flightData,geo=globalThis.AirportCoordinates;
  const west=!flight||!geo||MapPolicy.isWestbound(geo[flight.departureAirport],geo[flight.arrivalAirport]);
  // Departure side sits 20% of viewport height above the arrival side.
  return {left:{x:innerWidth*.13,y:innerHeight*(west?.52:.32)},right:{x:innerWidth*.87,y:innerHeight*(west?.32:.52)}};
 };
 const endpoints=()=>anchors||defaults();
 function setEndpoints(a,b){
  if(![a.x,a.y,b.x,b.y].every(Number.isFinite)||Math.abs(a.x-b.x)<innerWidth*.25)return false;
  const ordered=a.x<b.x?{left:a,right:b}:{left:b,right:a};
  if(ordered.left.x<innerWidth*.08||ordered.right.x>innerWidth*.92||Math.min(a.y,b.y)<innerHeight*.2||Math.max(a.y,b.y)>innerHeight*.58)return false;
  anchors=ordered;placeLabels();dispatchEvent(new Event('fiber-route-change'));return true;
 }
 function point(t){const {left:a,right:b}=endpoints(),lift=Math.min(innerHeight*.19,(b.x-a.x)*.24);return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t-4*lift*t*(1-t)};}
 function placeLabels(){
  const {left,right}=endpoints();
  for(const [selector,p] of [['.city.la',left],['.city.ny',right]]){
   const el=document.querySelector(selector);if(!el)continue;
   const half=(el.offsetWidth||180)/2;
   el.style.left=Math.max(half+20,Math.min(innerWidth-half-20,p.x))+'px';
   el.style.top=(p.y+24)+'px';el.style.right='auto';el.style.transform='translateX(-50%)';
  }
 }
 function layout(){
  anchors=defaults();
  placeLabels();
  dispatchEvent(new Event('fiber-route-change'));
 }
 globalThis.FiberArc={endpoints,setEndpoints,point,layout,y:u=>{const {left:a,right:b}=endpoints();return point((u*innerWidth-a.x)/(b.x-a.x)).y;}};
 addEventListener('resize',layout);document.addEventListener('fullscreenchange',layout);layout();
})();
