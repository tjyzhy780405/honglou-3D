# 由 shots_plan.json 生成截图清单：python3 hark/hark_shotlist.py out|in|aerial [id,...] > list.json
import json,sys
P=json.load(open(__file__.replace('hark_shotlist.py','shots_plan.json')));D=__file__.replace('hark_shotlist.py','shots/')
kind=sys.argv[1];only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None;L=[]
if kind=='out':
  for pid,cn,pose in P['out']:
    if only and pid not in only:continue
    L.append({'out':D+pid+'_out.png','hour':10,'frames':3,'fov':pose.get('fov',55),**pose})
elif kind=='in':
  for e in P['in']:
    pid,bid,ri=e[:3];sfx=e[3] if len(e)>3 else ''
    if only and pid not in only and (pid+'_'+sfx) not in only:continue
    L.append({'out':D+pid+'_in'+('_'+sfx if sfx else '')+'.png','room':[bid,ri],'hour':10,'frames':4,'fov':75,**(e[4] if len(e)>4 else {})})
else:
  L.append({'out':D+'aerial.png','cam':[0,250,205],'tgt':[0,0,-15],'hour':10,'frames':3,'fov':55})
print(json.dumps(L,ensure_ascii=False))
