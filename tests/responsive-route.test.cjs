const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const interpolate=require('../js/great-circle.js');
test('Great circle preserves endpoints, crosses dateline by short path and handles poles',()=>{
 const a={lat:40.6895,lng:-74.1745},b={lat:33.9416,lng:-118.4085};assert.deepEqual(interpolate(a,b,0),a);assert.deepEqual(interpolate(a,b,1),b);
 assert.ok(Math.abs(interpolate({lat:0,lng:170},{lat:0,lng:-170},.5).lng)>179);
 for(const [x,y] of [[a,a],[{lat:90,lng:0},{lat:-90,lng:0}],[{lat:0,lng:0},{lat:0,lng:180}]])for(let t=0;t<=1;t+=.1){const p=interpolate(x,y,t);assert.ok(Number.isFinite(p.lat)&&Number.isFinite(p.lng));}
});
test('Spectrum remains within margins on resize; bad globe projections are rejected',()=>{
 const events={},s={innerWidth:800,innerHeight:600,dispatchEvent(){},Event:class{},addEventListener(n,f){events[n]=f},document:{addEventListener(){},querySelector(){return null}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../js/fiber-arc.js'),'utf8'),s);
 for(const [w,h] of [[800,600],[1440,900],[2560,1440],[760,560]]){s.innerWidth=w;s.innerHeight=h;events.resize();for(let t=0;t<=1;t+=.05){const p=s.FiberArc.point(t);assert.ok(p.x>=w*.12&&p.x<=w*.88);assert.ok(p.y>h*.15&&p.y<h*.6);}assert.equal(s.FiberArc.setEndpoints({x:NaN,y:3},{x:900,y:400}),false);assert.equal(s.FiberArc.setEndpoints({x:-500,y:400},{x:9000,y:400}),false);}
});
