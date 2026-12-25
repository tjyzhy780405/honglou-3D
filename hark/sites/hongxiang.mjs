// 红香圃（芍药栏、榆荫堂）：第六十二回宝玉生日“红香圃三间小敞厅内”摆席；湘云醉卧芍药裀的青板石凳。
// 拼法：栊翠庵西厢（三间，原面朝 +x，k=3 转成朝 +z）→ 榆荫堂，明间槅扇去掉作敞厅；堂内长席（程序化桌凳）；
// 前面两方芍药圃（朱漆矮栏围花池，网页里栽牡丹/芍药丛）、青板石凳、石桌，四周矮竹篱。
import {H} from './_lib.mjs';
export default async Kit=>{const K=new Kit('hongxiang');const I=new Kit('hongxiang_in');
 const at=[2.7,-0.8,3.6];
 // 前檐（原 x≈-8.33）明间（原 z 1.3–4.1）槅扇、窗纸去掉
 await K.take('longcui',[-12.35,0.75,-1.9,-6.4,9,7.3],{k:3,at,clip:0.3,ex:[{b:[-8.75,1.3,1.25,-7.9,4.45,4.15],m:/窗纸|朱漆|描金|绿漆/}]});
 K.cut(-1.45,-5.3,1.45,-4.2);
 K.box('M_青石',[-5,-0.6,-4.85,5,0.06,-3.6],{col:'walk'});
 // 堂内：长席一张 + 八个凳；北墙挂画
 const F=0.54;H.table(I,0,-6.45,F,{w:2.6,d:0.9,h:0.8,wood:'M_花梨'});
 for(const x of[-0.9,0,0.9])for(const s of[-1,1])H.stool(I,x,-6.45+s*0.75,F);for(const s of[-1,1])H.stool(I,s*1.65,-6.45,F);
 for(const [x,z] of[[-0.8,-6.5],[0.1,-6.3],[0.85,-6.55]])I.cyl('M_瓷白',x,z,F+0.8,F+0.85,0.13,12);
 // 芍药圃：两方花池（朱漆矮栏）
 for(const s of[-1,1]){const x0=s*2.2,x1=s*7.2;const a=Math.min(x0,x1),b=Math.max(x0,x1);K.box('M_花池土',[a,-0.2,0.5,b,0.25,5.5]);
   for(const [p,q,r,t] of[[a,0.5,b,0.5],[a,5.5,b,5.5],[a,0.5,a,5.5],[b,0.5,b,5.5]]){const ax=q===t;K.box('M_朱漆',ax?[p,0.25,q-0.05,r,0.75,q+0.05]:[p-0.05,0.25,q,p+0.05,0.75,t]);}
   K.col([a,0,0.5,b,0.75,5.5]);}
 // 青板石凳（湘云醉眠处）与石桌
 K.box('M_青石',[6.8,0.42,6.6,9.0,0.52,7.3]);for(const x of[7.1,8.7])K.box('M_青石',[x-0.12,0,6.7,x+0.12,0.42,7.2]);K.col([6.8,0,6.6,9.0,0.52,7.3]);
 H.stoneSet(K,-7.5,7.0);
 // 矮竹篱：前面留口
 H.fence(K,-11,-9,11,-9);H.fence(K,-11,-9,-11,9);H.fence(K,11,-9,11,9);H.fence(K,-11,9,-1.6,9);H.fence(K,1.6,9,11,9);
 K.box('M_青石',[-1.0,-0.1,-3.6,1.0,0.08,9],{col:'walk'});
 for(const s of K.log)console.log(s);
 await K.write();await I.write('hongxiang_in','hongxiang_in');console.log('ROOMS',JSON.stringify([[-4.0,-7.8,4.0,-4.7,F]]));};
