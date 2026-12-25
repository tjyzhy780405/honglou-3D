const fs=require('fs'); const vm=require('vm');
const src=fs.readFileSync(require('path').join(__dirname,'..','zuoxi_bundle.js'),'utf8');
if (/\bimport\s|\bexport\s/.test(src.replace(/\/\/.*$/gm,''))) console.log('警告：残留 import/export');
const ctx={window:{},console}; vm.createContext(ctx); vm.runInContext(src,ctx);
const Z=ctx.window.Zuoxi; const old=['whereIs','dayPlan','snapshot','roster','PEOPLE','ALL','HEROINES','PLACE_CN','PLACE_IDS','HOURS_CN','ACT_CN','seasonOf','PLACE_XZ','SPOTS_3D','NEW_PLACES','SEASONS','SEASON_CN','ENDING'];
console.log('原有键全在：', old.every(k=>k in Z), '；NEV 条数', Z.NEV_ALL.length, '；人数', Z.ALL.length);
const s=Z.snapshot({day:36,hour:6}); console.log('第36天午时 NEV：', s.nev.map(e=>e.id).join(','), '；宝钗在', Z.whereIs('baochai',{day:36,hour:6}).place, Z.whereIs('baochai',{day:36,hour:6}).layer);
console.log('袭人第80天：', Z.whereIs('xiren',{day:80,hour:5}).room, '；入画第70天：', Z.whereIs('ruhua',{day:70,hour:5}).room);
console.log('传入已触发集合：', Z.whereIs('qingwen',{day:35,hour:8,nev:['NEV-X-07']}).place, Z.whereIs('qingwen',{day:35,hour:8,nev:false}).place, Z.whereIs('qingwen',{day:50,hour:9,nev:{'NEV-qingwen-04':{day:50,hour:9}}}).layer);
const std=Z.nevStandardRoute(); console.log('标准路线有时刻：', Object.values(std).filter(Boolean).length, '/', Z.NEV_ALL.length, '另一版：', JSON.stringify(Z.nevStandardExcluded()));
// 2026-12-19：代演 / 元春 GEV1008 界
const x80=Z.whereIs('xiren',{day:80,hour:11}), m80=Z.whereIs('sheyue',{day:80,hour:11}), m50=Z.whereIs('sheyue',{day:50,hour:5});
console.log('麝月在名册：', !!Z.PEOPLE.sheyue, Z.roster().find(r=>r.id==='sheyue').group, '；第80天亥时 袭人', x80.room, '代演', x80.standin&&x80.standin.by, '；麝月', m80.room, m80.action, '代', m80.standinFor&&m80.standinFor.who, '；第50天巳时麝月', m50.room, m50.standinFor?'(多了字段!)':'(无代演字段)');
console.log('standinFor(SLEEP,80)=', JSON.stringify(Z.standinFor('SLEEP',80)&&Z.standinFor('SLEEP',80).by), ' standinFor(SLEEP,86)=', Z.standinFor('SLEEP',86), ' isDeferred(GEV1304,85)=', !!Z.isDeferred('GEV1304',85), ' isDeferred(GEV1304,86)=', !!Z.isDeferred('GEV1304',86));
const sn=Z.snapshot({day:80,hour:11}); console.log('snapshot.standin：', JSON.stringify(sn.standin.map(r=>r.rule)), '；第50天 snapshot.standin 长度', Z.snapshot({day:50,hour:5}).standin.length, '；人数', sn.length);
console.log('GEV1008_STD', JSON.stringify(Z.GEV1008_STD), '；元春 第70天亥时 默认：', Z.whereIs('yuanchun',{day:70,hour:11}).room, '；明确阶段5：', Z.whereIs('yuanchun',{day:70,hour:11,stage:{yuanchun:5}}).room, '；阶段99：', Z.whereIs('yuanchun',{day:70,hour:11,stage:{yuanchun:99}}).room);
// 2026-12-19 fix3：补演 / 天仙宝境 98 / 黛玉冥诞抱病 / 元春相见前
{ const log=[]; Z.recordDeferral(log,'GEV1304',83,4); Z.recordDeferral(log,'GEV1304',84,4);
  const d85=Z.makeupDue(log,85,()=>4), d86=Z.makeupDue(log,86,()=>4); Z.markMadeUp(d86&&d86.entry,86);
  console.log('补演：记录', log.length, '条；第85天', d85, '；第86天', d86&&d86.scene, '；补过后', Z.makeupDue(log,87,()=>4), '；flag21已前进', Z.makeupDue(Z.recordDeferral([],'GEV1302',80,1),86,()=>2));
  console.log('天仙宝境：flag19=98', JSON.stringify(Z.extraAreaClosed(40,n=>n===19?98:0)&&Z.extraAreaClosed(40,n=>n===19?98:0).closed), '；=2', Z.extraAreaClosed(40,n=>n===19?2:0), '；RUNTIME_RULES', Z.RUNTIME_RULES.map(r=>r.id).join(','));
  console.log('snapshot(80).standin[0].makeup', JSON.stringify(Z.snapshot({day:80,hour:5}).standin[0].makeup), '；袭人第80天 standin.makeupFromDay', Z.whereIs('xiren',{day:80,hour:5}).standin.makeupFromDay);
  const dy=Z.whereIs('daiyu',{day:20,hour:4,stage:{daiyu:1}}); console.log('黛玉阶段1第20天辰时：', dy.place, dy.room, dy.status, dy.allowBlocked);
  const yc=Z.whereIs('yuanchun',{day:40,hour:7,stage:{yuanchun:1}}); console.log('元春阶段1第40天未时：', yc.room, yc.visible, '；阶段2：', Z.whereIs('yuanchun',{day:40,hour:7,stage:{yuanchun:2}}).room);
  { // fix4
  const hp=Z.whereIs('hupo',{day:50,hour:5,stage:{yuanyang:90}}), hp0=Z.whereIs('hupo',{day:50,hour:5}), yy=Z.whereIs('yuanyang',{day:50,hour:5,stage:{yuanyang:90}});
  console.log('fix4 琥珀在名册：', !!Z.PEOPLE.hupo, Z.roster().find(r=>r.id==='hupo').group, 'in3D', Z.roster().find(r=>r.id==='hupo').in3D, '；鸳鸯=90 时琥珀', hp.room, hp.action, '代', hp.standinFor&&hp.standinFor.who, '；鸳鸯 standin.by', yy.standin&&yy.standin.by, '；鸳鸯默认阶段时琥珀', hp0.standinFor?'(多了字段!)':'(无代演字段)');
  console.log('fix4 standinFor(GEV1002,50,flag13=90)=', JSON.stringify(Z.standinFor('GEV1002',50,n=>n===13?90:0)&&Z.standinFor('GEV1002',50,n=>n===13?90:0).by), ' flag13=10:', Z.standinFor('GEV1002',50,n=>n===13?10:0), ' 不给flag:', Z.standinFor('GEV1002',50), ' standinsFor 长度', Z.standinsFor('GEV1002',50,n=>n===13?90:0).length);
  console.log('fix4 snapshot(鸳鸯=90).standin', JSON.stringify(Z.snapshot({day:50,hour:5,stage:{yuanyang:90}}).standin.map(r=>r.rule)), '；尤二姐55/凤姐17 午时', Z.whereIs('youerjie',{day:50,hour:6,stage:{youerjie:55,xifeng:17}}).place, '；尤二姐55/凤姐22', Z.whereIs('youerjie',{day:50,hour:6,stage:{youerjie:55,xifeng:22}}).status);
  }
  console.log('window.Zuoxi 键数', Object.keys(Z).length); }
