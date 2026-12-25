// 沁芳闸：第二十三回宝玉“携了一套《会真记》，走到沁芳闸桥边桃花底下一块石上坐着”，与黛玉共读西厢、葬花。
// 园里“沁芳闸”那条路跨水的平桥就是闸桥；原点放在桥心（水面），本地 +z 顺桥身。
// 程序化：桥旁（本地 x=+4）一道石闸：五座分水石墩、横压石梁，两头闸槽里插着闸板，中间三孔闸板提起、清水泻下、起白沫；
// 东岸桥头拼一座小闸亭（沁芳亭亭身，同滴翠亭的拆法），亭中石桌石凳；网页里再摆一块卧石、几株碧桃。
import {H} from './_lib.mjs';
export default async Kit=>{const K=new Kit('qinfangzha');
 const X=4.2,Z0=-9.2,Z1=9.2,N=4;
 for(let i=0;i<=N;i++){const z=Z0+(Z1-Z0)*i/N;K.box('M_青石_水渍',[X-0.7,-2.0,z-0.45,X+0.7,1.35,z+0.45],{col:true});K.box('M_青石',[X-0.75,1.35,z-0.5,X+0.75,1.5,z+0.5]);}
 K.box('M_青石',[X-0.45,1.5,Z0-0.5,X+0.45,1.85,Z1+0.5],{col:true});   // 闸梁
 for(let i=0;i<N;i++){const za=Z0+(Z1-Z0)*i/N+0.45,zb=Z0+(Z1-Z0)*(i+1)/N-0.45;const open=i===1||i===2;
   const y0=open?0.95:-1.6,y1=open?1.45:0.35;
   for(let k=0;y0+k*0.16<y1;k++)K.box('M_旧木',[X-0.08,y0+k*0.16,za,X+0.08,Math.min(y1,y0+k*0.16+0.15),zb]);
   if(open){K.box('M_泻水',[X-0.1,0.02,za+0.05,X+0.1,0.32,zb-0.05]);
     const q=[[X-0.1,0.3],[X-0.6,0.22],[X-1.1,0.1],[X-1.6,0.03]];for(let j=0;j<3;j++)K.box('M_泻水',[q[j+1][0],q[j+1][1],za+0.05,q[j][0],q[j][1]+0.02,zb-0.05]);
     K.box('M_水沫',[X-2.6,0.0,za,X-1.2,0.06,zb]);}}
 // 东岸闸亭（本地 (6.5,15)），台面 0.6
 const PX=6.5,PZ=15.5,Y=0.6;
 await K.take('qinfang',[-3.7,2.5,-3.7,3.7,9.5,3.7],{mat:/朱漆|绿漆|描金|匾心|灰瓦|旧木|沁芳脊/,at:[PX,Y-2.62,PZ],col:false});
 K.box('M_青石',[PX-3.9,-1.2,PZ-3.9,PX+3.9,Y,PZ+3.9],{col:'walk'});
 for(const sx of[-1,1])for(const sz of[-1,1])K.col([PX+sx*2.1-0.2,Y,PZ+sz*2.1-0.2,PX+sx*2.1+0.2,Y+3.2,PZ+sz*2.1+0.2]);
 for(const [dx,dz] of[[0,-3.9],[-3.9,0]])H.steps(K,PX+dx,PZ+dz,2.0,Y,{dir:-1,axis:dx?'x':'z',n:3});
 H.stoneSet(K,PX,PZ,Y);
 for(const s of K.log)console.log(s);await K.write();};
