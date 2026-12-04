/* User-defined geographic span policy, independent of viewport and civil time. */
(function(root){
 const rad=Math.PI/180;
 function angle(a,b){const x=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2;return 2*Math.atan2(Math.sqrt(Math.min(1,x)),Math.sqrt(Math.max(0,1-x)));}
 const airports=typeof module!=='undefined'&&module.exports?require('./airport-coordinates.js'):root.AirportCoordinates;
 const baseline=angle(airports.EWR,airports.LAX);
 const api={baselineRadians:baseline,baselineKm:baseline*6371,angle,requiresFollow:(a,b)=>angle(a,b)>baseline+1e-6,isWestbound:(a,b)=>((b.lng-a.lng+540)%360)-180<0};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MapPolicy=api;
})(globalThis);