// 2026-12-20 结局分支收尾：ending_rule + 结局向 NEV
{ const st=(o)=>n=>o[n]||0;
  const sk=v=>Object.fromEntries([2,3,4,5,6,7].map(k=>['skill'+k,v]));
  const dy={...sk(600),flag01:95,flag03:10,flag90:90}, xr={...sk(200),flag92:90}, none={skill3:300}, xr2={...sk(200),skill3:600,flag92:90,flag01:95};
  const r1=Z.evalEnding(st(dy)), r2=Z.evalEnding(st(xr)), r3=Z.evalEnding(st(none)), r4=Z.evalEnding(st(xr2));
  console.log('结局判定：黛玉局', Z.endingKey(r1), r1.girl, '；袭人落榜四宝失', Z.endingKey(r2), r2.girl, '；无', Z.endingKey(r3), '；袭人中举四宝在', Z.endingKey(r4), r4.girl);
  console.log('matchEnding：', Z.matchEnding({girl:'daiyu'},r1), Z.matchEnding({girl:'daiyu'},r4), Z.matchEnding({sibao:false},r3), '；endingSpecPossible(黛玉+BADEND1)', Z.endingSpecPossible({girl:'daiyu',kind:'BADEND1'}), '；endingSpecErrors(sibao:"no")', JSON.stringify(Z.endingSpecErrors({sibao:'no'})));
  console.log('GIRL_RULES', Z.GIRL_RULES.length, '条；GIRL_CN', Object.keys(Z.GIRL_CN).length, '；ENDING_KINDS', Z.ENDING_KINDS.join(','), '；KIND_CN.HAPPYEND1', Z.KIND_CN.HAPPYEND1);
  const ends=Z.NEV_ALL.filter(e=>e.requires&&e.requires.ending), slots=Z.nevEndingSlots();
  console.log('结局向 NEV', ends.length, '条，有时刻', ends.filter(e=>slots[e.id]).length, '；X-24', JSON.stringify(slots['NEV-X-24']), '；nevEndingOk(X-20,黛玉局)', Z.nevEndingOk(Z.NEV_BY_ID['NEV-X-20'],st(dy)), '(无)', Z.nevEndingOk(Z.NEV_BY_ID['NEV-X-20'],st(none)), '；普通 NEV', Z.nevEndingOk(Z.NEV_BY_ID['NEV-qingwen-01'],st(none)));
  const x24=Z.NEV_BY_ID['NEV-X-24'], base=Z.nevLines(x24).length, withEcho=Z.nevLines(x24,{nev:['NEV-yingchun-02'],flags:{nf_yingchun_jinfeng:1}}).length;
  console.log('nevLines X-24：基础', base, '句；两段回响', withEcho, '句；nevEchoActive', JSON.stringify(Z.nevEchoActive(x24,{nev:['NEV-yingchun-02'],flags:{nf_yingchun_jinfeng:2}})));
}

