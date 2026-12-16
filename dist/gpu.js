import * as T from './three.module.min.js';
const vertex=`
attribute vec4 tone;
varying vec3 wp, nrm, col;
varying vec2 uv0;
varying float mat;
uniform float mirrored;
void main(){
  vec3 p=position;
  wp=p; col=tone.rgb; mat=tone.a*255.; nrm=normal; uv0=uv;
  if(mirrored>.5)p.y=.48-p.y;
  gl_Position=projectionMatrix * modelViewMatrix * vec4(p,1.);
}`;
const common=`
uniform float time, night, amber, mirrored;
uniform vec3 eye;
uniform vec2 vp;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){
 vec2 q=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 return mix(mix(hash(q),hash(q+vec2(1.,0.)),s.x),mix(hash(q+vec2(0.,1.)),hash(q+vec2(1.)),s.x),s.y);
}
vec3 horizon(){
 return mix(mix(vec3(.91,.949,.919),vec3(1.,.73,.541),amber),vec3(.207,.296,.437),night);
}
vec3 zenith(){return mix(mix(vec3(.296,.661,.879),vec3(.455,.484,.675),amber),vec3(.025,.054,.126),night);}
vec3 skyColor(vec3 dir){
 float f=smoothstep(-.086,.61,dir.y);
 vec3 c=mix(horizon(),zenith(),pow(f,.57));
 vec3 sun=normalize(vec3(-.79,mix(.59,.18,amber),.49));
 float l=max(0.,dot(dir,sun));
 c+=mix(vec3(1.,.88,.6),vec3(.29,.12,.07),night)*(.37*pow(l,12.)+1.01*pow(l,155.)+smoothstep(.9997,.99982,l));
 if(dir.y>.023){
 vec2 p=dir.xz/dir.y*1.66+vec2(time*.0028,0.);
 float n=noise(p*.72)*.53+noise(p*1.69)*.31+noise(p*4.27)*.11+noise(p*13.)*.05;
 c=mix(c,mix(vec3(1.,.985,.964),vec3(1.,.786,.623),amber),smoothstep(.52,.80,n)*.79*(1.-night)*smoothstep(.03,.26,dir.y));
 float star=hash(floor(dir.xz/(dir.y+.175)*294.)); c+=night*smoothstep(.9981,1.,star)*.55*smoothstep(.12,.4,dir.y);
 }
 return c;
}
`;
const fragment=common+`
uniform sampler2D lightMap2, reflected, signs, exteriorSignMap, diningSignMap;
uniform float mapSide;
varying vec3 wp,nrm,col;
varying vec2 uv0;
varying float mat;
float mask(float x,float r){
 float w=max(.001,fwidth(x)*.5);
 return mix(smoothstep(r-w,r+w,abs(fract(x)-.5)),1.-2.*r,smoothstep(.25,.95,w));
}
float shade(vec2 p, float h){
 vec2 d=vec2(.47,.28)/mapSide;
 float a=0.;
 for(int i=0;i<6;i++){
   vec4 m=texture2D(lightMap2,p+d);
   a+=smoothstep(h+.18,h+.71,m.r*85.);
   d=mat2(-.855,.81,-.81,-.855)*d;
 }
 return a/6.;
}
float occlusion(vec2 p,float h){
 vec2 d=vec2(.61,1.1)/mapSide;
 float q=0.;
 for(int i=0;i<7;i++){
    float dy=texture2D(lightMap2,p+d).g*85.-h;
    q+=smoothstep(.4,3.8,dy);
    d=mat2(-.92,.96,-.96,-.92)*d;
 }
 return q/7.;
}
void main(){
 int m=int(floor(mat+.5));
 if(mirrored>.5&&(wp.y<.32||m==4||m==19))discard;
 vec3 N=normalize(nrm);
 vec3 V=normalize(eye-wp);
 float dist=length(eye-wp);
 vec3 color=col;
 vec2 st=uv0;
 float h=wp.y;
 float sunny=0.,ao=0.,pool=0.;
 vec2 L=wp.xz/1760.+.5;
 if(max(abs(L.x-.5),abs(L.y-.5))<.491){
  vec4 lm=texture2D(lightMap2,L);pool=lm.b;
  sunny=shade(L+vec2(.79,-.49)*h/1760.,h);
  ao=occlusion(L+N.xz*.0011,h)*.35;
  ao+=(1.-smoothstep(.0,.69,h))*lm.a*.21;
 }
 float lit=0.,glazing=0.;
 if(m==1||m==2||m==6||m==7||m==11||m==12||m==13||m==14){
  vec2 block=vec2(2.44,3.93); float borderX=.42,borderY=.30;
  vec3 wall=vec3(.894,.91,.889);
  if(m==2){block=vec2(2.69,3.18);borderX=.381;borderY=.32;color=vec3(.353,.501,.565);}
  if(m==6){block=vec2(1.43,1.52);borderX=.407;borderY=.414;wall=vec3(.962,.963,.937);}
  if(m==7){
   block=vec2(1.97,2.14);borderX=.486;borderY=.477;wall=vec3(.341,.481,.597);
   float s=mod(floor(st.x/block.x)+floor(st.y/4.28),4.);
   color=mix(vec3(.25,.385,.475),vec3(.545,.704,.792),s/3.);
  }
  if(m==11){block=vec2(3.3,3.37);borderX=.37;borderY=.32;wall=col;color*=.61;}
  if(m==12){block=vec2(.57,3.88);borderX=.282;borderY=.401;wall=vec3(.76,.634,.48);color=vec3(.344,.351,.323);}
  if(m==13){block=vec2(2.12,3.51);borderX=.478;borderY=.469;wall=vec3(.306,.387,.411);}
  if(m==14){block=vec2(4.27,4.67);borderX=.128;borderY=.12;wall=col;color=vec3(.191,.312,.382);}
  vec2 gr=st/block;
  float wallmask=1.-(1.-mask(gr.x,borderX))*(1.-mask(gr.y,borderY));
  float u=hash(floor(gr)+floor(wp.y*.22)*vec2(17.,1.));
  if(m==12)u=hash(floor(st/vec2(2.4,3.93)));
  float blinds=1.-smoothstep(.17,.92,fract(gr.y));
  color*=.83+u*.3+blinds*.078;
  glazing=(1.-wallmask)*((m==13||m==7)?.66:.33);
  lit=(1.-wallmask)*smoothstep(.58,.71,u)*(.50+.48*hash(floor(gr)*.052+vec2(9.4,17.)));
  if(m==6)lit*=.8;
  color=mix(color,wall,wallmask);
  if(m==2)color*=.85+.15*fract(gr.y);
 }
 if(m==23){
  float u=hash(floor(wp.xz*.48)+vec2(floor(wp.y*.31),.75));
  color*=.89+u*.18;
  glazing=.70;
  lit=smoothstep(.86,.98,u)*.61;
 }
 if(m==3||m==9||m==10){
  float g=.935+.095*noise(wp.xz*.34)+.055*noise(wp.xz*1.3);
  color*=g;
  if(m==10)color*=.968+noise(wp.xz*.87)*.12;
 }
 if(m==8)color*=.935+.071*noise(wp.xz*.68)+.027*noise(wp.xz*7.);
 if(m==27){
  vec2 t=wp.xz*mat2(.86,-.51,.51,.86)/vec2(.72,.60);
  float line=max(mask(t.x,.478),mask(t.y,.475));
  float stain=hash(floor(t));
  color*=mix(.88+stain*.22+.055*noise(wp.xz*8.2),1.29,line*.72);
 }
 if(m==20){
   vec2 p=wp.xz;
   vec2 cells=vec2(p.x/.92,p.y/.59);
   cells.x+=.5*mod(floor(cells.y),2.);
   float grout=max(mask(cells.x,.472),mask(cells.y,.461));
   float grain=.91+.14*noise(p*1.66)+.03*hash(floor(p*43.));
   color*=mix(grain,grain*.78,grout*max(0.,N.y)*.64);
 }
 if(m==15||m==16){
  vec2 t=st/vec2(m==15?18.2:18.9,m==15?2.16:2.14);
  color=texture2D(signs,vec2(t.x,(m==15?.5:.0)+.5*t.y)).rgb;
 }
 if(m==21||m==22||m==24||m==25||m==26){
  float sx=m==24?st.x*.375:m==25?.375+st.x*.375:m==26?.75+st.x*.25:st.x;
  vec4 lettering=texture2D(exteriorSignMap,vec2(sx,(m==21?.5:.0)+.5*st.y));
  if(lettering.a<.32)discard;
  color=lettering.rgb;
 }
 if(m==28||m==29||m==30){
  vec4 words=texture2D(diningSignMap,vec2(st.x,(float(30-m)+st.y)/3.));
  if(words.a<.30)discard;
  color=words.rgb;
 }
 if(m==0&&N.y>.8)color*=.977+.034*noise(wp.xz*.73);
 vec3 sunDir=normalize(vec3(-.79,1.,.49));
 float d=max(0.,dot(N,sunDir));
 vec3 shadowColor=vec3(.536,.637,.719)+vec3(.12,.092,.071)*N.y;
 vec3 direct=vec3(.486,.418,.333)*d*(1.-sunny);
 vec3 illumination=(shadowColor+direct)*(1.-ao);
 vec3 daylight=color*illumination;
 daylight=mix(daylight,daylight*vec3(1.,.854,.836)+vec3(.17,.036,.0)*d*(1.-sunny),amber);
 vec3 nightlight=color*vec3(.196,.31,.493)*(1.-.62*ao)*(.86+.14*N.y)+vec3(.026,.032,.067);
 vec3 glow=vec3(1.,.765,.434);
 nightlight+=glow*pool*max(0.,1.-h*.1)*.59;
 vec3 base=mix(daylight,nightlight,night);
 vec3 refl=reflect(-V,N);
 if(glazing>.001){
  vec3 glassSky=mix(vec3(.288,.491,.594),horizon(),.45+.43*refl.y);
  base=mix(base,glassSky,glazing*(.47+.1*refl.y)*(1.-night*.81));
 }
 if(m==5)lit=1.;
 if(m==15||m==16||m==21||m==22||m==24||m==25||m==26||m==28||m==29||m==30)base+=night*color*.485;
 base+=glow*lit*(night*.885+amber*.31);
 if(m==4||m==19){
   vec2 rp=wp.xz;
   vec2 ripple=vec2(noise(rp*.30+time*.028),noise(rp*.87-time*.12))-.5;
   vec2 screen=gl_FragCoord.xy/vp;
   vec3 reflection=texture2D(reflected,clamp(screen+vec2(ripple.x*(m==19?.00075:.0042),ripple.y*(m==19?.0028:.012)),.001,.999)).rgb;
   vec3 water=m==19?mix(vec3(.121,.165,.154),vec3(.026,.054,.062),night):mix(vec3(.287,.389,.287),vec3(.036,.120,.157),night);
   water*=.91+.10*noise(rp*.145)-sunny*.26;
   base=mix(water,reflection,(m==19?.69:.18)+(m==19?.27:.61)*pow(1.-max(0.,abs(V.y)),2.));
   base+=(m==19?.22:.63)*vec3(.065,.082,.092)*(noise(vec2(rp.x*.62,rp.y*3.7)+time*.29)-.37);
   base+=glow*(m==19?.13:.11)*smoothstep(.82,.93,noise(vec2(rp.x*.81,rp.y*3.97)+time*.35));
 }
 float fog=1.-exp(-.00000052*max(0.,dist-560.)*max(0.,dist-560.));
 if(m==18)fog=max(.28,fog);
 vec3 haze=mix(horizon(),zenith(),.13);
 base=mix(base,haze,min(.94,fog)*.85);
 base+=.007*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(base,1.);
}
`;
const skyV=`varying vec2 xy; void main(){xy=position.xy; gl_Position=vec4(position.xy,1.,1.);}`;
const skyF=common+`
uniform mat4 inv;
varying vec2 xy;
void main(){
 vec4 p=inv*vec4(xy,1.,1.);
 vec3 ray=normalize(p.xyz/p.w-eye);
 if(mirrored>.5)ray.y*=-1.;
 vec3 c=skyColor(ray);
 gl_FragColor=vec4(c,1.);
}`;
export function makeGPU(canvas,gl,model,baked,gates,exteriorSigns,diningSigns,lowPower=false){
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.autoClear=false;
 renderer.debug.onShaderError=(gl,program,v,f)=>{throw Error([gl.getShaderInfoLog(v),gl.getShaderInfoLog(f),gl.getProgramInfoLog(program)].join(' '))};
 const map=new T.DataTexture(baked.data,baked.size,baked.size,T.RGBAFormat,T.UnsignedByteType);
 map.needsUpdate=true;map.magFilter=map.minFilter=T.LinearFilter;
 const signs=new T.CanvasTexture(gates);signs.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const archiveSigns=new T.CanvasTexture(exteriorSigns);
 const cafSigns=new T.CanvasTexture(diningSigns);
 const target=new T.WebGLRenderTarget(700,460,{depthBuffer:true,stencilBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter});
 const vars={vp:{value:new T.Vector2(1,1)},inv:{value:new T.Matrix4()},eye:{value:new T.Vector3()},night:{value:0},time:{value:0},amber:{value:0},mirrored:{value:0},lightMap2:{value:map},mapSide:{value:baked.size},reflected:{value:null},signs:{value:signs},exteriorSignMap:{value:archiveSigns},diningSignMap:{value:cafSigns}};
 const world=new T.Scene(),sky=new T.Scene(),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(model.positions,3));
 geometry.setAttribute('normal',new T.BufferAttribute(model.normals,3,true));
 geometry.setAttribute('tone',new T.BufferAttribute(model.colors,4,true));
 geometry.setAttribute('uv',new T.BufferAttribute(model.uvs,2));
 geometry.setIndex(new T.BufferAttribute(model.indices,1));
 const mat=new T.ShaderMaterial({uniforms:vars,vertexShader:vertex,fragmentShader:lowPower?fragment.replace('i<6','i<3').replace('a/6.','a/3.').replace('i<7','i<3').replace('q/7.','q/3.'):fragment,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,mat);mesh.frustumCulled=false;world.add(mesh);
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:vars,vertexShader:skyV,fragmentShader:skyF,depthWrite:false,depthTest:false}));
 backdrop.frustumCulled=false;sky.add(backdrop);
 const glowGeo=new T.BufferGeometry();
 glowGeo.setAttribute('position',new T.Float32BufferAttribute(model.lamps.flatMap(([x,y,z])=>[x,y,z]),3));
 glowGeo.setAttribute('level',new T.Float32BufferAttribute(model.lamps.map(q=>q[3]),1));
 const lights=new T.Points(glowGeo,new T.ShaderMaterial({uniforms:vars,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute float level;uniform vec2 vp;uniform float mirrored;void main(){vec3 p=position;if(mirrored>.5)p.y=.48-p.y;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(vp.y*level*5./-v.z,3.,100.);}`,
 fragmentShader:`uniform float night,amber;void main(){float r=2.*length(gl_PointCoord-.5);float l=pow(max(0.,1.-r),3.);gl_FragColor=vec4(1.,.72,.35,(night+.39*amber)*l*.82);}`}));
 world.add(lights);
 let prev='',t0=-100;
 return {
  type:'WebGL 2',resize(w,h){renderer.setSize(w,h,false);vars.vp.value.set(w,h);target.setSize(Math.min(1024,Math.ceil(w*(lowPower?.32:.53))),Math.min(768,Math.ceil(h*(lowPower?.32:.53))));prev=''},
  render(cam,time,night,amber){
   vars.time.value=time;vars.night.value=night;vars.amber.value=amber;
   vars.eye.value.copy(cam.position);
   vars.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
   const key=cam.matrixWorld.elements.map(a=>a.toFixed(4)).join(',')+':'+night.toFixed(3)+':'+amber.toFixed(3);
   if(key!==prev||time-t0>2){
    vars.mirrored.value=1;vars.reflected.value=null;renderer.setRenderTarget(target);renderer.clear();renderer.render(sky,cam);renderer.render(world,cam);
    vars.mirrored.value=0;vars.reflected.value=target.texture;renderer.setRenderTarget(null);prev=key;t0=time
   }
   renderer.clear();renderer.render(sky,cam);renderer.render(world,cam)
  }
 }
}
