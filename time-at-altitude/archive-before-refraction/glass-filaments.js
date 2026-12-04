import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
// Tapered optical filaments with transmissive bodies and elongated luminous cores.
try {
 const host=document.getElementById('experience');
 const renderer=new T.WebGLRenderer({alpha:false,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 const output=renderer.domElement;output.id='glass-output';output.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';host.appendChild(output);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,100);camera.position.z=17;
 const source=document.getElementById('fibers'),background=new T.CanvasTexture(source);background.colorSpace=T.SRGBColorSpace;scene.background=background;
 const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const g=envCanvas.getContext('2d');
 const envTexture=new T.CanvasTexture(envCanvas);envTexture.mapping=T.EquirectangularReflectionMapping;envTexture.colorSpace=T.SRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer);let envTarget,lastLight='',lastPaths=null,width=0,height=0;
 const profile=document.createElement('canvas');profile.width=32;profile.height=256;
 const pg=profile.getContext('2d'),gradient=pg.createLinearGradient(0,0,0,256);
 gradient.addColorStop(0,'#000');gradient.addColorStop(.25,'#111');gradient.addColorStop(.64,'#fff');gradient.addColorStop(.78,'#777');gradient.addColorStop(1,'#000');pg.fillStyle=gradient;pg.fillRect(0,0,32,256);
 const coreTexture=new T.CanvasTexture(profile);
 function filamentGeometry(){return new T.CylinderGeometry(1,1,1,8,36,true)}
 const materials=Array.from({length:4},(_,i)=>new T.MeshPhysicalMaterial({color:'#ffffff',metalness:0,roughness:.045+i*.012,transmission:1,thickness:1.6+i*.3,ior:1.46,dispersion:.045,clearcoat:1,clearcoatRoughness:.025,envMapIntensity:2.2,emissive:'#e3efff',emissiveMap:coreTexture,emissiveIntensity:.7,side:T.DoubleSide}));
 const filaments=[];
 function environment(s){
  const key=[Math.round(s.day*16),Math.round(s.twilight*16),Math.round(s.delta/8)].join(':');if(key===lastLight)return;lastLight=key;
  const cold=new T.Color('#142e63'),warm=new T.Color('#bd3b6c'),white=new T.Color('#c4e3ff');
  cold.lerp(new T.Color('#9bcbe8'),s.day);cold.lerp(warm,s.twilight*.75);white.lerp(new T.Color('#ffdfa6'),s.twilight);
  g.fillStyle='#080d1b';g.fillRect(0,0,1024,512);
  for(let i=0;i<8;i++){const x=((i*149+80+s.delta*1.2)%1024+1024)%1024,grad=g.createLinearGradient(x-75,0,x+75,0);grad.addColorStop(0,'transparent');grad.addColorStop(.3,'#'+cold.getHexString());grad.addColorStop(.48,'#'+white.getHexString());grad.addColorStop(.54,'#'+white.getHexString());grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-75,20,150,480)}
  envTexture.needsUpdate=true;const old=envTarget;envTarget=pmrem.fromEquirectangular(envTexture);scene.environment=envTarget.texture;if(old)old.dispose();
 }
 window.glassRenderer={draw(state){
  const {W,H,paths,solar,weight,point,lens}=state;
  if(W!==width||H!==height){width=W;height=H;renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()}
  if(lastPaths!==paths){for(const d of filaments){scene.remove(d.mesh);d.mesh.geometry.dispose();}filaments.length=0;
   for(const f of paths){if(f.index%5!==0)continue;for(let j=0;j<f.beads.length;j+=12){const b=f.beads[j],mesh=new T.Mesh(filamentGeometry(),materials[f.index%4]);scene.add(mesh);filaments.push({mesh,f,b,j})}}lastPaths=paths;
  }
  environment(solar);background.needsUpdate=true;
  const worldH=2*Math.tan(T.MathUtils.degToRad(19))*17,unit=worldH/H;
  for(const mat of materials){mat.emissive.set(solar.twilight>.25?'#ffe4ba':'#c9e6ff');mat.emissiveIntensity=.45+solar.twilight*.7+solar.day*.25;}
  for(const d of filaments){
   const {mesh,f,b}=d;
   const radius=.65+f.width*.8+b.size*.85;
   const length=H*(.28+f.depth*.32)+b.size*65;
   const positions=mesh.geometry.attributes.position;
   // Long pointed tails instead of rounded capsule ends. Bending is local to the lens.
   for(let ring=0;ring<=36;ring++){
    const t=ring/36,y=b.y+(t-.64)*length;
    const w=weight(f.x,y)*lens,p=point(f,y,lens);
    const curve=Math.sin(y/H*4+f.phase)*9;
    const taper=Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.6);
    const fade=Math.max(0,Math.min(1,(y-H*.19)/45,(state.horizon(p.x)-y)/45));
    const r=radius*taper*fade*(1+w*2.8);
    for(let side=0;side<=8;side++){
     const angle=side/8*Math.PI*2,index=ring*9+side;
     positions.setXYZ(index,(p.x+curve+Math.cos(angle)*r-W/2)*unit,(H/2-y)*unit,Math.sin(angle)*r*unit*1.4);
    }
   }
   positions.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.frustumCulled=false;
  }
  renderer.render(scene,camera);
 }};
 window.dispatchEvent(new Event('glass-ready'));
} catch(error){console.warn('Glass renderer unavailable; Canvas fallback remains active.',error)}
