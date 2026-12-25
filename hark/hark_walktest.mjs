// 进门测试（游戏自己的步行规则 walkSurface.point/segment = 人物碰撞、台阶 0.45 m、身高 1.7 m）：
// 每个室内房间：从门外 2.5 m 起，在 0.3 m 网格上广度优先搜，能否走到房间里面（局部矩形内、地面高≈房间地面）。院门同理：门外 3 m → 门内 3 m。
// 用法：cp hark/hark_walktest.mjs /tmp/drv/x.mjs
export default async p=>p.evaluate(async()=>{const D=window.__dgy,T=D.THREE,S=D.walkSurface;const res=[];
 const okAt=(x,z)=>{const [g,fromT]=D.groundAt(x,z,Math.max(D.hq(x,z),0)+3.6);if(fromT&&g<0.25)return null;if(D.blockedAt(x,g+1.0,z)||D.blockedAt(x,g+0.4,z))return null;return g;};
 // 按 E 穿门（game.js goThroughDoor）：人在门外 o，落点 = 门 + 方向×2.3/1.8/1.3 里第一个 okAt 的
 const tele=(o,d,fy)=>{let dx=d[0]-o[0],dz=d[1]-o[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const py=S.point(o[0],o[1])??0;const lv=g=>fy!=null?Math.abs(g-fy)<0.35:Math.abs(g-py)<0.6;for(const st of[true,false])for(const k of[2.3,1.8,1.3,2.8,1.0]){const x=d[0]+dx*k,z=d[1]+dz*k;const g=okAt(x,z);if(g!=null&&(!st||lv(g)))return [x,z,g];}return null;};  // 同 game.js goThroughDoor（hark 改过：先挑同高落点）
 const bfs=(o,goal,box)=>{const st=0.3;let y0=null,O=null;for(const k of [0,0.6,-0.6,1.2]){O=[o[0]+o[2]*k,o[1]+o[3]*k];y0=S.point(O[0],O[1]);if(y0!=null)break;}
  if(y0==null)return {ok:false,why:'门外起点站不住',at:[+o[0].toFixed(1),+o[1].toFixed(1)]};
  const key=(x,z)=>Math.round(x/st)+','+Math.round(z/st);const seen=new Map([[key(...O),1]]);const q=[[O[0],O[1],y0]];let best=null,bd=1e9,n=0;
  while(q.length&&n<9000){const [x,z,y]=q.shift();n++;if(goal(x,z,y))return {ok:true,steps:n};const dg=box(x,z);if(dg<bd){bd=dg;best=[+x.toFixed(2),+z.toFixed(2),+y.toFixed(2)];}
   for(const [dx,dz] of [[st,0],[-st,0],[0,st],[0,-st]]){const X=x+dx,Z=z+dz,k=key(X,Z);if(seen.has(k))continue;if(Math.abs(X-O[0])>9||Math.abs(Z-O[1])>9)continue;
    if(!S.segment([x,z,y],[X,Z]))continue;const Y=S.point(X,Z,y);if(Y==null)continue;seen.set(k,1);q.push([X,Z,Y]);}}
  return {ok:false,why:'走不到',closest:best,dist:+bd.toFixed(2),nodes:n};};
 for(const it of D.INTER){it.root.updateMatrixWorld(true);it.rooms.forEach((r,i)=>{const east=r[6]==='e',ex=Array.isArray(r[6]);
  const dl=ex?new T.Vector3(r[6][0],r[4],r[6][1]):new T.Vector3(east?r[2]:(r[0]+r[2])/2,r[4],east?(r[1]+r[3])/2:r[3]);const cl=new T.Vector3((r[0]+r[2])/2,r[4],(r[1]+r[3])/2);
  const d=it.root.localToWorld(dl.clone()),c=it.root.localToWorld(cl.clone());let ox=d.x-c.x,oz=d.z-c.z;const L=Math.hypot(ox,oz)||1;ox/=L;oz/=L;
  const inv=it.root.matrixWorld.clone().invert();const goal=(x,z,y)=>{const v=new T.Vector3(x,y,z).applyMatrix4(inv);return v.x>r[0]+0.3&&v.x<r[2]-0.3&&v.z>r[1]+0.3&&v.z<r[3]-0.3&&Math.abs(v.y-r[4])<0.6;};
  const box=(x,z)=>{const v=new T.Vector3(x,0,z).applyMatrix4(inv);return Math.hypot(Math.max(0,r[0]-v.x,v.x-r[2]),Math.max(0,r[1]-v.z,v.z-r[3]));};
  const o=[d.x+ox*2.5,d.z+oz*2.5,ox,oz];const w=bfs(o,goal,box);let E=null;if(!w.ok){let oo=null;for(const k of[2.5,2.0,1.5]){if(S.point(d.x+ox*k,d.z+oz*k)!=null){oo=[d.x+ox*k,d.z+oz*k];break;}}const t=oo&&tele(oo,[d.x,d.z],d.y);E=oo?(t?(goal(t[0],t[1],t[2])||bfs([t[0],t[1],0,0],goal,box).ok?'E穿门可进':'E穿门落点不在房里 '+t.map(v=>+v.toFixed(2))):'E穿门无落点'):'门外2.5m内站不住';}
  res.push({room:(it.names&&it.names[i])||it.name,door:[+d.x.toFixed(2),+d.z.toFixed(2)],walk:w.ok,E,...(w.ok?{}:{closest:w.closest,why:w.why})});});}
 const src=await (await fetch('game.js')).text();const GA=eval(src.slice(src.indexOf('const GATES = [')+14,src.indexOf('];',src.indexOf('const GATES = ['))+1));const G=[...GA,...(window.HARK?window.HARK.gates:[])];
 for(const [id,lx,lz,n] of G){const b=D.BLD.find(b=>b.id===id);if(!b)continue;b.root.updateMatrixWorld(true);const dw=b.root.localToWorld(new T.Vector3(lx,0,lz));
  // 门两侧：沿局部 z（院门朝 +z），找门外能站的点，按 E 穿过去看落点
  const side=k=>b.root.localToWorld(new T.Vector3(lx,0,lz+k));let r={gate:n,door:[+dw.x.toFixed(2),+dw.z.toFixed(2)]};
  for(const sg of[1,-1]){let oo=null;for(const k of[2.5,2,1.5]){const v=side(sg*k);if(S.point(v.x,v.z)!=null){oo=[v.x,v.z];break;}}const t=oo&&tele(oo,[dw.x,dw.z]);r[sg>0?'fromFront':'fromBack']=oo?(t?'ok→'+t.slice(0,2).map(v=>+v.toFixed(1)):'无落点'):'站不住';}
  const a=side(3),c=side(-3);const wk=bfs([a.x,a.z,0,0],(x,z)=>Math.hypot(x-c.x,z-c.z)<0.8,(x,z)=>Math.hypot(x-c.x,z-c.z));r.walkThrough=wk.ok;res.push(r);}
 return res;});
