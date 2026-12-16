import {ShapeUtils,Vector2} from './three.module.min.js';
import {inside,pointToSegment} from './layout.js';
// Publicly observable facades. Original geometry derived from photo features;
// the pixel source and readable people/posters are not published.
export const courtView={x:38.6438,y:5.2199,z:211.9817,a:1.42740,b:.06171,d:53,title:'学思广场 · 两栋相望',text:'左侧是学思楼3栋的深红挑空，右侧是学思楼2栋的三层窗带和底层柱廊，远处是致远楼。'};
const pale=0xDDE2E1,white=0xE3E8E6,shadow=0x3F565E,glass=0x507287,red=0x89473E;
export function courtyardEdge({o,j,len,face,quad,P,pole,clockwise}){
 const block2=o.id==='220989367',block3=o.id==='220989371';
 const tower=o.id==='220989369',gy=o.id==='1136229446',library=o.id==='1157133676';
 if(!(block2&&j===7||block3&&j===3||tower&&(j===1||j===2)||gy&&(j===4||j===5)||library&&j===3))return false;
 const H=o.h;
 const f=(y,t,c,m=0,w=0,u=0,v=1)=>{if(t-y>.02&&v-u>.0001)face(y,t-y,c,m,w,u,v)};
 const frame=(u,v,y,t,near,far,c1,c2=c1)=>{
  quad(P(u,y,near),P(u,y,far),P(u,t,far),P(u,t,near),c1,20,len*(v-u),t-y);
  quad(P(v,y,far),P(v,y,near),P(v,t,near),P(v,t,far),c2,20,len*(v-u),t-y);
  quad(P(u,t,far),P(v,t,far),P(v,t,near),P(u,t,near),c1,20,len*(v-u),Math.abs(near-far))
 };
 const planarWindow=(u,v,y,t,parts,strips)=>{
  const d=.044;
  f(y-.08,t+.08,0x748184,20,.015,u-.003,v+.003);
  f(y,t,glass,23,d,u,v);
  for(let k=1;k<parts;k++){
   const q=u+(v-u)*k/parts;
   f(y,t,0x69838D,0,d+.023,q-.023/len,q+.023/len);
  }
  if(!strips){
   f(y+(t-y)*.49,y+(t-y)*.49+.038,0x86929A,0,d+.03,u,v);
  }else for(const [m,n] of strips){
   const a=u+(v-u)*m,b=u+(v-u)*n;
   f(y,t,0x4A5A60,0,.082,a,b);
   for(let k=1;k<=7;k++){
    const h=y+(t-y)*k/8;
    f(h,h+.035,0x9BA6A7,0,.109,a,b);
   }
  }
  f(y-.07,y-.011,0xCBD1D1,20,.082,u-.003,v+.003);
 };
 const pillar=(t,y,height,width,d=.02)=>{
  const r=width*.5/len;
  f(y,y+height,white,20,d,Math.max(0,t-r),Math.min(1,t+r));
  frame(Math.max(0,t-r),Math.min(1,t+r),y,y+height,d,d-.44,0xB2BCBA);
 };
 const recess=(u,v,y,t,d=.77,back=shadow)=>{
  f(y,t,back,0,-d,u,v);
  frame(u,v,y,t,.018,-d,back===red?0x542D2D:0x9BABA9,back===red?0xA96149:0xBBC4C0);
  quad(P(u,y,.018),P(v,y,.018),P(v,y,-d),P(u,y,-d),0x7A8585,20,len*(v-u),d);
 };
 const label=(u,v,y,h,m)=>{
   if(clockwise)[u,v]=[v,u];
   quad(P(u,y,.117),P(v,y,.117),P(v,y+h,.117),P(u,y+h,.117),white,m);
 };
 if(block3&&j===3){
  // Position fractions along the named facade are visually aligned to the
  // two foremost roof corners, not taken from a construction plan.
  const slot=[.308,.543];
  f(.14,H,pale,20,0,0,slot[0]);f(.14,H,pale,20,0,slot[1],1);
  f(13.75,H,white,20,0,slot[0],slot[1]);
  recess(slot[0],slot[1],4.24,13.75,1.38,red);
  recess(slot[0],.98,.17,4.24,1.20);
  f(4.11,4.25,0xC8D1CB,20,.165,.305,.989);
  for(const t of [.353,.576,.70,.84,.965])pillar(t,.19,3.73,.57,.08);
  f(4.24,4.54,0xCBD2CB,20,.113,.547,1);
  planarWindow(.037,.259,10.93,13.29,5,[[0,.19]]);
  planarWindow(.035,.262,6.49,8.80,5,[[0,.19]]);
  planarWindow(.036,.26,2.06,4.22,5,[[0,.19]]);
  planarWindow(.582,.96,10.76,12.88,10,[[.39,.60]]);
  planarWindow(.582,.96,6.49,8.64,10,[[.39,.60]]);
  label(.042,.309,13.89,1.57,25);
  return true;
 }
 if(block2&&j===7){
  const intervals=[[.338,.440,'gap'],[.440,.653,'ribbon'],[.653,.707,'louver'],[.707,.939,'ribbon']];
  f(.14,H,pale,20,0,0,.337);
  f(.14,4.25,pale,20,0,.944,1);
  recess(.337,.944,.16,4.20,1.17);
  for(const t of [.35,.638,.934])pillar(t,.16,4.04,.57,.07);
  for(const y of [4.15,8.29,12.46]){
   f(y,y+.62,pale,20,0,.337,1);f(y+2.89,y+4.15,pale,20,0,.337,1);
   for(const [a,b,s] of intervals){
    if(s==='gap'){recess(a+.004,b-.003,y+.61,y+2.93,.69);f(y+.68,y+.74,0x728183,0,.058,a+.012,b-.01);continue}
    planarWindow(a+.007,b-.009,y+.71,y+2.84,s==='louver'?1:Math.max(4,Math.round((b-a)*len/1.44)),s==='louver'?[[0,1]]:null);
   }
   for(const u of [.442,.653,.708,.940])f(y+.60,y+2.94,pale,20,0,u-.009,u+.009);
  }
  f(15.42,H,white,20,0,.337,1);
  label(.048,.318,14.26,1.47,24);
  return true;
 }
 if(library){
  // The gate-axis photo shows a solid white end pier. The longitudinal
  // glass-face bands on the other sides are unchanged.
  f(.14,H,0xE8E7DF,20,0);
  for(const y of [3.1,7.35,11.75,16.28])f(y,y+.018,0xBFC5BE,0,.018);
  label(.706,.784,H-6.35,4.23,26);
  return true;
 }
 if(gy){
  // Most of this large hall exterior is a neutral perforated screen,
  // behind which is an opaque backing plane, not a model of the interior.
  const L=2.76, shade=0x9DAEB2;
  f(.14,L,0xA8B0AA,20,0);f(L,H,0xC9CED0,20,0);
  const M=Math.max(9,Math.round(len/1.56)),step=.965/M, rows=7;
  for(let n=0;n<rows;n++)for(let k=0;k<M;k++){
   const u=.016+step*k,y=L+(H-L)*(n+.30)/rows,h=(H-L)*.28/rows;
   const w=step*(k>Math.floor(M*.65)?.53:.42);
   f(y,y+h,shade,0,.035,u+.14*step,u+.14*step+w);
  }
  f(L-.12,L+.12,0xACB8BA,20,.124);
  f(H-.18,H,0xD3D8D5,20,.113);
  return true;
 }
 if(tower){
  const isPunched=j===2; // checked by adjoining corners from the plaza
  f(.14,H,isPunched?0xECEEE8:0xDEE1DF,20,0);
  const cols=isPunched?8:Math.max(20,Math.min(33,Math.round(len/.98)));
  const rows=isPunched?12:27;
  const a=.04,b=.96, step=(b-a)/cols,base=8.8,h=(H-base-.5)/rows;
  recess(.045,.96,.20,8.67,1.06,0x40616C);
  const np=10;for(let k=0;k<=np;k++)pillar(.032+k*.936/np,.19,8.43,.40,.08);
  for(let i=0;i<rows;i++)for(let k=0;k<cols;k++){
   const y=base+i*h,u=a+k*step;
   if(isPunched){
    if(i>=4&&i<=6&&k>=2&&k<=5)continue;
    const w=step*.38,v=u+step*.49;
    f(y+h*.35,y+h*.61,0x526978,23,.040,v-w/2,v+w/2);
   }else{
    f(y+.115,y+h-.12,glass,23,.062,u+.062*step,u+.948*step);
    if(k%4===0)f(y+.11,y+h-.105,0xB5C5CA,0,.095,u+.01*step,u+.072*step);
   }
  }
  if(isPunched){
   recess(.286,.687,base+4*h,base+7*h,.69,0x365765);
   for(let j=1;j<=13;j++){
    const u=.286+j*.401/14;f(base+4*h+.12,base+7*h-.09,0x76929C,0,-.56,u-.02/len,u+.02/len);
   }
   for(let j=1;j<=4;j++)f(base+4*h+j*.55,base+4*h+j*.55+.095,0x76929C,0,-.54,.288,.686);
  }
  return true;
 }
}
export function gymOuterRoof(p,h,tri){
 // Low perimeter slope joins a broad interior roof deck. The roof mesh
 // uses paired inset and outer polygons, with no new off-footprint wing.
 const c=[-40,438], edge=p.map(([x,z])=>[x,h,z]);
 const inset=p.map(([x,z],i)=>[c[0]+(x-c[0])*.72,h+2.44+(i%3)*.13,c[1]+(z-c[1])*.58]);
 const R=[c[0],h+2.88,c[1]],tones=[0xA4B0B3,0xB8C0C0,0xBFC4BE,0xB3BEBD,0xA3AEB0,0xA6B4B7,0xB8BFBD,0xBCC5C0];
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;
  tri(edge[i],edge[j],inset[j],tones[i],20);
  tri(edge[i],inset[j],inset[i],tones[i],20);
  tri(inset[i],inset[j],R,i%2?0xB1BFC1:0xB6C2C4,20);
 }
}
export function courtGround({tri,beam,sites}){
 const polygon=[[18.8,199.9],[31.8,186.6],[46.8,188.7],[61.8,196.9],[80.9,209.9],[87.7,221.2],[75.1,230.7],[66.6,245.8],[45.3,232.4],[35.3,228.1],[24.4,216.3]];
 const holes=[],treatment=[];
 for(const t of sites){
  const p=[t.x,t.z];if(!inside(p,polygon))continue;
  const clear=Math.min(...polygon.map((a,i)=>pointToSegment(p,a,polygon[(i+1)%polygon.length])));
  const others=sites.filter(s=>s!==t).map(s=>Math.hypot(s.x-t.x,s.z-t.z)-s.pit);
  const radius=Math.min(t.id==='F505'?5.4:t.id==='F452'?2.9:1.95,clear-.15,...others);
  if(radius<t.pit+.05)throw Error('Court paving would overlap preserved pit '+t.id);
  const cut=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return [t.x+radius*Math.cos(a),t.z+radius*Math.sin(a)]});
  holes.push(cut);treatment.push({id:t.id,radius,x:t.x,z:t.z});
  for(let i=0;i<cut.length;i++)beam(cut[i],cut[(i+1)%cut.length],.12,.115,0xB8C0BC,.044,20);
 }
 const v=p=>p.map(([x,z])=>new Vector2(x,z));
 const flats=[...polygon,...holes.flat()];
 const faces=ShapeUtils.triangulateShape(v(polygon),holes.map(v));
 const Y=.0445,P=([x,z])=>[x,Y,z];
 for(const [j,k,l] of faces)tri(P(flats[l]),P(flats[k]),P(flats[j]),0x74888D,27);
 return {outline:polygon,holes:treatment,faces:faces.length};
}
