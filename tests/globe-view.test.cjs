const {test}=require('node:test'),assert=require('node:assert/strict');
const {routeView,vector,dot}=require('../js/globe-view.js');
const airports=require('../js/airport-coordinates.js');
for(const [a,b] of [['EWR','LAX'],['JFK','PVG'],['NRT','SFO'],['SYD','LHR']])test(`Spherical view contains ${a} and ${b} on near hemisphere`,()=>{
 const view=routeView(airports[a],airports[b]);assert.ok(Number.isFinite(view.lat)&&Number.isFinite(view.lng)&&view.altitude>0);
 const center=vector(view);for(const code of [a,b])assert.ok(dot(center,vector(airports[code]))>1/(1+view.altitude));
 if(a==='EWR'){assert.ok(view.lat>35&&view.lat<45);assert.ok(view.lng> -105&&view.lng< -90);}
});
test('Coincident and antipodal endpoints remain numerically stable',()=>{for(const pair of [[{lat:0,lng:0},{lat:0,lng:0}],[{lat:0,lng:0},{lat:0,lng:180}]]){const r=routeView(...pair);assert.ok(Number.isFinite(r.lat)&&Number.isFinite(r.lng)&&Number.isFinite(r.altitude));}});
test('Curve passes through both projected airport endpoints',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),s={innerWidth:1440,innerHeight:900,dispatchEvent(){},addEventListener(){},document:{addEventListener(){},querySelector(){return null}},Event:class{}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../js/fiber-arc.js'),'utf8'),s);
 s.FiberArc.setEndpoints({x:1200,y:420},{x:200,y:480});
 assert.equal(s.FiberArc.point(0).x,200);assert.equal(s.FiberArc.point(0).y,480);
 assert.equal(s.FiberArc.point(1).x,1200);assert.equal(s.FiberArc.point(1).y,420);
 assert.ok(s.FiberArc.point(.5).y<420);
 for(let t=0;t<=1;t+=.1){const p=s.FiberArc.point(t);assert.ok(Math.abs(s.FiberArc.y(p.x/1440)-p.y)<1e-9);}
});
