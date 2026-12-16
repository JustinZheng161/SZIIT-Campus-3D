export const diningSigns={
 '240478299':{key:'A',side:2,u:.51,map:'校方招标确认两层；地图标 A 饭堂。照片只核对门头，近路一面位置近似。',sign:28,fill:0x8B8D90},
 '1159092095':{key:'B',side:2,u:.59,map:'校方招标确认两层及位于乐群楼 B 栋组团；独立食堂轮廓不改宿舍。门头放在示意近路一侧。',sign:29,fill:0x143944},
 '1141356471':{key:'C',side:1,u:.48,map:'校方招标确认两层，公开地图标 C 饭堂。窗反照支持朝宿舍的大致侧面，门头位置仍近似。',sign:30,fill:0xA64F45}
};
export function diningPortico({o,side,len,face,quad,P,clockwise}){
 const d=diningSigns[o.id];if(!d||side!==d.side)return false;
 // Show only the exterior porch. Glass is filled and the doorway is not a
 // programmed access path. Retrofit is small against the existing shell.
 const c=d.u,b=Math.min(.29,7.5/len),a=c-b,z=c+b;
 const w=(d.key==='C'?.27:.22),panel0=d.key==='C'?3.82:3.97,panel1=d.key==='A'?6.05:d.key==='C'?6.0:5.76;
 const F=(y,v,h,m,k=.285,u=a,g=z)=>{if(g>u)face(y,v-y,h,m,k,u,g)};
 F(.13,panel0,0x344952,0,w,a,z);
 F(.21,panel0-.06,0x54707B,23,.316,a+.009,z-.009);
 // Different façade framing: A more narrow mullions and large upper
 // transom; B black rigid frames; C broader industrial window spans.
 const n=d.key==='A'?9:d.key==='B'?7:6;
 for(let j=0;j<=n;j++){
   const t=a+(z-a)*j/n,w=(j===0||j===n?.072:.043)/len;
   F(.18,panel0+.05,0x415157,0,.364,Math.max(0,t-w),Math.min(1,t+w));
 }
 for(const h of [.30,1.1,2.87,panel0])F(h,h+.086,0x40515A,0,.365,a,z);
 F(panel0,panel1,d.fill,0,.389,a,z);
 if(d.key==='A')for(let i=1;i<31;i++){
  const t=a+(z-a)*i/31;F(panel0+.045,panel1-.042,0x9BA0A3,0,.405,t-.021/len,t+.021/len);
 }
 if(d.key==='C')for(let i=1;i<8;i++){
  const y=panel0+(panel1-panel0)*i/8;F(y,y+.031,0xBE6F61,0,.403,a,z);
 }
 const v=(d.key==='A'?.81:.70)*b;let u=c-v,end=c+v;if(clockwise)[u,end]=[end,u];
 quad(P(u,panel0+.29,.455),P(end,panel0+.29,.455),P(end,panel1-.24,.455),P(u,panel1-.24,.455),0xFFFFFF,d.sign);
 F(panel1,panel1+.12,0xBBC4C2,20,.39,a,z);
 return true;
}
export function techUpper({d,len,face,quad,P}){
 const L=(y,t,col,m,d,u=0,v=1)=>{if(t-y>.018&&v-u>.0001)face(y,t-y,col,m,d,u,v)};
 const model=d.levels.filter(t=>t.n>=9);
 for(const {bottom:y,top:t,n,span:H,skin} of model){
  if(skin==='crown'){
   L(y,t,0xCEBCA1,20,.13);continue;
  }
  const h=H*.115,left=.30,right=.443;
  L(y,t,0xC4B59B,0,0,0,left);
  L(y,t,0x475A5F,0,-1.12,left,right);
  L(y,t,0xA1B4B8,0,.02,right,1);
  quad(P(left,t,-1.14),P(right,t,-1.14),P(right,t,.246),P(left,t,.246),0xCABEA8,20,len*(right-left),1.38);
  quad(P(left,y,.025),P(left,y,-1.14),P(left,t,-1.14),P(left,t,.025),0xD1C6AD,0);
  quad(P(right,y,-1.14),P(right,y,.025),P(right,t,.025),P(right,t,-1.14),0x829AA0,0);
  L(y,y+h,0xCEBEA2,20,.246,left,right);L(t-h*.67,t,0xCFC0A8,20,.24,left,right);
  // Left solid strip alternates tall vertical infill and pale backing;
  // on the right a larger contiguous upper blue screen steps out.
  for(let i=0;i<6;i++){
   const u=.024+i*.041;
   L(y+H*.24,t-H*.14,0x7792A0,23,(n+i)%3?.056:.09,u,u+.020);
  }
  const cells=13;for(let i=0;i<cells;i++){
   const p=right+i*(1-right)/cells,q=right+(i+1)*(1-right)/cells;
   L(y+.13,t-.15,(n*5+i*3)%14===4?0x628A9D:0x88A6B1,23,.161,p+.0015,q-.0015);
   if(i%2===0)L(y+.12,t-.12,0xA7BAC2,0,.175,p,p+.0017);
  }
  L(y,y+.085,0xB3C2C6,0,.162,right,1);
 }
}
export function diningAtlas(){
 const c=document.createElement('canvas');c.width=1024;c.height=768;const p=c.getContext('2d');
 p.textAlign='center';p.textBaseline='middle';p.lineJoin='round';
 const fonts='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
 for(const [i,words] of ['A食堂学生餐厅','B 饭 堂','C 食 堂'].entries()){
   p.font='bold '+(i===0?112:140)+'px '+fonts;
   p.strokeStyle=i===0?'#803945':i===1?'#ADC7C6':'#633429';p.lineWidth=i===0?9:6;
   p.fillStyle=i===0?'#F1E5DC':'#FAF7E8';p.strokeText(words,512,128+256*i);p.fillText(words,512,128+256*i);
 }
 return c;
}
