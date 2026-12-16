import {inside} from './layout.js';
const solidKinds=new Set(['road','walk','bridge','water','building','court']);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Boundary is a public geographic extent, not an as-built fence line. Render
// an interrupted run of illustrative low rails; never a barrier at roads.
export function perimeterFence({perimeter,keepout,sites,beam,box}){
 const records=[],margins={north:[[-20.886,-261.444],124],east:[[706.5,33.2],36],south:[[76.2,484.4],30]};
 const clear=(p,r)=>!Object.values(margins).some(([q,a])=>dist(p,q)<a+r)
   &&!keepout.hits(...p,r).some(o=>solidKinds.has(o.kind))
   &&!sites.some(s=>dist(p,[s.x,s.z])<s.pit+r);
 for(const [i,a] of perimeter.entries()){
  const b=perimeter[(i+1)%perimeter.length],N=Math.ceil(dist(a,b)/4.25);
  for(let j=0;j<N;j++){
   const f=(j+.5)/N,border=lerp(a,b,f);
   const dx=b[0]-a[0],dz=b[1]-a[1],D=Math.hypot(dx,dz)||1;
   let u=-dz/D,v=dx/D;
   if(!inside([border[0]+u*.75,border[1]+v*.75],perimeter)){u=-u;v=-v}
   const offset=p=>[p[0]+u*.55,p[1]+v*.55];
   const c=offset(lerp(a,b,(j+.08)/N)),d=offset(lerp(a,b,(j+.89)/N)),m=lerp(c,d,.5);
   const r=dist(c,d)/2+.16;
   if(!clear(m,r))continue;
   // Use low-contrast muted steel in deliberately dashed segments. No
   // vehicular-access equipment, fence closures or access map is implied.
   const left=dist(m,margins.south[0])<67,right=dist(m,margins.east[0])<77;
   const color=left||right?0x798C83:0x858F85;
   beam(c,d,.071,.097,color,.48);beam(c,d,.051,.07,color,.95);
   if(j%2===0)for(const t of [.055,.49,.945]){
    const q=lerp(c,d,t);box(...q,.078,.078,.82,color,.172);
   }
   for(const q of [c,d])box(...q,.14,.14,.88,0x8D988C,.154);
   records.push({edge:i,from:c,to:d,clearanceDisk:[...m,r],classification:'schematic'});
  }
 }
 return records;
}
