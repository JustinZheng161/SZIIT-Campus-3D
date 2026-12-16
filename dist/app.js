import {diningSigns,diningAtlas} from './north-and-dining.js';
import {levelsFor,ref as layerSources} from './layer-profiles.js';
import {exteriorProfile} from './facades.js';
import * as T from './three.module.min.js';
import {createModel,viewpoints as views} from './model.js';
import {lightmaps,gateSigns,exteriorSigns} from './light.js';
import {createMini} from './minimap.js';
import {pickBuilding,initIndex} from './inspect.js';
import {landmarks,bounds} from './layout.js';
import {makeGPU} from './gpu.js';
import {closeViews} from './detail-views.js';
const $=id=>document.getElementById(id);
const paths={
 sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 sunset:'<path d="M2 17h20M5 21h14M6 17a6 6 0 1 1 12 0M2 10l2 1M20 11l2-1M6 6l2 2M18 6l-2 2M12 2v4"/>',
 moon:'<path d="M21 14.2A9.3 9.3 0 0 1 9.8 3a9.4 9.4 0 1 0 11.2 11.2Z"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5.2M12 7.4v.1" stroke-width="2.35"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 aerial:'<path d="m2 8 10-5 10 5-10 5L2 8Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 water:'<path d="M2 16q2.5-2.9 5 0t5 0 5 0 5 0M2 20q2.5-2.9 5 0t5 0 5 0 5 0M7 12V3h10v9M10 6h.1m3.9 0h.1M10 9h.1m3.9 0h.1"/>',
 tower:'<path d="M4 21h16M6 21V6l8-3v18M14 7l4 2v12m-8-12v.1m0 3v.1m0 3v.1"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14"/>',
 track:'<ellipse cx="12" cy="12" rx="10.2" ry="7.5"/><ellipse cx="12" cy="12" rx="6.2" ry="3.6"/><path d="M12 8.6v6.8"/>',
 home:'<path d="M2 21h20M4 21V5h9v16m0-12h7v12M7 9h3m-3 4h3m-3 4h3m6-4h1m-1 4h1"/>',
 gate:'<path d="M2 20h20M5 20V8m14 12V8M3 8h18V5H3zM9 20v-7h6v7"/>',
 plan:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 pin:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 camera:'<path d="M3.5 7h4l1.8-3h5.4l1.8 3h4A1.5 1.5 0 0 1 22 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-10A1.5 1.5 0 0 1 3.5 7Z"/><circle cx="12" cy="13" r="4"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 homeView:'<path d="M3 9V5a2 2 0 0 1 2-2h4M3 15v4a2 2 0 0 0 2 2h4M15 21h4a2 2 0 0 0 2-2v-4M21 9V5a2 2 0 0 0-2-2h-4"/><circle cx="12" cy="12" r="4.4"/>',
 play:'<path d="M7 4.5 20 12 7 19.5Z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3.8"/>',
 drag:'<path d="M8 10V4a1.6 1.6 0 0 1 3.2 0v6m0-2a1.6 1.6 0 0 1 3.2 0v2m0-1a1.6 1.6 0 0 1 3.2 0v2m0-1a1.6 1.6 0 0 1 3.2 0v4c0 6-3 8-7 8h-1a7 7 0 0 1-6-3L3 13c-1-2 1-3 2.5-2L8 13Z"/>'
};
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const cam=new T.PerspectiveCamera(41,1,.35,3900);
const tau=Math.PI*2, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vec=new T.Vector3(),goal={...views[0]};let streetClose=false, quietRenderer=false,slowFrames=0;
let canvas=$('view'),width=1,height=1,dpr=1,runner,tw=null,pos={...views[0]},last=0,frame=0,st=0,mode=0,lit=0,warm=0,playing=false,tourStart=0,showPins=false,plan=false,dirty=true,quality=1,timeShown=0,soft=false,lowPower=false;
let venue=null, venueActive=false, venuePage=0, venueViews=[], venueLoading=false, resumeCaption=false, miniShown=false, mini=null, indexUI=null, inspector=false, selectedBuilding=null, clickStart=null;
function selectGym(i,transition=true){
 venuePage=i;dismiss();venue.go(i,transition);
 const stop=venueViews[i];
 $('place').textContent='体育馆 · '+stop.name;$('about').textContent=stop.text;$('caption').classList.add('active');
 [...$('gymStops').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
function useCampus(){
 if(!venueActive)return;
 venueActive=false;venue.finish();
 document.body.classList.remove('venue');$('outdoor').setAttribute('aria-pressed',true);$('indoor').setAttribute('aria-pressed',false);
 for(const id of ['gymView','gymStops','gymNote'])$(id).hidden=true;
 for(const id of ['view','stops','play','toggleMini','togglePins','inspect','plan'])$(id).hidden=false;
 $('pins').hidden=!showPins;setMini(miniShown); if(inspector)$('buildings').hidden=false;
 document.body.classList.toggle('night',mode===2);
 const v=views[st];streetClose=false;detailButton(v);$('place').textContent=v.title;$('about').textContent=v.text;$('caption').classList.toggle('active',resumeCaption);
 dismiss();resize();dirty=true;
}
async function useGym(){
 if(venueActive||venueLoading)return;
 venueLoading=true;$('indoor').setAttribute('aria-busy',true);
 try{
  if(!venue){
   const m=await import('./gym.js');venueViews=m.gymViews;
   venue=m.createGym($('gymView'));
   venueViews.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';b.innerHTML='<i>'+svg(v.icon)+'</i><span>'+v.name+'</span>';b.onclick=()=>selectGym(i);$('gymStops').append(b)
   });
  }
  resumeCaption=$('caption').classList.contains('active');stopMotion(false);
  venueActive=true;document.body.classList.add('venue');document.body.classList.remove('night');
  $('outdoor').setAttribute('aria-pressed',false);$('indoor').setAttribute('aria-pressed',true);
  for(const id of ['gymView','gymStops','gymNote'])$(id).hidden=false;
  for(const id of ['view','stops','play','toggleMini','togglePins','inspect','plan','pins','miniPanel','buildings','btag'])$(id).hidden=true;
  venue.resize();selectGym(0,false)
 }catch(err){console.warn(err);message(err.message?.startsWith('当前设备')?err.message:'室内模型未能加载，请稍后重试',5800)}
 finally{venueLoading=false;$('indoor').removeAttribute('aria-busy')}
}
function setInspect(state){
 inspector=state;$('inspect').setAttribute('aria-expanded',state);$('inspect').classList.toggle('on',state);
 $('buildings').hidden=!state||venueActive;$('btag').hidden=true;
 if(state){setMini(true);togglePlay(false)}else{selectedBuilding=null;indexUI?.mark(null)}
 mini?.buildingsMode(state,selectedBuilding);dirty=true
}
function openBuilding(b){
 if(!b)return;if(!inspector)setInspect(true);stopMotion();
 selectedBuilding=b;indexUI.mark(b);mini?.buildingsMode(true,b);$('buildingCard').hidden=false;
 $('buildingName').textContent=b.name;$('buildingConfidence').textContent=b.confidence+'｜'+exteriorProfile(b)[1];
 $('buildingSource').href='https://www.openstreetmap.org/way/'+b.id;
 $('btag').textContent=b.osmName||'未确认建筑';
 const layer=levelsFor(b), controls=$('layerControls');
 controls.hidden=!layer; $('layerMore').open=false;
 $('facadeFront').textContent=diningSigns[b.id]?'看门头':b.id==='220970864'?'看北立面':'主立面';
 $('facadeFront').setAttribute('aria-pressed','false');$('facadeSide').setAttribute('aria-pressed','false');
 if(layer){
  $('layerCount').textContent=layer.no;
  $('layerDetail').textContent=layer.detail+' '+layer.hint+(diningSigns[b.id]?' '+diningSigns[b.id].map:b.id==='220970864'?' 北侧上段竖向凹廊、整片蓝玻璃与暖浅灰分块已按公开实景重作。':'');
  $('layerSource').href=layerSources[layer.links[0]];
  $('layerList').replaceChildren(...layer.levels.map((l,i)=>{
   const a=document.createElement('li');a.textContent='层带 '+(i+1)+' · '+l.label;return a
  }));
 }
 const outlineRadius=Math.max(...b.poly.map(p=>Math.hypot(p[0]-b.c[0],p[1]-b.c[1])));
 const fit=Math.max(106,Math.hypot(outlineRadius,b.h*.54)*(width<height?3.8:3.05));
 fly({...pos,x:b.c[0],z:b.c[1],y:b.h*.50,b:.47,d:fit,a:.70},1100);
}
function closeFacade(side=false){
 const b=selectedBuilding,profile=b&&levelsFor(b);if(!profile)return;
 const entry=!side&&diningSigns[b.id];
 if(entry){
  const p=b.poly[entry.side],q=b.poly[(entry.side+1)%b.poly.length];
  const dx=q[0]-p[0],dz=q[1]-p[1],n=Math.hypot(dx,dz);
  const clockwise=b.poly.reduce((s,p,i)=>{const q=b.poly[(i+1)%b.poly.length];return s+p[0]*q[1]-q[0]*p[1]},0)>0;
  const a=Math.atan2((clockwise?dz:-dz)/n,(clockwise?-dx:dx)/n);
  stopMotion();plan=false;$('plan').setAttribute('aria-pressed','false');
  fly({...pos,x:p[0]+dx*entry.u,z:p[1]+dz*entry.u,y:3.75,b:.086,d:width<600?26:18,a:a+.17},840);
  $('facadeFront').setAttribute('aria-pressed','true');$('facadeSide').setAttribute('aria-pressed','false');
  return;
 }
 const a=!side&&b.id==='220970864'?-2.80:profile.camera[side?'side':'angle'],sin=Math.sin(a),cos=Math.cos(a);
 const w=Math.max(...b.poly.map(p=>Math.abs((p[0]-b.c[0])*cos-(p[1]-b.c[1])*sin)));
 const dep=Math.max(...b.poly.map(p=>(p[0]-b.c[0])*sin+(p[1]-b.c[1])*cos));
 const d=dep+Math.max(19,w*(width<600?1.45:1.01),b.h*(width<600?1.17:.93));
 stopMotion();plan=false;$('plan').setAttribute('aria-pressed','false');
 $('caption').classList.remove('active');
 fly({...pos,x:b.c[0],z:b.c[1],y:b.h*.45,b:.155,d,a},800);
 $('facadeFront').setAttribute('aria-pressed',!side);
 $('facadeSide').setAttribute('aria-pressed',side);
}
function positionBuildingTag(){
 const b=selectedBuilding,tag=$('btag');
 if(!inspector||venueActive||!b){tag.hidden=true;return}
 vec.set(b.c[0],b.h+4,b.c[1]).project(cam);
 const x=width*(1+vec.x)/2,y=height*(1-vec.y)/2;
 if(x<65||x>width-67||y<117||y>height-88||vec.z>1||vec.z<0){tag.hidden=true;return}
 tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y-17)+'px) translate(-50%,-100%)';tag.hidden=false
}
const heights={north:5,track:4,tech:74,library:26,tower:72,dorms:61,gym:24,college:24,workshop:24,lakeside:3,south:5,east:6};
const pins=views.flatMap((v,i)=>landmarks[v.id]?[[landmarks[v.id].short,v.x,heights[v.id],v.z,i]]:[]);
function setMini(state){
 miniShown=state;$('miniPanel').hidden=!state||venueActive;
 $('toggleMini').setAttribute('aria-expanded',state);
 $('toggleMini').classList.toggle('on',state);dirty=true
}
const markers=pins.map(([name,x,y,z,id])=>{
 const e=document.createElement('button');e.className='pin';e.textContent=name;e.hidden=true;e.onclick=()=>go(id);$('pins').append(e);return e
});
const stops=views.map((v,i)=>{
 const e=document.createElement('button');e.type='button';e.innerHTML='<i>'+svg(v.icon)+'</i><span>'+v.name+'</span>';e.title=v.title;e.setAttribute('aria-pressed',i===0);e.onclick=()=>go(i);$('stops').append(e);return e
});
function togglePlay(active){
 playing=active;tourStart=performance.now();
 $('play').setAttribute('aria-pressed',playing);$('play').setAttribute('aria-label',playing?'暂停漫游':'自动漫游');
 $('play').querySelector('i').innerHTML=svg(playing?'pause':'play');$('play').querySelector('span').textContent=playing?'暂停漫游':'自动漫游'
}
function message(s,delay=3000){
 $('hint').querySelector('span').textContent=s;$('hint').classList.add('show');timeShown=performance.now()+delay
}
function dismiss(){$('hint').classList.remove('show');timeShown=0}
function atView(v){
 let o={...v};
 if(width/height<1.08&&!['lakeside','tower'].includes(v.id)){o.d*=Math.min(1.39,1.07+.215*(1.08*height/width-.8));if(v.id==='dorms')o.d+=14}
 if(v.id==='campus'&&width/height<1.3){o.a=-.24;o.b=.91;o.d*=1.24}
 return o
}
function fly(to,period=1540){
 const src={...pos},a=src.a;
 to.a=a+Math.atan2(Math.sin(to.a-a),Math.cos(to.a-a));
 const travel=Math.hypot(to.x-src.x,to.z-src.z);
 tw={start:performance.now(),period:reduce||lowPower||quietRenderer?1:period,src,to,lift:travel*.34};
 dirty=true;
}
function detailButton(v=views[st]){
 const b=$('streetDetail');b.hidden=venueActive||!closeViews[v.id];
 b.setAttribute('aria-pressed',streetClose); b.lastElementChild.textContent=streetClose?'返回原视角':v.id==='college'?'看学思广场':'走近看细节'
}
function chooseDetail(){
 const v=views[st],n=closeViews[v.id];if(!n||venueActive)return;
 if(streetClose){go(st);$('streetDetail').focus();return}
 togglePlay(false);streetClose=true;plan=false;$('plan').setAttribute('aria-pressed',false);dismiss();detailButton(v);
 $('place').textContent=n.title;$('about').textContent=n.text;$('caption').classList.add('active');
 let cfg={...v,...n};
 if(width<520&&v.id==='north')cfg.d*=1.19;
 fly(cfg,1270)
}
function go(i,auto=false){
 if(!auto)togglePlay(false);
 selectedBuilding=null;indexUI?.mark(null);mini?.buildingsMode(inspector,null);$('buildingCard').hidden=true;
 plan=false;$('plan').setAttribute('aria-pressed',false);
 st=i;dismiss();const v=views[i];streetClose=false;detailButton(v);
 stops.forEach((e,k)=>e.setAttribute('aria-pressed',k===i));const parent=$('stops'),e=stops[i];
 const over=e.offsetLeft-parent.offsetLeft-parent.scrollLeft;
 if(over<0||over+e.offsetWidth>parent.clientWidth||i===0)parent.scrollTo({left:Math.max(0,e.offsetLeft-parent.offsetLeft-(parent.clientWidth-e.offsetWidth)/2),behavior:reduce?'instant':'smooth'});
 $('place').textContent=v.title;$('about').textContent=v.text;$('caption').classList.toggle('active',i!==0);
 fly(atView(v),auto?2480:1530);tourStart=performance.now()
}
function stopMotion(clear=true){
 if(playing)togglePlay(false);tw=null;dismiss();
 if(clear){plan=false;$('plan').setAttribute('aria-pressed',false);$('caption').classList.remove('active')}
 dirty=true;
}
function cameraUpdate(){
 const {x,y,z,a,b,d}=pos,t=d*Math.cos(b);
 const normal=clamp(41*Math.max(1,Math.sqrt(1.24/(width/height))),39,69.5);
 cam.fov=streetClose&&views[st].id==='college'?Math.max(normal,width/height<1?64.3:53):normal;
 cam.near=clamp(d*.033,.36,44);cam.updateProjectionMatrix();
 cam.position.set(x+t*Math.sin(a),y+d*Math.sin(b),z+t*Math.cos(a));cam.lookAt(x,y,z);cam.updateMatrixWorld(true);if(mini&&miniShown)mini.update(cam,pos,selectedBuilding?null:views[st]);positionBuildingTag()
}
function placeMarkers(){
 if(!showPins)return;
 const rects=[];
 markers.forEach((e,i)=>{
  const [,x,y,z]=pins[i];vec.set(x,y,z).project(cam);const px=width*(1+vec.x)/2,py=height*(1-vec.y)/2;
  if(vec.z>1||vec.z<0||px<40||py<131||(miniShown&&px<294&&py<373)||px>width-40||py>height-95||rects.some(q=>Math.abs(q[0]-px)<80&&Math.abs(q[1]-py)<54)
   ||(px>width-116&&py>height*.5-140&&py<height*.5+195)){e.hidden=true;return}
  rects.push([px,py]);e.hidden=false;e.style.transform='translate('+Math.round(px)+'px,'+Math.round(py-24)+'px) translate(-50%,-100%)'
 })
}
function resize(fresh=false){
 const prior=width; width=canvas.clientWidth;height=canvas.clientHeight;
 if(width<=0||height<=0)return;
 cam.aspect=width/height;cam.fov=clamp(41*Math.max(1,Math.sqrt(1.24/cam.aspect)),39,69.5);
 cam.updateProjectionMatrix();
 dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt((soft?1150000:3300000)/(width*height)))*quality;
 runner.resize(Math.round(width*dpr),Math.round(height*dpr));dirty=true;
 if(fresh||Math.abs(prior-width)>110){pos=atView(views[st]);tw=null;if(plan)topView()}
}
function topView(){
 plan=true;$('plan').setAttribute('aria-pressed',true);
 let f=Math.tan(cam.fov*Math.PI/360);
 fly({x:30,y:0,z:81,d:Math.max(513/f,731/f/cam.aspect),a:0,b:1.569},1250)
}
function zoom(scale){
 stopMotion(false);pos.d=clamp(pos.d*scale,12,3250);dirty=true
}
function pan(dx,dy){
 let size=2*pos.d*Math.tan(cam.fov*Math.PI/360)/height,ca=Math.cos(pos.a),sa=Math.sin(pos.a);
 pos.x=clamp(pos.x-size*(dx*ca+dy*sa),bounds[0]-38,bounds[2]+38);pos.z=clamp(pos.z-size*(-dx*sa+dy*ca),bounds[1]-38,bounds[3]+38)
}
function bindEvents(){
 let touches=new Map(),lastClick=0;
 const pair=()=>{const [x,y]=[...touches.values()];return [(x.x+y.x)/2,(x.y+y.y)/2,Math.max(3,Math.hypot(y.x-x.x,y.y-x.y))]};
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.button!==2)return;
  clickStart=e.button===0&&touches.size===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;stopMotion(false);canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY,btn:e.button});
 });
 canvas.addEventListener('pointermove',e=>{
  const prev=touches.get(e.pointerId);if(!prev)return;
  if(clickStart&&Math.hypot(e.clientX-clickStart.x,e.clientY-clickStart.y)>6)clickStart=null;
  const multi=touches.size>=2;const pre=multi?pair():null;
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y;prev.x=e.clientX;prev.y=e.clientY;
  if(!dx&&!dy)return;
  if(multi){const now=pair();pan(now[0]-pre[0],now[1]-pre[1]);zoom(pre[2]/now[2])}
  else if(prev.btn===2||e.shiftKey){pan(dx,dy)}
  else{pos.a-=dx*.0054;pos.b=clamp(pos.b+dy*.0045,.055,1.569);plan=false;$('plan').setAttribute('aria-pressed',false)}
  $('caption').classList.remove('active');dirty=true;
 });
 canvas.addEventListener('pointerup',e=>{
   if(inspector&&e.pointerId===clickStart?.id&&Math.hypot(e.clientX-clickStart.x,e.clientY-clickStart.y)<7){
    const q=canvas.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*2-1,y=1-(e.clientY-q.top)/q.height*2;
    const b=pickBuilding(cam,x,y);if(b)openBuilding(b)
   }
   clickStart=null;touches.delete(e.pointerId)
 });
 for(let key of ['pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{clickStart=null;touches.delete(e.pointerId)});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.036:.0011),-.41,.41)))},{passive:false});
 canvas.addEventListener('dblclick',()=>zoom(.7));
 document.addEventListener('keydown',e=>{
  if($('help').open||e.target.matches?.('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(['Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))e.preventDefault();else return;
  if(venueActive){
   if(e.key==='Home')selectGym(0);
   if(e.key==='ArrowLeft')venue.look(-.11,0);if(e.key==='ArrowRight')venue.look(.11,0);
   if(e.key==='ArrowUp')venue.look(0,.08);if(e.key==='ArrowDown')venue.look(0,-.08);
   if(e.key==='='||e.key==='+')venue.zoom(7);if(e.key==='-')venue.zoom(-7);return
  }
  if(e.key==='Home'){go(0);return}
  stopMotion();if(e.key==='+ '||e.key==='='||e.key==='+')zoom(.82);if(e.key==='-')zoom(1.22);
  if(e.key==='ArrowLeft')pos.a+=.092;if(e.key==='ArrowRight')pos.a-=.092;
  if(e.key==='ArrowUp')pos.b=Math.min(1.568,pos.b+.067);if(e.key==='ArrowDown')pos.b=Math.max(.055,pos.b-.067)
 });
 document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
  mode=Number(btn.dataset.mode);document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',btn===b));document.body.classList.toggle('night',mode===2);dirty=true;dismiss()
 });
 $('facadeFront').onclick=()=>closeFacade(false);$('facadeSide').onclick=()=>closeFacade(true);
 $('inspect').onclick=()=>setInspect(!inspector);$('hideBuildings').onclick=()=>{setInspect(false);$('inspect').focus()};$('btag').onclick=()=>$('buildingSource').focus();
 $('toggleMini').onclick=()=>setMini(!miniShown);$('hideMini').onclick=()=>{setMini(false);$('toggleMini').focus()};
 $('togglePins').onclick=()=>{showPins=!showPins;$('togglePins').setAttribute('aria-pressed',showPins);$('pins').hidden=!showPins;dirty=true;dismiss()};
 $('plan').onclick=()=>{if(plan)go(st);else{stopMotion();topView()}};
 $('plus').onclick=()=>venueActive?venue.zoom(8):zoom(.79);$('minus').onclick=()=>venueActive?venue.zoom(-8):zoom(1.26);$('reset').onclick=()=>venueActive?selectGym(0):go(0);
 $('outdoor').onclick=useCampus;$('indoor').onclick=useGym;
 $('play').onclick=()=>{if(playing){togglePlay(false);tw=null;return}togglePlay(true);go((st+1)%views.length,true)};togglePlay(false);
 $('camera').onclick=()=>{
   try{if(!venueActive)runner.render(cam,performance.now()/1e3,lit,warm);const snap=venueActive?venue.snapshot():canvas;snap.toBlob(blob=>{
   if(!blob){message('此浏览器无法保存画面');return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='深信漫游-'+(venueActive?'体育馆-'+venueViews[venuePage].name:views[st].name+'-'+['白昼','黄昏','夜景'][mode])+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   },'image/png')}catch{message('请使用浏览器截图保存当前画面')}
 };
 $('streetDetail').onclick=chooseDetail;
 $('info').onclick=()=>{togglePlay(false);dismiss();$('help').showModal()};
 $('close').onclick=()=>$('help').close();
 $('help').addEventListener('click',e=>{if(e.target===$('help')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('help').close()}});
 window.addEventListener('resize',()=>venueActive?venue.resize():resize());document.addEventListener('visibilitychange',()=>{last=performance.now();tourStart=last;dirty=true});
}
function draw(now){
 if(timeShown&&now>timeShown)dismiss();
 if(venueActive||document.hidden||$('help').open){frame=requestAnimationFrame(draw);return}
 const elapsed=Math.max(0,Math.min(133,now-last));
 const n=mode===2?1:mode===1?.23:0,w=mode===1?1:0;
 if(Math.abs(n-lit)+Math.abs(w-warm)>.002){
  let f=reduce||soft||lowPower?1:Math.min(1,elapsed*.008);
  lit+=(n-lit)*f;warm+=(w-warm)*f;dirty=true
 }else{lit=n;warm=w}
 if(tw){
  let t=tw.period===1?1:clamp((now-tw.start)/tw.period,0,1),f=t*t*(3-2*t);
  for(let k of ['x','y','z','b','a','d'])pos[k]=tw.src[k]*(1-f)+tw.to[k]*f;
  pos.y+=tw.lift*Math.sin(f*Math.PI);pos.d+=tw.lift*.7*Math.sin(f*Math.PI);
  dirty=true;if(t>=1)tw=null
 }
 if(playing){
  if(now-tourStart>8600)go((st+1)%views.length,true);
  else if(!tw&&!reduce&&!lowPower){pos.a+=elapsed*.000059;dirty=true}
 }
 if(dirty||(!soft&&!reduce&&!lowPower&&!quietRenderer&&!streetClose&&elapsed>235&&['tower','lakeside','north'].includes(views[st].id))){
   last=now;cameraUpdate();const begin=performance.now();runner.render(cam,reduce?0:now/1000,lit,warm);placeMarkers();dirty=false;
   if(performance.now()-begin>95)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
   if(!quietRenderer&&slowFrames>2){quietRenderer=true;quality=Math.min(quality,.82);resize(true);dirty=true}

 }
 frame=requestAnimationFrame(draw)
}
async function boot(){
 const gates=gateSigns(),exteriors=exteriorSigns(),dining=diningAtlas(),gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 if(gl){const ext=gl.getExtension('WEBGL_debug_renderer_info');lowPower=!!(ext&&/swiftshader|llvmpipe|software|virgl/i.test(String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))));}
 const model=createModel({fine:!!gl&&!lowPower});
 const baked=lightmaps(model,gl?2048:1024);
 if(gl){try{
   const dbg=gl.getExtension('WEBGL_debug_renderer_info');
   lowPower=!!(dbg&&/swiftshader|llvmpipe|software|virgl/i.test(String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))));
   if(lowPower)quality=.81;
   runner=makeGPU(canvas,gl,model,baked,gates,exteriors,dining,lowPower);resize(true);cameraUpdate();runner.render(cam,0,0,0)
  }catch(e){console.warn('GPU scene unavailable',e);runner=null}}
 if(!runner){
  const {makeCPU}=await import('./software.js');soft=true;
  const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
  runner=makeCPU(canvas,gl?createModel({fine:false}):model,baked,gates,exteriors,dining);resize(true);cameraUpdate();runner.render(cam,0,0,0)
 }
 mini=createMini($('miniSVG'),i=>{go(i);if(matchMedia('(max-width:710px)').matches){setMini(false);stops[i].focus()}},views,openBuilding); indexUI=initIndex(openBuilding);
 setMini(matchMedia('(min-width:1150px) and (min-height:700px)').matches);
 $('renderInfo').textContent='OSM 地图足迹及校方照片 · '+runner.type+' · Three.js';
 bindEvents();$('load').classList.add('done');setTimeout(()=>$('load').remove(),500);
 if(matchMedia('(pointer:coarse)').matches)message('拖动旋转 · 双指缩放或平移',4400);else message('拖动旋转 · 滚轮缩放 · 右键平移',4400);
 frame=requestAnimationFrame(draw)
}
requestAnimationFrame(()=>boot().catch(e=>{console.error(e);$('load').querySelector('p').textContent='模型加载未完成，请刷新页面';$('load').querySelector('.progress').hidden=true}))
