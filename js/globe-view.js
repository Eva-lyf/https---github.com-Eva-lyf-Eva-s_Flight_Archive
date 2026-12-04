/* Pure route geometry, independent of civil time and the WebGL renderer. */
(function(root){
 const rad=Math.PI/180,deg=180/Math.PI;
 const vector=p=>[Math.cos(p.lat*rad)*Math.cos(p.lng*rad),Math.cos(p.lat*rad)*Math.sin(p.lng*rad),Math.sin(p.lat*rad)];
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 function routeView(a,b){
  const av=vector(a),bv=vector(b),angle=Math.acos(Math.max(-1,Math.min(1,dot(av,bv))));
  let mid=av.map((v,i)=>v+bv[i]),length=Math.hypot(...mid);
  // Antipodal endpoints have no unique midpoint: choose a deterministic orthogonal axis.
  if(length<1e-6){mid=[-av[1],av[0],0];if(Math.hypot(...mid)<1e-6)mid=[1,0,0];length=Math.hypot(...mid);}
  mid=mid.map(v=>v/length);
  const lat=Math.asin(mid[2])*deg,lng=Math.atan2(mid[1],mid[0])*deg;
  // Horizon visibility and perspective framing are separate constraints.
  const half=Math.min(angle/2,Math.PI/2-.015);
  const horizon=1/Math.cos(half+.005)-1;
  return {lat,lng,angle,altitude:Math.max(.62,Math.min(120,horizon+.18))};
 }
 const api={routeView,vector,dot};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GlobeView=api;
})(globalThis);
