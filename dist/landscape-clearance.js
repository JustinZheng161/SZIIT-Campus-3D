import {inside,polyDistance,pointToSegment} from './layout.js';
// All coordinates are the same projected metres as the renderer. Query the
// drawn polygons, not a centreline plus guessed width. A disk is conservative
// for the 12-sided planting pit.
const cell=15;
export function clearanceIndex(){
 const cells=new Map(), polys=[];
 const key=(x,z)=>x+','+z;
 function add(poly,kind,id){
  if(poly.length<3)return;
  const minX=Math.min(...poly.map(p=>p[0])),maxX=Math.max(...poly.map(p=>p[0]));
  const minZ=Math.min(...poly.map(p=>p[1])),maxZ=Math.max(...poly.map(p=>p[1]));
  let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1]}
  if(Math.abs(area)<.000001)return;
  const e={poly,kind,id,minX,maxX,minZ,maxZ};polys.push(e);
  for(let x=Math.floor(minX/cell);x<=Math.floor(maxX/cell);x++)for(let z=Math.floor(minZ/cell);z<=Math.floor(maxZ/cell);z++){
   const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(e);
  }
 }
 function hits(x,z,r=0){
  const p=[x,z],hit=new Map(),seen=new Set();
  for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){
   for(const e of cells.get(key(i,j))||[]){
    if(seen.has(e))continue;seen.add(e);
    if(e.minX>x+r||e.maxX<x-r||e.minZ>z+r||e.maxZ<z-r)continue;
    const d=polyDistance(p,e.poly);if(d<=r+1e-6) hit.set(e.kind,e);
   }
  }
  return [...hit.values()];
 }
 return {polys,add,hits};
}
export function pointAt(points,s){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dist=Math.hypot(dx,dz);
  if(dist<1e-8)continue;
  if(s<=dist||i===points.length-1){let u=Math.min(1,s/dist);return [a[0]+dx*u,a[1]+dz*u,-dz/dist,dx/dist]}
  s-=dist;
 }
}
export function routeLength(points){return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0)}
export function majorRoadReserve(mark,roads){
 // Only these named arterial pavements have opposing carriageways. The
 // keep-clear belt is a conservative placement exclusion, not extra paving.
 for(const r of roads.filter(r=>r.kind==='major')){
  const p=r.center;
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
   if(n<.05)continue;
   const k=r.w*.5+13,l=-dz*k/n,v=dx*k/n;
   mark.add([[a[0]+l,a[1]+v],[b[0]+l,b[1]+v],[b[0]-l,b[1]-v],[a[0]-l,a[1]-v]],'arterialReserve',r.id)
  }
 }
}
export function boundaryClear(p,poly,r){
 return inside(p,poly)&&poly.every((a,i)=>pointToSegment(p,a,poly[(i+1)%poly.length])>r)
}
