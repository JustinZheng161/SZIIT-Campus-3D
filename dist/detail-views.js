import {courtView} from './court-geometry.js';
import {landmarks} from './layout.js';
const [x,z]=landmarks.north.p;
export const closeViews={
 college:courtView,
 north:{x:x-2.9,z:z-.55,y:1.68,a:2.51,b:.096,d:23.9,title:'北门 · 一石一水',text:'圆角石牌与反射池之后，是深色树皮、白色干基和透空树冠。照片不能定位的树不逐棵配位。'},
 lakeside:{x:-81.7,z:73.3,y:1.5,a:.70,b:.13,d:44.3,title:'湖岸 · 折桥两端',text:'灰白桥面折线、两道细栏、立柱和贴水踏步。保留公开地图上可核的桥形。'},
 dorms:{x:394.0,z:3.9,y:13.1,a:.56,b:.15,d:133.3,title:'乐群 · 树下的楼脚',text:'宿舍外廊与路侧透空树冠叠在一起；可见横向窗带、楼梯槽和架空柱列。从球场一侧看，不标未确认的子栋号。'}
};
