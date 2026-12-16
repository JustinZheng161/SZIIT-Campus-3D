import {perimeter,bounds,buildings,grounds,water,roads,landmarks} from './layout.js';
const ns='http://www.w3.org/2000/svg';
const node=(tag,attrs={},p)=>{
 const q=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))q.setAttribute(k,v);
 if(p)p.append(q);return q
};
const line=p=>p.map(x=>x.join(',')).join(' ');
const viewBox=[bounds[0]-31,bounds[1]-28,bounds[2]-bounds[0]+62,bounds[3]-bounds[1]+56];
export function createMini(svg,onSelect,views,onBuilding){
 svg.setAttribute('viewBox',viewBox.join(' '));svg.setAttribute('aria-hidden','true');
 const hitLayer=document.getElementById('miniHits');
 const map=node('g',{},svg);
 node('polygon',{points:line(perimeter),class:'map-campus'},map);
 for(const g of grounds)node('polygon',{points:line(g.poly),class:g.kind==='park'?'map-tree':g.name==='田径场'?'map-track':'map-sport'},map);
 for(const l of water)node('polygon',{points:line(l.poly),class:'map-water'},map);
 for(const r of roads){
  if(r.dry){for(const p of r.dry)node('polygon',{points:line(p),class:'map-bridge',style:'fill:#d0af7f;stroke:none'},map);continue;}
  node('polyline',{points:line(r.center),'stroke-width':Math.max(2.65,r.w),class:r.kind==='major'?'map-ringroad':r.kind==='car'?'map-road':'map-bridge'},map);
 }
 const foot={};
 for(const b of buildings){
  const g=node('polygon',{points:line(b.poly),class:'bfoot '+(b.kind==='dorm'?'map-dorm':'map-block')},svg);
  const n=node('title',{},g);n.textContent=b.name;
  g.addEventListener('click',()=>onBuilding(b));foot[b.id]=g
 }
 const indicator=node('g',{'aria-hidden':'true'},svg);
 const eye=node('path',{class:'map-eye',d:'M0 0 L-11 54 L0 47 L11 54 Z'},indicator);
 const ray=node('line',{class:'map-ray','stroke-dasharray':'7 9'},indicator);
 const aim=node('circle',{class:'map-aim',r:9},indicator);
 const buttons={};
 const offsets={north:[0,-31],east:[-40,-32],south:[0,45],tower:[-19,47],tech:[27,-31],library:[38,-36],track:[0,64],dorms:[36,-50],gym:[-15,43],college:[47,-5],lakeside:[28,-54],workshop:[-23,50]};
 for(const v of views.slice(1)){
  const id=v.id,d=landmarks[id];if(!d)continue;
  const i=views.indexOf(v),[x,y]=d.p,[tx,ty]=offsets[id]||[0,-26],wrap=node('g',{class:'map-target',transform:'translate('+d.p.join(',')+')'},svg);
  node('circle',{r:13,class:'map-dot'},wrap);
  node('text',{x:tx,y:ty,class:'map-label'},wrap).textContent=v.name;
  const button=document.createElement('button');
  button.type='button';button.className='map-hit';button.setAttribute('aria-label',v.name);button.setAttribute('aria-pressed','false');
  button.style.left=(100*(x-viewBox[0])/viewBox[2]).toFixed(4)+'%';
  button.style.top=(100*(y-viewBox[1])/viewBox[3]).toFixed(4)+'%';
  button.addEventListener('click',()=>onSelect(i));hitLayer.append(button);
  buttons[id]={button,wrap};
 }
 return {
  buildingsMode(active,building){
   svg.classList.toggle('inspect-map',active);
   hitLayer.hidden=active;
   for(const [key,e] of Object.entries(foot))e.classList.toggle('selected',key===building?.id)
  },
  update(cam,pos,view){
   const x=cam.position.x,z=cam.position.z;
   aim.setAttribute('cx',pos.x);aim.setAttribute('cy',pos.z);
   if(x>viewBox[0]&&z>viewBox[1]&&x<viewBox[0]+viewBox[2]&&z<viewBox[1]+viewBox[3]&&Math.hypot(x-pos.x,z-pos.z)>30){
    const a=Math.atan2(x-pos.x,pos.z-z)*180/Math.PI;
    eye.setAttribute('transform','translate('+x+' '+z+') rotate('+a+')');
    eye.removeAttribute('visibility');ray.removeAttribute('visibility');
    ray.setAttribute('x1',x);ray.setAttribute('y1',z);ray.setAttribute('x2',pos.x);ray.setAttribute('y2',pos.z)
   }else{eye.setAttribute('visibility','hidden');ray.setAttribute('visibility','hidden')}
   for(const [id,{button,wrap}] of Object.entries(buttons)){
    button.setAttribute('aria-pressed',id===view?.id);wrap.classList.toggle('selected',id===view?.id)
   }
  }
 }
}
