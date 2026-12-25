// 龙头寺（庙会）：园东边空地。正面朝本地 +z（网页里转 -π/2，朝西对着园路）。
// 拼法：栊翠庵整套拆开、拉开间距放进 34×34 米的大院：山门（去掉原匾立体字）、佛殿（连斗栱吻兽 longcui_xi、殿内佛像香炉陈设）、
// 东禅堂与耳房（连室内）、西厢；中间空出庙会场地：大香炉、两排货摊（木案、布篷、酒坛、竹筐、木桶）、石灯。
import {H} from './_lib.mjs';
export default async Kit=>{const K=new Kit('miaohui');const I=new Kit('miaohui_in');
 const dy=-0.8;
 await K.take('longcui',[-3.45,0.8,4.6,3.45,9,11.2],{at:[0,dy-0.05,8.6],ex:[[-0.95,3.75,9.2,0.95,4.55,9.9]]});
 const atF=[0,dy,-5];
 await K.take('longcui',[-6.3,0.75,-11.3,6.3,14,-3.3],{at:atF});await K.take('longcui_xi',[-6.3,0.75,-11.3,6.3,14,-3.3],{at:atF,col:false});
 await I.take('longcui_in',[-5,1,-9.4,5,8,-4.6],{at:atF});
 const atE=[3.9,dy,-1.5];
 await K.take('longcui',[6.5,0.75,-9.3,12.35,9,6.9],{at:atE});await K.take('longcui_xi',[6.5,0.75,-9.3,12.35,9,6.9],{at:atE,col:false});
 await I.take('longcui_in',[6.5,1,-9.3,12.35,8,6.9],{at:atE});
 const atW=[-3.9,dy,-1.5];
 await K.take('longcui',[-12.35,0.75,-1.9,-6.4,9,7.3],{at:atW});await K.take('longcui_xi',[-12.35,0.75,-1.9,-6.4,9,7.3],{at:atW,col:false});
 // 西南角（局部 x<-10.5、z>13，= 世界 x<114.5、z<-0.5）让给紫菱洲东墙，院墙在这里缩一个角，否则赭墙插进紫菱洲东厢书房
 H.walls(K,[[-17,-17,17,-17],[-17,-17,-17,13],[-17,13,-10.5,13],[-10.5,13,-10.5,17],[17,-17,17,17],[-10.5,17,-3.3,17],[3.3,17,17,17]],{body:'M_赭墙',hgt:3.2});
 H.pave(K,-16.8,-16.8,16.8,12.8,0.05);H.pave(K,-10.3,12.8,16.8,16.8,0.05);K.box('M_青石',[-1.6,-0.1,-8.4,1.6,0.09,16.8],{col:'walk'});
 // 庙会：两排货摊（x=±5.6，沿 z）
 for(const s of[-1,1])for(const z of[-3,1.5,6,10.5]){const x=s*5.8;H.table(K,x,z,0,{w:0.9,d:2.4,h:0.85,wood:'M_旧木'});
   for(const a of[-1,1])for(const b of[-1,1])K.cyl('M_旧木',x+a*0.55,z+b*1.3,0,2.3,0.04,6);
   K.box('M_青布',[x-0.8,2.3,z-1.5,x+0.8,2.36,z+1.5]);}
 for(const s of K.log)console.log(s);
 await K.write();await I.write('miaohui_in','miaohui_in');
 console.log('ROOMS',JSON.stringify({fodian:[-4.84+atF[0],-9.18+atF[2],4.84+atF[0],-4.83+atF[2],1.64+dy],chantang:[8.36+atE[0],-2.68+atE[2],11.08+atE[0],6.28+atE[2],1.34+dy],erfang:[7.47+atE[0],-8.48+atE[2],10.03+atE[0],-5.54+atE[2],1.29+dy]}));};
