// Visible façade features; elevations/roof heights are artistic.
export function exteriorProfile(o){
 const key=o.osmName;
 if(key==='致远楼')return ['waterside','湖侧柱廊和幕墙网格 · 校方照片','photo'];
 if(key==='科技楼')return ['tech','竖向玻璃分格与层间带 · 校方照片','photo'];
 if(key==='图书馆')return ['library','公开报道称六层；只按校方照片近似画外露窗带与绿色屋顶','photo'];
 if(key==='大礼堂')return ['auditorium','玻璃面与挑檐 · 校方照片','photo'];
 if(o.sector==='知行楼')return ['practice','实训楼组外廊、层带 · 组团照片，逐栋朝向细节近似','group'];
 if(o.sector==='学思楼')return ['teaching','教学楼组窗带和色块 · 组团照片，逐栋细节近似','group'];
 if(o.kind==='dorm')return ['apartment','住宅楼组阳台、凹槽和底层柱廊 · 组团照片，逐栋细节近似','group'];
 if(o.kind==='gym'||o.kind==='swim')return [o.kind,'轮廓 · 校方照片；外墙分格示意','group'];
 if(/饭堂/.test(key))return ['canteen','地理轮廓与公开名称；外墙样式未核实','base'];
 return ['generic','地理底图轮廓；外立面和楼层未核实','base'];
}
export function facadeDetail({o,len,isBroad,side,face,P,quad}){
 const [style]=exteriorProfile(o),h=o.h;
 if(!isBroad)return;
 const fill=(y,H,c,m,d,u,v)=>{if(H>.025&&v-u>.0001)face(y,H,c,m,d,u,v)};
 let floors,bay,start,finish,styleGlass,column,base,separate;
 switch(style){
  case 'waterside': floors=11;bay=2.57;start=9.92;finish=h-.50;styleGlass=0x6D95A6;column=0xB4BDB9;base=0xC3CDC9;separate=0;break;
  case 'tech': floors=15;bay=2.62;start=.65;finish=h-.43;styleGlass=0x557F98;column=0xC3CBC7;base=0xB6C3C5;separate=0;break;
  case 'practice': floors=4;bay=3.52;start=.63;finish=h-.52;styleGlass=0x4F6E75;column=0xD7DBD2;base=0xBCBEB2;separate=1;break;
  case 'teaching': floors=4;bay=3.19;start=.82;finish=h-.53;styleGlass=0x688C96;column=0xDDE0D5;base=0xD8D8CE;separate=1;break;
  case 'apartment': floors=18;bay=2.78;start=(o.c[0]>=137&&o.c[0]<455)?3.74:.67;finish=h-.44;styleGlass=0x687779;column=0xCDD0C9;base=0xC4C6BE;separate=2;break;
  case 'library':floors=4;bay=3.0;start=.86;finish=h-.44;styleGlass=0x779DAB;column=0xBCCAC5;base=0xAFBDB9;separate=0;break;
  case 'auditorium':floors=2;bay=3;start=(side===0||side===1)?5.62:.56;finish=h-.74;styleGlass=0x638997;column=0xA8BDBA;base=0xB0BFBC;separate=0;break;
  case 'swim':floors=2;bay=4.1;start=.63;finish=h-.42;styleGlass=0x688994;column=0xAEB9B3;base=0xB0BEB9;separate=0;break;
  default:return;
 }
 const pitch=(finish-start)/floors;
 const m=Math.max(2,Math.min(42,Math.round((len-1.1)/bay))),a=Math.min(.017,.27/len),b=1-a,span=(b-a)/m;
 if(separate===1)face(start,finish-start,base,20,.051,a,b);
 for(let f=0;f<floors;f++){
  const y=start+f*pitch;
  const slab=style==='apartment'?.15:style==='waterside'?.12:.20;
  fill(y,slab,base,20,.225,a,b);
  if(separate===2&&f%4===0)fill(y+.15,.045,0xBAACA0,20,.239,a,b);
  for(let j=0;j<m;j++){
   const u=a+j*span,v=u+span;
   if(style==='tech'&&side%2===1&&y>8.7&&y<24.3&&u>.47)continue;
   if(style==='waterside'&&((side===1&&u<.35)||(side===2&&u>.60))&&y>24&&y<34)continue;
   if(separate===2&&((j+1+side)%5===0)){
    fill(y+.36,pitch-.61,0xB7BFB6,20,.133,u+span*.09,v-span*.09);
    continue;
   }
   const recess=(style==='practice'&&side%3!==1)||(style==='apartment'&&j%3!==0);
   const l=u+span*(recess?.07:.14),r=v-span*(recess?.07:.14);
   const low=separate===2?.49:recess?.57:style==='teaching'?.67:.29;
   const z=.079+(recess?.035:.074);
   fill(y+low,pitch-low-.35,styleGlass,recess?0:13,z,l,r);
   const w=Math.min(span*.1,.115/len),c=(l+r)/2;
   fill(y+low,pitch-low-.37,column,0,z+.066,c-w/2,c+w/2);
   if(style==='practice'||style==='apartment'){
    // Railing above the slab across visibly recessed bay; inferred spacing.
    if(recess){
     const rail=style==='apartment'?0x98A8A7:0x8D9A92;
     fill(y+.25,.085,rail,0,.304,l,r);fill(y+.91,.064,rail,0,.304,l,r);
     for(let k=1;k<=3;k++){const t=l+(r-l)*k/4;fill(y+.30,.64,rail,0,.304,t-w*.36,t+w*.36);}
    }
   }
   if(style==='teaching'&&side%4===1&&j===m-1)fill(y+.20,pitch-.23,0x9E6A57,20,.23,l,r);
  }
 }
 if(style==='auditorium'&&len>22)face(h-.32,.45,0xE6E6DD,20,.44);
}
