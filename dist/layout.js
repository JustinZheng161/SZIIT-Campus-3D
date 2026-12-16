import source from './osm-campus.js';
import {gateAnchors} from './gate-details.js';
import dryWalk from './shore-walks.js';
export const perimeter=source.campus,bounds=source.bbox,buildings=source.buildings,grounds=source.grounds,water=source.water,landmarks={...source.land,south:{...source.land.south,p:gateAnchors.south.p},east:{...source.land.east,p:gateAnchors.east.p}};
const hyp=Math.hypot;
export function inside([x,y],p){
 let c=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [u,v]=p[i],[a,b]=p[j];if((v>y)!==(b>y)&&(y-v)*(a-u)/(b-v)+u>x)c=!c
 }return c
}
export function pointToSegment([x,z],[a,b],[c,d]){
 const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
 return hyp(x-a-t*dx,z-b-t*dz)
}
export function polyDistance(p,poly){
 if(inside(p,poly))return 0;
 return Math.min(...poly.map((a,i)=>pointToSegment(p,a,poly[(i+1)%poly.length])))
}
export function nearestPath(p,r){
 return Math.min(...r.center.slice(1).map((q,i)=>pointToSegment(p,r.center[i],q)))
}
const counts=new Map();
for(const r of source.roads)for(const n of new Set(r.n))counts.set(n,1+(counts.get(n)||0));
const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
function curve(r){
 const pts=r.p, out=[pts[0]], joins=[];
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],a=pts[i-1],b=pts[i+1],l=hyp(a[0]-p[0],a[1]-p[1]),d=hyp(b[0]-p[0],b[1]-p[1]);
  const bend=Math.acos(Math.max(-1,Math.min(1,((p[0]-a[0])*(b[0]-p[0])+(p[1]-a[1])*(b[1]-p[1]))/(l*d||1))));
  const pin=r.n[i]&&counts.get(r.n[i])>1;
  if(pin||l<1.3||d<1.3||bend<.075){out.push(p);if(pin)joins.push(p);continue;}
  const amount=Math.min(l*.39,d*.39,r.kind==='major'?16:r.kind==='car'?7.4:3.25);
  const A=lerp(p,a,amount/l),B=lerp(p,b,amount/d),n=Math.max(4,Math.ceil(bend/.27));
  joins.push({inPoint:A,vertex:p,outPoint:B,turn:bend});
  out.push(A);
  for(let j=1;j<n;j++){const t=j/n,s=1-t;out.push([s*s*A[0]+2*s*t*p[0]+t*t*B[0],s*s*A[1]+2*s*t*p[1]+t*t*B[1]])}
  out.push(B)
 }
 out.push(pts.at(-1));return {center:out,joins}
}
export const roads=source.roads.map(r=>({...r,...curve(r),dry:dryWalk[r.id]||null}));
export function usedOrientation(p){
 let best=null; 
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);const c=Math.cos(ang),s=Math.sin(ang);
  const u=p.map(q=>c*q[0]+s*q[1]),v=p.map(q=>-s*q[0]+c*q[1]);
  const lo=Math.min(...u),hi=Math.max(...u),low=Math.min(...v),high=Math.max(...v),w=hi-lo,d=high-low;
  if(!best||w*d<best.area){
   const x=(lo+hi)*.5,z=(low+high)*.5;
   best={c:[c*x-s*z,s*x+c*z],a:w>=d?ang:ang+Math.PI/2,w:Math.max(w,d),d:Math.min(w,d),area:w*d}
  }
 }
 return best;
}
export const citations={
 osm:'https://www.openstreetmap.org/copyright',
 campus:'https://www.openstreetmap.org/way/330064305',
 guide:'https://english.suit-sz.edu.cn/Campus_Life/Campus_Map.htm',
 lake:'https://www.openstreetmap.org/way/240475956',
 dormTicket:'https://suit-sz.edu.cn/info/1038/18946.htm',
 xuesi:'https://zbcg.suit-sz.edu.cn/info/1006/2025.htm'
};
