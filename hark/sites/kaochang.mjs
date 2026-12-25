// 试院（兼家塾、外客下处）：园门内西侧高台上。正面朝本地 +z（网页里转 π/2，朝东对着入园的路）。
// 拼法：秋爽斋晓翠堂（原怡红院正房抱厦，前檐明间已开门）→ 讲堂；堂内四排书案（每排四张，中留过道）+ 讲案；
// 西梢间设一张榻、一架屏风作外客歇脚处；程序化门楼与院墙。
import {H} from './_lib.mjs';
export default async Kit=>{const K=new Kit('kaochang');const I=new Kit('kaochang_in');
 const atH=[0,0,4.47];
 await K.take('qiushuang',[-9.25,-0.05,-15.6,9.25,11,0.02],{at:atH});
 H.walls(K,[[-11.5,-11,-11.5,11],[11.5,-11,11.5,11],[-11.5,11,-1.2,11],[1.2,11,11.5,11]]);
 H.gateHouse(K,0,11,{w:2.4});
 H.pave(K,-11.3,-10.8,11.3,10.8,0.05);K.box('M_青石',[-1.1,-0.1,3.2,1.1,0.09,10.9],{col:'walk'});
 const F=0.81,R=[-7.65,-13.09+atH[2],7.65,-1.8+atH[2]];
 // 讲案（北面正中，面朝南）+ 太师椅
 H.table(I,0,R[1]+1.3,F,{w:1.8,d:0.8,h:0.85,wood:'M_紫檀'});H.deskItems(I,0,R[1]+1.3,F+0.85);H.stool(I,0,R[1]+0.6,F,{wood:'M_紫檀',s:0.5,h:0.5});
 // 四排书案，学生面朝讲案（凳在案南）
 const rows=[R[1]+3.0,R[1]+4.6,R[1]+6.2,R[1]+7.8];
 for(const z of rows)for(const x of[-4.6,-2.4,2.4,4.6]){H.desk(I,x,z,F,{w:1.15,d:0.5,face:1});H.deskItems(I,x,z,F+0.78);}
 // 西梢间：榻 + 屏风（外客歇脚）
 I.box('M_紫檀',[R[0]+0.25,F,R[1]+0.5,R[0]+1.15,F+0.45,R[1]+2.6],{col:true});I.box('M_锦缎',[R[0]+0.28,F+0.45,R[1]+0.55,R[0]+1.12,F+0.52,R[1]+2.55]);
 I.box('M_紫檀',[R[0]+1.4,F,R[1]+3.0,R[0]+1.46,F+1.9,R[1]+5.2],{col:true});I.box('M_画绢',[R[0]+1.465,F+0.2,R[1]+3.1,R[0]+1.47,F+1.8,R[1]+5.1]);
 H.scroll(I,0,R[1]+0.02,F+1.5,1.4,1.6,'z+','M_山水图');
 for(const s of K.log)console.log(s);
 await K.write();await I.write('kaochang_in','kaochang_in');console.log('ROOMS',JSON.stringify([[R[0],R[1],R[2],R[3],F]]));};
