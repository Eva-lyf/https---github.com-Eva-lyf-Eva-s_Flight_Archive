const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const horizonFrame=require('../js/horizon-framing'),view=require('../js/globe-view');
for(const [w,h] of [[1440,900],[1024,768],[600,768]])test(`Real spherical projections and overlay lifecycle at ${w} × ${h}`,()=>{
 const children=[],container={clientWidth:w,clientHeight:h,appendChild(el){children.push(el);}};
 let cameraView,framing,screenAnchors,rendererCount=0;
 const camera={updateMatrixWorld(){},updateProjectionMatrix(){},setViewOffset(){}};
 const globe=new Proxy({}, {get(_,key){
  if(key==='camera')return ()=>camera;
  if(key==='renderer')return ()=>({setPixelRatio(){},setSize(){},render(){}});
  if(key==='controls')return ()=>({});
  if(key==='globeMaterial')return ()=>({color:{set(){}},specular:{set(){}}});
  if(key==='getScreenCoords')return (lat,lng,alt=0)=>{
   const p=view.vector({lat,lng}),normal=view.vector(cameraView),la=cameraView.lat*Math.PI/180,lo=cameraView.lng*Math.PI/180;
   const east=[-Math.sin(lo),Math.cos(lo),0],north=[-Math.sin(la)*Math.cos(lo),-Math.sin(la)*Math.sin(lo),Math.cos(la)];
   const d=1+cameraView.altitude,r=1+alt,f=h/(2*Math.tan(camera.fov*Math.PI/360)),depth=d-r*view.dot(normal,p);
   return {x:framing.cx+f*r*view.dot(east,p)/depth,y:framing.cy-f*r*view.dot(north,p)/depth};
  };
  return (...args)=>{if(key==='pointOfView')cameraView=args[0];if(key==='globeOffset')framing=horizonFrame(w,h,w/h<1.05?3.2:2.05);return globe;};
 }});
 const sandbox={innerWidth:w,innerHeight:h,devicePixelRatio:2,console,Map,Math,GlobeView:view,horizonFrame,
  Globe:function(){rendererCount++;children.length=0;return globe;},
  AirportCoordinates:require('../js/airport-coordinates'),greatCircleInterpolate:require('../js/great-circle'),MapPolicy:require('../js/map-policy'),
  flightData:{departureAirport:'EWR',arrivalAirport:'LAX'},GlobeLand:{features:[]},AdminBoundaryChunks:{},AdminBoundaryCenters:{},CountryInteriorBorders:[],
  FiberArc:{setEndpoints(a,b){screenAnchors=[a,b];}},
  document:{querySelector(){return container;},createElement(tag){return tag==='canvas'?{getContext(){return {fillRect(){}}},toDataURL(){return '';}}:{style:{}};},addEventListener(){}},
  addEventListener(){},setTimeout(){},clearTimeout(){},cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../js/globe-background.js'),'utf8'),sandbox);
 assert.equal(rendererCount,1);assert.equal(children.length,2,'markers survive Globe initialization');
 assert.equal(sandbox.flightGlobe.getMode(),'static');
 assert.ok(framing.cy>h);assert.ok(framing.cx-framing.radius<0&&framing.cx+framing.radius>w);
 assert.ok(Math.abs(framing.left-framing.right-h*.2)<.001);
 assert.ok(screenAnchors);
 for(const p of screenAnchors){
  assert.ok(p.x>w*.08&&p.x<w*.92,`horizontal margin ${p.x}`);
  assert.ok(p.y<h*.60,`bottom information clearance ${p.y}`);
  const limb=framing.cy-Math.sqrt(framing.radius**2-(p.x-framing.cx)**2);
  assert.ok(p.y>limb+h*.09,`airport inside limb: ${p.y-limb}`);
 }
 assert.ok(Math.abs(screenAnchors[0].x-screenAnchors[1].x)>w*.25,'endpoint validation accepts projected span');
});
