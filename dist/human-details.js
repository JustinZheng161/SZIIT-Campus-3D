// Source-linked street scale details. No photograph raster or third-party texture.
import {pointAt,routeLength} from './landscape-clearance.js';
const step=(a,b,t)=>a+(b-a)*t;
const continuousPoints=(pts,gap)=>{
 const L=routeLength(pts),out=[];
 for(let s=0;s<L-.001;s+=gap)out.push(pointAt(pts,s));
 out.push(pointAt(pts,L));return out;
};
export function bridgeEnvelope({p,w,y,kind,detail},m){
 const {ribbon,section,pole,rect}=m;
 const curb=0xBEC2B7, metal=0x8D9A94;
 if(!detail)return;
 const steps=section(p);
 for(const side of [-1,1]){
  ribbon(p,.17,curb,y+.091,20,side*(w*.5-.097),.11);
  ribbon(p,.052,metal,y+.865,0,side*(w*.5-.122),.036);
  ribbon(p,.043,0x9A9F94,y+.427,0,side*(w*.5-.122),.031);
  const railPath=steps.map(q=>[q.x+q.nx*(w*.5-.122)*side,q.z+q.nz*(w*.5-.122)*side]);
  for(const a of [...continuousPoints(railPath,1.78),...railPath.slice(1,-1).map(([x,z])=>[x,z,0,0])]){
   pole(a[0],a[1],.026,.85,metal,y+.043,0,5);
   rect(a[0],a[1],.15,.15,0xA6AB9E,y+.015,0);
  }
  ribbon(p,.050,0x6E746E,y-.175,0,side*(w*.5-.029),.072);
 }
 for(const a of continuousPoints(p,4.02).slice(1,-1)){
  const [x,z,nx,nz]=a,phi=Math.atan2(nz,nx);
  rect(x,z,w*.938,.026,0x737E78,y+.012,0,phi);
 }
 // Geometry within ends of the same mapped deck; no new path or guessed step route.
 for(const s of [0,Math.max(.0,routeLength(p)-.28)]){
  const [x,z,nx,nz]=pointAt(p,s),phi=Math.atan2(nz,nx);
  rect(x,z,w*.981,.42,0xB8BBAF,y+.016,20,phi);
 }
}
export function finishNorthSign(m){
 const {quad,box}=m;
 const face=0xEFEBDD,cap=0xF3F0E7,ped=0x625F55;
 function plinth(x,w,h,material){
  const L=x-w*.5,R=x+w*.5,top=h+.17;
  // Vertical section: trapezoidal front, top curve, rear and dark plinth.
  const profile=[[-.102,.51],[-.054,top-.22],[.015,top-.095],[.097,top-.008],[.228,top+.027],[.72,top+.027],[1.068,top-.035],[1.155,top-.13],[1.157,.57]];
  for(let i=1;i<profile.length;i++){
   const [u,v]=profile[i-1],[a,b]=profile[i];
   const mat=i===1?0:20, tint=i<3?face:cap;
   quad([L,v,u],[R,v,u],[R,b,a],[L,b,a],tint,mat,w,.19);
   quad([L+.035,v,u],[L+.035,b,a],[L+.035,b,1.154],[L+.035,v,1.154],cap,20);
   quad([R-.035,v,1.154],[R-.035,b,1.154],[R-.035,b,a],[R-.035,v,u],face,20);
  }
  const u=material===15?18.2:18.9,v=material===15?2.16:2.14;
  quad([R-.042,.57,-.106],[L+.042,.57,-.106],[L+.042,top-.242,-.061],[R-.042,top-.242,-.061],face,material,u,v);
  box(x,.48,w,.86,.305,ped,.238,20);
  box(x,.54,w-.035,.925,.105,0x858075,.527,20);
  for(let i=1;i<Math.round(w/.85);i++)box(x-w*.5+i*.85,.052,.024,.034,.26,0x77736B,.265,0);
 }
 plinth(7.78,13.4,2.06,16);plinth(-6.7,15.54,1.87,15);
}
export function detailGarden(m){
 const {quad,tri,box,rect,polygon,ribbon,beam,path,disc,pole}=m;
 // low stone edging follows the photoreferenced flower-bed/perimeter break.
 const border=[[-20,-9.02],[-16.9,-9.30],[-12.5,-9.06],[-6.8,-8.40],[-1.8,-7.46],[4.1,-6.85],[10.6,-6.10],[15.8,-5.68]];
 ribbon(border,.18,0xB8B7A9,.241,20,0,.091);
 ribbon(border,.042,0x686D64,.245,0,-.117);
 for(const side of [-1,1])ribbon([[-20.75,2+side*9.95],[20.72,2+side*9.95]],.13,0xCECEC1,.143,20,0,.038);
 // Photo 01 shows a seam separating the dark pool from paving. Drain slots
 // are understated where visible, not represented as verified infrastructure.
 for(let i=0;i<24;i++){
  const x=-19.7+i*.395;
  rect(x,-8.0,.28,.016,0x82867A,.132,0,.023);
 }
 // Small public-facing glass booth and nearby posts as seen to the right of the sign.
 // These are exterior indicia only, not circulation/security details.
 const gx=-20.9,gz=1.48, sw=2.12, sd=2.74;
 box(gx,gz,sw,sd,.46,0xADB9B5,.16,20);
 box(gx,gz,sw-.20,sd-.15,1.72,0x537881,.62,13,0,0xDFE3DC);
 box(gx,gz,sw+.38,sd+.62,.118,0xD8DEDB,2.38,20);
 for(const x of [-1,1])for(const z of [-1,1])box(gx+x*(sw*.49),gz+z*(sd*.49),.09,.09,1.9,0xC1CECA,.56,0);
 for(let i=0;i<3;i++){
  const cx=gx-i*.90-1.18,cz=gz-.09-i*.47;
  box(cx,cz,.34,.58,.93,0xAFB5AC,.17,20);
  box(cx,cz,.39,.62,.071,0xECEEE2,1.08,20);
 }
 for(const x of [-22.05,-18.45]){
  pole(x,1.07,.048,2.81,0xE4E8DD,.16,0,6);
  const x2=x+(x< -20.2?.54:-.51);
  quad([x-.035,2.9,1.07],[x+.035,2.9,1.07],[x2+.036,3.85,1.95],[x2-.034,3.85,1.95],0xDDE2DA);
 }
 const awning=[[-22.25,3.00,.79],[-18.12,3.00,.79],[-18.47,3.20,2.58],[-21.90,3.25,2.58]];
 quad(...awning,0xD1DED9,20);quad(awning[3],awning[2],awning[1],awning[0],0xCED8D2,20);
}
