// 拼装配方共用的小件：院墙、铺地、台阶、栏杆、桌凳、游廊（材质名都用网页 BMR 里已有的配方）
export const H={};
// 院墙：segs=[[x0,z0,x1,z1],…]（轴向），青砖下碱 + 白灰（或赭）墙身 + 灰瓦墙帽；col 挡人
H.walls=(K,segs,{body='M_白灰墙',hgt=2.9,T=0.45}={})=>{for(const [x0,z0,x1,z1] of segs){const ax=Math.abs(z1-z0)<1e-6;const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(z0,z1),d=Math.max(z0,z1);
  const L=(ax?b-a:d-c)+T;const cx=(a+b)/2,cz=(c+d)/2;const R=(w,h0,h1,pad)=>ax?[cx-L/2-pad,h0,cz-w/2,cx+L/2+pad,h1,cz+w/2]:[cx-w/2,h0,cz-L/2-pad,cx+w/2,h1,cz+L/2+pad];
  K.box('M_青砖',R(T+0.12,-0.6,1.0,0),{col:true});K.box(body,R(T,1.0,hgt-0.2,0));K.box('M_灰瓦',R(T+0.5,hgt-0.2,hgt,0.1));K.box('M_屋脊灰',R(0.16,hgt,hgt+0.12,0.1));
  K.col(R(T,1.0,hgt+0.1,0));}};
// 铺地
H.pave=(K,x0,z0,x1,z1,y=0.06,mat='M_方砖地')=>K.box(mat,[x0,-0.3,z0,x1,y,z1]);
// 台阶：沿 +z 方向下行（从台面 top 下到 0），宽 w，中心 x，起点 z0
H.steps=(K,cx,z0,w,top,{dir=1,axis='z',mat='M_青石',n}={})=>{n=n||Math.max(1,Math.round(top/0.16));const rise=top/n,run=0.32;
  for(let i=0;i<n;i++){const t=top-rise*(i+1)+rise;const s0=z0+dir*run*i,s1=z0+dir*run*(i+1);const lo=Math.min(s0,s1),hi=Math.max(s0,s1);
   if(axis==='z')K.box(mat,[cx-w/2,-0.3,lo,cx+w/2,t,hi],{col:'walk'});else K.box(mat,[lo,-0.3,cx-w/2,hi,t,cx+w/2],{col:'walk'});}};
// 石桌（鼓墩）一套：桌 + 4 凳
H.stoneSet=(K,x,z,y=0)=>{K.cyl('M_青石',x,z,y,y+0.7,0.18,10);K.cyl('M_青石',x,z,y+0.7,y+0.8,0.55,16);K.col([x-0.55,y,z-0.55,x+0.55,y+0.8,z+0.55]);
  for(const [dx,dz] of [[0.95,0],[-0.95,0],[0,0.95],[0,-0.95]]){K.cyl('M_青石',x+dx,z+dz,y,y+0.45,0.2,12);}};
// 书案（试院）：案面 + 四腿 + 坐凳
H.desk=(K,x,z,y=0,{w=1.2,d=0.55,h=0.78,wood='M_花梨',face=1}={})=>{K.box(wood,[x-w/2,y+h-0.04,z-d/2,x+w/2,y+h,z+d/2]);
  for(const sx of[-1,1])for(const sz of[-1,1])K.box(wood,[x+sx*(w/2-0.06)-0.025,y,z+sz*(d/2-0.05)-0.025,x+sx*(w/2-0.06)+0.025,y+h-0.04,z+sz*(d/2-0.05)+0.025]);
  K.box(wood,[x-w/2+0.04,y+h-0.12,z-d/2+0.02,x+w/2-0.04,y+h-0.04,z-d/2+0.05]);
  const sz0=z+face*(d/2+0.35);K.box(wood,[x-0.35,y+0.42,sz0-0.15,x+0.35,y+0.46,sz0+0.15]);for(const sx of[-1,1])K.box(wood,[x+sx*0.3-0.02,y,sz0-0.12,x+sx*0.3+0.02,y+0.42,sz0+0.12]);
  K.col([x-w/2,y,z-d/2,x+w/2,y+h,z+d/2]);};
