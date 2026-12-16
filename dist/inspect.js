import {inside,buildings} from './layout.js';
import {Raycaster,Vector2} from './three.module.min.js';
const casting=new Raycaster(), cursor=new Vector2();
const cross=(a,b,c,d)=>a*d-b*c;
export function pickBuilding(cam,x,y){
 cursor.set(x,y);casting.setFromCamera(cursor,cam);
 const {origin:o,direction:d}=casting.ray;
 let best=null,dist=Infinity;
 const add=(b,t)=>{if(t>0&&t<dist){best=b;dist=t}};
 for(const b of buildings){
  if(Math.abs(d.y)>.000001)for(const h of [.144,b.h]){
   const t=(h-o.y)/d.y;
   if(t>0&&t<dist&&inside([o.x+d.x*t,o.z+d.z*t],b.poly))add(b,t)
  }
  for(let i=0;i<b.poly.length;i++){
   const [a,z]=b.poly[i],[u,v]=b.poly[(i+1)%b.poly.length],ex=u-a,ez=v-z,ax=a-o.x,az=z-o.z,det=cross(d.x,d.z,ex,ez);
   if(Math.abs(det)<.00001)continue;
   const t=cross(ax,az,ex,ez)/det,j=cross(ax,az,d.x,d.z)/det,h=o.y+t*d.y;
   if(j>=0&&j<=1&&h>=.14&&h<=b.h)add(b,t);
  }
 }
 return best;
}
export function initIndex(onBuilding){
 const list=document.getElementById('buildingList'),filter=document.getElementById('buildingFilter'), search=document.getElementById('buildingSearch');
 function fill(){
  const sector=filter.value,s=search.value.toLowerCase().trim().replace(/\s/g,'');
  const selected=document.getElementById('buildingCard').dataset.selected;
  const matches=buildings.filter(b=>(!sector||b.sector===sector)&&(!s||(b.name.replace(/\s/g,'').toLowerCase()+' '+b.id).includes(s))
   ).sort((a,b)=>a.name.localeCompare(b.name,'zh-Hans-CN',{numeric:true}));
  list.replaceChildren(...matches.map(b=>{
   const e=document.createElement('button');e.type='button';e.className='building-link';e.dataset.way=b.id;
   e.setAttribute('aria-pressed',b.id===selected);e.textContent=b.name+(b.osmName?'':' '+b.id.slice(-4));e.onclick=()=>onBuilding(b);return e
  }));
  if(!matches.length){const e=document.createElement('p');e.textContent='没有匹配的楼栋，可更换关键词。';list.append(e)}
 }
 filter.onchange=search.oninput=fill;fill();
 return {mark(b){document.getElementById('buildingCard').dataset.selected=b?.id||'';for(const item of list.querySelectorAll('button'))item.setAttribute('aria-pressed',item.dataset.way===b?.id)}}
}