// 2026-12-20 剧本收官：对白层
{ const d=Z.dialogueOf('NEV-X-24',{nev:['NEV-yingchun-02'],flags:{nf_yingchun_jinfeng:1}});
  const g1=Z.gevSubtitle('GEV1002','元春','好吧！鸳鸯我们走吧！',{day:50,getFlag:n=>n===13?90:0}), g0=Z.gevSubtitle('GEV1002','元春','好吧！鸳鸯我们走吧！',{day:50,getFlag:n=>n===13?10:0});
  let all=0, bad=0; for (const e of Z.NEV_ALL) { const a=Z.dialogueOf(e); all+=a.length; if (a.length!==Z.nevLines(e).length || a.some(x=>!x.whoId||!x.src)) bad++; }
  console.log('对白层：X-24 带回响', d.length, '句，回响句', d.filter(x=>x.echo!=null).length, '；首句', JSON.stringify({who:d[0].who,emotion:d[0].emotion,src:d[0].src,cue:d[0].cue}), '；全部基础对白', all, '句，异常事件', bad);
  console.log('对白层：GEV1002 琥珀代演时元春', JSON.stringify(g1.text), g1.changedText, '；平时', JSON.stringify(g0.text), g0.changedText, '；鸳鸯→', Z.gevSubtitle('GEV1002','鸳鸯','宝二爷！我告退了！',{day:50,getFlag:n=>n===13?90:0}).who, '；SLEEP 第80天袭人→', Z.gevSubtitle('SLEEP','袭人','宝二爷，我在呢！',{day:80,getFlag:()=>0}).who);
  console.log('对白层：晴雯台词', Z.dialogueSpeakerLines('晴雯').length, '句；含补写句事件', Z.dialogueEvents({src:'补写'}).length, '；称谓表', Z.DLG_TITLES.length, '；改称表', Z.DLG_GEV_OVERRIDES.length, '；情绪', Z.DLG_EMO_LIST.length, '种；window.Zuoxi 键数', Object.keys(Z).length);
}