// 书、砚、纸：放在案上
H.deskItems=(K,x,z,y)=>{K.box('M_书页',[x-0.25,y,z-0.15,x+0.05,y+0.006,z+0.15]);K.box('M_黑漆',[x+0.15,y,z-0.08,x+0.3,y+0.025,z+0.05]);K.box('M_书函',[x+0.32,y,z+0.05,x+0.5,y+0.06,z+0.2]);};
// 游廊：从 (x0,z0) 到 (x1,z1) 轴向，宽 w，地面 y；柱子朱漆、坐凳栏、灰瓦顶
H.corridor=(K,x0,z0,x1,z1,{w=2.2,y=0,h=2.7,sides=[1,1],floor='M_青石'}={})=>{const ax=Math.abs(z1-z0)<1e-6;const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(z0,z1),d=Math.max(z0,z1);
  const L=ax?b-a:d-c;const n=Math.max(1,Math.round(L/2.4));const P=(t,s)=>ax?[a+t,c+s]:[a+s,c+t];// t 沿廊，s 横向（中心 0）
  const R=(t0,t1,s0,s1,y0,y1)=>{const p=P(t0,s0),q=P(t1,s1);return [Math.min(p[0],q[0]),y0,Math.min(p[1],q[1]),Math.max(p[0],q[0]),y1,Math.max(p[1],q[1])];};
  K.box(floor,R(0,L,-w/2-0.15,w/2+0.15,y-1.5,y+0.18),{col:'walk'});
  for(let i=0;i<=n;i++){const t=L*i/n;for(const s of[-w/2,w/2]){const [px,pz]=P(t,s);K.cyl('M_朱漆',px,pz,y+0.18,y+h,0.1,10);}}
  for(const [k,s] of [[0,-w/2],[1,w/2]]){if(!sides[k])continue;K.box('M_朱漆',R(0,L,s-0.08,s+0.08,y+0.18,y+0.5),{col:true});K.box('M_旧木',R(0,L,s-0.18,s+0.18,y+0.5,y+0.56));
   K.box('M_朱漆',R(0,L,s-0.05,s+0.05,y+h-0.45,y+h-0.3));}
  K.box('M_绿漆',R(0,L,-w/2-0.12,w/2+0.12,y+h,y+h+0.18));K.box('M_旧木',R(0,L,-w/2-0.6,w/2+0.6,y+h+0.18,y+h+0.24));
  // 两坡灰瓦：用三层台阶状板近似起坡
  for(let j=0;j<4;j++){const ww=(w/2+0.7)*(1-j/4.2);K.box('M_灰瓦',R(0,L,-ww,ww,y+h+0.24+j*0.16,y+h+0.4+j*0.16));}
  K.box('M_屋脊灰',R(-0.1,L+0.1,-0.12,0.12,y+h+0.88,y+h+1.05));};
// 桌：长 w（沿 x）、深 d、高 h
H.table=(K,x,z,y=0,{w=1.6,d=0.8,h=0.82,wood='M_花梨',col=true}={})=>{K.box(wood,[x-w/2,y+h-0.05,z-d/2,x+w/2,y+h,z+d/2]);
  for(const sx of[-1,1])for(const sz of[-1,1])K.box(wood,[x+sx*(w/2-0.07)-0.03,y,z+sz*(d/2-0.07)-0.03,x+sx*(w/2-0.07)+0.03,y+h-0.05,z+sz*(d/2-0.07)+0.03]);
  K.box(wood,[x-w/2+0.05,y+h-0.13,z-d/2+0.03,x+w/2-0.05,y+h-0.05,z+d/2-0.03]);if(col)K.col([x-w/2,y,z-d/2,x+w/2,y+h,z+d/2]);};
