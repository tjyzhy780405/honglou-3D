# 生成 hark/places_map.json：python3 hark/hark_placesmap.py walktest.json doors.json
# x,z = 游戏 PLACES 的 pos；door = 主入口（院门/殿门/正门；开放的亭桥给游人走进去的位置）；interior_id = 室内模型 id
import json,sys,os
H=os.path.dirname(os.path.abspath(__file__))
WT=json.load(open(sys.argv[1]));DR=json.load(open(sys.argv[2]))
G={r['gate']:r for r in WT if 'gate' in r};R={r['room']:r for r in WT if 'room' in r}
PL={'zhengmen':('gate',[0,10,121]),'qujing':('rock',[0,12,96]),'qinfangting':('qinfang',[0.2,9,52.2]),'xiaoxiang':('xiaoxiang',[-68,12,92]),'daoxiang':('daoxiang',[-107,8,-65]),
 'liaoting':('huaxu',[-62.5,4,-101]),'hengwu':('hengwu',[-70,11,-145]),'xingqin':('daguan',[0,23,-69]),'yihong':('yihong',[104,12,138]),'qinfangzha':('qinfangzha',[70,8,4]),
 'dicui':('dicui',[-63,8,51]),'qiushuang':('qiushuang',[-86,10,19]),'ouxiang':('ouxiang',[-78,10,-16]),'nuanxiang':('nuanxiang',[-56,10,23]),'zilingzhou':('zilingzhou',[99,14,-14]),
 'longcui':('longcui',[105,24,42]),'luxue':('luxue',[-131,8,0]),'tubi':('tubi',[80,16,-129]),'aojing':('aojing',[83,8,-83]),'hongxiang':('hongxiang',[134,8,66]),'miaohui':('miaohui',[128,12,10]),'kaochang':('kaochang',[-29,14,106])}
CN=json.load(open(H+'/shots_plan.json'));CN={p[0]:p[1] for p in CN['out']}
DOOR={'zhengmen':([0,120],'正门'),'qujing':([2,110],'假山石洞口（开放）'),'qinfangting':(DR['qinfang'][:2],'桥亭（开放）'),'liaoting':(DR['huaxu'][:2],'港洞南口（水路，开放）'),
 'dicui':(DR['dicui'][:2],'游廊入口（开放）'),'qinfangzha':(DR['qinfangzha'][:2],'闸亭（开放）'),'hongxiang':(DR['hongxiang'][:2],'敞厅前（开放）')}
GATE={'xiaoxiang':'潇湘馆 · 明间书房','daoxiang':'稻香村 · 柴门','hengwu':'蘅芜苑 · 院门','xingqin':'大观楼 · 顾恩思义殿','yihong':'怡红院 · 院门','qiushuang':'秋爽斋 · 院门','ouxiang':'藕香榭',
 'nuanxiang':'暖香坞 · 院门','zilingzhou':'紫菱洲 · 院门','longcui':'栊翠庵 · 山门','luxue':'芦雪广','tubi':'凸碧山庄','aojing':'凹晶馆','miaohui':'龙头寺 · 山门','kaochang':'试院 · 院门'}
INT={'yihong':'yihong_in','xiaoxiang':'xiaoxiang_in','daoxiang':'daoxiang_in','hengwu':'hengwu_in','xingqin':'daguan_in','qiushuang':'qiushuang_in','ouxiang':'ouxiang_in','nuanxiang':'nuanxiang_in',
 'zilingzhou':'zilingzhou_in','longcui':'longcui_in','luxue':'luxue_in','tubi':'tubi_in','aojing':'aojing_in','hongxiang':'hongxiang_in','miaohui':'miaohui_in','kaochang':'kaochang_in'}
PLAQ=json.load(open(H+'/plaque_check.json'))   # 目视核对结果 {id: true/false}
out=[]
for pid,(gid,pos) in PL.items():
  if pid in DOOR:d,kind=DOOR[pid]
  else:
    n=GATE[pid];r=G.get(n) or R.get(n);d=r['door'];kind=n
  iid=INT.get(pid)
  rooms=[k for k in R if iid and (k.startswith(CN[pid]) or (pid=='xingqin' and k in('大观楼 · 顾恩思义殿','缀锦阁','含芳阁')) or (pid=='luxue' and k.startswith('芦雪广')) or (pid=='kaochang' and k.startswith('试院')) or (pid=='hongxiang' and k.startswith('红香圃')))]
  ent=bool(rooms and any(R[k]['walk'] or R[k].get('E')=='E穿门可进' for k in rooms)) if iid else True
  out.append({'id':pid,'cn':CN[pid],'game_place_id':gid,'x':pos[0],'z':pos[2],'door':[round(d[0],2),round(d[1],2)],'door_note':kind,'interior_id':iid,
   'rooms':[{'name':k,'door':R[k]['door'],'walk_in':R[k]['walk'],'e_door':R[k].get('E')} for k in rooms],'has_plaque':PLAQ.get(pid),'enterable':ent})
json.dump(out,open(H+'/places_map.json','w'),ensure_ascii=False,indent=1);print(len(out))
