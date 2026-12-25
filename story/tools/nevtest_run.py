import shutil, subprocess, os, re
SRC='/workspace/projects/390fc880-c492-4739-9d96-ae4db1352af4/剧本'
T='/workspace/projects/390fc880-c492-4739-9d96-ae4db1352af4/work/nevtest'
muts=[
 ('地点非法','nev_baochai.js',"at: 'xingqin', room: '贾母处',","at: 'outside', room: '贾母处',"),
 ('天数越界','nev_baochai.js',"dayMin: 30, dayMax: 34","dayMin: 30, dayMax: 95"),
 ('时辰越界','nev_baochai.js',"hours: [3, 4], weather: null },\n    at: 'xingqin'","hours: [3, 12], weather: null },\n    at: 'xingqin'"),
 ('季节不合','nev_baochai.js',"dayMin: 30, dayMax: 34","dayMin: 50, dayMax: 54"),
 ('after不存在','nev_baochai.js',"after: ['NEV-baochai-02']","after: ['NEV-baochai-09']"),
 ('after成环','nev_baochai.js',"sets: { nf_baochai_wanyao: true },","sets: { nf_baochai_wanyao: true },\n    _x:1,"),
 ('数字flag','nev_baochai.js',"sets: { nf_baochai_hongshe: true },","sets: { flag91: 5 },"),
 ('flag前缀错','nev_baochai.js',"sets: { nf_baochai_hongshe: true },","sets: { nf_daiyu_x: true },"),
 ('缺字段','nev_baochai.js',"    video: '腕上红麝串","    vid: '腕上红麝串"),
 ('阶段值非法','nev_yuanyang.js',"yuanyang: [0, 7, 8, 10] }, favor","yuanyang: [0, 7, 8, 11] }, favor"),
 ('offstage','nev_yuanyang.js',"yuanyang: [0, 7, 8, 10] }, favor","yuanyang: [90] }, favor"),
 ('黛玉卧病','nev_zijuan.js',"const DY_OK = [3, 4, 5, 6, 10, 11, 12];","const DY_OK = [1, 2];"),
 ('夜入闺房','nev_zijuan.js',"hours: [7, 8], weather: null },\n    at: 'xiaoxiang'","hours: [1], weather: null },\n    at: 'xiaoxiang'"),
 ('对白过少','nev_xichun.js',"    lines: [\n      ['周瑞家的', '姨太太","    lines: [['周瑞家的', 'x']], _old: [\n      ['周瑞家的', '姨太太"),
 ('撞已有事件','nev_tanchun.js',"dayMin: 87, dayMax: 88, hours: [4, 5]","dayMin: 86, dayMax: 86, hours: [10]"),
 ('bridge无理由','nev_tanchun.js',"bridge: true,\n    bridgeNote: '原著是翠墨","bridge: true,\n    bridgeNoteX: '原著是翠墨"),
 ('flags无来源','nev_xiangling.js',"flags: { nf_xiangling_kuyin: true }","flags: { nf_xiangling_nope: true }"),
]
def run():
    r=subprocess.run(['node','check_nev.js'],cwd=T,capture_output=True,text=True)
    m=re.search(r'错误 (\d+)',r.stdout); return int(m.group(1)) if m else -1, r.stdout+r.stderr
ok=0
for name,f,a,b in muts:
    shutil.rmtree(T,ignore_errors=True); shutil.copytree(SRC,T)
    p=os.path.join(T,f); s=open(p).read()
    assert a in s, (name,'pattern missing')
    if name=='after成环':
        s=s.replace("after: [] },\n    sets: { nf_baochai_wanyao","after: ['NEV-baochai-03'] },\n    sets: { nf_baochai_wanyao")
        s=s.replace("when: { dayMin: 36, dayMax: 36, hours: [4, 5]","when: { dayMin: 36, dayMax: 41, hours: [4, 5]")
        # 02 after 03, 03 after 02 → 环
    else:
        s=s.replace(a,b,1)
    open(p,'w').write(s)
    n,out=run()
    hit = n>0
    ok+=hit
    first=[l for l in out.splitlines() if '✗' in l][:1]
    print(('抓到 ' if hit else '漏掉 ')+name, first)
shutil.rmtree(T,ignore_errors=True); shutil.copytree(SRC,T); n,_=run(); print('原样错误数', n)
print(f'{ok}/{len(muts)}')
