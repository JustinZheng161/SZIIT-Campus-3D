// Original geometry, visually referenced to the school's published 体育馆室内 photograph.
// The coordinates below are compositional, not measurements or a plan.
import * as T from './three.module.min.js';
const pi=Math.PI, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const venueColors={wall:0x646971,front:0x7a8189,roof:0x253238,truss:0x48606a,rail:0x7f858c,floor:0x8e9eb3,green:0x46946a,line:0xd9ead6,seat:0xc1b8a7};
export const gymViews=[
 {name:'全场',icon:'aerial',p:[0,8.1,37.7],t:[0,4.65,-10],text:'蓝灰地坪上分列两组球场，阶梯看台沿两侧展开。'},
 {name:'场边',icon:'track',p:[-14.5,2.1,21.1],t:[1.3,4.3,-11.7],text:'球网、白色场线与地面标识均依照公开视角重建。'},
 {name:'看台',icon:'home',p:[19.5,7.6,16.8],t:[-3,4.9,-8],text:'台阶、座椅和钢栏杆构成错落的观赛区。'},
 {name:'屋架',icon:'plan',p:[1.4,7.7,30.5],t:[0,14.3,-7.6],text:'近看球场上方的深色钢网架与成排灯具。'}
];
const gymFragment=`
varying vec3 wp,nr,c;
varying float glow;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
void main(){
 vec3 n=normalize(nr),v=normalize(cameraPosition-wp);
 float well=exp(-pow(wp.x/23.,4.))*exp(-pow(wp.z/42.,4.));
 float top=pow(max(0.,n.y),.8);
 float illum=.715+well*.26+top*.064;
 illum+=(.054*dot(n,normalize(vec3(-.6,.8,.2))));
 float shadow=smoothstep(15.8,22.,abs(wp.x))*(1.-smoothstep(0.,5.,wp.y));
 illum*=1.-shadow*.27;
 float strip=exp(-abs(abs(wp.x)-8.5)*.08);
 float gloss=max(0.,dot(reflect(-v,n),normalize(vec3(0.,.94,-.38))));
 vec3 col=c*illum*(.99+.021*hash(floor(wp.xz*132.)+wp.y))+.027*top*strip*gloss;
 col=mix(col,c,glow);
 gl_FragColor=vec4(col,1.);
}`;
function makeScene(){
 const scene=new T.Scene(), p=[], n=[], c=[], g=[], glows=[];
 scene.background=new T.Color('#19262c');
 let seed=532918;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255];
 const cube=new T.BoxGeometry(1,1,1),vertices=cube.attributes.position.array,normals=cube.attributes.normal.array,ids=cube.index.array;
 const quat=new T.Quaternion(),vx=new T.Vector3(),vn=new T.Vector3(),axis=new T.Vector3(1,0,0);
 function box(x,y,z,w,h,d,col,rot=null,lit=0){
  const color=rgb(col);
  for(const i of ids){const j=i*3;
   vx.set(vertices[j]*w,vertices[j+1]*h,vertices[j+2]*d);
   vn.set(normals[j],normals[j+1],normals[j+2]);
   if(rot){vx.applyQuaternion(rot);vn.applyQuaternion(rot)}
   p.push(vx.x+x,vx.y+y,vx.z+z); n.push(vn.x,vn.y,vn.z); c.push(...color);g.push(lit)
  }
 }
 function beam(a,b,w,col,h=w){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
  if(!len)return;quat.setFromUnitVectors(axis,new T.Vector3(dx/len,dy/len,dz/len));
  box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,len,h,w,col,quat)
 }
 const floor=(x,z,w,d,k,y=.011)=>box(x,y-.006,z,w,.012,d,k);
 const line=(a,b,k,w=.045)=>beam([a[0],.034,a[1]],[b[0],.034,b[1]],w,k,.012);
 const C=venueColors;
 box(0,-.31,0,49,.6,84,C.floor);box(0,18.12,0,49,.7,84,C.roof);
 for(const s of [-1,1]){box(s*24.1,9,0,.52,18,84,C.wall);box(0,9,s*41.65,48,.35+18,.52,C.wall);}
 // Perforated rear fascia and a muted scoreboard instead of temporary event graphics.
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)for(let i=0;i<46;i++){
   const x=(i-22.5)*.97,y=8+j*1.05+(i%2)*.06;
   if(s<0&&Math.abs(x)<5.9&&y>9.6)continue;
   if((i*13+j*7)%10<3)continue;
   box(x,y,s*41.34,.39,.37,.017,0x363f46);
  }
  box(0,5.6,s*41.14,46,.18,1.1,0xA6A9AD);
 }
 box(0,12.05,-41.20,9.8,4.7,.19,0xA4A7AC);
 box(0,12.05,-41.08,9.26,4.2,.1,0x3E484C);
 for(const x of [-13.1,0,13.1]){
  box(x,6.78,-41.18,2.89,2.25,.28,0x8D9EA0);
  for(let j=-1;j<2;j++)box(x+j*.94,6.78,-41.01,.045,2.19,.027,0x6D7878);
  box(x,8.05,-40.98,.20,.07,.05,0x71B39B,null,.64);
 }
 box(0,2.2,-41.28,43,4.55,.12,0x6C727C);
 // Four court rows in two banks. Nets are modeled, not painted on the floor.
 for(let j=0;j<4;j++) for(const s of [-1,1]){
  const x=s*8.52,z=18.5-j*10.5,w=13.3,d=6.05,k=j===3&&s<0?0x4275A2:C.green;
  floor(x,z,w+1.12,d+1.26,k);
  const X=x-w/2,Z=z-d/2;
  for(const t of [-1,1]){
   line([X,z+t*d/2],[X+w,z+t*d/2],C.line);
   line([X,z+t*(d/2-.43)],[X+w,z+t*(d/2-.43)],C.line,.032);
   line([x+t*w/2,Z],[x+t*w/2,Z+d],C.line);
   line([x+t*(w/2-.72),Z],[x+t*(w/2-.72),Z+d],C.line,.032);
   line([x+t*1.98,Z],[x+t*1.98,Z+d],C.line);
   line([x+t*1.98,z],[x+t*w/2,z],C.line);
   const q=z+t*(d/2+.10);
   box(x,.045,q,.43,.16,.51,0xC89B33);box(x,.845,q,.059,1.64,.058,0xE6B342);
  }
  for(let k=0;k<5;k++)box(x,.8+k*.18,z,.006,.009,d+.14,0x667774);
  for(let k=0;k<39;k++)box(x,1.16,z-d/2+k*d/38,.008,.77,.009,0x627771);
  box(x,1.59,z,.032,.037,d+.20,0xC5C5A7);
 }
 // Concrete stands and upper tiers, with grouped ceramic-grey seats and one maroon seating block.
 for(const s of [-1,1]){
  box(s*19.98,1.02,0,8.06,2.12,81.7,0x687077);
  box(s*15.83,2.19,0,.39,.31,80.25,0xB1B3B9);
  box(s*15.70,1.12,0,.12,.26,79.3,0x4F555F);
  for(let k=0;k<12;k++){
   const upper=k>=8,i=upper?k-8:k;
   const x=s*((upper?21.54:16.30)+i*(upper?.62:.65)),y=(upper?6.14:2.37)+i*.38;
   box(x,y-.18,0,upper?.624:.657,.38,81.6,upper?0x888B90:0x9B9D9F);
   box(x+s*.325,(y+.11)/2,0,.054,y+.11,81.6,0x858A8C);
   for(let j=0;j<108;j++){
    if(j%27<3||j===107)continue;
    const z=(j-53.5)*.733;
    const wine=s>0&&!upper&&z>12.7;
    const jitter=rand();
    const color=wine?(jitter<.7?0x873C4C:0xA54B58):(jitter<.25?0xAEA596:jitter>.85?0xC9C4B8:C.seat);
    box(x-s*.09,y+.09,z,.39,.067,.52,color);
    box(x+s*.125,y+.27,z,.091,.415,.52,color);
   }
   if(!upper)for(let z of [-39.1,-19.8,.04,19.83,39.5]){
    box(x-s*.11,y+.026,z,.25,.049,1.49,0xB8B8B1);
    if(i<7){beam([x,y+.94,z-.67],[x+s*.66,y+1.31,z-.67],.039,C.rail);
     box(x,y+.47,z-.67,.049,.92,.049,C.rail);}
   }
  }
  box(s*21.33,5.46,0,1.59,.28,81.6,0xB3B4B6);
  for(let z=-40;z<=40;z+=2.2){
   box(s*15.81,2.72,z,.047,.78,.047,C.rail);
   box(s*20.68,5.94,z,.051,.85,.052,C.rail);
  }
  box(s*15.81,3.08,0,.055,.049,80.87,C.rail);
  box(s*20.68,6.32,0,.055,.055,81.20,C.rail);
  for(let z=-38;z<40;z+=9)
   box(s*23.81,10.42,z,.02,.51,1.6,0x41494F);
 }
 // Dark lattice roof. The large lines span the hall; the secondary open web remains legible.
 for(let j=0;j<10;j++){
  const z=-39.7+j*8.79;
  const chordTop=17.05,chordLow=15.18;
  beam([-23.8,chordTop,z],[23.8,chordTop,z],.18,C.truss);
  beam([-23.8,chordLow,z],[23.8,chordLow,z],.29,C.truss,.21);
  for(let i=0;i<14;i++){
   let x=-23.8+i*3.4;
   beam([x,chordLow,z],[x+3.4,chordTop,z],.058,0x42545D);
   beam([x,chordTop,z],[x,chordLow,z],.092,0x4A5D66);
  }
  if(j<1||j>8||j%2===0)continue;
  for(let i=0;i<18;i++){
   const x=(i-8.5)*2.45;
   box(x,14.94,z+.034,.415,.27,.338,0x5B646B);
   box(x,14.803,z+.034,.385,.014,.325,0xFFFBED,null,1);
   glows.push(x,14.72,z+.034);
  }
 }
 for(let j=0;j<13;j++){
  const x=-22.7+j*3.78;
  beam([x,16.77,-40.9],[x,16.77,40.9],.102,C.truss);
  if(j%2===0){
   beam([x,15.38,-40.9],[x,15.38,40.9],.102,0x49616B);
   for(let z=-39.5;z<38;z+=4.1)
    beam([x,15.38,z],[x,16.77,z+4.1],.062,0x48565F);
  }
 }
 cube.dispose();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('shade',new T.Float32BufferAttribute(c,3));geo.setAttribute('power',new T.Float32BufferAttribute(g,1));
 scene.add(new T.Mesh(geo,new T.ShaderMaterial({vertexShader:`
 attribute vec3 shade;attribute float power;varying vec3 wp,nr,c;varying float glow;
 void main(){wp=position;nr=normal;c=shade;glow=power;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:gymFragment})));
 const lights=new T.BufferGeometry();
 lights.setAttribute('position',new T.Float32BufferAttribute(glows,3));
 const viewport={value:1};
 scene.add(new T.Points(lights,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{viewport},vertexShader:`
 uniform float viewport;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(viewport*1.33/-p.z,2.,68.);}`,
 fragmentShader:`void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.94,.80,pow(max(0.,1.-r),2.9)*.71);}`})));
 return {scene,viewport}
}
export function createGym(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
 if(!gl)throw new Error('当前设备未启用 WebGL 2，室内场景暂不可用。');
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,preserveDrawingBuffer:true});
 renderer.debug.onShaderError=(ctx,p,v,f)=>{throw Error([ctx.getShaderInfoLog(v),ctx.getShaderInfoLog(f),ctx.getProgramInfoLog(p)].join(' '))};
 const {scene,viewport}=makeScene();
 const cam=new T.PerspectiveCamera(50,1,.13,140), eye=new T.Vector3(),dir=new T.Vector3(), q=new T.Vector2();
 const keys=new Map();let view=0,ratio=1,pitch=0,yaw=0,dolly=0,animated=false,v0=null,v1=null,t0=0,pending=0;
 const preferReduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const render=now=>{
  pending=0;
  const v=gymViews[view],fov=clamp(49+Math.max(0,1.26-ratio)*45,49,82);
  cam.fov=clamp(fov-dolly,34,91);cam.updateProjectionMatrix();
  let p=v.p.slice(), t=v.t.slice();
  if(v0&&v1){let f=clamp((now-t0)/(preferReduce?1:530),0,1);
   f=f*f*(3-2*f);p=p.map((_,i)=>v0.p[i]*(1-f)+v1.p[i]*f);t=t.map((_,i)=>v0.t[i]*(1-f)+v1.t[i]*f);
   if(f>=1)v0=v1=null;
  }
  eye.set(...p);dir.set(...t).sub(eye).normalize();
  const a=Math.atan2(dir.x,-dir.z)+yaw,b=clamp(Math.asin(dir.y)+pitch,-1.22,1.22);
  cam.position.copy(eye);cam.lookAt(eye.x+Math.sin(a)*Math.cos(b),eye.y+Math.sin(b),eye.z-Math.cos(a)*Math.cos(b));
  renderer.render(scene,cam);
  if(v0&&animated)draw()
 };
 function draw(){if(!pending)pending=requestAnimationFrame(render)}
 function resize(){
  if(canvas.hidden)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,1.75,Math.sqrt(2300000/(w*h)));ratio=w/h;
  cam.aspect=ratio;renderer.setSize(Math.floor(w*d),Math.floor(h*d),false);
  viewport.value=renderer.getSize(q).y;draw()
 }
 const go=(i,transition=true)=>{
  const last=gymViews[view];
  view=i;yaw=pitch=dolly=0;v0=transition?last:null;v1=transition?gymViews[i]:null;t0=performance.now();animated=transition;draw()
 };
 const zoom=(s)=>{dolly=clamp(dolly+s,-14,30);draw()};
 const look=(x,y)=>{yaw=clamp(yaw+x,-1.09,1.09);pitch=clamp(pitch+y,-.84,.84);draw()};
 const pair=()=>{const [a,b]=Array.from(keys.values());return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))]};
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;v0=v1=null;keys.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  const old=keys.get(e.pointerId);if(!old)return;const pre=keys.size>1?pair():null;
  keys.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pre){const value=pair();zoom(Math.log(value[2]/pre[2])*29);look((pre[0]-value[0])*.0049,(value[1]-pre[1])*.004)}
  else look((old.x-e.clientX)*.0049,(e.clientY-old.y)*.004)
 });
 for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,ev=>keys.delete(ev.pointerId));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*(-.047),-8,8))},{passive:false});
 canvas.addEventListener('dblclick',()=>zoom(7));
 return {go,look,zoom,resize,snapshot(){render(performance.now());return canvas},finish(){v0=v1=null;keys.clear();if(pending)cancelAnimationFrame(pending);pending=0}}
}
