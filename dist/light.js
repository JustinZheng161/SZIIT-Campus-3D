// Orthographic height rasters baked once for soft shadows, ambient occlusion and lamp falloff.
// The same rasters are used by the WebGL and software paths.
export const tile=1760;
export function lightmaps(model,size=2048){
 const {positions:p,indices:idx,colors,lamps,park}=model;
 const stride=size*size, buf=new Uint8Array(stride*4), scale=size/tile;
 function project(axis,sx,sz){
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   const h0=p[a+1],h1=p[b+1],h2=p[c+1];
   if(h0<.44&&h1<.44&&h2<.44||colors[4*idx[i]+3]===18)continue;
   let x0=(p[a]+880+h0*sx)*scale,z0=(p[a+2]+880+h0*sz)*scale,
       x1=(p[b]+880+h1*sx)*scale,z1=(p[b+2]+880+h1*sz)*scale,
       x2=(p[c]+880+h2*sx)*scale,z2=(p[c+2]+880+h2*sz)*scale,
       loX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),hiX=Math.min(size-1,Math.floor(Math.max(x0,x1,x2))),
       loZ=Math.max(0,Math.floor(Math.min(z0,z1,z2))),hiZ=Math.min(size-1,Math.floor(Math.max(z0,z1,z2)));
   if(loX>hiX||loZ>hiZ)continue;
   x1-=x0;z1-=z0;x2-=x0;z2-=z0;
   const det=x1*z2-z1*x2;
   if(Math.abs(det)<1e-5) continue;
   const dx=z2/det,dz=-x2/det,ex=-z1/det,ez=x1/det;
   for(let z=loZ;z<=hiZ;z++){
    let l=dx*(loX+.5-x0)+dz*(z+.5-z0),r=ex*(loX+.5-x0)+ez*(z+.5-z0),off=4*(loX+z*size)+axis;
    for(let x=loX;x<=hiX;x++,off+=4,l+=dx,r+=ex){
     if(l>=0&&r>=0&&l+r<=1){
      const y=Math.min(255,Math.round(3*(h0+(h1-h0)*l+(h2-h0)*r)));
      if(y>buf[off])buf[off]=y
     }
    }
   }
  }
 }
 function stamp(x,z,rad,channel,power){
  x=(x+880)*scale;z=(z+880)*scale;rad*=scale;
  const s=Math.max(0,Math.floor(x-rad)),e=Math.min(size-1,Math.ceil(x+rad)),a=Math.max(0,Math.floor(z-rad)),b=Math.min(size-1,Math.ceil(z+rad)),f=1/(rad*rad);
  for(let k=a;k<=b;k++)for(let j=s;j<=e;j++){const d=((j-x)**2+(k-z)**2)*f;if(d<1){const offset=(j+k*size)*4+channel;buf[offset]=Math.min(255,buf[offset]+Math.floor(power*255*(1-d)**3))}}
 }
 project(0,.79,-.49);project(1,0,0);
 for(let [x,y,z,s] of lamps)stamp(x,z,10*s,2,.8);
 for(let [x,z,r] of park)stamp(x,z,r*2.1,3,.93);
 return {data:buf,size}
}
export function gateSigns(){
 const el=document.createElement('canvas');el.width=2048;el.height=512;const ctx=el.getContext('2d');
 ctx.fillStyle='#FBFAF1';ctx.fillRect(0,0,2048,512);ctx.fillStyle='#125C9E';ctx.textAlign='center';ctx.textBaseline='middle';
 function line(text,y,size,spacing,font,x=1024){
  ctx.font='bold '+size+'px '+font;
  const chars=Array.from(text),w=chars.reduce((a,t)=>a+ctx.measureText(t).width,0)+(chars.length-1)*spacing;
  let u=x-w*.5;
  for(let t of chars){const k=ctx.measureText(t).width;ctx.fillText(t,u+k*.5,y);u+=k+spacing}
 }
 line('深圳信息职业技术大学',95,141,33,'"STKaiti","KaiTi","Noto Serif CJK SC",serif');
 line('SHENZHEN UNIVERSITY OF INFORMATION TECHNOLOGY',206,55,5,'Arial,sans-serif');
 // Circular plaque insignia, reconstructed as vector strokes, not a downloaded logo.
 ctx.save();const cx=229,cy=384;
 function ring(r,w){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.lineWidth=w;ctx.strokeStyle='#17669F';ctx.stroke()}
 ring(81,8);ring(67,3);ring(48,4);
 ctx.font='bold italic 35px Arial,sans-serif';ctx.fillText('SIT',cx,cy+2);
 ctx.font='bold 11px Arial,sans-serif';ctx.fillText('SHENZHEN',cx,cy-55);ctx.fillText('2002',cx,cy+56);ctx.restore();
 line('从这里开始  不一样的精彩',354,110,20,'"Microsoft Yahei","Noto Sans CJK SC",sans-serif',1182);
 line('START HERE  MAKE A DIFFERENCE',458,47,13,'Arial,sans-serif',1182);
 return el
}
export function exteriorSigns(){
 const el=document.createElement('canvas');el.width=1024;el.height=512;
 const c=el.getContext('2d');c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 function text(t,x,y,font,main,stroke,width){
  c.font=font;c.fillStyle=main;c.strokeStyle=stroke;c.lineWidth=width;c.strokeText(t,x,y);c.fillText(t,x,y);
 }
 const cn='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
 // Typeface and tracking are approximations of lettering visible on school photos.
 text('大 礼 堂',512,82,'bold 116px '+cn,'#e7d4ad','#82694c',8);
 text('Auditorium',512,196,'bold 64px Arial','#e7d4ad','#82694c',6);
 for(const [i,n] of [2,3].entries()){
  const x=i*384;
  text('学思楼 '+n,x+192,348,'bold 70px '+cn,'#34464C','#859797',4);
  text('Xuesi Building '+n,x+192,435,'bold 27px Arial','#33454F','#859797',2);
 }
 for(const [i,n] of ['图','书','馆'].entries())
  text(n,896,299+i*75,'bold 57px '+cn,'#BFAB86','#867650',5);
 return el;
}
