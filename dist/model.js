import {diningPortico,techUpper} from './north-and-dining.js';
import {courtyardEdge,gymOuterRoof,courtGround} from './court-geometry.js';
import {levelsFor} from './layer-profiles.js';
import {buildFacadeEdge} from './layer-mesh.js';
import {facadeDetail} from './facades.js';
import {perimeterFence} from './perimeter-details.js';
// Scene footprint is registered to the public school visitor map. Axes and proportions are indicative.
// Units are artistic proportions. All geometry below is generated locally.
import {eastGate,southGate,gateAnchors} from './gate-details.js';
import {ShapeUtils,Vector2} from './three.module.min.js';
const pi=Math.PI, sin=Math.sin,cos=Math.cos, hypot=Math.hypot;
import {northPortrait,watersidePortrait,apartmentRow} from './scene-detail.js';
import {treeMesh} from './tree-geometry.js';
import {observedTree} from './observed-tree.js';
import {detailGarden,bridgeEnvelope,finishNorthSign} from './human-details.js';
import {clearanceIndex,pointAt,routeLength,boundaryClear,majorRoadReserve} from './landscape-clearance.js';
import {perimeter,bounds,roads,water,buildings,grounds,landmarks,inside,polyDistance,nearestPath,usedOrientation} from './layout.js';
const focus=(k,y)=>{const [x,z]=landmarks[k].p;return {x,y,z}};
export const viewpoints=[
 {id:'campus',icon:'aerial',name:'全景',title:'深信全景',text:'地块与楼栋足迹按统一坐标绘制。',x:30,z:167,y:8,a:-.25,b:.78,d:1520},
 {id:'north',icon:'gate',name:'北门',title:'从这里开始',text:'以校方近照重做双段校牌、反射池、花坛和后排树木。',...focus('north',1.6),a:2.39,b:.096,d:30},
 {id:'track',icon:'track',name:'田径场',title:'追风 · 田径场',text:'沿校园西侧道路到达田径场。',...focus('track',7.5),a:-.81,b:.55,d:239},
 {id:'tech',icon:'tower',name:'科技楼',title:'光影 · 科技楼',text:'科技楼位于知行楼与沁芳园之间。',...focus('tech',25),a:.60,b:.23,d:145},
 {id:'library',icon:'book',name:'图书馆',title:'书香 · 图书馆',text:'科技楼北侧，靠近大礼堂。',...focus('library',8),a:.76,b:.34,d:143},
 {id:'lakeside',icon:'water',name:'湖岸',title:'沿水 · 人工湖',text:'参照校方远景校准取景；湖岸、折线桥与树列采用独立几何。',x:-99,z:171.5,y:17,a:2.831,b:.287,d:161.9},
 {id:'tower',icon:'water',name:'致远楼',title:'水畔 · 致远楼',text:'校方水边照片中的幕墙网格、底部柱廊和开口。',x:-103,z:178,y:15,a:2.970,b:.031,d:154},
 {id:'dorms',icon:'home',name:'学生公寓',title:'日常 · 乐群楼',text:'从球场一侧看成排绿荫与分栋立面；背景树株数不推断。',...focus('dorms',22),a:.50,b:.27,d:283},
 {id:'workshop',icon:'book',name:'知行楼',title:'实训 · 知行楼',text:'点击各栋查看知行楼 1 至 7 栋。',...focus('workshop',10),a:-.36,b:.46,d:198},
 {id:'college',icon:'book',name:'学思楼',title:'教学 · 学思楼',text:'学思楼 1 至 4 栋按各自真实地图轮廓独立呈现。',...focus('college',9),a:.66,b:.44,d:183},
 {id:'gym',icon:'track',name:'体育馆',title:'南区 · 体育馆',text:'体育馆与游泳馆位于校园南部。',...focus('gym',8),a:.38,b:.37,d:155},
 {id:'south',icon:'gate',name:'南门',title:'红棉路 · 南门',text:'参照公开照片重建双车道间的绿岛和右侧竖碑；位置沿公开地图近似。',...focus('south',6.0),a:.14,b:.12,d:56},
 {id:'east',icon:'gate',name:'东门',title:'龙飞大道 · 东门',text:'参照公开照片重建包入浅灰裙楼的过门及横格栅；未转写旧校名。',...focus('east',5.2),a:1.42,b:.18,d:72}
];
export function createModel({fine=true,audit=false}={}){
let seed=40988;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)],rng=(a,b)=>a+rand()*(b-a);
const n=1500000,positions=new Float32Array(3*n),normals=new Int8Array(3*n),colors=new Uint8Array(4*n),uvs=new Float32Array(n*2),indices=new Uint32Array(n*2);
let nv=0,ni=0;
const lamps=[],park=[],cars=[],labels=[],buildingAudit=[];
const keepout=clearanceIndex(),treeSites=[],checked=[],relocated=[];
let stamp=null, stampTransform=null;
const capture=pts=>{if(stamp)keepout.add(stampTransform?pts.map(stampTransform):pts,stamp[0],stamp[1])};
const allowed=(x,z,r)=>boundaryClear([x,z],perimeter,r)&&keepout.hits(x,z,r).length===0;
const roomFor=(x,z,r)=>treeSites.every(t=>hypot(x-t.x,z-t.z)>Math.max(2.3,(r+t.pit)*1.5));
const nearRefs=[landmarks.north.p,landmarks.lakeside.p];
// Existing, audited reference-area trees. Shape study is transferable; it is
// not a claim that any of these is the photographed tree or identified species.
const observedProfile=new Map(Object.entries({N01:'layered',N02:'open',N03:'arched',N04:'arched',N05:'layered',N08:'open',N10:'layered',N11:'arched',L01:'layered',L03:'open',L06:'arched',L10:'layered',D05:'layered',D09:'arched',D13:'open',D15:'layered',D16:'layered',D19:'open'}));
function putTree({id,x,z,h,w,stretch=1,kind='round',type='infill',y=.16,allowMove=false,roadSide=null}){
 const pit=type==='street'?.82:Math.min(1.07,Math.max(.55,w*.27)),r=pit+.18;
 const original=[x,z];
 if(!allowed(x,z,r)||!roomFor(x,z,r)){
   if(!allowMove)return false;
   let target=null;
   for(let d=.85;d<=8.5&&!target;d+=.44){
    const candidates=[];
    for(let j=0;j<22;j++){
     const a=j*2*pi/22,X=x+cos(a)*d,Z=z+sin(a)*d;
     if(allowed(X,Z,r)&&roomFor(X,Z,r))candidates.push([X,Z]);
    }
    const center=type==='north'?landmarks.north.p:type==='lake'?landmarks.lakeside.p:null;
    if(candidates.length)target=center?candidates.sort((a,b)=>hypot(b[0]-center[0],b[1]-center[1])-hypot(a[0]-center[0],a[1]-center[1]))[0]:candidates[0];
   }
   if(!target){if(audit)relocated.push({id,from:original,state:'excluded'});return false}
   [x,z]=target;if(audit)relocated.push({id,from:original,to:target,state:'moved'});
 }
 const lod=type==='north'||type==='lake'?(fine?2:1):type==='dorm'||type==='street'?1:(nearRefs.some(q=>hypot(x-q[0],z-q[1])<36)&&fine?1:0);
 let shape=observedProfile.get(id), nearStudy=type==='north'||type==='dorm';
 if(type==='street'){
  // Square planter curb and inner soil inside same audited enclosing disk.
  const a=pit*.655;
  rect(x,z,a*2,a*2,0xA5A595,y-.025,20);rect(x,z,a*1.75,a*1.75,0x75694E,y-.020,9);
  if(x>-230&&x<-25&&z>2&&z<190&&Number(id.split('-')[0].slice(1))%5===0)shape='open';
 }else if(type!=='infill'){
  disc(x,z,pit,pit,0x908668,y-.023,20,12);disc(x,z,pit*.86,pit*.86,0x766B51,y-.018,0,12);
 }
 const heldSeed=seed,spreading=shape==='arched'?1.10:shape==='open'?1.04:1,
 style=shape?observedTree({id,x,z,h:h*(nearStudy?1.09:1),w:w*spreading,stretch,y,shape,fine:fine&&nearStudy,wash:type==='north'},{quad,tri,leafball}):treeMesh({id,x,z,h,w,stretch,kind,lod,y},{quad,tri,leafball});
 seed=heldSeed;
 park.push([x,z,w]);treeSites.push({id,x,z,h,pit,trunk:shape?h*.068:h*.029,type,style,lod,roadSide,footprint:type==='street'?'squareInDisk':'disk'});return true
}
function vert(p,col,m,nx,ny,nz,u,v){
 const i=nv++,k=i*3;
 positions[k]=p[0];positions[k+1]=p[1];positions[k+2]=p[2];
 normals[k]=nx*127;normals[k+1]=ny*127;normals[k+2]=nz*127;
 colors[4*i]=col>>16;colors[4*i+1]=col>>8;colors[4*i+2]=col;colors[4*i+3]=m;
 uvs[i*2]=u;uvs[i*2+1]=v;
}
function tri(a,b,c,col,m=0){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],x1=c[0]-a[0],y1=c[1]-a[1],z1=c[2]-a[2];
 let nx=y*z1-z*y1,ny=z*x1-x*z1,nz=x*y1-y*x1,len=hypot(nx,ny,nz)||1;
 nx/=len;ny/=len;nz/=len;
 for(let p of [a,b,c]){indices[ni++]=nv;vert(p,col,m,nx,ny,nz,p[0],p[2])}
}
function quad(a,b,c,d,col,m=0,w=1,h=1,v=0,u=0){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],x1=d[0]-a[0],y1=d[1]-a[1],z1=d[2]-a[2];
 let nx=y*z1-z*y1,ny=z*x1-x*z1,nz=x*y1-y*x1,len=hypot(nx,ny,nz)||1;
 nx/=len;ny/=len;nz/=len;
 const k=nv;
 vert(a,col,m,nx,ny,nz,u,v);vert(b,col,m,nx,ny,nz,w+u,v);vert(c,col,m,nx,ny,nz,w+u,h+v);vert(d,col,m,nx,ny,nz,u,h+v);
 indices[ni++]=k;indices[ni++]=k+1;indices[ni++]=k+2;indices[ni++]=k;indices[ni++]=k+2;indices[ni++]=k+3;
}
function rect(x,z,w,d,col,y=.01,m=0,rot=0){
 let ca=cos(rot),sa=sin(rot),a=w*.5*ca,b=w*.5*sa,c=-d*.5*sa,f=d*.5*ca;
 capture([[x-a+c,z-b+f],[x+a+c,z+b+f],[x+a-c,z+b-f],[x-a-c,z-b-f]]);
 quad([x-a+c,y,z-b+f],[x+a+c,y,z+b+f],[x+a-c,y,z+b-f],[x-a-c,y,z-b-f],col,m,w,d)
}
function panel(x,z,w,h,col,y,m=0,r=0,v=0,u=0){
 let a=w*.5*cos(r),b=w*.5*sin(r);
 quad([x-a,y,z-b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z-b],col,m,w,h,v,u)
}
function box(x,z,w,d,h,col,y=0,m=0,r=0,roof=col,roofM=0){
 const ca=cos(r),sa=sin(r),a=w*.5*ca,b=w*.5*sa,c=-d*.5*sa,f=d*.5*ca;
 const p=[[x-a+c,y,z-b+f],[x+a+c,y,z+b+f],[x+a-c,y,z+b-f],[x-a-c,y,z-b-f]],q=p.map(([x,y,z])=>[x,y+h,z]);
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(p[i],p[j],q[j],q[i],col,m,i%2?d:w,h)}
 quad(q[0],q[1],q[2],q[3],roof,roofM,w,d);
 if(y>.8)quad(p[3],p[2],p[1],p[0],0xA6ADAA,0,w,d)
}
function strip(a,b,w,c,y=.06,m=0){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 rect((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(dx,dz)+.04,w,c,y,m,Math.atan2(dz,dx))
}
function path(points,width,col,y=.05,m=0){for(let j=1;j<points.length;j++)strip(points[j-1],points[j],width,col,y,m)}
function beam(a,b,w,h,col,y=.05,m=0){
 const dx=b[0]-a[0],dz=b[1]-a[1];box((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(dx,dz),w,h,col,y,m,Math.atan2(dz,dx))
}
function polygon(p,c,y=.03,m=0){
 capture(p);
 const pts=p.map(([x,z])=>new Vector2(x,z));
 for(let [i,j,k] of ShapeUtils.triangulateShape(pts,[]))tri([p[k][0],y,p[k][1]],[p[j][0],y,p[j][1]],[p[i][0],y,p[i][1]],c,m);
}
function disc(x,z,r,t,col,y,m=0,num=16){
 for(let j=0;j<num;j++){
 const a=pi*2*j/num,b=pi*2*(j+1)/num;
 tri([x,y,z],[x+cos(b)*r,y,z+sin(b)*t],[x+cos(a)*r,y,z+sin(a)*t],col,m)
 }
}
function pole(x,z,r,h,c,y=0,m=0,k=6){
 for(let i=0;i<k;i++){
 const a=i*2*pi/k,b=(i+1)*2*pi/k;
 const x1=x+cos(a)*r,z1=z+sin(a)*r,x2=x+cos(b)*r,z2=z+sin(b)*r;
 quad([x2,y,z2],[x1,y,z1],[x1,y+h,z1],[x2,y+h,z2],c,m,r,h)
 }
}
const white=0xF3F1E7,stone=0xD4DBD6,deep=0x475E6B,cream=0xE4E3D6,concrete=0xBBC7C4,glass=0x6B9EB0,brick=0xAC5F45,pg=0xD8D7C7,asphalt=0x69787F;
const greens=[0x729D54,0x4D8859,0x477E56,0x64984F,0x79A451,0x96B456,0x558955,0x437E5D],flower=[0xC65574,0xD76385,0xE38399];
function blob(x,z,y,s,t,h,col,k=6,mat=10){
 const top=[x+.12*s,y+h,z],bottom=[x,y-h,z],p=[],start=rand()*pi;
 for(let j=0;j<k;j++){
  const a=j*2*pi/k+start,r=.82+rand()*.26;
  p.push([x+s*cos(a)*r,y+h*(rand()-.5)*.55,z+t*sin(a)*r])
 }
 for(let j=0;j<k;j++){const a=p[j],b=p[(j+1)%k];tri(a,top,b,col,mat);tri(b,bottom,a,col,mat)}
}
function leafball(x,z,y,r,t,h,col,steps=7,rings=4){
 if(r<.09||t<.09)return;
 const start=rng(0,pi), rows=[];
 for(let j=1;j<rings;j++){
  const th=pi*j/rings, ring=[];
  for(let i=0;i<steps;i++){
   const a=start+2*pi*i/steps+(j%2)*.21, f=rng(.87,1.15);
   ring.push([x+cos(a)*sin(th)*r*f,y+cos(th)*h*rng(.89,1.12),z+sin(a)*sin(th)*t*f])
  }
  rows.push(ring)
 }
 const dim=(c,f)=>((Math.round((c>>16)*f)&255)<<16)|((Math.round(((c>>8)&255)*f)&255)<<8)|(Math.round((c&255)*f)&255);
 for(let i=0;i<steps;i++){
  const j=(i+1)%steps,k=dim(col,rng(.92,1.07));
  tri(rows[0][i],[x,y+h,z],rows[0][j],k,10);
  for(let l=1;l<rows.length;l++)quad(rows[l-1][i],rows[l-1][j],rows[l][j],rows[l][i],k,10);
  tri(rows.at(-1)[j],[x,y-h,z],rows.at(-1)[i],k,10)
 }
}
function branch(a,b,r,c,k=5){
 const [x,y,z]=a,[u,v,w]=b;
 for(let j=0;j<k;j++){
  const t=j*k/k*2*pi/k,q=(j+1)*2*pi/k, c0=cos(t)*r,s0=sin(t)*r,c1=cos(q)*r,s1=sin(q)*r;
  quad([x+c1,y,z+s1],[x+c0,y,z+s0],[u+c0*.39,v,w+s0*.39],[u+c1*.39,v,w+s1*.39],c)
 }
}
function light(x,z,h=5,side=1){
 pole(x,z,.084,h,0x657883,.1,0,4);box(x+side*.35,z,1,.24,.16,0xFAE5AA,h,5);
 lamps.push([x+side*.35,h,z,1]);
}
function asset(origin,target,sx,sz,sy,a,draw){
 const start=nv,l=lamps.length,p=park.length;
 const ca=cos(a),sa=sin(a);
 const move=(x,z)=>[target[0]+ca*(x-origin[0])*sx-sa*(z-origin[1])*sz,target[1]+sa*(x-origin[0])*sx+ca*(z-origin[1])*sz];
 const before=stampTransform;stampTransform=([x,z])=>move(x,z);draw();stampTransform=before;
 for(let i=start;i<nv;i++){
  const j=i*3,pt=move(positions[j],positions[j+2]);
  positions[j]=pt[0];positions[j+2]=pt[1];positions[j+1]*=sy;
  const x=normals[j]/sx,y=normals[j+1]/sy,z=normals[j+2]/sz,f=127/(hypot(x,y,z)||1);
  normals[j]=(x*ca-z*sa)*f;normals[j+1]=y*f;normals[j+2]=(x*sa+z*ca)*f;
 }
 for(let i=l;i<lamps.length;i++){const [x,y,z,v]=lamps[i],p=move(x,z);lamps[i]=[p[0],y*sy,p[1],v]}
 for(let i=p;i<park.length;i++){const [x,z,r]=park[i],q=move(x,z);park[i]=[q[0],q[1],r*Math.sqrt(sx*sz)]}
}
function section(points){
 return points.map(([x,z],i)=>{
  let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=hypot(dx,dz)||1;
  return {x,z,nx:-dz/n,nz:dx/n}
 })
}
function ribbon(points,w,col,y,m=0,offset=0,h=0){
 const s=section(points),k=w/2, F=(q,d,Y)=>[q.x+q.nx*d,Y,q.z+q.nz*d];
 for(let i=1;i<s.length;i++){
  let a=s[i-1],b=s[i];
  const p=[F(a,offset+k,y),F(b,offset+k,y),F(b,offset-k,y),F(a,offset-k,y)];
  capture(p.map(v=>[v[0],v[2]]));
  quad(...p,col,m);
  if(h>0)quad(F(a,offset+k,y-h),F(b,offset+k,y-h),F(b,offset+k,y),F(a,offset+k,y),col,m)
 }
}
function landmarkNear(x,z,boxes=0){
 const p=[x,z];
 if(water.some(l=>polyDistance(p,l.poly)<2.9+boxes))return true;
 if(buildings.some(o=>polyDistance(p,o.poly)<2.1+boxes))return true;
 if(grounds.some(o=>o.kind!=='park'&&polyDistance(p,o.poly)<2+boxes))return true;
 if(proxroads.some(r=>nearestPath(p,r)<r.w*.56+boxes))return true;
 return false
}
const proxroads=roads.filter(r=>r.kind==='major'||r.kind==='car'||r.kind==='foot');
rect(0,50,5840,5840,0x86A878,-.43,9);
polygon(perimeter,0xACBF8A,.036,9);
for(const g of grounds)polygon(g.poly,
 g.kind==='park'?0x86AB69:g.name==='田径场'?0xD57151:g.name==='足球场'?0x75AA57:g.name==='网球场'?0x579487:0x849B75,.111,g.kind==='park'?9:0);
for(const r of roads){
 const p=r.center,w=r.w,foot=r.kind==='foot',bridge=r.kind==='bridge',maj=r.kind==='major';
 stamp=[bridge?'bridge':foot?'walk':'road',r.id];
 if(bridge){
  const y=water.some(f=>p.some(x=>inside(x,f.poly)))?.88: .44;
  ribbon(p,w,0xC3C5BD,y,20,0,.31);
  stamp=null;
  bridgeEnvelope({p,w,y,kind:r.id,detail:p.some(a=>water.some(wt=>inside(a,wt.poly)))},{ribbon,section,box,rect,pole,beam,path});
  continue
 }
 if(r.dry){for(const p of r.dry)polygon(p,foot?0xBFC3B8:0x67726F,foot?.16:.106,foot?20:8);continue;}
 if(foot){
  ribbon(p,w+.55,0xB5B6A1,.13,20);ribbon(p,w,0xBFC3B8,.16,20);
  if(r.cross) {
   for(let j=1;j<p.length;j++){
    const a=p[j-1],b=p[j],l=hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(let k=.45;k<l-.32;k+=.65){rect(a[0]+k*cos(ang),a[1]+k*sin(ang),.23,w*.88,0xE4EADE,.181,0,ang)}
   }
  }
  continue
 }
 ribbon(p,w+1.35,0xB1B4A5,.082,20);ribbon(p,w,maj?0x637178:0x67726F,.105,8);
 for(const side of [-1,1]){
  ribbon(p,.23,0xC5C6BB,.14,20,side*(w*.5+.14),.043);
  ribbon(p,.095,0xD9DED3,.125,0,side*(w*.5-.32));
 }
 if(maj)for(const side of [-1,1])ribbon(p,.105,0xDEC57C,.129,0,side*.135)
}
stamp=null;
for(const o of buildings)keepout.add(o.poly,'building',o.id);
for(const g of grounds.filter(g=>g.kind==='pitch'))keepout.add(g.poly,'court',g.id);
for(const o of water){polygon(o.poly,0x657F69,.24,4);keepout.add(o.poly,'water',o.id);}
majorRoadReserve(keepout,roads);
for(const o of water){
 const p=o.poly;
 for(let j=0;j<p.length;j++){
  const a=p[j],b=p[(j+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);
  if(l<.08)continue;
  let nx=-dz/l,nz=dx/l;
  if(inside([(a[0]+b[0])*.5+nx*.23,(a[1]+b[1])*.5+nz*.23],p)){nx=-nx;nz=-nz}
  const bank=(u)=>[[a[0]+nx*u,a[1]+nz*u],[b[0]+nx*u,b[1]+nz*u]];
  const middle=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  const hard=roads.some(r=>r.kind==='foot'&&nearestPath(middle,r)<5.8);
  if(hard){
   stamp=['walk','lake-step-'+j];for(let i=0;i<3;i++)ribbon(bank(.26+.57*i),.65,i===2?0xC3C3B8:0xB5B5A8,.26+.105*i,20,0,.103);
   stamp=null;
   ribbon(bank(.524),.042,0x647370,.273);ribbon(bank(1.094),.04,0x65746F,.378);ribbon(bank(1.664),.04,0x5B6A68,.484);
  }
  else{
   stamp=['bank','lake-rock-'+j];ribbon(bank(.23),.57,0x959581,.253);stamp=null;
   for(let u=1.09;u<l;u+=rng(1.08,2.43)){
    const x=a[0]+dx*u/l+nx*rng(.06,.62),z=a[1]+dz*u/l+nz*rng(.06,.62),r=rng(.14,.49);
    leafball(x,z,.29,r,r*.67,r*.46,pick([0x989983,0xACA890,0x8D917D]),5,2);
    if(rand()<.21){
     for(let k=0;k<5;k++)branch([x,.30,z],[x+rng(-.28,.28),rng(.63,1.12),z+rng(-.39,.39)],.02,0x6C8E51,3)
    }
   }
  }
 }
}
function extrude(o){
 const p=o.poly,h=o.h,id=o.kind,n=p.length,vFirst=nv,iFirst=ni,layered=levelsFor(o);
 const dorm=id==='dorm',teach=id==='academic',tower=id==='tower',gym=id==='gym',swim=id==='swim',glazed=id==='library'||id==='auditorium'||swim;
 const vol=dorm?0xC4C9C4:teach?0xDEDCD1:glazed?0x77A1AD:gym?0xA5ACA7:0xB7C2BC;
 const levelData=p.map(([x,z])=>[x,h,z]);
 const roots=p.map(([x,z])=>[x,.15,z]);
 const cap=gym?0xC7CAC4:swim?0x877F73:teach?o.sector==='学思楼'?0xAAB2AA:0x8BA657:dorm?0xADB9B2:0xB9C0B4;
 const clockwise=p.reduce((s,a,i)=>{const b=p[(i+1)%n];return s+a[0]*b[1]-b[0]*a[1]},0)>0;
 if(gym){
  const roofTri=(a,b,c,color,m)=>{const us=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(us<0)[b,c]=[c,b];tri(a,b,c,color,m)};
  gymOuterRoof(p,h,roofTri,beam);
 }else polygon(p,cap,h,teach&&o.sector==='知行楼'?3:20);
 for(let j=0;j<n;j++){
  const k=(j+1)%n,a=p[j],b=p[k],vx=b[0]-a[0],vz=b[1]-a[1],len=hypot(vx,vz);
  if(len<.035)continue;
  const nx=(clockwise?vz:-vz)/len,nz=(clockwise?-vx:vx)/len;
  const {osmName:name}=o,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const P=(u,y,w=.023)=>[a[0]+vx*u+nx*w,y,a[1]+vz*u+nz*w];
  const face=(y,H,c,m=0,d=.035,u=0,v=1)=>{const w=Math.max(.01,(v-u)*len);if(clockwise)[u,v]=[v,u];quad(P(u,y,d),P(v,y,d),P(v,y+H,d),P(u,y+H,d),c,m,w,H);};
  const glassColor=id==='tower'?0x698FA4:dorm?0x5A6C71:0x7398A4;
  const isBroad=len>(dorm?12:tower?22:8),zwin=tower&&(name==='科技楼'?7:6);
  const nearDorm=dorm&&o.c[0]>=137&&o.c[0]<455,atGround=nearDorm&&isBroad;
  if(layered){
   if(courtyardEdge({o,j,len,face,quad,P,pole,clockwise}))continue;
   const editTech=o.id==='220970864'&&j===3;
   const spec=editTech?{...layered,levels:layered.levels.filter(x=>x.n<9)}:layered;
   buildFacadeEdge({o,d:spec,side:j,len,P,face,quad,pole,fine});
   if(editTech)techUpper({d:layered,len,face,quad,P});
   diningPortico({o,side:j,len,face,quad,P,clockwise});
   if(name==='大礼堂'&&j===0){
    const hall=name==='大礼堂',uw=(hall?8.27:6.28)/len,center=hall?.80:.27;
    let u=center-uw/2,v=center+uw/2;if(clockwise)[u,v]=[v,u];
    const y=h-(hall?6.22:2.44),H=hall?2.2:1.54,D=.455;
    quad(P(u,y,D),P(v,y,D),P(v,y+H,D),P(u,y+H,D),0xE9D7B3,hall?21:22);
   }
   continue;
  }
  const slabY=3.65;
  if(atGround){
   face(slabY,h-slabY,0xC9C7B9,2,0);
   face(.20,slabY-.23,0x47565A,13,-1.23);
   face(.23,.32,0x8B9187,20,.057);
   face(slabY-.35,.37,0xDAD9CE,20,.075);
   const span=Math.max(2,Math.round(len/4.1));
   for(let q=0;q<=span;q++){
    const t=q/span,rr=.29/len,u=Math.max(0,t-rr),v=Math.min(1,t+rr);
    if(v-u<1e-4)continue;
    face(.27,slabY-.34,0xD2CFC0,20,.071,u,v);
    quad(P(u,.27,.071),P(u,.27,-.34),P(u,slabY-.07,-.34),P(u,slabY-.07,.071),0xA3A79C,20);
    quad(P(v,.27,-.34),P(v,.27,.071),P(v,slabY-.07,.071),P(v,slabY-.07,-.34),0x9A9F96,20);
   }
  }else if(name==='致远楼'&&isBroad){
   const base=9.7;
   face(base,h-base,vol,6,0);
   face(.19,base-.22,0x527A87,13,-1.60);
   face(.23,.27,0x969E93,20,.019);
   face(base-.61,.27,0x858D8A,20,.049);
   face(base-.42,.50,0xCACFCA,0,.075);
   for(let j=0,M=Math.max(5,Math.round(len/3.25));j<=M;j++){
    const u=j/M,r=.52/len;
    const u0=Math.max(0,u-r),u1=Math.min(1,u+r);
    face(.25,base-.35,0xEEEDE2,20,.078,u0,u1);
    quad(P(u0,.24,.078),P(u0,.24,-.41),P(u0,base-.09,-.41),P(u0,base-.09,.078),0xB4BAAC,20);
    quad(P(u1,.24,-.41),P(u1,.24,.078),P(u1,base-.09,.078),P(u1,base-.09,-.41),0xA6AFA9,20);
    if(j>0&&j<M){face(2.8,.29,0xA5B3B1,0,-.96,(j-1)/M,u);face(5.75,.25,0xADB8B5,0,-.92,(j-1)/M,u)}
   }
  }else if(id==='auditorium'&&isBroad&&(j===0||j===1)){
   const under=5.36;
   face(under,h-under,0x759BE9,13,0);
   face(.15,under-.15,0x476775,13,-2.07);
   face(under-.26,.28,0xDADCD1,20,.33);
   quad(P(0,under-.07,-2.07),P(1,under-.07,-2.07),P(1,under-.07,.35),P(0,under-.07,.35),0xDFDDD1,20,len,2.42);
   for(let k=0,cols=Math.max(5,Math.round(len/7.5));k<=cols;k++){
    const u=(k+.15)/(cols+.3),q=P(u,.14,-.55);
    pole(q[0],q[2],.29,under-.18,0xCDD0C2,.14,20,8)
   }
  }else face(.14,h-.14,vol,(dorm&&isBroad)?2:((tower&&isBroad)?zwin:glazed?13:(teach&&isBroad&&o.sector==='知行楼')?12:teach&&isBroad?1:0),0);
  if(dorm&&isBroad){
   const m=Math.max(4,Math.round(len/2.76));
   for(let f=1;f<18;f++){
    const y=.11+f*(h-.8)/18;
    face(y,.36,0xD6D7CD,20,.105);
    if(nearDorm&&f<10)face(y-.15,.12,0x8F9A94,0,.155);
   }
   for(let r=1;r<m;r++){
    const u=r/m,slot=.052/len;
    face(atGround?slabY:.72,h-(atGround?slabY+.28:1.05),0xA7B5B4,0,.10,u-slot,u+slot)
   }
   const a1=P(.10,h+.16,.29),b1=P(.93,h+.16,.29);
   beam([a1[0],a1[2]],[b1[0],b1[2]],.19,.45,0xDFDDD3,h+.48);
  }else if(dorm&&len>2.2){
   if(j%3!==1)for(let f=0;f<15;f++){
    const y=3.05+f*(h-3.9)/16,left=.18,right=.79;
    face(y,nearDorm?1.16:.72,nearDorm?0x354753:0x577178,0,.055,left,right);
    if(nearDorm){
     face(y-.20,.20,0xD4D6CC,20,.13,left-.02,right+.02);
     face(y+1.16,.18,0x9DA49B,20,.111,left,right);
     face(y+.16,.054,0xAAB4A7,0,.131,left+.01,right-.01);
    }
   }
  }else if(teach&&isBroad){
   for(let f=1;f<=4;f++)face(f*3.91,.63,0xDBDDD6,0,.087);
   const m=Math.ceil(len/12);
   for(let j=0;j<=m;j++){const u=j/m,s=Math.min(.56/len,.2);face(.5,h-.62,white,0,.085,Math.max(0,u-s),Math.min(1,u+s));}
   if(o.sector==='学思楼'&&j%4===1)face(1.5,h*.76,0x996455,0,.10,.83,.97)
  }else if(tower){
   if(isBroad&&(name==='致远楼'?(j===1||j===2):j%2===1)){
    const y0=name==='科技楼'?9.8:27.7;
    const start=name==='科技楼'?.52:j===1?.035:.62,end=name==='科技楼'?.95:j===1?.33:.94;
    const fh=name==='科技楼'?13.7:5.75;
    face(y0,fh,0x263F51,0,.115,start,end);
    face(y0+fh-.89,.37,0xC2CDC9,0,.17,start,end);
    for(let i=1;i<=5;i++)face(y0+.82,fh-1.74,0xAAB6B4,0,.164,start+(end-start)*i/7,start+(end-start)*i/7+.011);
    if(name==='致远楼')face(y0-1.12,1.01,0xC2C8C1,0,.14,start,end);
   }else if(!isBroad&&!glazed)face(.7,h-.81,0xE7E8DF,14,.067,.001,.999)
  }else if(glazed)for(let f=1;f<4;f++)face(f*h/4,.31,0xDCE0D8,0,.094);
  facadeDetail({o,len,isBroad,side:j,face,P,quad});
  if((name==='大礼堂'&&j===0)||(name==='学思楼3'&&j===2)){
   const hall=name==='大礼堂',uw=(hall?8.27:6.28)/len,center=hall?.80:.27;
   let u=center-uw/2,v=center+uw/2;if(clockwise)[u,v]=[v,u];
   const y=h-(hall?6.22:2.44),H=hall?2.2:1.54,D=.455;
   quad(P(u,y,D),P(v,y,D),P(v,y+H,D),P(u,y+H,D),0xE9D7B3,hall?21:22);
  }

  if(!gym)face(h-.38,.48,white,0,.08);
 }
 if(id==='library'){
  const q=usedOrientation(p);
  asset([0,0],q.c,1,1,1,q.a,()=>{
   for(const z of [-q.d*.26,q.d*.265])rect(0,z,q.w*.85,q.d*.315,0x82A262,h+.075,3);
   rect(0,0,q.w*.88,q.d*.065,0xC9CDC2,h+.096,20);
   rect(-q.w*.345,0,q.w*.038,q.d*.84,0xDADCDF,h+.110,20);
   for(const z of [-q.d*.465,q.d*.465])box(0,z,q.w*.94,.193,.55,0xD6D9D0,h+.07,20);
  });
 }
 if(dorm||id==='library'){
  const q=usedOrientation(p),[x,z]=q.c;
  if(inside(q.c,p)&&polyDistance(Pcorner(q, q.d*.1),p)===0){
   box(x,z,Math.min(12,q.w*.22),Math.min(6,q.d*.31),2.1,stone,h,.0,q.a)
  }
 }
 if(audit)buildingAudit.push({id:o.id,dorm,levelCount:layered?.levels.length||0,vFirst,vLast:nv,iFirst,iLast:ni});
}
function Pcorner(q,s){return [q.c[0]+s*cos(q.a),q.c[1]+s*sin(q.a)]}
for(const b of buildings)extrude(b);
function arc(x,z,r,from,to,w,col,y,k=30){
 let p=[];
 for(let j=0;j<=k;j++){const a=from+(to-from)*j/k;p.push([x+r*cos(a),z+r*sin(a)])}
 path(p,w,col,y)
}
function pitch(x,z,w,d,r=0,h=.185){
 let local=(a,b)=>[x+a*cos(r)-b*sin(r),z+a*sin(r)+b*cos(r)];
 rect(x,z,w+6,d+6,0x68B056,h-.025,3,r);
 const grass=[0x74AF53,0x69A950];
 for(let j=0;j<14;j++){
  let [u,v]=local(0,(j-6.5)*d/14);
  rect(u,v,w,d/14+.01,grass[j%2],h,9,r)
 }
 const line=(a,b)=>strip(local(...a),local(...b),.28,white,h+.04);
 for(let i of [-1,1]){
  line([-w*.5,i*d*.5],[w*.5,i*d*.5]);line([i*w*.5,-d*.5],[i*w*.5,d*.5]);
  const goal=i*d*.5;
  for(let j of [.305,.139]){let l=w*j,b=goal-i*d*(j>.2?.155:.057);line([-l,b],[l,b]);for(let s of [-1,1])line([l*s,goal],[l*s,b])}
  const p=[local(-3.5,goal),local(3.5,goal)];for(let [u,v] of p)box(u,v,.16,.16,2.36,white,h);beam(...p,.16,.16,white,h+2.26);
  const [u,v]=local(0,goal*.80);disc(u,v,.35,.35,white,h+.04)
 }
 line([-w*.5,0],[w*.5,0]);arc(x,z,w*.144,0,pi*2,.28,white,h+.05)
}
function court(x,z,tennis=false){
 rect(x,z,32.4,18.2,0xB8594F,.163);
 rect(x,z,27,14.68,tennis?0x6A9A7A:0x338E8D,.174);
 const h=.214;
 for(let s of [-1,1]){
  rect(x,z+s*7.34,27,.151,white,h);rect(x+s*13.5,z,.15,14.68,white,h);
  if(!tennis){
   rect(x+s*10.7,z,5.6,4.4,0xB9594D,.18);
   arc(x+s*8.1,z,2.15,0,pi*2,.116,white,h,18);
   arc(x+s*12.3,z,5.68,s==1?pi*.5:-pi/2,s==1?pi*1.5:pi/2,.14,white,h,18);
   pole(x+s*14,z,.097,3.46,0x39765E,.16,0,4);box(x+s*12.43,z,.14,1.85,1.02,white,3.1);box(x+s*13.21,z,1.62,.11,.11,white,3.29)
  }else{rect(x+s*7.5,z,.16,12,white,h);rect(x,z+s*5.5,27,.16,white,h)}
 }
 rect(x,z,.15,14.68,white,h);
 if(!tennis){disc(x,z,1.84,1.84,0xBB6052,.2);arc(x,z,1.87,0,2*pi,.15,white,h,18)}
 else{rect(x,z,15,.15,white,h);box(x,z,.085,14.8,1.04,0xE5ECE1,.21)}
}

for(const g of grounds.filter(g=>g.kind==='pitch')){
 const q=usedOrientation(g.poly); const [x,z]=q.c;
 if(g.name==='田径场'){
  asset([0,0],q.c,q.d/96,q.w/177,1,q.a-pi/2,()=>{
   for(let i=0;i<2;i++){let r=i?33:43,c=i?0x77A45B:0xBD5F45,y=.15+i*.025;rect(0,0,r*2,83,c,y);for(const s of [-1,1])disc(0,s*41.5,r,r,c,y,0,32)}
   for(let j=0;j<9;j++)for(const s of [-1,1]){
    const r=33+j*1.18;rect(s*r,0,.100,83,0xF3E2D4,.209);
    arc(0,s*41.5,r,s===1?0:pi,s===1?pi:2*pi,.11,0xF5E5D8,.209,36)
   }
   pitch(0,0,62,100,0,.218)
  });
 }else if(g.name==='足球场')pitch(x,z,q.d*.83,q.w*.86,q.a-pi/2);
 else if(g.name==='篮球场'||g.name==='网球场'){
  const n=Math.max(1,Math.round(q.w/(g.name==='网球场'?22:20.5)));
  for(let i=0;i<n;i++){
   const t=(i+.5)/n-.5,xx=x+cos(q.a)*q.w*t,zz=z+sin(q.a)*q.w*t;
   asset([0,0],[xx,zz],Math.min(1.04,q.d/32.8),q.w/(n*18.45),1,q.a+pi/2,()=>court(0,0,g.name==='网球场'))
  }
 }
}
for(const o of water)for(let i=0;i<o.poly.length;i++){
 const p=o.poly[i],n=o.poly[(i+1)%o.poly.length];
 const x=(p[0]+n[0])*.5,z=(p[1]+n[1])*.5,dx=n[0]-p[0],dz=n[1]-p[1],d=hypot(dx,dz)||1;
 let u=-dz/d,v=dx/d;if(inside([x+u,z+v],o.poly)){u=-u;v=-v}
 for(let j=0;j<2;j++){
  const s=3.3+j*1.9+toss(i,j),q=[x+u*s,z+v*s];
  if(!landmarkNear(...q,.82)&&inside(q,perimeter))leafball(...q,.6,rng(.5,1.45),rng(.4,1.31),.56,pick(greens),7,3);
 }
}
function toss(i,j){return Math.sin(i*1.71+j)*.87}
asset([0,0],landmarks.north.p,1,1,1,.025,()=>{
 stamp=['walk','north-plaza'];rect(0,2,42,20.2,0xD0CEC1,.125,20);stamp=null;
 const pool=[[-17,-3.9],[13.9,-3.9],[15.5,-3.35],[16.6,-2.43],[16.82,-1.1],[16.82,1.65],[-16.82,1.65],[-16.82,-2.05],[-16.32,-3.05]];
 stamp=['water','north-reflecting-pool'];polygon(pool,0x303F42,.24,19);stamp=null;path([...pool,pool[0]],.31,0x2D3838,.262);path([...pool,pool[0]],.13,0xA3AAA0,.29);
 finishNorthSign({quad,tri,box,rect,polygon,ribbon,beam});
 detailGarden({quad,tri,box,rect,polygon,ribbon,beam,path,disc,pole});
 for(let i=0;i<570;i++){
  const t=i/569,x=rng(-19.1,14.9),width=1.7+(15-x)*.168,z=-4.22-rand()*width,r=rng(.17,.35),y=rng(.24,.48);
  if(z< -9.2+.011*(x+9)*(x+9))continue;
  leafball(x,z,y-.12,r*.96,r*.59,r*.49,pick([0x5E783E,0x486A42,0x718E50]),6,3);
  for(let k=0;k<11;k++){
   const ax=x+rng(-r,r),az=z+rng(-r*.62,r*.62),ay=y+rng(0,.22),a=rng(0,2*pi),rs=rng(.06,.12);
   const col=pick([0xB7467D,0xD86499,0xC84383,0xA22F75,0xEB83A9]);
   tri([ax,ay+.049,az],[ax+cos(a)*rs,ay,az+sin(a)*rs],[ax+cos(a+.91)*rs,ay+.047,az+sin(a+.91)*rs],col,10);
   tri([ax,ay+.049,az],[ax+cos(a+2.91)*rs,ay+.036,az+sin(a+2.91)*rs],[ax+cos(a+3.62)*rs,ay-.026,az+sin(a+3.62)*rs],col,10);
  }
 }
 for(const x of [-19,18.6]){
  pole(x,4.65,.067,6.15,0xA5B0AD,.11,0,6);
  beam([x,4.65],[x-.42,4.65],.21,.14,0xF5E7C1,6.28,5)
 }
 // Open front paving, lower foliage border and broad shade trees behind the stone.
 rect(0,5.88,32,4.9,0xA9BB81,.153,9);
 for(let j=0;j<10;j++)rect(-13.8+j*2.67,-7.1,1.3,.18,0xB8BAA7,.178,0,.04)
});

for(const [key,model] of [['east',eastGate],['south',southGate]]){
 const a=gateAnchors[key];
 asset([0,0],a.p,1,1,1,a.angle,()=>model({box,rect,quad,polygon,path}));
}
for(const [id,x,z,h,w,stretch,kind] of northPortrait){
 const a=.025, q=landmarks.north.p;
 putTree({id,x:q[0]+cos(a)*x-sin(a)*z,z:q[1]+sin(a)*x+cos(a)*z,h,w,stretch,kind,type:'north',allowMove:true,y:.17});
}
for(const [id,x,z,h,w,stretch,kind] of watersidePortrait){
 putTree({id,x,z,h,w,stretch,kind,type:'lake',allowMove:true,y:.155});
}
for(const [j,t] of apartmentRow.sample.entries()){
 const {from:a,to:b,height}=apartmentRow;
 const dx=b[0]-a[0],dz=b[1]-a[1],n=hypot(dx,dz),x=a[0]+dx*t,z=a[1]+dz*t, nx=-dz/n,nz=dx/n;
 // This is the dorm side of the mapped court; use clearance checks on
 // all paved/structure footprints, and the row may migrate outwards.
 putTree({id:'D'+(j+1),x:x-5*nx,z:z-5*nz,h:height[j],w:height[j]*.54,stretch:1.11,kind:j%4===0?'fork':'round',type:'dorm',allowMove:true});
}
let nRoad=0;
for(const r of roads.filter(r=>r.kind==='car'&&!r.dry)){
 const l=routeLength(r.center);if(l<48||nRoad>=84)continue;
 for(let s=14;s<l-13&&nRoad<84;s+=19.4){
  const q=pointAt(r.center,s);if(!q)continue;const [x,z,nx,nz]=q;
  if(nearRefs.some(([u,v])=>hypot(x-u,z-v)<33))continue;
  for(const side of [-1,1]){
   for(let out=1.66;out<5.02;out+=.44){
    const d=side*(r.w*.5+.675+out),X=x+nx*d,Z=z+nz*d;
    if(!allowed(X,Z,1.01)||treeSites.some(t=>hypot(X-t.x,Z-t.z)<7.9))continue;
    const j=nRoad+1,h=5.25+(j*23%22)*.083;
    if(putTree({id:'R'+j+'-'+r.id,x:X,z:Z,h,w:h*.39,stretch:1.0,kind:j%4===0?'upright':j%3===0?'sparse':'round',type:'street',roadSide:side<0?'left':'right'}))nRoad++;
    break;
   }
  }
 }
}
for(let i=0,n=0;i<5600&&n<530;i++){
 const x=rng(bounds[0]+5,bounds[2]-5),z=rng(bounds[1]+6,bounds[3]-5),w=rng(1.37,3.66);
 const np=landmarks.north.p,apt=apartmentRow,xa=apt.from[0],za=apt.from[1],xb=apt.to[0],zb=apt.to[1],u=(x-xa)/(xb-xa),rowDistance=Math.abs(z-(za+u*(zb-za)));
 if(Math.abs(x-np[0])<40&&z>np[1]-19&&z<np[1]+35||water.some(o=>polyDistance([x,z],o.poly)<24)||u>-.04&&u<1.04&&rowDistance<21)continue;
 if(landmarkNear(x,z,w*.45)||treeSites.some(t=>hypot(x-t.x,z-t.z)<3.8))continue;
 if(putTree({id:'F'+(n+1),x,z,h:w*rng(1.6,2.23),w,kind:i%5===0?'upright':i%6===0?'sparse':'round',type:'infill'}))n++;
}

const courtAudit=courtGround({tri,beam,sites:treeSites});
const fence=perimeterFence({perimeter,keepout,sites:treeSites,beam,box});
for(const r of proxroads.filter(r=>r.kind==='major'||r.kind==='car')){
 const w=r.w,p=r.center;let gap=0;
 for(let j=1;j<p.length;j++){
  const a=p[j-1],b=p[j],x=b[0]-a[0],z=b[1]-a[1],d=hypot(x,z);
  gap+=d;if(gap<33||d<4)continue;gap=0;
  const q=[(a[0]+b[0])*.5-z/d*(w*.5+1.22),(a[1]+b[1])*.5+x/d*(w*.5+1.22)];
  if(!water.some(o=>inside(q,o.poly))&&!buildings.some(o=>inside(q,o.poly)))light(...q,r.kind==='major'?6.25:4.4)
 }
}
// Illustrative background relief with smooth slopes, not a local altitude survey.
function hillHeight(x,z){
 const mod=(x,z)=>Math.exp(-x*x-z*z), pa=atanEdge(x,z);
 const fade=Math.max(0,Math.min(1,(pa-.66)/.48));
 const f=109*mod((x+1300)/510,(z-1120)/740)+79*mod((x+430)/400,(z-1510)/420)+141*mod((x-900)/590,(z+1450)/400)+121*mod((x+1240)/490,(z+770)/960)+85*mod((x-1330)/620,(z-1100)/690);
 return -.78+fade*f*(.95+.08*sin(x*.006)*cos(z*.007));
}
function atanEdge(x,z){return hypot(x/870,(z-70)/660)}
const ridgeStep=48,ridgeBound=2064,cHill=0x88A685;
function ridgePoint(x,z){return [x,hillHeight(x,z),z]}
function ridgeNorm(x,z){const nx=hillHeight(x-3,z)-hillHeight(x+3,z),nz=hillHeight(x,z-3)-hillHeight(x,z+3),l=hypot(nx,6,nz)||1;return [nx/l,6/l,nz/l]}
for(let x=-ridgeBound;x<ridgeBound;x+=ridgeStep)for(let z=-ridgeBound;z<ridgeBound;z+=ridgeStep){
 if(atanEdge(x+ridgeStep*.5,z+ridgeStep*.5)<.81)continue;
 const p=[ridgePoint(x,z),ridgePoint(x+ridgeStep,z),ridgePoint(x+ridgeStep,z+ridgeStep),ridgePoint(x,z+ridgeStep)],v=nv;
 for(const q of p){const n=ridgeNorm(q[0],q[2]);vert(q,cHill,18,n[0],n[1],n[2],q[0],q[2]);}
 for(const k of [0,2,1,0,3,2])indices[ni++]=v+k;
}
for(let j=0;j<20;j++){
 const a=j*2.4,r=rng(920,1330);
 if(sin(a)>.18&&cos(a)<.52)continue;
 const x=r*cos(a),z=r*sin(a),h=rng(61,170);
 for(let m=0;m<8;m++){
  let tx=x+39*(m%4),tz=z+53*Math.floor(m/4),H=h*rng(.55,1.07);
  if(Math.abs(tx)<735&&Math.abs(tz)<580)continue;
  box(tx,tz,rng(22,30),rng(18,32),H,pick([0xB2C5CC,0xB0BCC8,0xC1C9C6,0xA6B6BE]),-.17,11,0,0xC5C9C9);
  box(tx,tz,16,12,5,0xA1B1B9,H-.2)
 }
}
if(nv>n||ni>n*2)throw Error('Model geometry capacity exceeded: '+nv+' vertices / '+ni+' indices');
return {...(audit?{treeAudit:{sites:treeSites,relocated,polys:keepout.polys},fenceAudit:fence,buildingAudit,courtAudit}:{}),positions:positions.subarray(0,nv*3),normals:normals.subarray(0,nv*3),colors:colors.subarray(0,nv*4),uvs:uvs.subarray(0,nv*2),indices:indices.subarray(0,ni),lamps,park};
}
