// Original geometry informed by observed canopy/branch shape only. User
// photographs are not texture inputs, materials, models or location data.
const PI=Math.PI,TAU=2*PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const at=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const sc=(a,f)=>a.map(x=>x*f);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a)=>sc(a,1/(Math.hypot(...a)||1));
const color=(c,f)=>((clamp((c>>16)*f,0,255)|0)<<16)|((clamp(((c>>8)&255)*f,0,255)|0)<<8)|(clamp((c&255)*f,0,255)|0);
const leaf={
 'layered':{a:0x4A6442,b:0x657B4E,c:0x819363},
 'open':{a:0x506248,b:0x627853,c:0x87936F},
 'arched':{a:0x445B39,b:0x62764B,c:0x819055}
};
export function observedTree({id,x,z,y,h,w,stretch,shape,fine,wash},sink){
 let state=852319;for(const q of id)state=Math.imul(state^q.charCodeAt(0),16777619)>>>0;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const rr=(a,b)=>mix(a,b,random());const p=leaf[shape]||leaf.layered;
 const hue=[p.a,p.a,p.b,p.b,p.c],pale=0xD5D1BC,bark=0x574C41;const tip=0x716653;
 const open=shape==='open',arch=shape==='arched';
 const K=fine?9:7, count=open?5:arch?5:6;
 const rot=rr(0,TAU),yaw=rr(-.26,.26),lx=w*rr(-.28,.31),lz=w*stretch*rr(-.25,.24),stout=h*(arch?.030:.026);
 const root=[x,y,z],stem=(t)=>[x+lx*t+t*t*w*yaw*.3,y+h*t,z+lz*t+.1*w*t*Math.sin(t*PI*1.5)];
 const split=arch?rr(.29,.36):open?rr(.35,.45):rr(.31,.45);
 const Q=(r,t)=>[Math.cos(t)*r,0,Math.sin(t)*r];
 function tube(a,b,r0,r1,base=0x584D41,n=6,rib=.0,dirt=.0){
  const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])>.85?[1,0,0]:[0,1,0])),v=norm(cross(d,u));
  const off=(a,b,T,r)=>{const v1=(1+rib*(.63*Math.sin(T*7.43)+.8*Math.cos(T*4.1)));return add(a,add(sc(u,Math.cos(T)*r*v1),sc(v,Math.sin(T)*r*v1)))};
  for(let j=0;j<n;j++){
   const t=TAU*j/n,q=TAU*(j+1)/n,f=(.78+.24*((j*17%11)/11)+.1*Math.cos(j*2.6));
   const A=off(a,b,t,r0),B=off(a,b,q,r0),C=off(b,a,q,r1),D=off(b,a,t,r1);
   if(dirt){C[1]+=.034*Math.cos(j*1.39);D[1]+=.034*Math.cos((j+1)*1.39)}
   sink.quad(A,B,C,D,color(base,f),0)
  }
 }
 function branchPath(path,r0,r1,c,n=6){
  for(let i=1,L=path.length-1;i<=L;i++){
   tube(path[i-1],path[i],mix(r0,r1,((i-1)/L)**.82),mix(r0,r1,(i/L)**.82),c,n,i<2?.035:.0)
  }
 }
 function leaflet(c,phi,L,W,tilt,col){
  const a=[Math.cos(phi),tilt,Math.sin(phi)],t=[-Math.sin(phi),rr(-.16,.21),Math.cos(phi)];
  const pt=(u,v)=>add(c,add(sc(a,L*u),sc(t,W*v)));
  const a0=pt(-.28,0),b0=pt(.02,-.51),b1=pt(.48,-.43),d1=pt(.48,.43),d0=pt(.02,.51),e=pt(.91,0),ridge=pt(.34,0);ridge[1]+=W*.126;
  sink.tri(a0,d0,ridge,col,10);sink.tri(d0,d1,ridge,col,10);sink.tri(d1,e,ridge,col,10);sink.tri(e,b1,ridge,color(col,.94),10);sink.tri(b1,b0,ridge,color(col,.94),10);sink.tri(b0,a0,ridge,color(col,.94),10);
 }
 function terminal(b,angle,r,shade,mult){
  const N=Math.round((fine?(open?12:17):(open?9:13))*mult);
  const radius=r*(open?.75:1),upper=rr(.11,.38);
  if(!open&&shade%3!==1){
   // Small irregular volumes are the densest leaf clumps, not whole-tree balls.
   for(let k=0;k<(arch?2:3);k++){const a=angle+2.223*k,off=r*(.18+.14*k),v=r*(.17+.044*k);
    sink.leafball(b[0]+Math.cos(a)*off,b[2]+Math.sin(a)*off*stretch,b[1]+(k-.4)*r*.16,v*1.38,v*1.04*stretch,v*.93,hue[(shade+k)%3],6,3);
   }
  }
  for(let j=0;j<N;j++){
   const A=angle+j*2.399963+rr(-.23,.25),d=radius*Math.sqrt((j+.49)/N),dx=Math.cos(A),dz=Math.sin(A);
   const pos=[b[0]+d*dx,b[1]+r*rr(-.25,upper),b[2]+d*dz*stretch];
   const L=w*rr(.057,.128)*(open?.85:1.18),W=L*rr(.45,.62),t=(j%4===0)?rr(-.63,.45):rr(-.29,.31);
   leaflet(pos,A+.34,L,W,t,hue[(shade+j*3)%hue.length]);
   if(fine&&j%6===0)tube(b,pos,h*.00125,h*.00042,tip,3)
  }
 }
 // Root flare, whitewash band with uneven upper edge, and an asymmetrically leaning trunk.
 const whiteH=wash?Math.min(1.13,h*rr(.082,.112)):0,n1=whiteH/h;
 if(wash){tube(root,stem(n1*.28),stout*1.39,stout*1.06,pale,K,.09);tube(stem(n1*.28),stem(n1),stout*1.06,stout*.90,pale,K,.045,.1);}
 tube(wash?stem(n1):root,stem(split*.68),wash?stout*.9:stout*1.24,stout*.77,bark,K,.059);
 tube(stem(split*.68),stem(split),stout*.77,stout*.61,bark,K,.039);
 branchPath([stem(split),stem(split+.14),stem(.72),stem(open?.89:.93)],stout*.57,stout*.071,bark,fine?7:6);
 for(let k=0;k<4;k++){
  const R=Q(stout*(1.34+rr(.0,.32)),rot+k*1.57),P=[x+R[0],y+.012,z+R[2]];
  tube(stem(.025),P,stout*.30,stout*.025,wash?0xBEB9A5:bark,4,.08)
 }
 const radial=[.81,1.02,.59,.90,.73,1.02];
 for(let j=0;j<count;j++){
  const phi=rot+j*TAU/count+rr(-.35,.33),u=Math.cos(phi),v=Math.sin(phi)*stretch,length=w*radial[j]*rr(.86,1.17)*(arch?1.16:1),birth=clamp(split+rr(-.087,.141),.23,.61);
  const start=stem(birth),s1=[start[0]+u*length*.24,y+h*(birth+.16+.046*Math.sin(j)),start[2]+v*length*.24];
  const s2=[start[0]+u*length*.56,y+h*(open?rr(.56,.73):rr(.66,.81)),start[2]+v*length*.56];
  const reach=[start[0]+u*length*.99,y+h*(open?rr(.66,.86):rr(.73,.90)),start[2]+v*length*.99];
  branchPath([start,s1,s2,reach],stout*rr(.33,.54),stout*.050,bark,fine?7:5);
  for(let k=0;k<(fine?3:2);k++){
   const t=.44+k*.23,A=phi+(k%2===0?1:-1)*rr(.28,.87), tr=at(k===0?s1:s2,reach,t),D=w*rr(.26,.50),sx=Math.cos(A),sz=Math.sin(A)*stretch;
   const inner=[tr[0]+sx*D*.42,tr[1]+h*rr(.031,.093),tr[2]+sz*D*.42];
   const end=[tr[0]+sx*D,tr[1]+h*rr(.029,.195),tr[2]+sz*D];
   branchPath([tr,inner,end],stout*.113,stout*.014,tip,fine?5:4);
   terminal(end,A,w*(open?.22:.35),j+k,fine?1.0:.833);
   terminal(inner,A+rr(-.95,.95),w*(open?.14:.24),j+2*k,fine?.72:.48);
   if(fine&&k===1){
    const phi=A+rr(-.97,.95),limb=[inner[0]+Math.cos(phi)*w*.25,inner[1]+h*rr(.05,.11),inner[2]+Math.sin(phi)*w*.25];
    tube(inner,limb,stout*.063,stout*.016,tip,4);terminal(limb,phi,w*(open?.13:.22),j,.74)
   }
  }
  terminal(reach,phi,w*(open?.19:.24),j+2,.91);
 }
 terminal(stem(.922),rot+.91,w*(open?.21:.35),3,1.1);
 return 'observed-'+shape;
}
