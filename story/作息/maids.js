// 丫鬟 / 小厮：只写跟随谁（follow）和例外（except）。以 3D people.js 为准：紫鹃、莺儿、平儿、茗烟（鸳鸯另有完整作息，见 yuanyang.js）。
// 侍书、司棋、素云、翠缕、雪雁、入画在 3D 里没有模型（in3D:false），按原著补充，供以后加模型时用。
// 麝月（2026-12-19 加，in3D:false）不跟随主子、单写全天作息，见文件末尾。
// 琥珀（2026-12-19 fix4 加，in3D:false）跟随贾母；鸳鸯失踪后 GEV1002 由她代鸳鸯说话（standin.js）。
// except 的 cond 可用 masterAct（主子此刻的动作）、stageOf（某人阶段）、hours；at:'home' 表示回自己住处。
// 优先级：自己的当天事件 > 例外 > 跟随主子。

export const MAIDS = [
  {
    id: 'zijuan', name: '紫鹃', short: '紫鹃', home: 'xiaoxiang', follow: 'daiyu', color: '#7D9A84', in3D: true,
    except: [
      { from: 6, to: 8, at: 'xiaoxiang', room: '大厅门外', act: 'block', cond: { stageOf: { who: 'daiyu', in: ['30..39'] } }, src: '★', ev: ['GEV0212'],
        note: '黛玉赌气时，午–申在门外拦宝玉' },
      { from: 3, to: 8, at: 'xiaoxiang', room: '大厅', act: 'guard', cond: { stageOf: { who: 'daiyu', in: [1, 2] } }, src: '★', ev: ['GEV02001'],
        note: '黛玉卧病，紫鹃挡驾' },
      { from: 0, to: 11, at: 'home', room: '大厅', act: 'keep_house', cond: { masterAct: ['visit', 'weep', 'mourn', 'poetry_club', 'moon', 'linked_verse', 'read_xixiang', 'fair', 'birthday', 'snow_verse', 'lantern_riddle', 'lantern_feast'] },
        src: '★', ref: ['GEV0211'], note: '黛玉独自外出（串门、沁芳源独泣、冥诞、诗社等）时，紫鹃留守潇湘馆（游戏里常见紫鹃独在大厅）' },
    ],
    events: [],
  },
  {
    id: 'yinger', name: '莺儿', short: '莺儿', home: 'hengwu', follow: 'baochai', color: '#CABF8A', in3D: true,
    except: [
      { from: 0, to: 11, at: 'home', room: '厢房', act: 'weave', cond: { masterAct: ['visit', 'comfort', 'fair'] }, src: '☆', note: '宝钗去怡红院或去庙会时莺儿在家打络子（原著第35回莺儿巧结梅花络）' },
    ],
    events: [],
  },
  {
    id: 'pinger', name: '平儿', short: '平儿', home: 'nuanxiang', follow: 'xifeng', color: '#D6A7A0', in3D: true,
    except: [
      { from: 0, to: 11, at: 'home', room: '大厅', act: 'keep_house', cond: { masterAct: ['night_visit', 'meet', 'wait'] }, src: '☆',
        note: '凤姐私下见宝玉时，平儿留在蓼风轩看家（原著第21、44回平儿替凤姐料理屋里事）' },
    ],
    events: [
      { day: 42, from: 5, to: 7, at: 'hongxiang', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {}, note: '平儿也是这天生日，在红香圃寿宴上（原著第62回；3D 园事 xiangyun 有平儿）' },
    ],
  },
  {
    id: 'mingyan', name: '茗烟', short: '茗烟', home: 'yihong', follow: 'baoyu', color: '#6A6F78', in3D: true, role: 'male',
    except: [
      { from: 10, to: 11, at: 'zhengmen', room: '园门值房', act: 'off_duty', src: '☆', note: '小厮夜里不进内园，在园门值房歇班（原著第24回、第43回茗烟等小厮在二门外伺候；原写荣府二门外，改到园中正门值房）' },
      { from: 0, to: 2, at: 'zhengmen', room: '园门值房', act: 'sleep', src: '☆', note: '同上（原著第24回小厮在外头伺候，夜里不进内园）' },
    ],
    events: [
      { days: '15..30', from: 4, to: 4, at: 'yihong', act: 'report', cond: { stageOf: { who: 'yuanchun', in: [0] } }, src: '★', ev: ['GEV1000'], requires: {},
        note: '原作：第15–30天、元春阶段0，到怡红院报省亲喜讯（☆取辰时）' },
    ],
  },
  // —— 3D 无模型的补充丫鬟 ——
  { id: 'xueyan', name: '雪雁', short: '雪雁', home: 'xiaoxiang', follow: 'daiyu', color: '#A9C3AD', in3D: false,
    except: [{ from: 0, to: 11, at: 'home', room: '茶房', act: 'keep_house', cond: { masterAct: ['visit', 'weep', 'mourn', 'fair'] }, src: '☆', note: '黛玉独自外出时留守（原著第3回雪雁是黛玉从扬州带来的小丫头，第57回在潇湘馆伺候）' }], events: [] },
  { id: 'shishu', name: '侍书', short: '侍书', home: 'qiushuang', follow: 'tanchun', color: '#E8C98F', in3D: false, except: [], events: [] },
  { id: 'siqi', name: '司棋', short: '司棋', home: 'zilingzhou', follow: 'yingchun', color: '#8A7A9A', in3D: false,
    except: [{ from: 0, to: 11, at: 'home', room: '厢房', act: 'keep_house', cond: { masterAct: ['captive'] }, src: '☆', note: '迎春夜里被关在密室时，司棋在厢房守着（游戏 GEV0508；原著第79–80回迎春受孙绍祖虐待、第77回司棋是迎春的大丫头）' }], events: [] },
  { id: 'suyun', name: '素云', short: '素云', home: 'daoxiang', follow: 'liwan', color: '#B3A98C', in3D: false, except: [], events: [] },
  { id: 'cuilv', name: '翠缕', short: '翠缕', home: 'hongxiang', follow: 'xiangyun', color: '#467A72', in3D: false, except: [], events: [] },
  { id: 'ruhua', name: '入画', short: '入画', home: 'ouxiang', follow: 'xichun', color: '#8FA3B0', in3D: false, except: [], events: [] },
  // —— 琥珀（2026-12-19 fix4 加，in3D:false）：贾母屋里的大丫鬟，跟随贾母。鸳鸯失踪（flag13=90）后，GEV1002 里鸳鸯来请元春的 2 句由她代说（见 standin.js）。
  { id: 'hupo', name: '琥珀', short: '琥珀', home: 'xingqin', follow: 'jiamu', color: '#B8860B', in3D: false, role: 'maid',
    note: '原著贾母屋里的大丫鬟，与鸳鸯同在贾母跟前，常被差去传话叫人（第38回螃蟹宴随侍贾母，第49回来传贾母的话）',
    except: [
      { from: 0, to: 11, at: 'home', room: '贾母处·外间', act: 'sleep', cond: { masterAct: ['sleep'] }, src: '☆',
        note: '贾母安歇时在外间歇下、轮流上夜（原著第38回、第49回琥珀是贾母屋里伺候的大丫鬟）' },
      { from: 3, to: 9, at: 'home', room: '贾母处', act: 'serve', cond: { masterAct: ['rest'], stageOf: { who: 'yuanyang', in: [90] } }, src: '☆',
        note: '鸳鸯不见了，贾母跟前的差使由琥珀顶上，替贾母传话叫人（原著第49回琥珀奉贾母之命来传话；第46回鸳鸯之外贾母屋里另有琥珀等大丫鬟）' },
    ],
    events: [],
  },
  // —— 麝月（2026-12-19 加）：袭人第78–85天离园期间代她上夜、服侍就寝，原 GEV 里袭人的台词这几天由她代说（见 standin.js）。
  //    常驻怡红院，不跟随主子，单写全天作息；3D 无模型。
  { id: 'sheyue', name: '麝月', short: '麝月', home: 'yihong', color: '#9C8FB8', in3D: false, role: 'maid', defaultStage: 0,
    base: [
      { from: 0, to: 2, at: 'yihong', room: '丫鬟房', act: 'sleep', src: '☆', note: '在怡红院丫鬟房安歇（原著第63回怡红院夜宴后众丫鬟各自在怡红院歇下）' },
      { from: 3, to: 3, at: 'yihong', room: '缀锦阁', act: 'tidy', src: '☆', note: '早起叫小丫头预备茶水、收拾屋子（原著第52回天未明麝月起来，出去叫人给宝玉预备茶水）' },
      { from: 4, to: 8, at: 'yihong', room: '缀锦阁', act: 'keep_house', src: '☆', note: '白天在怡红院看屋子、管屋里的钱匣（原著第20回众人都去顽，独麝月看屋子；第51回麝月开抽屉取银子付大夫）' },
      { from: 9, to: 9, at: 'yihong', room: '外间', act: 'play', src: '☆', note: '黄昏在外间灯下抹骨牌（原著第20回麝月独在外间灯下抹骨牌）' },
      { from: 10, to: 11, at: 'yihong', room: '外间', act: 'serve', src: '☆', note: '夜里在外间伺候茶水，宝玉替她篦头正是此时（原著第20回）' },
    ],
    season: {
      winter: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁·熏笼', act: 'warm', src: '☆', note: '冬夜与晴雯等围着熏笼说笑（原著第51回）' }],
    },
    weather: {},
    stage: [
      { when: 's=0', cond: { dayMin: 78, dayMax: 85 }, rule: '第78–85天袭人回家奔丧，麝月代她上夜、服侍宝玉就寝；原 GEV 里袭人的台词由麝月代说（原著第51回）',
        override: [
          { from: 0, to: 2, at: 'yihong', room: '缀锦阁外间', act: 'night_watch', src: '☆', note: '袭人不在，麝月在宝玉外床上夜（原著第51回晴雯道“麝月往他外边睡去”）' },
          { from: 3, to: 3, at: 'yihong', room: '缀锦阁厢房', act: 'wake_master', src: '☆', note: '天未明起来叫宝玉起身（原著第52回麝月、晴雯催宝玉早起）' },
          { from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'make_bed', src: '☆', note: '袭人不在，麝月铺床、服侍宝玉就寝（原著第51回袭人回家后麝月、晴雯伺候宝玉卧下）' },
        ] },
    ],
    events: [
      { day: 35, from: 9, to: 9, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '晴雯撕扇那晚在场，宝玉夺了麝月手里的扇子递给晴雯撕（原著第31回）' },
      { day: 64, from: 10, to: 10, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '抄检大观园，怡红院众丫鬟开箱（原著第74回）' },
    ],
  },
];
