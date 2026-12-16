// Exterior-only references. Heights are normalized model units, not surveyed
// elevation. "minimum" means at least this level exists, not the whole count.
export const ref={
 photos:'https://www.suit-sz.edu.cn/xxgk/xxfg.htm',
 group:'https://sg.suit-sz.edu.cn/info/1072/1101.htm',
 twoTowers:'https://www.suit-sz.edu.cn/info/1007/13349.htm',
 towersWest:'https://www.suit-sz.edu.cn/info/1007/13351.htm',
 tower16:'https://dt.suit-sz.edu.cn/dtjs/hd/5.htm',
 lake:'https://www.suit-sz.edu.cn/info/1007/13344.htm',
 tower12:'https://zbcg.sziit.edu.cn/info/1006/1904.htm',
 library:'https://www.suit-sz.edu.cn/info/1007/13348.htm',
 gov2023:'https://www.thepaper.cn/newsDetail_forward_23886357',
 hall:'https://www.suit-sz.edu.cn/info/1007/13345.htm',
 teaching:'https://zbcg.suit-sz.edu.cn/info/1006/2025.htm',
 gallery:'https://www.suit-sz.edu.cn/info/1007/13350.htm',
 corridor:'https://zbcg.suit-sz.edu.cn/info/1006/4154.htm',
 practice2:'https://zbcg.sziit.edu.cn/info/1006/6604.htm',
 practice3:'https://ai.suit-sz.edu.cn/info/1069/1693.htm',
 practiceLink:'https://dt.suit-sz.edu.cn/info/1175/1863.htm',
 cA:'https://zbcg.suit-sz.edu.cn/info/1006/5697.htm',
 cBC:'https://zbcg.suit-sz.edu.cn/info/1006/6254.htm',
 gym3:'https://sports.sohu.com/20110810/n315967347.shtml',
 swim:'https://www.suit-sz.edu.cn/info/1007/13388.htm',
 map:'https://english.suit-sz.edu.cn/Campus_Life/Campus_Map.htm'
};
const C={
 base:'基座',col:'柱廊',ribbon:'连续窗带',glass:'分格式幕墙',fine:'密格幕墙',punch:'独立小窗',louver:'竖栅窗',corr:'开敞外廊',set:'退进层带',blank:'封闭墙带',crown:'压顶／设备挡板示意',wide:'大跨外墙',slit:'窄窗带',canopy:'挑檐底部'
};
export const layerLexicon=C;
const row=(far,bounds,skin,hint,camera,links)=>({far,bounds,skin,hint,camera,links});
// Layer tokens: type / relative storey height. Edge masks are specific to the
// mapped footprint's original ordered sides and scoped to visual estimates.
const type=(style,no,far,recipe,links,detail,hint,camera={})=>({style,no,far,recipe,links,detail,hint,camera});
export const designs={
 '220970864':type('tech','至少 16 层（校方报道）','minimum',[
  ['col',1.35],['glass',1.00],['glass',1.04],['set',1.02],['set',1.00],['set',1.00],
  ...Array.from({length:9},(_,i)=>['glass',i===0?1.08:1]),['glass',1.03],['crown',.18]
 ],['twoTowers','towersWest','tower16'],'青蓝窄幅幕墙，下部一侧出现方形凹框；按公开可见体量建模。','总层数、背面与玻璃单元尺寸未核实。',{angle:.77,side:2.02,glazed:[0,1,2,3],cut:[1,3]}),
 '220989369':type('tower','至少 12 层（校方招标）','minimum',[
  ['col',1.18],['col',1.00],['punch',1.02],['fine',1.00],['fine',1.00],['fine',1.00],
  ['set',1.04],['set',1.04],['fine',1.00],['fine',1.00],['fine',1.00],['fine',1.03],['crown',.16]
 ],['lake','twoTowers','tower12'],'湖侧白色密格与底部柱廊，另一个公开视角为浅白墙小窗和深色大凹口。','窗格是可见幕墙分隔；不从窗格倒推出内部楼层。',{angle:2.78,side:.57,glazed:[1,2,4,5],cut:[1,3]}),
 '1157133676':type('library','6 层（公开政务图文）','reported',[
  ['col',1.40],['ribbon',1.03],['ribbon',1.00],['ribbon',1.00],['ribbon',1.02],['crown',.26]
 ],['library','gov2023'],'短边前排柱廊加约四道蓝色窗带、屋面绿带；长边加细竖向分片。','六层是公开报道的整栋总数，外观窗带、露高、夹层或地表差异不拿来换算内部层数。',{angle:.29,side:1.76,glazed:[0,2],cut:[1,3]}),
 '240495004':type('hall','正式层数未核；3 个外观分段','visual',[
  ['col',1.21],['glass',1.12],['blank',.67]
 ],['hall','library'],'白浅灰外壳、悬挑入口及独立正面柱列，玻璃正面保留大礼堂字样。','三段是柱廊、玻璃和包边，不当作楼层数。',{angle:.41,side:1.74,glazed:[0,1,2,9],cut:[0,1]}),
 '220989368':type('teach','总层数未核；4 段示意','group',[
  ['col',.97],['ribbon',1.0],['ribbon',1.0],['set',.91]
 ],['twoTowers','teaching','corridor'],'狭长折线两翼，沿通廊方向表现横向窗带、架空段和收束顶边。','不添加未核同层连接跨的位置。',{angle:.79,side:2.16,cut:[1,5,8],ribbon:[2,3,4,6,7]}),
 '220989367':type('teach','总层数未核；4 段示意','group',[
  ['col',.91],['corr',1.06],['ribbon',1.02],['set',.88]
 ],['twoTowers','teaching','corridor'],'内折端采用通廊与带窗不同分段；立面节奏沿组团照片。','楼栋可识别，公开图未覆盖每个表面。',{angle:.70,side:2.3,cut:[0,3,4,6],ribbon:[1,2,5]}),
 '220989371':type('teach','总层数未核；5 个外部层段','group',[
  ['col',1.03],['ribbon',1.04],['ribbon',.94],['ribbon',.88],['blank',.40]
 ],['twoTowers','teaching','corridor'],'公开近图核对横窗、端部褐凹槽、最上方白色墙带和学思楼 3 字样。','浅墙封边不作实层计数。',{angle:.48,side:1.84,cut:[0,3,7,9,10],ribbon:[1,2,6]}),
 '220989370':type('teach','总层数未核；4 段示意','group',[
  ['col',1.10],['corr',1.01],['ribbon',.93],['ribbon',.88]
 ],['twoTowers','teaching','corridor'],'开口围合的内侧与外邻路不同，按组团可见窗带做保守近似。','本栋真实栏板开口和窗数未知。',{angle:.57,side:1.82,cut:[0,4,6],ribbon:[1,2,3,5]}),
 '242307922':type('practice','总层数未核；4 组外部层段','group',[
  ['col',1.16],['louver',1.07],['louver',.98],['set',.88]
 ],['gallery','group','corridor'],'裙层柱廊，上部暖灰竖栅，以靠北折角分段。','具体分窗未知。',{angle:.76,side:2.13,cut:[2,5,9],ribbon:[0,7,10]}),
 '228203927':type('practice','至少 5 层（校方招标）','minimum',[
  ['col',1.19],['louver',1.07],['louver',1.02],['corr',.99],['ribbon',.90]
 ],['practice2','gallery','corridor'],'五个结构层段与窄翼屋面；白边竖栅窗按组团照片。','第五层有公开文献；总楼层不宣称。',{angle:.62,side:2.14,cut:[1,3,6,7],ribbon:[0,5,9]}),
 '1141356469':type('practice','至少 4 层（校方公开）','minimum',[
  ['col',1.00],['corr',1.01],['louver',1.00],['louver',.89]
 ],['practice3','practiceLink','towersWest','gallery'],'校园官方资料明确科技楼间的连廊存在；可见外廊与围栏只复现楼体沿边，不推测跨间接点。','第四层为下限。未查证连廊高度与跨距，场景不新增封闭跨。',{angle:.76,side:2.50,cut:[0,4,8,9,11],ribbon:[2,3,6]}),
 '1141356468':type('practice','总层数未核；4 段示意','group',[
  ['col',1.0],['louver',.96],['corr',1.03],['ribbon',.95]
 ],['gallery','group','corridor'],'围合折翼内面以开间分段，外面采用浅灰栅栏窗。','逐面窗数及楼层总数未核。',{angle:.82,side:2.02,cut:[0,2,5,8,10],ribbon:[1,4,7]}),
 '1141356467':type('practice','总层数未核；4 段示意','group',[
  ['col',.99],['louver',1.06],['louver',1.02],['corr',.86]
 ],['gallery','group','corridor'],'外缘保留规则竖栅，顶部只做内侧局部栏板。','逐面窗数及楼层总数未核。',{angle:.61,side:2.19,cut:[1,6,8,12],ribbon:[3,4,9]}),
 '1141356466':type('practice','总层数未核；4 段示意','group',[
  ['col',1.06],['ribbon',1.08],['louver',.95],['set',.92]
 ],['gallery','group','corridor'],'细长锯齿足迹，每个翼段各用一个开间节奏；深灰底廊。','逐面窗数及楼层总数未核。',{angle:.82,side:2.19,cut:[1,4,7,12],ribbon:[0,3,5,8]}),
 '1136229449':type('practice','总层数未核；4 段示意','group',[
  ['col',1.15],['louver',1.0],['corr',.96],['set',.92]
 ],['gallery','group','corridor'],'教材区贴田径场侧的宽墙与内侧折翼区别处理；保留原绿色屋面。','照片只证组团，不冒称该栋后墙精确。',{angle:-.65,side:1.39,cut:[2,6,9],ribbon:[0,4,8]}),
 '240478299':type('foodA','2 层（校方招标）','confirmed',[
  ['base',1.02],['ribbon',1.0]
 ],['cA','gov2023','map'],'春晖园地理轮廓沿用；两层的矮层量体，入口侧用较长窗带。','外墙材料及背面未经单栋照片核验。',{angle:.8,side:2.18,ribbon:[0,3,4],cut:[0]}),
 '1159092095':type('foodB','2 层（校方招标）','confirmed',[
  ['base',1.04],['ribbon',.97]
 ],['cBC','gov2023','map'],'杜鹃阁两层，宿舍平台外接量体；复现伸出翼缘而非改动宿舍。','上下层用公开层数；窗位置和饰面示意。',{angle:.60,side:1.72,ribbon:[0,1],cut:[2]}),
 '1141356471':type('foodC','2 层（校方招标）','confirmed',[
  ['blank',.92],['glass',1.16]
 ],['cBC','gov2023','map'],'紫荆阁轮廓保留折线，低层偏封闭、上层玻璃窗带仅做示意。','不以餐饮功能推出具体窗门。',{angle:.54,side:1.87,ribbon:[0,2,3],cut:[1]}),
 '1136229446':type('sports','3 层（2011 公开场馆报道）','reported',[
  ['wide',1.1],['slit',.88],['wide',.90]
 ],['gym3','group','map'],'体育馆对外立面三段区分开门台、窄窗和场馆宽跨外墙，拱顶包络不变。','比赛场馆层数有历史报道，不把屋盖计层；内部没有改。',{angle:.23,side:1.91,cut:[2,3,4],ribbon:[0,5,6]}),
 '1138304436':type('swim','实际层数未核；2 个外露结构带','visual',[
  ['col',1.36],['wide',.90]
 ],['swim','group','map'],'校方照片只确认开敞跨度与高屋盖，采用大柱距与高檐带。','两个层带不等于建筑有两层，不假造侧面开窗。',{angle:.52,side:1.86,cut:[2,4,5,7],ribbon:[0]}),
 '240495005':type('plain','实际层数未核；3 段示意','schematic',[
  ['base',1.04],['ribbon',.96],['ribbon',.93]
 ],['map'],'地图确认独立外轮廓；均用不带门牌的中性层带。','没有可辨单栋立面。',{angle:.57,side:2.03}),
 '255632887':type('plain','实际层数未核；3 段示意','schematic',[
  ['base',1.18],['slit',.91],['punch',.89]
 ],['map'],'东段较长折线足迹，立面仅给结构高度层带。','名称、层数和外观都不猜作已知。',{angle:.85,side:2.14}),
 '1141356472':type('plain','实际层数未核；2 段示意','schematic',[
  ['base',1.02],['slit',.93]
 ],['map'],'平行四边形低体量，保留道路间原占地。','名称和单栋外观未有可靠来源。',{angle:.60,side:1.98}),
 '1149560834':type('plain','实际层数未核；单段示意','schematic',[
  ['wide',1]
 ],['map'],'狭长低体量，不添加二楼。','瓦片之外没有相符建筑证据。',{angle:.60,side:1.96}),
 '1149560835':type('plain','实际层数未核；单段示意','schematic',[
  ['wide',1]
 ],['map'],'东门内矩形小体量，暂不推断用途。','不能仅凭附近照片把它等同门楼或宿舍。',{angle:.52,side:2.03}),
 '1157133669':type('plain','实际层数未核；2 段示意','schematic',[
  ['base',1.04],['punch',.96]
 ],['map'],'狭长折线建筑随足迹分割墙段。','单栋用途、层数、背面未知。',{angle:.47,side:1.88}),
 '1267018552':type('plain','实际层数未核；2 段示意','schematic',[
  ['base',1.08],['wide',.94]
 ],['map'],'田径场西侧大折翼外观保留未辨轮廓，封闭矮墙带由地块投影示意。','不标成看台、宿舍或真实设施，层数未知。',{angle:.09,side:1.89})
};
export function levelsFor(building){
 const d=designs[building.id];if(!d)return null;
 const total=d.recipe.reduce((weight,l)=>weight+l[1],0),limit=building.h;
 let h=.14;
 const levels=d.recipe.map(([skin,w],i)=>{
  const bottom=h,h1=(limit-.14)*w/total;h+=h1;
  return {n:i+1,skin,label:C[skin],bottom,top:h,span:h1};
 });
 return {...d,levels};
}
