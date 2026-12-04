// Pure spherical interpolation: an estimated great-circle path, not an actual flight track.
(function(root){
 const rad=Math.PI/180;
 const vec=p=>[Math.cos(p.lat*rad)*Math.cos(p.lng*rad),Math.cos(p.lat*rad)*Math.sin(p.lng*rad),Math.sin(p.lat*rad)];
 function interpolate(a,b,t){
  t=Math.max(0,Math.min(1,t));if(t===0)return {...a};if(t===1)return {...b};
  const av=vec(a),bv=vec(b),d=Math.max(-1,Math.min(1,av.reduce((s,v,i)=>s+v*bv[i],0))),theta=Math.acos(d);
  let v;
  if(theta<1e-7)v=av.map((x,i)=>x+(bv[i]-x)*t);
  else if(Math.PI-theta<1e-6){
   let normal=[-av[1],av[0],0],n=Math.hypot(...normal);if(n<1e-8){normal=[1,0,0];n=1;}
   v=av.map((x,i)=>x*Math.cos(Math.PI*t)+normal[i]/n*Math.sin(Math.PI*t));
  }else {const den=Math.sin(theta);v=av.map((x,i)=>(x*Math.sin((1-t)*theta)+bv[i]*Math.sin(t*theta))/den);}
  return {lat:Math.atan2(v[2],Math.hypot(v[0],v[1]))/rad,lng:Math.atan2(v[1],v[0])/rad};
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=interpolate;else root.greatCircleInterpolate=interpolate;
})(globalThis);
