// Original meshes, based on publicly visible exterior views. Plan offsets,
// thicknesses, and heights are modeling estimates, not surveys.
export const gateAnchors={
 south:{p:[76.2,484.4],angle:-.181,source:'665212648 / 665212658'},
 east:{p:[684.0,36.2],angle:1.392,source:'665212647'}
};
export function southGate({box,rect,quad,polygon,path}){
 const pale=0xBDC3C2,med=0x9CA9AA,glass=0x46626B,dark=0x3C4A4D;
 const shrine=17.75;
 // Two exterior volumes frame an open driveway; no gate/operational mechanisms.
 box(-18.7,-.8,9.45,7.7,3.0,pale,.14);box(-18.7,-.8,10.1,8.04,.44,0xCCD0CF,3.14);
 box(-18.4,3.10,7.2,.06,1.37,glass,1.20,13);
 for(const x of [-21.95,-19.75,-17.43,-15.32])box(x,3.20,.095,.065,1.6,dark,1.11);
 box(shrine,-.28,4.52,3.14,2.75,med,.14);box(shrine,1.319,3.6,.05,1.45,glass,1.10,13);
 for(let i=0;i<3;i++)box(shrine-1.19+i*1.18,1.37,.078,.064,1.65,dark,1.0);
 const a=[15.55,2.89,1.31],b=[20.05,2.89,1.31],c=[20.05,20.08,1.31],d=[15.55,18.42,1.31];
 const Q=v=>[v[0],v[1],-1.83];
 quad(a,b,c,d,0x889A9F,20,4.5,17);quad(Q(b),Q(a),Q(d),Q(c),0x9BA9AC,20,4.5,17);
 quad(b,Q(b),Q(c),c,0xA1ACAC,20,3.14,17);quad(Q(a),a,d,Q(d),0x6D8085,20,3.14,17);
 quad(d,c,Q(c),Q(d),0xCAD1D0,20,4.5,3.14);
 for(let i=1;i<6;i++)box(shrine,1.325,4.52,.028,.035,0x79888B,2.95+i*2.51);
 const island=[[-3.05,-5.25],[3.05,-5.25],[3.27,3.25],[2.63,5.76],[1.65,6.16],[-1.65,6.16],[-2.63,5.76],[-3.27,3.25]];
 polygon(island,0x7D8E69,.187,9);path([...island,island[0]],.24,0xDDDAD0,.219,20);
 // Short wing samples visible alongside the 2023 gateway. Render allowance
 // applies at world perimeter independently; no inventory of real fences.
}
export function eastGate({box,rect}){
 const stone=0xC4C7C2,cap=0xD3D4CC,interior=0x485859,band=0x899797;
 box(-23.2,0,21.0,8.2,5.1,stone,.14,20,0,cap,20);
 box(23.2,0,21.0,8.2,5.1,stone,.14,20,0,cap,20);
 box(0,0,67.4,9.25,2.05,cap,5.21,20,0,0xABAEAA,20);
 box(0,0,67.8,9.44,.30,0xCED2CC,7.23,20);
 for(const side of [-1,1]){
  box(side*21.3,-4.127,16.2,.06,1.76,interior,1.65,13);
  for(let i=0;i<6;i++)box(side*21.3-8.1+i*3.22,-4.17,.124,.067,1.78,cap,1.62,20);
  box(side*20.7,-4.632,23.3,.12,1.36,band,5.58);
  for(let j=0;j<5;j++)box(side*20.7,-4.737,23.3,.064,.068,0xA9B4B0,5.71+j*.233);
  box(side*13.2,0,.22,8.18,4.96,0xA7B2AB,.24,20);
  for(const x of [side*15.6,side*9.6,side*4.6])box(x,-.3,.72,.16,.057,0xEFE0BE,5.145,5);
 }
 box(0,-4.71,13.3,.12,1.47,0xDBDBD1,5.46,20); // blank facing: present inscription not verified
}