H.stool=(K,x,z,y=0,{wood='M_花梨',s=0.36,h=0.46}={})=>{K.box(wood,[x-s/2,y+h-0.04,z-s/2,x+s/2,y+h,z+s/2]);for(const a of[-1,1])for(const b of[-1,1])K.box(wood,[x+a*(s/2-0.04)-0.02,y,z+b*(s/2-0.04)-0.02,x+a*(s/2-0.04)+0.02,y+h-0.04,z+b*(s/2-0.04)+0.02]);};
// 挂画：贴墙的一幅画（材质 山水图/墨竹图/美人画 在网页里画上画布纹理），face：画面朝向 'x+'|'x-'|'z+'|'z-'
H.scroll=(K,x,z,y0,w,h,face,paint='M_山水图')=>{const t=0.02;const ax=face[0]==='x';const s=face[1]==='+'?1:-1;
  const b=(m,ww,hh,off)=>ax?K.box(m,[x+s*off,y0+(h-hh)/2,z-ww/2,x+s*(off+t),y0+(h+hh)/2,z+ww/2]):K.box(m,[x-ww/2,y0+(h-hh)/2,z+s*off,x+ww/2,y0+(h+hh)/2,z+s*(off+t)]);
  b('M_绫裱',w,h,0);b(paint,w*0.82,h*0.8,t);};
// 竹篱（矮）
H.fence=(K,x0,z0,x1,z1,{h=1.0,mat='M_竹篱'}={})=>{const ax=Math.abs(z1-z0)<1e-6;const L=ax?Math.abs(x1-x0):Math.abs(z1-z0);const n=Math.max(2,Math.round(L/0.14));
  for(let i=0;i<=n;i++){const t=i/n;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;const hh=h+0.06*Math.sin(i*1.7);K.box(mat,[x-0.025,0,z-0.025,x+0.025,hh,z+0.025]);}
  for(const y of[0.35,0.8])K.box(mat,ax?[Math.min(x0,x1),y,z0-0.02,Math.max(x0,x1),y+0.035,z0+0.02]:[x0-0.02,y,Math.min(z0,z1),x0+0.02,y+0.035,Math.max(z0,z1)]);
  K.col(ax?[Math.min(x0,x1),0,z0-0.05,Math.max(x0,x1),h,z0+0.05]:[x0-0.05,0,Math.min(z0,z1),x0+0.05,h,Math.max(z0,z1)]);};
// 程序化门楼：两砖垛 + 两扇敞开的朱漆门 + 灰瓦小顶 + 匾底（门正面朝 +z，门中心 (x,z)）
H.gateHouse=(K,x,z,{w=2.4,h=3.0,d=1.4}={})=>{for(const s of[-1,1]){K.box('M_青砖',[x+s*w/2,-0.4,z-d/2,x+s*(w/2+0.8),h,z+d/2],{col:true});K.box('M_白灰墙',[x+s*(w/2+0.05),h-1.2,z-d/2-0.01,x+s*(w/2+0.75),h-0.2,z+d/2+0.01]);
   K.box('M_朱漆',[x+s*(w/2-0.06),0.05,z-0.55,x+s*(w/2),h-0.5,z+0.15]);}
  K.box('M_青石',[x-w/2-0.8,-0.4,z-d/2-0.1,x+w/2+0.8,0.12,z+d/2+0.1],{col:'walk'});
  K.box('M_绿漆',[x-w/2,h-0.5,z-d/2,x+w/2,h-0.2,z+d/2]);K.box('M_旧木',[x-w/2-1.2,h,z-d/2-0.6,x+w/2+1.2,h+0.08,z+d/2+0.6]);
  for(let j=0;j<4;j++){const dd=(d/2+0.6)*(1-j/4.2);K.box('M_灰瓦',[x-w/2-1.15,h+0.08+j*0.15,z-dd,x+w/2+1.15,h+0.23+j*0.15,z+dd]);}
  K.box('M_屋脊灰',[x-w/2-1.3,h+0.65,z-0.13,x+w/2+1.3,h+0.85,z+0.13]);K.col([x-w/2-1.2,h-0.2,z-d/2-0.6,x+w/2+1.2,h+0.9,z+d/2+0.6]);};
