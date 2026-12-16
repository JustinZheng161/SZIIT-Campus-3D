// Original meshing code. Crown silhouettes and branching hierarchy use general
// ideas from Runions et al. (2007), Weber & Penn (1995) and Sapling's modeling
// concepts; neither source implementation, preset, imagery nor asset is used.
const TAU=Math.PI*2; const mix=(a,b,t)=>a+(b-a)*t;
const norm=v=>{const q=Math.hypot(...v)||1;return v.map(x=>x/q)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sum=(a,b)=>a.map((x,i)=>x+b[i]);const scale=(a,k)=>a.map(x=>x*k);const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const color=(c,k)=>((Math.min(255,(c>>16)*k)|0)<<16)|((Math.min(255,((c>>8)&255)*k)|0)<<8)|(Math.min(255,(c&255)*k)|0);
const envelope={
 umbrella:{stem:.36,top:.77,crownR:.86,taper:.54,branches:6,baseR:.027,alpha:.67,leaf:0x66894B},
 column:{stem:.42,top:.79,crownR:.52,taper:.35,branches:5,baseR:.021,alpha:.55,leaf:0x517541},
 tiered:{stem:.27,top:.76,crownR:.80,taper:.43,branches:7,baseR:.023,alpha:.37,leaf:0x769148}
};
export function treeMesh(opt,sink){
 const {id,x,z,h,w,stretch,kind,lod,y=.16}=opt;
 const style=kind==='upright'?'column':kind==='sparse'?'tiered':kind==='fork'?'umbrella':(id.length+id.charCodeAt(id.length-1))%3===0?'tiered':'umbrella',B=envelope[style];
 let seed=92429;for(const ch of id)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const random=(a,b)=>mix(a,b,rng());
 const rot=random(0,TAU),bark=0x7A6C58,base=[x,y,z], lean=random(-.21,.21)*w, leanZ=random(-.16,.16)*w*stretch;
 const sk=(k)=>[x+k*lean,y+h*k,z+k*leanZ];
 const leaves=[B.leaf,color(B.leaf,1.11),color(B.leaf,.84),color(B.leaf,.94),style==='tiered'?0x859655:color(B.leaf,1.16)];
 const choose=(a)=>a[Math.floor(rng()*a.length)];
 function tube(p,q,r,R,c,segments=6){
  const d=norm(sub(q,p)),u=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=norm(cross(d,u));
  for(let i=0;i<segments;i++){
   const a=i*TAU/segments,b=(i+1)*TAU/segments,E=t=>sum(scale(u,Math.cos(t)),scale(v,Math.sin(t))),U=E(a),V=E(b);
   sink.quad(sum(p,scale(U,r)),sum(p,scale(V,r)),sum(q,scale(V,R)),sum(q,scale(U,R)),color(c,i%3===0?.89:i%3===1?1.07:.97),0);
  }
 }
 function leaflet(p,a,len,w,c,dip){
  const vx=Math.cos(a),vz=Math.sin(a),cy=p[1];
  const A=[p[0]-vx*len*.36,cy,p[2]-vz*len*.36],B=[p[0]+vz*w*.49,cy+dip*.17,p[2]-vx*w*.49],C=[p[0]+vx*len,cy-dip,p[2]+vz*len],D=[p[0]-vz*w*.47,cy-dip*.32,p[2]+vx*w*.47],axis=[p[0]+vx*len*.22,cy+len*.087,p[2]+vz*len*.22];
  sink.tri(A,D,axis,c,10);sink.tri(D,C,axis,c,10);sink.tri(C,B,axis,color(c,.93),10);sink.tri(B,A,axis,color(c,.97),10);
 }
 function spray(p,a,r,count){
  for(let i=0;i<count;i++){
   const t=(i+.48)/count,a1=a+i*2.399963+.32*random(-1,1),step=r*Math.sqrt(t),p2=[p[0]+Math.cos(a1)*step,p[1]+random(-.26,.35)*r,p[2]+Math.sin(a1)*step*stretch];
   if(lod>=2&&i%5===0)tube(p,p2,.009,.003,bark,3);
   leaflet(p2,a1+random(-1.1,1.1),r*random(.28,.62),r*random(.19,.35),choose(leaves),r*random(-.20,.21));
  }
 }
 if(lod===0){
  tube(base,sk(B.top*.94),h*B.baseR,h*.008,bark,4);
  for(let j=0;j<2;j++){
   const a=rot+TAU*j/2,rr=w*B.crownR*.45;
   const p=[x+Math.cos(a)*rr,y+h*(B.top+.06*random(-1,1)),z+Math.sin(a)*rr*stretch];
   sink.leafball(p[0],p[2],p[1],w*random(.57,.76),w*.61*stretch,h*random(.16,.25),choose(leaves),6,3);
  }
  return style
 }
 // Each branching level thins; silhouettes use a different leader/spread per profile.
 const q0=sk(B.stem*.54),q1=sk(B.stem),q2=sk(B.top*.92),leader=style==='column'?.956:.89;
 tube(base,q0,h*B.baseR,h*B.baseR*.69,bark,8);tube(q0,q1,h*B.baseR*.69,h*B.baseR*.50,bark,7);
 tube(q1,q2,h*B.baseR*.48,h*.005,bark,7);tube(q2,sk(leader),h*.005,h*.0018,bark,5);
 for(let j=0;j<(lod===2?B.branches:4);j++){
  const a=rot+j*TAU/(lod===2?B.branches:4)+random(-.24,.27);
  const socket=style==='umbrella'?B.stem+random(-.025,.27):B.stem+random(-.065,.32);
  const taper=style==='tiered'?1.14-(j%3)*.26:random(.78,1.13);
  const reach=B.crownR*w*taper,px=Math.cos(a)*reach,pz=Math.sin(a)*reach*stretch;
  const fork=[x+lean*.54+px*.36,y+h*(B.top*.80+random(-.075,.081)),z+leanZ*.54+pz*.36];
  const tip=[x+lean*.81+px,y+h*(B.top+random(-.16,.106)-(style==='tiered'&&j%3===0?.12:0)),z+leanZ*.81+pz];
  tube(sk(socket),fork,h*random(.008,.012),h*.006,bark,6);
  tube(fork,tip,h*.006,h*.0023,bark,5);
  for(let k=0;k<(lod===2?3:2);k++){
   const start=scale(sum(fork,tip),.5),a2=a+(-1)**k*random(.46,1.38),m=w*random(.19,.36);
   const end=[tip[0]+Math.cos(a2)*m,tip[1]+h*random(-.085,.189)-(style==='tiered'&&k===1?h*.079:0),tip[2]+Math.sin(a2)*m*stretch];
   tube(k===1?fork:start,end,h*.003,h*.0008,bark,4);
   const r=w*random(.21,.40)*(style==='column'?.84:1.0);
   if(lod===2){
    if(k%2===0||style==='umbrella'){
     sink.leafball(end[0],end[2],end[1]-.14*r,r*.77,r*.66*stretch,r*.58,color(choose(leaves),.87),7,4);
     if(style==='umbrella')sink.leafball(end[0]+Math.cos(a2)*.42*r,end[2]+Math.sin(a2)*.43*r,end[1]-.55*r,r*.45,r*.42*stretch,r*.45,color(choose(leaves),.98),6,3);
    }
    spray(end,a2,r,style==='tiered'?11:15);
    spray(scale(sum(start,end),.5),a2+1.5,r*.58,6);
   }else{
    sink.leafball(end[0],end[2],end[1],r,r*stretch*.82,r*.54,choose(leaves),6,3);
    if(k%2===0)spray(end,a2,r*.96,4);
   }
  }
 }
 if(style==='column')spray(sk(.90),rot,w*.32,lod===2?28:12)
 else if(style==='umbrella')spray(sk(.81),rot,w*.45,lod===2?22:9)
 else for(let k=0;k<2;k++)spray(sk(.76+.13*k),rot+1.7*k,w*.27,lod===2?16:8);
 return style
}
