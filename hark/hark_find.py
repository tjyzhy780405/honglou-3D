# 找空地：python3 hark/hark_find.py w d x0 x1 z0 z1 [needwater]
import json,numpy as np,sys
q2=json.load(open('/tmp/q2.json'));q3=json.load(open('/tmp/q3.json'))
NX,NZ=305,375;H=np.array(q2['H']).reshape(NZ,NX);B=np.array(q2['B']).reshape(NZ,NX);P=np.array(q3['P']).reshape(NZ,NX)
T=np.zeros((NZ,NX));
for x,z in q3['pts']:
  ix,iz=int(round(x+152)),int(round(z+182))
  if 0<=ix<NX and 0<=iz<NZ:T[iz,ix]+=1
w,d,x0,x1,z0,z1=map(float,sys.argv[1:7]);needw=len(sys.argv)>7
def inG(x,z,m=0):return (abs(x)<=150-m and -180+m<=z<=120-m) or (20.6+m<=x<=150-m and -180+m<=z<=190-m)
q1=json.load(open('/tmp/q1.json'));ZZ=list(q1['Z'].values())
OCC=[(-62.5,-101,10),(-78,-16,14),(-131.5,0,12),(83,-83,12),(-114.5,21,8),(0,52,10),(0,17,12),(68.5,2,13)]
res=[]
for cz in np.arange(z0,z1+1,2):
  for cx in np.arange(x0,x1+1,2):
    if not(inG(cx-w/2,cz-d/2,3) and inG(cx+w/2,cz+d/2,3) and inG(cx-w/2,cz+d/2,3) and inG(cx+w/2,cz-d/2,3)):continue
    if any(abs(cx-zx)<zw+w/2+2 and abs(cz-zz)<zd+d/2+2 for zx,zz,zw,zd,_ in ZZ):continue
    if any(abs(cx-ox)<r+w/2 and abs(cz-oz)<r+d/2 for ox,oz,r in OCC):continue
    a,b=int(cx-w/2+152),int(cx+w/2+152);c,e=int(cz-d/2+182),int(cz+d/2+182)
    if a<0 or c<0 or b>=NX or e>=NZ:continue
    h=H[c:e,a:b];wet=(h<0.25).mean();blk=B[c:e,a:b].mean();pth=P[c:e,a:b].mean();tr=T[c:e,a:b].sum()
    rng=h.max()-h.min()
    # 周边 8 m 内有水（临水）
    aa,bb,cc,ee=max(0,a-8),min(NX,b+8),max(0,c-8),min(NZ,e+8);near=(H[cc:ee,aa:bb]<0.25).mean()
    score=rng*2+wet*100+blk*200+pth*30+tr*0.6-(near*20 if needw else 0)
    res.append((round(score,1),cx,cz,round(rng,2),round(float(h.mean()),2),round(wet,2),round(blk,2),round(pth,2),int(tr),round(near,2)))
res.sort()
print('score,cx,cz,hrange,hmean,wet,blocked,path,trees,nearwater')
for r in res[:12]:print(r)
