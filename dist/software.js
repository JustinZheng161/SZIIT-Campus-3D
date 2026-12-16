// WebGL-free path: reuse every indexed triangle, a perspective depth buffer and baked lightmaps.
import {Matrix4} from './three.module.min.js';
export function makeCPU(canvas,model,baked,signs,exteriorSigns,diningSigns){
 const ctx=canvas.getContext('2d',{alpha:false}),sign=signs.getContext('2d').getImageData(0,0,2048,512).data;
 const letters=exteriorSigns.getContext('2d').getImageData(0,0,1024,512).data;
 const caf=diningSigns.getContext('2d').getImageData(0,0,1024,768).data;
 const {positions:P,uvs:T,normals:N,indices:I,colors:C}=model;
 const {size:S,data:A}=baked, total=P.length/3;
 const tr=new Float32Array(3*total), pmat=new Matrix4(), floor=Math.floor, min=Math.min,max=Math.max,abs=Math.abs;
 let W,H,depth,frame,rgba;
 function resize(w,h){W=w;H=h;canvas.width=w;canvas.height=h;depth=new Float32Array(w*h);frame=ctx.createImageData(w,h);rgba=frame.data}
 function render(cam,sec,nt,du){
  const M=pmat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
  const day=1.-nt;
  const hr=229*day+51*nt+23*du,hg=246*day+79*nt-52*du,hb=247*day+103*nt-85*du;
  for(let y=0;y<H;y++){
   const v=max(0,min(1,((1-2*y/H)*cam.matrixWorld.elements[5]/cam.projectionMatrix.elements[5]-cam.matrixWorld.elements[9])*1.76));
   const r=(1-v)*hr+(85*day+7*nt)*v,g=(1-v)*hg+(176*day+23*nt)*v,b=(1-v)*hb+(223*day+44*nt)*v;
   for(let q=4*y*W;q<4*(y+1)*W;q+=4){rgba[q]=r;rgba[q+1]=g;rgba[q+2]=b;rgba[q+3]=255}
  }
  depth.fill(0);
  for(let i=0;i<P.length;i+=3){
   let x=P[i],y=P[i+1],z=P[i+2],w=M[3]*x+M[7]*y+M[11]*z+M[15],q=1/max(.1,w);
   tr[i]=W*.5*(1+(M[0]*x+M[4]*y+M[8]*z+M[12])*q);
   tr[i+1]=H*.5*(1-(M[1]*x+M[5]*y+M[9]*z+M[13])*q);
   tr[i+2]=w<.1?-q:q;
  }
  // Draw bulky near geometry before the ground for early depth rejection.
  for(let j=I.length-3;j>=0;j-=3){
   const a=I[j],b=I[j+1],c=I[j+2],i=a*3,k=b*3,l=c*3;
   const x0=tr[i],y0=tr[i+1],x1=tr[k],y1=tr[k+1],x2=tr[l],y2=tr[l+1],q0=tr[i+2],q1=tr[k+2],q2=tr[l+2];
   if(q0<0||q1<0||q2<0)continue;
   const left=max(0,floor(min(x0,x1,x2))),right=min(W-1,floor(max(x0,x1,x2))),top=max(0,floor(min(y0,y1,y2))),bottom=min(H-1,floor(max(y0,y1,y2)));
   if(left>right||top>bottom)continue;
   const det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
   if(abs(det)<.14)continue;
   const dx=(y2-y0)/det,dy=(x0-x2)/det,ex=(y0-y1)/det,ey=(x1-x0)/det;
   const ix=4*a,m=C[ix+3],br=C[ix],bg=C[ix+1],bb=C[ix+2];
   const sun=max(0,(-.79*N[i]+N[i+1]+.49*N[i+2])/174),up=N[i+1]/127;
   const windowed=(m===1||m===2||m===6||m===7||m===11||m===12||m===13||m===14);
   for(let y=top;y<=bottom;y++){
    let b1=dx*(left+.5-x0)+dy*(y+.5-y0),b2=ex*(left+.5-x0)+ey*(y+.5-y0);
    for(let x=left;x<=right;x++,b1+=dx,b2+=ex){
     if(b1<-.000001||b2<-.000001||b1+b2>1.000001)continue;
     const o=y*W+x,t=(1-b1-b2)*q0,u=b1*q1,v=b2*q2,q=t+u+v;
     if(q<depth[o])continue;
     const d=1/q,wx=(t*P[i]+u*P[k]+v*P[l])*d,wy=(t*P[i+1]+u*P[k+1]+v*P[l+1])*d,wz=(t*P[i+2]+u*P[k+2]+v*P[l+2])*d;
     let r=br,g=bg,bl=bb,lit=m===5?1:0;
     if(windowed||m===15||m===16||m===21||m===22||m===24||m===25||m===26||m===28||m===29||m===30){
      let s=(T[a*2]*t+T[b*2]*u+T[c*2]*v)*d,yt=(T[2*a+1]*t+T[2*b+1]*u+T[2*c+1]*v)*d;
      if(m===28||m===29||m===30){
       const pt=4*(min(1023,max(0,floor(s*1024)))+1024*(min(255,max(0,floor((1-yt)*255)))+(m-28)*256));
       if(caf[pt+3]<80)continue;r=caf[pt];g=caf[pt+1];bl=caf[pt+2];
      }else if(m===21||m===22||m===24||m===25||m===26){
       const sx=m===24?s*.375:m===25?.375+s*.375:m===26?.75+s*.25:s;
       const point=4*(min(1023,max(0,floor(sx*1024)))+1024*(min(255,max(0,floor((1-yt)*255)))+(m===21?0:256)));
       if(letters[point+3]<80)continue;
       r=letters[point];g=letters[point+1];bl=letters[point+2];
      }else if(m===15||m===16){
       const pt=4*(min(2047,max(0,floor(s*2048/(m===15?18.2:18.9))))+2048*min(511,max(0,floor(255-(yt/(m===15?2.16:2.14))*255)+(m===15?0:256))));
       r=sign[pt];g=sign[pt+1];bl=sign[pt+2];
      }else{
       const xx=s/(m===6?1.43:m===7?1.97:m===14?4.27:m===12?.59:2.45),yy=yt/(m===6?1.52:m===7?2.14:m===14?4.67:m===2?3.18:3.93);
       const R=m===6?.4:m===14?.112:m===7||m===13?.47:m===12?.305:.39;
       let glass=abs(xx-floor(xx)-.5)<R&&abs(yy-floor(yy)-.5)<R*(m===1?.76:1);
       if(glass){
        const mix=((floor(xx)*73856093^floor(yy)*19349663)>>>1)%79;
        lit=mix<28?.67:0;
        const v=.83+mix*.004;
        if(m===14){r=64;g=91;bl=99}else if(m===12){r=107;g=84;bl=69}else if(m===7){r*=v;g*=v;bl*=v}else{r*=v*.9;g*=v*.91;bl*=v*.94}
       }else if(m===12){r=193;g=155;bl=121}else if(m!==7&&m!==11){r=231;g=234;bl=229}
      }
     }
     if(m===23){
      const v=.92+(((floor(wx*.48)*98911^floor(wz*.48)*739^floor(wy*.31)*9719)>>>0)%61)*.002;
      r*=v;g*=v;bl*=v;
     }
     depth[o]=q;
     let light=0,shadow=0,tree=0;
     if(abs(wx)<812&&abs(wz)<812){
      let a=4*(floor((wx+880)*S/1760)+S*floor((wz+880)*S/1760));
      light=A[a+2]/255*max(0,1-wy*.12);tree=wy<.6?A[a+3]/255:0;
      const si=4*(floor((wx+880+.79*wy)*S/1760)+S*floor((wz+880-.49*wy)*S/1760));shadow=A[si]/3>wy+.59?1:0
     }
     const shade=sun*(1-shadow),oc=1-.21*tree;
     if(m===4||m===19){let f=.91+.12*((x*71+y*337)%61)/61;r=(m===19?54:75)*f;g=(m===19?67:104)*f;bl=(m===19?66:78)*f}
     const glow=nt*(lit*.92+light*.51)+du*.19*lit;
     const fog=min(.86,max(0,(d-555)*.00045));
     const off=4*o;
     rgba[off]=(r*((.55+.132*up+.45*shade)*day+.21*nt)*oc+255*glow+du*29*shade)*(1-fog)+hr*fog;
     rgba[off+1]=(g*((.65+.092*up+.39*shade)*day+.31*nt)*oc+195*glow-du*9)*(1-fog)+hg*fog;
     rgba[off+2]=(bl*((.75+.067*up+.299*shade)*day+.51*nt)*oc+115*glow-du*15)*(1-fog)+hb*fog;
    }
   }
  }
  ctx.putImageData(frame,0,0)
 }
 return{type:'软件三维渲染',render,resize}
}
