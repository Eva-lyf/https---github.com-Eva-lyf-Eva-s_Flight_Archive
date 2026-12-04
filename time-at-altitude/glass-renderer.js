import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
// One optical surface: solar field, highlights and transmitted colour share the
// same refracted coordinates. No isolated solid filaments or capsule geometry.
try {
 const host=document.getElementById('experience'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const output=renderer.domElement;output.id='glass-output';output.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';host.appendChild(output);
 const source=document.getElementById('fibers'),texture=new T.CanvasTexture(source);texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 const lights=Array.from({length:24},()=>new T.Vector4());
 const uniforms={field:{value:texture},resolution:{value:new T.Vector2()},cursor:{value:new T.Vector3(-10,-10,0)},sun:{value:new T.Vector3()},lights:{value:lights}};
 const material=new T.ShaderMaterial({uniforms,vertexShader:`varying vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 precision highp float;
 varying vec2 uvp;
 uniform sampler2D field;
 uniform vec2 resolution;
 uniform vec3 cursor,sun;
 uniform vec4 lights[24];
 float rib(float x){return sin(x*83.)*.48+sin(x*191.+1.7)*.22+sin(x*397.+.4)*.09;}
 vec3 lightField(vec2 p){
  vec3 c=texture2D(field,clamp(p,0.,1.)).rgb;
  vec3 cool=mix(vec3(.12,.36,.46),vec3(.58,.82,.91),sun.x);
  vec3 warm=vec3(.98,.43,.39);
  vec3 hue=mix(cool,warm,sun.y*.85);
  // Broad transmission fills the gaps, so the glass and sky are one light field.
  c=mix(c,c*.7+hue*.25,.55);
  return c;
 }
 void main(){
  vec2 p=uvp;float aspect=resolution.x/resolution.y;
  vec2 dist=(p-cursor.xy)*vec2(aspect,1.);
  float local=exp(-dot(dist,dist)/.014)*cursor.z;
  float radiusPx=max(resolution.x*.95,resolution.y*1.25);
  float dx=(p.x-.5)*resolution.x;
  float rim=1.-(.83*resolution.y+radiusPx-sqrt(radiusPx*radiusPx-dx*dx))/resolution.y;
  float depth=rim-p.y;
  float globe=smoothstep(-.002,.002,depth);
  vec2 q=p-(p-cursor.xy)*local*.54;
  q.y+=max(0.,depth)*(1.+1./.24);

  q.x+=sin(q.y*5.+q.x*8.)*.006;
  float flute=q.x+(.021*1.15)*sin(19.*q.x+.65*sin(q.y*2.));
  float facet=tanh(2.7*sin(flute*54.));
  q.y+=.033*facet;
  float r=rib(q.x),n=(rib(q.x+.0004)-rib(q.x-.0004))/.0008;
  // Rounded grooves distort the same source, including the Sun and stars.
  vec2 offset=vec2(n*.00025*(1.+local),r*.022);
  vec2 refracted=q+offset;
  vec3 c=lightField(refracted)*.50;
  c+=lightField(refracted+vec2(.0004,.003))*.19;
  c+=lightField(refracted-vec2(.0004,.003))*.19;
  c+=lightField(refracted+vec2(0.,.012))*.06;
  c+=lightField(refracted-vec2(0.,.012))*.06;
  // Small spectral separation at steep glass edges, never rainbow outlines.
  float dispersion=.0034*(1.+local*2.);
  c.r=mix(c.r,texture2D(field,clamp(refracted+vec2(dispersion,0.),0.,1.)).r,.34);
  c.b=mix(c.b,texture2D(field,clamp(refracted-vec2(dispersion,0.),0.,1.)).b,.34);
  float edge=pow(abs(n)/130.,3.);edge=min(edge,1.);
  float illumination=dot(c,vec3(.2126,.7152,.0722));
  c+=vec3(.71,.88,1.)*edge*(.025+illumination*.11)*(1.+local);
  vec3 spectral=mix(vec3(.28,.9,1.),vec3(1.,.34,.67),.5+.5*sin(flute*35.+r));
  spectral=mix(spectral,vec3(1.,.49,.12),sun.y*(.65+.35*facet));
  c+=spectral*edge*(.07+.25*illumination);
  c=min(vec3(.93),max(vec3(0.),(c-.25)*1.12+.25));
  // Recover the bright night-sky cores from one sharp refracted sample.
  vec3 skySample=texture2D(field,clamp(refracted,0.,1.)).rgb;
  float stellarCore=smoothstep(.48,.97,min(skySample.r,min(skySample.g,skySample.b)));
  c+=vec3(3.8)*stellarCore*sun.z;
  // Light travels down the existing paths. Keep its core compact in screen pixels.
  for(int i=0;i<24;i++){
   vec2 d=(q-lights[i].xy)*resolution;
   d.x+=r*1.8;
   float radius=(1.25+2.*lights[i].z)*(1.+globe*.7);
   float d2=dot(d,d)/(radius*radius);
   float core=exp(-d2);
   float halo=exp(-d2*.065);
   float tail=exp(-abs(d.x)/radius-abs(d.y)/(radius*7.));
   c+=lights[i].w*(.4+.6*sun.z)*(vec3(1.)*core*5.+vec3(.78,.88,1.)*(halo*.17+tail*.09));
  }
  c*=1.+local*.17;
  // Sky and moving lights use the same reflected position on the curved surface.
  vec3 charcoal=vec3(.019,.024,.038);
  c=mix(c,charcoal+c*.30,globe);
  gl_FragColor=vec4(c,1.);
 }`});
 let width=0,height=0;
 // A continuous ribbed surface reflects narrow studio lights. Its backplate
 // carries the flight illumination through the physical transmission pass.
 const physicalScene=new T.Scene();
 const physicalCamera=new T.OrthographicCamera(-1,1,1,-1,.01,10);
 physicalCamera.position.z=2;
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),material);
 plate.position.z=-.15;
 physicalScene.add(plate);
 const sheet=new T.PlaneGeometry(2.2,2.2,480,64);
 const vertices=sheet.attributes.position;
 const previousLens=new T.Vector4(Infinity,Infinity,Infinity,Infinity);
 function shapeSurface(cursor,aspect){
  const strength=cursor.z;
  // Use a neutral center when the lens is closed so idle frames reuse the mesh.
  const cx=strength>0?cursor.x*2-1:0,cy=strength>0?cursor.y*2-1:0;
  if(previousLens.x===cx&&previousLens.y===cy&&previousLens.z===strength&&previousLens.w===aspect)return;
  previousLens.set(cx,cy,strength,aspect);
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),dx=x-cx,dy=y-cy;
   const magnification=strength*Math.exp(-(dx*dx*aspect*aspect+dy*dy)/.056);
   const u=x-.54*dx*magnification+(.027*1.15)*Math.sin(x*8+.6*Math.sin(y*2.8))+.009*Math.sin(y*2.8+x*4);
   const ridge=.008*Math.sin(u*43)+.003*Math.sin(u*99)+.0014*Math.sin(u*183);
   vertices.setZ(i,ridge+.058*magnification);
  }
  vertices.needsUpdate=true;
  sheet.computeVertexNormals();
 }
 const glass=new T.MeshPhysicalMaterial({transmission:.97,roughness:.038,ior:1.48,
  thickness:.14,clearcoat:1,clearcoatRoughness:.018,dispersion:.12,envMapIntensity:2.15});
 physicalScene.add(new T.Mesh(sheet,glass));
 const env=document.createElement('canvas');env.width=1024;env.height=512;
 const g=env.getContext('2d'),map=new T.CanvasTexture(env);
 map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer);
 let lightingKey='',reflection;
 function updateReflections(s){
  const key=Math.round(s.twilight*6)+'/'+Math.round(s.day*6);
  if(key===lightingKey)return;lightingKey=key;
  g.fillStyle='#101723';g.fillRect(0,0,1024,512);
  for(let i=0;i<12;i++){
   const x=(i*89+12)%1024,y=45+(i*67)%160,h=85+(i*37)%185;
   g.fillStyle=s.twilight>.25?(i%2?'#ff9355':'#fc7db8'):(i%2?'#5294c7':'#72dadc');
   g.fillRect(x,y,15+i%4*5,h);
   g.fillStyle='#fff7eb';g.fillRect(x+3,y,3+i%3,h);
  }
  map.needsUpdate=true;const previous=reflection;
  reflection=pmrem.fromEquirectangular(map);physicalScene.environment=reflection.texture;
  if(previous)previous.dispose();
 }
 window.glassRenderer={draw(s){
  const {W,H,paths,solar,lens}=s;
  if(W!==width||H!==height){width=W;height=H;renderer.setSize(W,H,false);uniforms.resolution.value.set(W,H)}
  texture.needsUpdate=true;uniforms.sun.value.set(solar.day,solar.twilight,solar.night);
  uniforms.cursor.value.set(s.focus.x/W,1-s.focus.y/H,lens);
  // A sparse set of elongated highlights samples the existing moving particles.
  // The data's strand count, velocities and activity mapping are not changed.
  for(let i=0;i<24;i++){
   const f=paths[Math.floor((i+.5)/24*paths.length)],b=f.beads[(i*7)%f.beads.length];
   const y=b.y/H,fade=Math.max(0,Math.min(1,(y-.19)*10,(.82-y)*10));
   lights[i].set(f.x/W,1-y,.25+f.depth*.75,fade*(.55+f.depth*.45));
  }
  shapeSurface(uniforms.cursor.value,W/H);
  updateReflections(solar);
  renderer.render(physicalScene,physicalCamera);
 }};
 window.dispatchEvent(new Event('glass-ready'));
} catch(error){console.warn('Glass renderer unavailable; Canvas fallback remains active.',error)}
