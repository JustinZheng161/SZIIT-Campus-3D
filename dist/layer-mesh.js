// Generates an exterior-only skin from explicitly modeled elevation tiers.
// Floor voids are deliberately capped by recessed opaque geometry: not interiors.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const swatches={
 tech:[0x9CAFB1,0xBAC7C5,0x52768A,0x2D4E5D,0x708A98,0xC8D1CE],
 tower:[0xE4E4DA,0xCDD5D0,0x577A8F,0x354E57,0x92A4A6,0xE7E7E2],
 library:[0xB6C6C1,0xDFE4D8,0x5D8795,0x44676F,0x7A9AAB,0xD8E0D4],
 hall:[0xD5DAD4,0xE5E5DA,0x7494A4,0x46616A,0x9AAEAC,0xEEF0E6],
 teach:[0xDDDDD2,0xE7E8DC,0x607E8A,0x5D6660,0x9F6C56,0xEFF0E4],
 practice:[0xD1D1C4,0xDEDED4,0x596D6B,0x66665D,0xB89F79,0xDDE1D3],
 sports:[0xA4AFAE,0xC7CECB,0x688692,0x587071,0xA9B3B6,0xDADFD8],
 swim:[0xA5ABA3,0xC6C9C5,0x648B92,0x547470,0x8FABA6,0xD6D8D0],
 foodA:[0xDDD9CD,0xC9C7BA,0x627F89,0x746C60,0xAB9378,0xDFE1D2],
 foodB:[0xC6CBC6,0xD5DADE,0x5F838F,0x616F72,0x8EA2A2,0xDDDED5],
 foodC:[0xCFC8B9,0xE0DAD1,0x63848D,0x69706C,0xB7A386,0xE5E0CF],
 plain:[0xB2BAB2,0xC1C6BC,0x748582,0x667572,0xA5ACA8,0xD0D5CB]
};
export function buildFacadeEdge({o,d,side,len,P,face,quad,pole,fine}){
 const [wall,slab,glass,dark,accent,trim]=swatches[d.style];
 const openingFaces=d.camera.cut||[],windowFaces=d.camera.ribbon||[],glazedFaces=d.camera.glazed||[];
 const open=openingFaces.includes(side),alternate=windowFaces.includes(side),fullglass=glazedFaces.includes(side);
 const broad=len>6, over=(d.style==='hall'&&open)||(d.style==='library'&&open);
 const r0=clamp(.24/len,.005,.12),r1=1-r0;
 const bayLen=d.style==='tower'?2.02:d.style==='tech'?2.6:d.style==='hall'?3.37:d.style==='swim'?6.7:alternate?4.5:3.8;
 const M=clamp(Math.ceil((r1-r0)*len/bayLen),1,fine?34:24);
 const delta=(r1-r0)/M;
 const screen=(a,b,u,v,c)=>face(a,b-a,c,23,.075,u,v);
 const returns=(u,v,y,H,near,far,c)=>{
  quad(P(u,y,near),P(u,y,far),P(u,y+H,far),P(u,y+H,near),c,20);
  quad(P(v,y,far),P(v,y,near),P(v,y+H,near),P(v,y+H,far),c,20);
 };
 const lip=(y,h,w,c=slab,u=0,v=1)=>{
  face(y,h,c,20,w,u,v);
  if(broad&&h>.085&&Math.abs(w)>.12)quad(P(u,y+h,0),P(v,y+h,0),P(v,y+h,w),P(u,y+h,w),c,20);
 };
 const pillars=(bottom,span,depth,step,wide,rounded=false)=>{
  const n=clamp(Math.round(len/step),2,23);
  for(let i=0;i<=n;i++){
    const u=(i+.20)/(n+.4),w=wide/len;
    if(rounded){const p=P(u,bottom,depth);pole(p[0],p[2],wide,span,trim,bottom,20,8);continue;}
    face(bottom,span,trim,20,depth,u-w,u+w);
    returns(u-w,u+w,bottom,span,depth,depth-.35,slab);
   }
 };
 for(const {n,skin:initial,bottom:y,top,span:H} of d.levels){
  let skin=initial;
  if(!broad&&!['blank','base','crown','wide'].includes(skin))skin=skin==='col'?'base':'punch';
  if(d.style==='tower'&&broad){
   if(initial==='fine'&&!fullglass)skin='punch';
   if(initial==='punch'&&fullglass)skin='fine';
  }
  // Narrow return faces of open teaching corridors are always enclosed here
  // unless the photos establish on which public side they read as an arcade.
  if(skin==='corr'&&!open)skin=alternate?'ribbon':'louver';
  if(skin==='col'&&!open&&d.style!=='tower'&&d.style!=='tech'&&d.style!=='swim')skin=alternate?'ribbon':'base';
  if(skin==='set'&&!open)skin=fullglass?'glass':alternate?'ribbon':'punch';
  const band=clamp(H*.104,.09,.43),floor=y+band,up=top-band*.76;
  if(skin==='crown'||skin==='blank'){
   face(y,H,skin==='crown'?trim:wall,20,0);
   if(skin==='crown')lip(top-.12,.12,.14,slab);
   else if(n>1)lip(y,.11,.077,slab);
   continue;
  }
  if(skin==='col'||skin==='corr'){
   const depth=over?-1.75:d.style==='tower'?-1.18:skin==='col'?-.65:-.53,w=over?.38:skin==='corr'?.35:.20;
   // Opaque shadowed wall across the back of the recessed exterior strip.
   face(y,H,dark,0,depth);
   if(broad){
    quad(P(0,top,depth),P(1,top,depth),P(1,top,w),P(0,top,w),slab,20);
    lip(y,band,w);lip(up,top-up,w,trim);
    pillars(floor,up-floor,over?.13:.075,over?6.5:d.style==='swim'?7.5:d.style==='tower'?3.78:4.44,d.style==='tower'?.26:.18,over);
   }
   if(skin==='corr'&&H>1.6){
    lip(floor+.085,.31,w+.018,slab,r0,r1);
    lip(floor+.89,.067,w+.019,dark,r0,r1);
    for(let i=1;i<Math.min(M*2,50);i++){
     const t=r0+(r1-r0)*i/Math.min(M*2,50);face(floor+.31,.60,dark,0,w+.024,t-.035/len,t+.035/len);
    }
   }
   if(over||d.style==='tower')for(let j=0;j<M;j++){
    const u=r0+j*delta+delta*.04,v=u+delta*.84;
    face(floor+.36,Math.max(.2,up-floor-.53),j%3===1?glass:dark,23,depth+.041,u,v);
   }
   continue;
  }
  if(skin==='set'){
   // Partial recess is an outer-layer notch; opaque base throughout.
   const a=d.style==='tech'?.49:d.style==='tower'?.23:.08,b=d.style==='tech'?.94:d.style==='tower'?.64:.84,depth=d.style==='tech'?-.63:d.style==='tower'?-.51:-.25;
   face(y,H,wall,20,0,0,a);face(y,H,wall,20,0,b,1);face(y,H,dark,0,depth,a,b);
   returns(a,b,y,H,0,depth,accent);
   lip(y,band,.24,trim,a,b);lip(up,top-up,.24,slab,a,b);
   pillars(floor,up-floor,.03,d.style==='tech'?6.8:7.3,.11);
   if(d.style==='teach'){
    face(floor,Math.max(.1,up-floor),accent,20,.035,b,Math.min(1,b+.088));
    face(floor+.47,Math.max(.15,up-floor-.63),glass,23,depth+.06,a+.024,b-.024);
   }
   continue;
  }
  if(skin==='wide'){
   face(y,H,wall,20,0);
   lip(y,band,.12,slab);
   if(n===1&&open&&broad){
    const begin=.14,end=.58;
    face(floor,up-floor,dark,0,.027,begin,end);
    for(let j=0;j<4;j++)face(floor+.08,up-floor-.16,glass,23,.073,begin+j*.102,begin+j*.102+.075);
    lip(up-.15,.18,.4,trim,begin-.02,end+.02);
   }
   continue;
  }
  const large=(skin==='glass'||skin==='fine'||(skin==='ribbon'&&d.style==='library'));
  if(large){
   // Glass retains one backing plane; independent panels align vertically.
   face(y,H,wall,20,0);
   lip(y,band,d.style==='library'?.35:.115,trim);
   if(d.style==='hall'&&!fullglass)continue;
   const cells=skin==='fine'?Math.min(45,M*2):M;
   const step=(r1-r0)/cells;
   for(let i=0;i<cells;i++){
    const u=r0+step*i,v=u+step;
    if(skin==='fine'){
      for(const g of [0,1]){
       const a=floor+(up-floor)*g/2+.043,b=floor+(up-floor)*(g+1)/2-.036;
       screen(a,b,u+step*.12,v-step*.10,glass);
      }
      if(i%2===0)face(floor,up-floor,trim,0,.116,u-.012/len,u+.025/len);
    }else{
      const tone=d.style==='tech'&&(i+2*n)%5===3?accent:glass;
      screen(floor+(d.style==='tech'?H*.09:.02),up,u+step*.036,v-step*.036,tone);
      if(d.style==='tech'&&(i+n)%4===0)face(floor,up-floor,slab,20,.105,u,u+step*.10);
      else if(fine)face(floor,up-floor,accent,0,.092,u,u+.034/len);
    }
   }
   continue;
  }
  face(y,H,wall,20,0);
  lip(y,band,skin==='ribbon'?.25:skin==='louver'?.19:.105,slab);
  const isFood=d.style.startsWith('food'),U=skin==='punch'? .32:skin==='slit'?.45:skin==='base'?.34:.20,
        V=skin==='slit'?.26:skin==='punch'?.47:skin==='ribbon'?.64:.68;
  const gap=skin==='punch'?.30:skin==='base'?.16:skin==='slit'?.13:skin==='louver'?.06:.09;
  for(let i=0;i<M;i++){
   if(d.far==='schematic'&&((side+i)%2||M===1))continue;
   if(d.style==='teach'&&!alternate&&n===1&&i%2)continue;
   if(isFood&&n===1&&!open&&(i+side)%3===0)continue;
   const u=r0+delta*(i+gap),v=r0+delta*(i+1-gap),b=y+H*U,hh=clamp(H*V,.14,top-b-.06);
   face(b,hh,glass,23,.082,u,v);
   if(skin==='louver')for(let j=1;j<(fine?6:4);j++){
    const T=u+(v-u)*j/(fine?6:4);face(b,hh,accent,20,.25,T-.047/len,T+.047/len);
   }
   if(skin==='ribbon'&&M<25&&v-u>.035){
     const c=(u+v)/2;face(b,hh,trim,0,.107,c-.031/len,c+.031/len);
     face(b,Math.min(.115,hh/4),slab,20,.24,u,v);
   }
   if(skin==='base'&&open&&i%2===0)lip(b+hh,.10,.37,trim,u-.027,v+.027);
  }
 }
}
