// 大观园作息数据（打包版）  重打包 2026-12-20：含补写事件 NEV 层（剧本/nev_*.js）
(function(){
// ---- places.js ----
// 地点表：3D 底座 SPOTS 的 20 处 id + 本作新增 2 处（miaohui 龙头寺、kaochang 试院），共 22 处，全部在大观园墙内。
// 来源：/workspace/work/dgy/src/data/people.js 的 SPOTS、src/scene/layout.js 的 PLACES 与 sites.js 的地名（只读，未改动 3D 代码）。
// 游戏 54 处地点（GAME.SCR 开头 *1–*54）逐一映射到园中某处；荣府各处已于 2026-12-18 全部搬进园中（理由写在每条 note 里）。
// 2026-12-18 起不再有“园外”这个地点：一个人不在任何场景时（未到、已故、失踪、出嫁、仅事件出现等），
// 规则给出 status:'offstage'（不在场）并把 at 定在一处园中锚点（多为其住处），查看器应把他隐藏或置灰，不当作“在那里”。

const SPOTS_IDS = [
  'zhengmen', 'qujing', 'qinfangting', 'xiaoxiang', 'daoxiang', 'liaoting', 'hengwu', 'xingqin',
  'yihong', 'qinfangzha', 'dicui', 'qiushuang', 'ouxiang', 'nuanxiang', 'zilingzhou', 'longcui',
  'luxue', 'tubi', 'aojing', 'hongxiang',
  'miaohui', 'kaochang',   // 本作新增（3D 里还没有建筑）
];

const PLACE_IDS = [...SPOTS_IDS];

const PLACE_CN = {
  zhengmen: '大观园正门', qujing: '曲径通幽', qinfangting: '沁芳亭', xiaoxiang: '潇湘馆', daoxiang: '稻香村',
  liaoting: '蓼汀花溆', hengwu: '蘅芜苑', xingqin: '省亲别墅', yihong: '怡红院', qinfangzha: '沁芳闸',
  dicui: '滴翠亭', qiushuang: '秋爽斋', ouxiang: '藕香榭', nuanxiang: '暖香坞', zilingzhou: '紫菱洲',
  longcui: '栊翠庵', luxue: '芦雪庵', tubi: '凸碧山庄', aojing: '凹晶馆', hongxiang: '红香圃',
  miaohui: '龙头寺', kaochang: '试院',
};

// 平面坐标（米；x 向东，z 向南，园墙 x∈[-140,140]、z∈[-170,170]）。前 20 处抄自 3D 的 src/scene/layout.js PLACES（建筑中心）；
// SPOTS_3D 是 people.js SPOTS（人物站位点），两套都给，查看器用哪套都行。新增两处两套取同一坐标。
const PLACE_XZ = {
  zhengmen: [0, 166], qujing: [0, 136], qinfangting: [4, 76], xiaoxiang: [-86, 110], daoxiang: [-118, 38],
  liaoting: [-62, -20], hengwu: [-92, -80], xingqin: [0, -50], yihong: [82, 94], qinfangzha: [104, -140],
  dicui: [36, 30], qiushuang: [108, 38], ouxiang: [-38, 34], nuanxiang: [-76, 46], zilingzhou: [64, 8],
  longcui: [64, -100], luxue: [-56, 6], tubi: [-30, -134], aojing: [-56, -92], hongxiang: [38, -52],
  miaohui: [112, -66], kaochang: [-46, 152],
};
const SPOTS_3D = {
  zhengmen: [0, 158], qujing: [0, 136], qinfangting: [4, 76], xiaoxiang: [-80, 114], daoxiang: [-112, 42],
  liaoting: [-54, -2], hengwu: [-90, -72], xingqin: [0, -38], yihong: [82, 102], qinfangzha: [102, -126],
  dicui: [66, 36], qiushuang: [100, 38], ouxiang: [-41.5, 29], nuanxiang: [-74, 40], zilingzhou: [74, 10],
  longcui: [62, -90], luxue: [-54, -2], tubi: [-26, -126], aojing: [-44, -84], hongxiang: [30, -48],
  miaohui: [112, -66], kaochang: [-46, 152],
};

// 新增两处的说明（README 与报告引用）
const NEW_PLACES = {
  miaohui: { cn: '龙头寺', xz: [112, -66],
    why: '游戏 GEV1501 晴雯：“我们府上附近的龙头寺今天晚上有庙会”；本作把寺搬进园内东侧空地（沁芳溪东岸、栊翠庵与秋爽斋之间），与佛门的栊翠庵同在园东；平日是寺，第45天晚上办庙集。原在城外玄真观的贾敬丹房也并在寺后。' },
  kaochang: { cn: '试院', xz: [-46, 152],
    why: '游戏结局（ENDGAME）宝玉“明天即将赴考”，第91天清晨出门应试；考场设在正门内西侧空地，考完即出正门，合情理。平日兼作家塾（游戏“东阳塾”，原著第9回贾氏义学离府不远），贾代儒在此授课、李纨送贾兰来上学。' },
};

// 女眷住处（审校③：长辈、男子子–寅时不得在此）。省亲别墅、怡红院、凸碧山庄、正门等不算：省亲别墅是大观楼/缀锦阁/含芳阁分院的建筑群，
// 怡红院是宝玉住处，凸碧山庄是王夫人贾政的住处，其余是公共处所。
const GIRL_HOMES = ['xiaoxiang', 'hengwu', 'zilingzhou', 'daoxiang', 'longcui', 'hongxiang', 'qiushuang', 'ouxiang', 'nuanxiang'];

// 游戏地点 → 园中 22 处。src：★=名称直接对应；☆=3D 没有或原在荣府/府外，按功能、原著情节映射（理由在 note）
const GAME_PLACE_MAP = {
  '惜福斋':   { at: 'liaoting', src: '☆', note: '原在荣府惜福斋（贾赦住处），改到园中蓼汀花溆：原著第3回贾赦另住荣府东院、与正院隔开；园中蓼汀花溆在西北水道一隅、不是任何姑娘的住处，适合单独安置一位男性长辈' },
  '荣府前院': { at: 'zhengmen', src: '☆', note: '原在荣府前院（包勇看门处），改到园中正门：原著第111回包勇被派看守园门、夜里巡逻；正门是园子出入口，功能对应' },
  '聚宝阁':   { at: 'xingqin', src: '☆', note: '原在荣府聚宝阁（库房），改到园中省亲别墅：原著第40回凤姐命人开大观楼缀锦阁，把收着的桌椅、器物一件件抬下来，缀锦阁本就是园中库房' },
  '天然庄':   { at: 'tubi', src: '☆', note: '原在荣府天然庄（王夫人、贾政住处），改到园中凸碧山庄（嘉荫堂）：原著第75–76回中秋，贾母、贾政、王夫人在凸碧山庄设宴，是园中给长辈用的正经厅堂；地处山上、离姑娘们的住处都远' },
  '荣府大殿': { at: 'xingqin', src: '☆', note: '原在荣府大殿，改到园中省亲别墅（大观楼正殿）：原著第18回元妃在大观楼正殿受礼，园中正式场合都在这里' },
  '忘秦舍':   { at: 'xingqin', src: '☆', note: '原在荣府忘秦舍（贾母住处，鸳鸯在此），改到园中省亲别墅（大观楼东侧缀锦阁一带）：原著第40回“史太君两宴大观园”在缀锦阁设宴，第18回贾母率众在此迎元妃；园中最体面的建筑群，给老祖宗住最合身份，且不占任何姑娘的住处' },
  '大观园入口': { at: 'zhengmen', src: '★', note: '' },
  '蓼风轩':   { at: 'nuanxiang', src: '☆', note: '游戏里凤姐、尤二姐住处；原著蓼风轩是惜春暖香坞一带，3D 无蓼风轩，映射到暖香坞' },
  '蓼风轩酒窖': { at: 'nuanxiang', src: '☆', note: '同蓼风轩' },
  '蓼风轩大厅': { at: 'nuanxiang', src: '☆', note: '同蓼风轩' },
  '蓼风轩东厢': { at: 'nuanxiang', src: '☆', note: '同蓼风轩（凤姐卧房）' },
  '蓼风轩西厢': { at: 'nuanxiang', src: '☆', note: '同蓼风轩（尤二姐卧房）' },
  '蓼风轩客房': { at: 'nuanxiang', src: '☆', note: '同蓼风轩（贾瑞客房）' },
  '沁芳亭':   { at: 'qinfangting', src: '★', note: '' },
  '沁芳源':   { at: 'qinfangzha', src: '☆', note: '沁芳溪源头，3D 无，映射到沁芳闸（用户示例）' },
  '紫菱州':   { at: 'zilingzhou', src: '★', note: '游戏写作“紫菱州”' },
  '紫菱州大厅': { at: 'zilingzhou', src: '★', note: '' },
  '紫菱州密室': { at: 'zilingzhou', src: '★', note: '迎春阶段 7 孙绍祖折磨她的密室（GEV0508 GOTOAREA 16，对白称“含芳阁地窖”）；2026-12-18 对照原文更正（原写“程序员彩蛋房，无人”）' },
  '紫菱州厢房': { at: 'zilingzhou', src: '★', note: '' },
  '荇叶渚':   { at: 'qiushuang', src: '☆', note: '游戏里探春住处；3D 探春住秋爽斋，按人映射到秋爽斋（原著荇叶渚在蓼溆一带，若按位置则近 liaoting）' },
  '荇叶渚大厅': { at: 'qiushuang', src: '☆', note: '同荇叶渚' },
  '藕香榭':   { at: 'ouxiang', src: '★', note: '游戏里惜春住处' },
  '藕香榭大厅': { at: 'ouxiang', src: '★', note: '' },
  '蓼汀花溆': { at: 'liaoting', src: '★', note: '' },
  '潇湘馆':   { at: 'xiaoxiang', src: '★', note: '' },
  '潇湘馆大厅': { at: 'xiaoxiang', src: '★', note: '' },
  '潇湘馆厢房': { at: 'xiaoxiang', src: '★', note: '' },
  '怡红院':   { at: 'yihong', src: '★', note: '' },
  '怡红院后院': { at: 'yihong', src: '★', note: '' },
  '缀锦阁':   { at: 'yihong', src: '☆', note: '游戏里宝玉住处（晴雯、袭人在此）；原著缀锦阁在大观楼东侧，按功能映射到怡红院' },
  '缀锦阁书房': { at: 'yihong', src: '☆', note: '同缀锦阁（宝玉书房，茗烟在此）' },
  '缀锦阁厢房': { at: 'yihong', src: '☆', note: '同缀锦阁（宝玉卧房）' },
  '蘅芜院':   { at: 'hengwu', src: '★', note: '游戏写作“蘅芜院”，即蘅芜苑' },
  '蘅芜院大厅': { at: 'hengwu', src: '★', note: '' },
  '蘅芜院厢房': { at: 'hengwu', src: '★', note: '' },
  '梨香院':   { at: 'kaochang', src: '☆', note: '原在荣府梨香院（薛蟠住处；孙绍祖扣迎春处），改到园中试院客舍（2026-12-18 由省亲别墅移出，因元春夜宿省亲别墅）：原著第4回薛家初住梨香院，第18回后梨香院拨给戏班，与省亲别墅同属省亲用房；男客本就安置在含芳阁（秦钟、柳湘莲、贾雨村），男子集中一处、远离姑娘住处' },
  '稻香村':   { at: 'daoxiang', src: '★', note: '' },
  '稻香村大厅': { at: 'daoxiang', src: '★', note: '' },
  '稻香村厢房': { at: 'daoxiang', src: '★', note: '' },
  '终南仙境': { at: 'aojing', src: '☆', note: '游戏虚构去处（湘云黄昏散心、夜遇宝玉；李纨带贾兰上学路过），3D 无，改到园中凹晶馆：原著第76回中秋夜正是湘云提议到凹晶馆联诗，园中最幽僻的临水夜景处，合“仙境”与湘云夜游' },
  '东阳垫':   { at: 'kaochang', src: '☆', note: '原在府外的家塾“东阳塾”，改到园中新建的试院（平日兼家塾）：原著第9回贾氏义学离府不远，贾代儒掌塾；试院靠正门，送贾兰上学方便' },
  '炼丹房':   { at: 'miaohui', src: '☆', note: '原是贾敬炼丹处（原著第2回贾敬在城外玄真观修道，属宁府一支），游戏里有具体场景，改到园中新建的龙头寺后院丹房：寺观同类，贾敬修道合在寺里' },
  '天仙宝境': { at: 'xingqin', src: '★', note: '原著省亲别墅石牌坊即“天仙宝境”；游戏里元春回府住此' },
  '天仙宝境大厅': { at: 'xingqin', src: '★', note: '' },
  '枕霞居':   { at: 'hongxiang', src: '☆', note: '游戏里湘云住处；3D 湘云住红香圃，按人映射' },
  '枕霞居大厅': { at: 'hongxiang', src: '☆', note: '同枕霞居' },
  '枕霞居石室': { at: 'hongxiang', src: '☆', note: '同枕霞居（练功石室）' },
  '曲境通幽': { at: 'qujing', src: '★', note: '游戏写作“曲境通幽”' },
  '栊翠庵':   { at: 'longcui', src: '★', note: '' },
  '栊翠庵禅房': { at: 'longcui', src: '★', note: '' },
  '含芳阁':   { at: 'kaochang', src: '☆', note: '游戏里客居处（秦钟、柳湘莲、贾雨村）；原著含芳阁在大观楼西侧，2026-12-18 改到试院客舍：省亲别墅夜里有元春，男客不宜同宿；试院在正门内，男客出入不经内园' },
  '含芳阁厢房': { at: 'kaochang', src: '☆', note: '同含芳阁' },
  '含芳阁客房': { at: 'kaochang', src: '☆', note: '同含芳阁' },
  '蓉珍丛':   { at: 'tubi', src: '☆', note: '可卿冥诞处，3D 无，映射到凸碧山庄（用户示例）' },
};

// 游戏地点名 → SPOTS id；“潇湘馆大厅（进门前）”之类去掉括号再查；非地点（梦中/就寝时等）返回 null
function mapGamePlace(name) {
  if (!name) return null;
  const n = String(name).replace(/（[^）]*）/g, '').trim();
  if (!n) return null;
  if (GAME_PLACE_MAP[n]) return GAME_PLACE_MAP[n].at;
  return null;
}

// 各处的常住者（用于“串门必须有主人在家”的检查；怡红院=宝玉住处、省亲别墅=贾母与客居分院、凸碧山庄=王夫人贾政、其余公共处所不强制）
const HOME_OF = {
  xiaoxiang: 'daiyu', hengwu: 'baochai', zilingzhou: 'yingchun', daoxiang: 'liwan', longcui: 'miaoyu',
  hongxiang: 'xiangyun', qiushuang: 'tanchun', ouxiang: 'xichun', nuanxiang: 'xifeng',
};

// ---- xifeng.js ----
// 王熙凤 · 90 天作息（格式同黛玉样板）
// 游戏里凤姐住在园内“蓼风轩”（GEV0102：“整个大观园里唯一依山傍水的厢房”），3D 无此处，映射到暖香坞 nuanxiang。
// 她的剧情阶段就是主线 flag01（冷却 flag02）；游戏没有她的好感值（2026-12-20 更正：flag92 是袭人好感——原文 SLEEP 与袭人聊天、GEV05021 加 flag92，CHECKHIGH 袭人条件 flag92>85——已移到 xiren.js）。白天到园门议事厅理家（原著第55回议事厅在园门口南边三间小花厅），
// 陪贾母（贾母处已搬进园中省亲别墅），夜里在蓼风轩。2026-12-18：原写“回荣府”的全部改到园中，理由见各条 note。

const xifeng = {
  id: 'xifeng', name: '王熙凤', short: '凤姐', home: 'nuanxiang', color: '#C2185B',
  stageFlag: 'flag01', cooldownFlag: 'flag02', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0,  label: '开场前', ev: ['GEV0107'], src: '★' },
    { v: 1,  label: '约宝玉未时来蓼风轩', ev: ['GEV0101', 'GEV0102', 'GEV01021'], src: '★' },
    { v: 2,  label: '在荣府大殿/园门/蓼风轩找宝玉', ev: ['GEV0102', 'GEV0103'], src: '★' },
    { v: 3,  label: '约在怡红院后院交宝物', ev: ['GEV0103', 'GEV0104', 'GEV01041'], src: '★' },
    { v: 4,  label: '风月宝鉴（凤姐不出场）', ev: ['GEV0104', 'GEV0105'], src: '★' },
    { v: 5,  label: '太虚幻境之梦', ev: ['GEV0105', 'GEV0106'], src: '★' },
    { v: 6,  label: '夜约蓼风轩（凤姐不在家）', ev: ['GEV0107', 'GEV0108', 'GEV01081'], src: '★' },
    { v: 71, label: '凤姐夜访缀锦阁', ev: ['GEV01081', 'GEV0109'], src: '★' },
    { v: 8,  label: '园门相遇', ev: ['GEV0109', 'GEV0110'], src: '★' },
    { v: 9,  label: '蓼风轩请安', ev: ['GEV0110', 'GEV01101'], src: '★' },
    { v: 10, label: '荣府缺钱，托付宝玉', ev: ['GEV01101', 'GEV0111', 'GEV0112'], src: '★' },
    { v: 11, label: '缀锦阁书房相候', ev: ['GEV0111', 'GEV0112'], src: '★' },
    { v: 12, label: '问包勇', ev: ['GEV0112', 'GEV0113'], src: '★' },
    { v: 13, label: '问迎春', ev: ['GEV0113', 'GEV01131'], src: '★' },
    { v: 14, label: '聚宝阁盗宝', ev: ['GEV01131', 'GEV0114'], src: '★' },
    { v: 15, label: '献宝', ev: ['GEV0114', 'GEV0115', 'GEV01151'], src: '★' },
    { v: 16, label: '府中出大事', ev: ['GEV0115', 'GEV0116'], src: '★' },
    { v: 17, label: '识破凤姐阴谋', ev: ['GEV0116', 'GEV0117', 'GEV01173'], src: '★' },
    { v: 18, label: '尤二姐投井', ev: ['GEV0117', 'GEV01171'], src: '★' },
    { v: 20, label: '不盗宝线·尤二姐不见', ev: ['GEV0114', 'GEV0120', 'GEV01201'], src: '★' },
    { v: 21, label: '不盗宝线·午时凤姐外出', ev: ['GEV0120', 'GEV0121', 'GEV0122'], src: '★' },
    { v: 22, label: '捉贾琏', ev: ['GEV0122', 'GEV0123', 'GEV01273'], src: '★' },
    { v: 24, label: '贾母处对质', ev: ['GEV0125', 'GEV0126'], src: '★' },
    { v: 30, label: '质问凤姐', ev: ['GEV01291'], src: '★' },
    { v: 90, label: '质问之后', ev: ['GEV01291'], src: '★' },
    { v: 99, label: '贾母处对质之后（失势）', ev: ['GEV0126'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'nuanxiang', room: '东厢', act: 'sleep', src: '☆', note: '在自己屋里安歇（原著第13回凤姐夜里“方觉星眼微朦”时可卿托梦）' },
    { from: 3, to: 3, at: 'nuanxiang', room: '东厢', act: 'dress', src: '★', ev: ['GEV01031'], note: '东厢随时可见' },
    { from: 4, to: 5, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '☆', note: '理家（原在荣府议事厅，改到园中正门南的议事厅：原著第55回“园门口南边的三间小花厅”即议事厅，探春理家也在此）' },
    { from: 6, to: 7, at: 'nuanxiang', room: '大厅', act: 'receive', src: '★', ev: ['GEV0102'], note: '午–未在蓼风轩待客' },
    { from: 8, to: 8, at: 'xingqin', room: '贾母处', act: 'serve', host: 'jiamu', src: '☆', note: '陪贾母说笑（原著第38、40回凤姐在贾母跟前凑趣；原在荣府贾母处，改到园中省亲别墅，贾母已搬进园）',
      alt: { at: 'nuanxiang', room: '大厅', act: 'account', note: '贾母不在屋里，凤姐回蓼风轩算账（原著第14回凤姐理事）' } },
    { from: 9, to: 11, at: 'nuanxiang', room: '大厅', act: 'account', src: '★', ev: ['GEV0107', 'GEV0111'], note: '酉–亥在蓼风轩' },
  ],

  season: {
    winter: [{ from: 6, to: 7, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', cond: { dayMin: 80 }, src: '☆', note: '腊月置办年事，午后也在议事厅（原著第53回年下各处送年礼、发压岁钱，凤姐最忙）' }],
  },
  weather: {
    rain: [{ from: 4, to: 5, at: 'nuanxiang', room: '大厅', act: 'manage', src: '☆', note: '雨天不去议事厅，在蓼风轩理事（原著第14回凤姐在自己院里点卯发对牌）' }],
  },

  stage: [
    // 2026-12-18 NEV 整合（主管决定8）：元宵（第86天）后凤姐小月卧病第87–89天，探春、李纨代理家务（NEV-tanchun-04，原著第55回）。
    // 只在凤姐处于“没有外出戏”的阶段时成立：这些阶段里游戏原事件里凤姐要么不出场，要么就在蓼风轩本处（卧病在自己住处可以）。
    // 阶段 0–8、10、11、15、24 有凤姐在别处出场的原事件（GEV0107 园门、0103/0104/0110/0109/0112/01151 缀锦阁等、0126 贾母处），这些阶段不卧病，以免与原事件矛盾。
    { when: 's in [9,12,13,14,16,17,18,20,21,22,23,30,90,99]', cond: { dayMin: 87, dayMax: 89 }, status: 'sick', rule: '元宵后小月卧病（原著第55回“凤姐儿小月了，在家一月不能理事”）',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '东厢（小月卧病）', act: 'sick', status: 'sick', src: '☆',
                   note: '元宵后凤姐小月，卧床不能理事，家务交探春、李纨，平儿在屋里伺候（原著第55回“辱亲女愚妾争闲气”）' }] },
    { when: 's=1', override: [{ from: 6, to: 7, at: 'nuanxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV0102'], note: '等宝玉赴约' }] },
    { when: 's=2', override: [{ from: 7, to: 9, act: 'seek', src: '★', ev: ['GEV0103'], cyclePeriod: 1,
        atCycle: [{ at: 'xingqin' }, { at: 'zhengmen' }, { at: 'nuanxiang' }],
        note: '原作未–酉在荣府大殿/园门/蓼风轩三处之一；荣府大殿已改到园中省亲别墅（大观楼正殿）；按天轮换' }] },
    { when: 's=3', override: [{ from: 9, to: 11, at: 'yihong', room: '后院', act: 'meet', src: '★', ev: ['GEV0104'], note: '酉–亥到怡红院后院交宝物' }] },
    { when: 's=6', override: [
        { from: 9, to: 9, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '★', ref: ['GEV0108'], note: '夜约时蓼风轩空无一人（原写“在荣府”，改为在园门议事厅料理事务，原著第55回议事厅）' },
        { from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'night_visit', src: '★', ev: ['GEV0109'], note: '戌–亥夜访宝玉住处' },
      ] },
    { when: 's=71', override: [{ from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'night_visit', src: '★', ev: ['GEV0109'] }] },
    { when: 's=8', override: [{ from: 4, to: 8, at: 'zhengmen', act: 'stand', src: '★', ev: ['GEV0110'], note: '原作任意时辰在园门；☆收在辰–申' }] },
    { when: 's=11', override: [{ from: 6, to: 8, at: 'yihong', room: '缀锦阁书房', act: 'wait', src: '★', ev: ['GEV0112'], note: '在宝玉书房等候（原作任意时辰，☆取午–申）' }] },
    { when: 's=15', override: [{ from: 6, to: 7, at: 'yihong', room: '缀锦阁', act: 'wait', src: '★', ev: ['GEV01151'], note: '冷却为 0 时到缀锦阁等宝玉（☆取午–未）' }] },
    { when: 's=17', override: [{ from: 4, to: 8, at: 'nuanxiang', room: '大厅', act: 'scheme', src: '★', ev: ['GEV0117'], note: '在蓼风轩密谋，不回荣府' }] },
    { when: 's=20', rule: '基础作息（东厢可见）', ref: ['GEV01201'] },
    { when: 's=21', override: [{ from: 6, to: 6, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '★', ref: ['GEV0122'], note: '午时蓼风轩大厅不见凤姐（原写“在荣府”，改为在园门议事厅，原著第55回）' }] },
    { when: 's in 22..23', override: [{ from: 4, to: 8, at: 'nuanxiang', room: '大厅', act: 'watch', src: '★', ev: ['GEV0123'], note: '守在蓼风轩捉贾琏' }] },
    { when: 's=24', override: [
        { from: 3, to: 9, at: 'xingqin', room: '贾母处', act: 'confront', src: '★', ev: ['GEV0126'], note: '卯–酉在贾母处对质（原在荣府忘秦舍，改到园中省亲别墅；园内当天事件由各事件的 requires 排除阶段 24）' },
        { from: 0, to: 2, at: 'xingqin', room: '贾母处', act: 'confront', src: '★', ev: ['GEV0126'], nightOk: '游戏 GEV0126 规定子–酉都在贾母处对质（剧情当夜未回）',
          note: '子–寅也在贾母处（原作子–酉）' },
      ] },
    { when: 's=30', override: [{ from: 3, to: 9, at: 'nuanxiang', room: '大厅', act: 'receive', src: '★', ev: ['GEV01291'], note: '子–酉在蓼风轩大厅' }] },
    { when: 's=90', rule: '质问之后，基础作息' },
    { when: 's=99', override: [{ from: 3, to: 11, at: 'nuanxiang', room: '东厢', act: 'confined', src: '☆', ref: ['GEV0126'], note: '对质失势后闭门不出（借原著第106回抄家后凤姐失势卧病）' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [24, 99] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 4, to: 4, at: 'qinfangting', room: '山坡上', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [24] },
      note: '芒种饯花日，在园里山坡上招手叫小红传话（原著第27回）' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉',
      requires: { stageNotIn: [24] }, note: '随贾母到怡红院看宝玉伤（原著第35回）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月',
      requires: { stageNotIn: [24] }, note: '中秋凸碧山庄陪贾母赏月（原著第75–76回）' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'search', src: '☆', requires: { stageNotIn: [24, 99] },
      note: '抄检大观园，先到怡红院（原著第74回“惑奸谗抄检大观园”，夜里掌灯后）' },
    { day: 64, from: 11, to: 11, at: 'qiushuang', act: 'search', host: 'tanchun', src: '☆', requires: { stageNotIn: [24, 99] },
      note: '抄检到秋爽斋，探春秉烛开门相待（原著第74回）' },
    { day: 74, from: 5, to: 5, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚',
      requires: { stageNotIn: [24, 99] }, note: '芦雪庵起句“一夜北风紧”（原著第50回）' },
    { day: 74, from: 9, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜',
      requires: { stageNotIn: [24, 99] }, note: '到惜春处接贾母、凑趣（原著第50回凤姐来暖香坞）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚',
      requires: { stageNotIn: [24, 99] }, note: '元宵夜宴“效戏彩斑衣”说笑话（原著第54回；原在荣府大花厅，改到园中省亲别墅）' },
  ],
};

// ---- daiyu.js ----
// 林黛玉 · 90 天作息（修正版样板，原文件 ../作息样板_黛玉.js 保留不动）
// 四层：base 基础 / season+weather 季节天气 / stage 剧情阶段 / events 当天事件；解析优先级 事件 > 阶段 > 天气 > 季节 > 基础
// 时辰 0–11 = 子丑寅卯辰巳午未申酉戌亥；at 一律用 places.js 的园中 22 处 id（没有“园外”）
// src：★ = 游戏原作有依据（ev = 地点+时辰依据，ref = 仅作旁证）；☆ = 按原著补充（note 里写回目）
// 季节（2026-12-18 定稿）：春 1–23、夏 24–45、秋 46–68、冬 69–90
// 相对原样板的修正：
//  1. 所有当天事件加“已入园且未卧病”前提（requires.stageNotIn），阶段 0（含 day≤3 未入府）不触发；
//     冥诞 GEV11011 原作条件本就是 黛玉阶段>0（flag03>0）。
//  2. 阶段 3–5 的申时厢房规则改为阶段 3–4、未–申时（GEV0203 原条件 flag03=3 或 4、hour 7–8、好感 flag90≥40）；
//     厢房在潇湘馆内，阶段层优先于天气层，雨天照样成立（已确认）。阶段 5 另按 GEV02031。
//  3. 送考 GEV0215 加条件 阶段=40；GEV0216 串门只在阶段 10 和 40（原作），阶段 11–12 不串门。
//  4. 共读西厢的 3D 园事地点是沁芳闸（qinfangzha），不是沁芳亭；第 16 天一次性事件。
//  5. 春季黄昏葬花收窄为暮春第 19–23 天。
//  6. 2026-12-18：贾母处（游戏忘秦舍，荣府）搬进园中省亲别墅；阶段 0 第 4 天起在那里待引见（status 'pending'）。
//     第 45 天晚上龙头寺庙会（GEV1501/GEV02101）在园中新建的龙头寺 miaohui。

const daiyu = {
  id: 'daiyu', name: '林黛玉', short: '黛玉', home: 'xiaoxiang', color: '#4F8A6B',
  stageFlag: 'flag03', cooldownFlag: 'flag04', favorFlag: 'flag90', defaultStage: 3,

  // 剧情阶段（flag03 的取值），ev 为设定/判断该值的游戏事件
  stages: [
    { v: 0,  label: '未入园（day≤3 未到府；之后暂住贾母处待引见）', ev: ['GEV0200'], src: '★' },
    { v: 1,  minDay: 4, label: '初进园病倒', ev: ['GEV0200', 'GEV02001', 'GEV0201'], src: '★' },
    { v: 2,  label: '病中（紫鹃挡驾）', ev: ['GEV02001', 'GEV02002'], src: '★' },
    { v: 3,  label: '病愈', ev: ['GEV0201', 'GEV0203'], src: '★' },
    { v: 4,  label: '问“伴”之后', ev: ['GEV02021', 'GEV0203'], src: '★' },
    { v: 5,  label: '厢房相见后', ev: ['GEV0203', 'GEV02031'], src: '★' },
    { v: 6,  label: '约好出游', ev: ['GEV0202', 'GEV02031', 'GEV0204'], src: '★' },
    { v: 10, label: '出游之后（沁芳亭/串门）', ev: ['GEV0204', 'GEV0205', 'GEV0216'], src: '★' },
    { v: 11, label: '沁芳亭再遇', ev: ['GEV0205', 'GEV0206'], src: '★' },
    { v: 12, label: '沁芳亭论诗', ev: ['GEV02071', 'GEV0206'], src: '★' },
    { v: 20, minDay: 45, label: '同游庙会（第45天晚上龙头寺）', ev: ['GEV02101'], src: '★' },
    { v: 30, label: '赌气（初）', ev: ['GEV0412', 'GEV0212'], src: '★' },
    { v: 37, label: '赌气（将和好）', ev: ['GEV02121'], src: '★' },
    { v: 40, label: '定情', ev: ['GEV02121', 'GEV0213', 'GEV0215'], src: '★' },
    { v: 50, label: '伤心（宝玉选了宝钗）', ev: ['GEV0412', 'GEV0214'], src: '★' },
    { v: 91, label: '沁芳源别后（结局向，卧病）', ev: ['GEV0214'], src: '★' },
    { v: 92, label: '别后仍卧病（紫鹃挡驾，线已终）', ev: ['GEV0211'], src: '★' },   // 2026-12-20 收官：GEV0211 原文——阶段91 时首次到潇湘馆，紫鹃说“闷出病来，正在休养”并置 92；此后再来只说“我家小姐还病著呢，您不要来骚扰她吧！”。≥90 故 ENDTHEME 不送行、CHECKHIGH 无黛玉结局，原文再无推进
  ],

  // ① 基础作息
  base: [
    { from: 0,  to: 2,  at: 'xiaoxiang', room: '卧房', act: 'sleep', src: '☆', note: '浅眠易醒（原著第45回“黛玉每岁至春分秋分之后……夜间不得安睡”）' },
    { from: 3,  to: 4,  at: 'xiaoxiang', room: '大厅', act: 'read', src: '☆', ref: ['GEV0201'], note: '上午在屋里读书（原著第26回宝玉到潇湘馆，黛玉在屋里“情思睡昏昏”；游戏里大厅随时可见）' },
    { from: 5,  to: 5,  at: 'xiaoxiang', room: '大厅', act: 'tea', with: 'zijuan', src: '☆', note: '吃药、喝茶（原著第3回“我自来是如此……如今还是吃人参养荣丸”）' },
    { from: 6,  to: 7,  at: 'qinfangting', act: 'poem', src: '☆', ref: ['GEV0205', 'GEV0206'], note: '沁芳亭吟诗（原著第23回黛玉在沁芳闸桥边一带葬花读书；游戏里是阶段 10–12 的去处，日常借用）' },
    { from: 8,  to: 8,  at: 'xiaoxiang', room: '厢房', act: 'rest', src: '☆', ref: ['GEV0203'], note: '厢房歇午（原著第19回“黛玉在床上歇午”）' },
    { from: 9,  to: 9,  at: 'qinfangting', act: 'gaze', src: '☆', note: '黄昏看水（原著第27回黛玉独立花阴、第35回倚栏看雀；3D 黄昏作息）' },
    { from: 10, to: 11, at: 'xiaoxiang', room: '大厅', act: 'read', src: '☆', note: '灯下读书（原著第45回秋夜灯下读《乐府杂稿》）' },
  ],

  // ② 季节 / 天气（游戏没有，借 3D 季节系统；春 1–23、夏 24–45、秋 46–68、冬 69–90）
  season: {
    spring: [{ from: 9, to: 9, at: 'qinfangzha', room: '花冢', act: 'burial', cond: { dayMin: 19, dayMax: 23 }, src: '☆', note: '暮春葬花（3D 园事 zanghua，原著第23回桃花、第27回芒种葬花吟）' }],
    autumn: [{ from: 9, to: 11, at: 'xiaoxiang', room: '大厅', act: 'write', src: '☆', note: '秋窗风雨夕（原著第45回，秋分后秋霖脉脉，灯下拟《代别离》）' }],
    winter: [
      { from: 6, to: 7, at: 'xiaoxiang', room: '大厅', act: 'warm', src: '☆', note: '冬日畏寒不出门，抱手炉看书（原著第8回雪雁送小手炉来；第49回黛玉披白狐皮鹤氅才出门赏雪）' },
      { from: 9, to: 9, at: 'xiaoxiang', room: '大厅', act: 'warm', src: '☆', note: '冬日天短，黄昏不再去沁芳亭（原著第8回、第49回黛玉冬日畏寒）' },
    ],
  },
  weather: {
    rain: [{ from: 3, to: 11, at: 'xiaoxiang', room: '大厅', act: 'indoor', src: '☆', note: '雨天不出门（原著第45回秋雨夜宝玉披蓑戴笠来探，黛玉在屋里）' }],
  },

  // ③ 剧情阶段覆写（flag03）
  stage: [
    { when: 's=0', status: 'pending', src: '★', ref: ['GEV0200'],
      override: [
        { from: 0, to: 11, at: 'xingqin', room: '（尚未到府，在途）', act: 'travel', status: 'offstage', cond: { dayMax: 3 }, src: '★', ref: ['GEV0200'], note: '天数≤3 还没到府，不在场（锚点：将要暂住的贾母处）' },
        { from: 0, to: 2, at: 'xingqin', room: '贾母处·碧纱橱', act: 'sleep', cond: { dayMin: 4 }, src: '★', ref: ['GEV0200'],
          nightOk: '尚未入园，暂住贾母处碧纱橱（原著第3回），这时贾母处就是她的住处',
          note: '原在荣府忘秦舍（贾母处），改到园中省亲别墅缀锦阁一带（贾母住处已搬进园）；原著第3回黛玉初来住贾母房中碧纱橱' },
        { from: 3, to: 11, at: 'xingqin', room: '贾母处', act: 'pending', cond: { dayMin: 4 }, src: '★', ref: ['GEV0200'],
          note: '第4天起在贾母处，宝玉回缀锦阁即触发引见（原在荣府忘秦舍，改到园中省亲别墅，理由同 places.js“忘秦舍”）' },
      ],
      note: '★未入园：阶段 0 时一切园内事件不触发' },
    { when: 's in 1..2', status: 'sick',
      override: [
        { from: 3, to: 8, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '★', ev: ['GEV02001'], note: '刚进府病倒，子–申紫鹃挡驾；冷却为 0 时可在大厅见（GEV0201）' },
        { from: 0, to: 2, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV02001'], note: '卧病（原著第3回“身体面庞虽怯弱不胜”，GEV02002 王夫人说她回乡办后事心力交瘁）' },
        { from: 9, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV02001'], note: '卧病（同上，原著第3回）' },
      ],
      note: '★卧病：不出潇湘馆，园内其他事件不触发' },
    { when: 's in 3..4',
      override: [{ from: 7, to: 8, at: 'xiaoxiang', room: '厢房', act: 'nap', cond: { favorMin: 40 }, src: '★', ev: ['GEV0203'],
                   note: '好感≥40 时未–申在厢房小睡；厢房在潇湘馆内，雨天同样成立（阶段层优先于天气层）' }],
      rule: '其余时辰按基础作息' },
    { when: 's=5',
      override: [{ from: 3, to: 7, at: 'xiaoxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV02031'], note: '原作子–未；子–寅仍在睡' }] },
    { when: 's=6',
      override: [{ from: 3, to: 5, at: 'xiaoxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV0204'], note: '约好出游，巳时前在大厅等' }] },
    { when: 's=10',
      override: [
        { from: 3, to: 8, cond: { dayHourMod: 4 }, act: 'visit', src: '★', ev: ['GEV0216'], cyclePeriod: 4,
          atCycle: [ { at: 'zilingzhou', host: 'yingchun' }, { at: 'hengwu', host: 'baochai' }, { at: 'daoxiang', host: 'liwan' }, { at: 'longcui', host: 'miaoyu' } ],
          note: '原作：hour<9 且 day mod 4 = hour mod 4 时在四处之一；每 4 天轮换一处、子–寅不串门；主人不在家则改回别的去处' },
        { from: 3, to: 7, at: 'qinfangting', act: 'poem', src: '★', ev: ['GEV0205'], note: '沁芳亭（原作子–未，去掉深夜）' },
      ] },
    { when: 's in 11..12',
      override: [{ from: 3, to: 7, at: 'qinfangting', act: 'poem', cond: { dayMod: [2, 0] }, src: '★', ev: ['GEV0206'], ref: ['GEV0207'], note: '隔天（偶数日）在沁芳亭；午–未时好感>60 且才华+人缘>550 时接 GEV0207 论诗（2026-12-20 收官：事件表时辰更正后 GEV0207 只在午–未，改挂 ref）' }] },
    { when: 's=20', rule: '同游庙会后，基础作息（第45天当晚在龙头寺，见事件层）', src: '★', ref: ['GEV02101'] },
    { when: 's in 30..39',
      override: [
        { from: 3, to: 5, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '☆', ref: ['GEV0212'], note: '赌气不出门（原著第29–30回宝黛口角后黛玉闭门不见）' },
        { from: 6, to: 8, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '★', ev: ['GEV0212'], note: '午–申 紫鹃在门外拦宝玉' },
        { from: 9, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '☆', ref: ['GEV0212'], note: '赌气不出门（原著第29–30回）' },
      ] },
    { when: 's=40',
      override: [
        { from: 3, to: 8, cond: { dayHourMod: 4 }, act: 'visit', src: '★', ev: ['GEV0216'], cyclePeriod: 4,
          atCycle: [ { at: 'zilingzhou', host: 'yingchun' }, { at: 'hengwu', host: 'baochai' }, { at: 'daoxiang', host: 'liwan' }, { at: 'longcui', host: 'miaoyu' } ],
          note: '定情后同样去四处串门（GEV0216 条件含阶段 40）' },
      ],
      rule: '其余按基础作息，大厅可谈诗（GEV0213）', ref: ['GEV0213'] },
    { when: 's=50',
      override: [{ from: 3, to: 7, at: 'qinfangzha', room: '沁芳源', act: 'weep', src: '★', ev: ['GEV0214'], note: '独自在沁芳源低泣（原作子–未）' }] },
    { when: 's=91', status: 'sick',
      override: [{ from: 0, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV0214'], note: '沁芳源一别后卧病（原著第97–98回黛玉焚稿、泪尽，借其意补充）' }] },
    { when: 's=92', status: 'sick',
      override: [{ from: 0, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '★', ev: ['GEV0211'], note: '别后仍卧病：GEV0211 紫鹃“我家小姐还病著呢，您不要来骚扰她吧！”（阶段91 首访后置 92，此后每次都这样挡驾）；同 91 卧病，原文再无推进（2026-12-20 收官定）' }] },
  ],

  // ④ 当天一次性事件（盖过一切；requires 写明不能触发的阶段）
  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [0, 1, 2, 91, 92] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 16, from: 4, to: 5, at: 'qinfangzha', room: '桃花树下', act: 'read_xixiang', with: 'baoyu', src: '☆',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '共读西厢（3D 园事 xixiang，原著第23回“那一日正当三月中浣”，沁芳闸桥边桃花底下）' },
    { day: 20, from: 3, to: 8, at: 'tubi', room: '蓉珍丛', act: 'mourn', src: '★', ev: ['GEV11011'], allowBlocked: true,
      requires: { stageNotIn: [0] }, note: '可卿冥诞。原作条件 黛玉阶段>0（AREA51：day=20 且 flag03>0），卧病阶段也来——原文宝玉正说她“弄了一身病……这病也不会一日重似一日”，是抱病来的（2026-12-19 fix3 改：原先卧病阶段 1–2、91 不来，与原文冲突）；时辰收在卯–申' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆',
      crowd: '原著第62回宝玉生日，红香圃摆寿宴，姊妹丫鬟齐聚',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '红香圃寿宴（原著第62回“憨湘云醉眠芍药裀”前的寿宴）' },
    { day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', with: 'baoyu', cond: { stageIn: [20] }, src: '★', ref: ['GEV1501', 'GEV02101'],
      note: '游戏：第45天晴雯报“龙头寺今天晚上有庙会”（GEV1501），宝玉邀黛玉同去，hour=8 出发（GEV02101，之后 flag03=20）；龙头寺已搬进园中' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '海棠诗社（3D 园事 haitang，原著第37回秋爽斋结社）' },
    { day: 58, from: 9, to: 9, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '中秋凸碧山庄赏月（原著第75–76回）' },
    { day: 58, from: 10, to: 11, at: 'aojing', act: 'linked_verse', host: 'xiangyun', src: '☆',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '凹晶馆联诗（3D 园事 aojing，原著第76回“凹晶馆联诗悲寂寞”）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆',
      crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚、丫鬟随侍',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '芦雪庵即景联句（原著第49–50回“琉璃世界白雪红梅”“芦雪庵争联即景诗”，3D 园事 luxue）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆',
      crowd: '原著第50回贾母带众人到惜春处制灯谜',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '暖香坞雅制春灯谜（原著第50回；原著暖香坞是惜春住处，本作惜春按游戏住藕香榭，故在藕香榭）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆',
      crowd: '原著第53–54回荣国府元宵开夜宴，阖家团聚',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '元宵夜宴（原著第53–54回，原在荣府大花厅，改到园中省亲别墅：贾母住处已搬进园，大观楼是园中最大的厅）' },
    { day: 90, from: 3, to: 11, at: 'xiaoxiang', room: '大厅', act: 'farewell', cond: { stageIn: [40] }, src: '★', ev: ['GEV0215'],
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '送考：原作 天数≥90 且 阶段=40' },
  ],
};

// ---- miaoyu.js ----
// 妙玉 · 90 天作息（格式同黛玉样板）
// 游戏依据：栊翠庵 AREA47 卯–午（hour 3–6）在庵中出题；其余时辰庵前无人应（GEV03032）；
// 禅房 AREA48 子–申可见、酉以后“大家都在休息”。阶段 flag05，冷却 flag06，好感 flag93。

const miaoyu = {
  id: 'miaoyu', name: '妙玉', short: '妙玉', home: 'longcui', color: '#455A64',
  stageFlag: 'flag05', cooldownFlag: 'flag06', favorFlag: 'flag93', defaultStage: 0,

  stages: [
    { v: 0,  label: '未相识', ev: ['GEV0301'], src: '★' },
    { v: 1,  label: '初遇', ev: ['GEV0301', 'GEV03011', 'GEV0302'], src: '★' },
    { v: 2,  label: '藕香榭再遇', ev: ['GEV0302', 'GEV0303'], src: '★' },
    { v: 3,  label: '出上联', ev: ['GEV0303', 'GEV0304', 'GEV03033'], src: '★' },
    { v: 4,  label: '对句（一）', ev: ['GEV0304', 'GEV0305'], src: '★' },
    { v: 5,  label: '对句（二）', ev: ['GEV0305', 'GEV1108'], src: '★' },
    { v: 6,  label: '梦中得句', ev: ['GEV1108', 'GEV0306'], src: '★' },
    { v: 7,  label: '对出下联', ev: ['GEV0306', 'GEV0307'], src: '★' },
    { v: 8,  label: '禅房叙谈', ev: ['GEV0307', 'GEV0308', 'GEV03081'], src: '★' },
    { v: 9,  label: '风动叶动', ev: ['GEV03081', 'GEV0308'], src: '★' },
    { v: 10, label: '修禅', ev: ['GEV0308', 'GEV0309', 'GEV0310'], src: '★' },
    { v: 11, label: '心事', ev: ['GEV0310', 'GEV0311'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'longcui', room: '禅房', act: 'sleep', src: '☆', note: '禅房安歇（原著第87回妙玉夜里在禅房打坐、听屋上猫儿叫春，借其意）' },
    { from: 3, to: 6, at: 'longcui', room: '庵中', act: 'pray', src: '★', ev: ['GEV0301', 'GEV0303'], note: '卯–午在庵中，宝玉可遇' },
    { from: 7, to: 8, at: 'longcui', room: '禅房', act: 'zen', src: '★', ev: ['GEV0307'], note: '未–申在禅房' },
    { from: 9, to: 11, at: 'longcui', room: '禅房', act: 'rest', src: '★', ref: ['GEV03032'], note: '酉后禅房歇息，不见客' },
  ],

  season: {
    autumn: [{ from: 6, to: 6, at: 'longcui', room: '庵中', act: 'tea', src: '☆', note: '烹茶（原著第41回品茶栊翠庵）' }],
    winter: [{ from: 6, to: 6, at: 'longcui', room: '庵前梅林', act: 'plum', src: '☆', note: '照看庵中红梅（原著第49–50回“栊翠庵中有十数株红梅”，宝玉雪中乞梅）' }],
  },
  weather: {},

  stage: [
    { when: 's=1', override: [{ from: 6, to: 8, at: 'ouxiang', room: '藕香榭大厅', act: 'visit', host: 'xichun', src: '★', ev: ['GEV0302'],
        note: '午–申在藕香榭找惜春（原作阶段 1 且冷却 0）' }] },
  ],

  // 条件串门 GEV0312（引用黛玉阶段）按日期条件放在事件层

  events: [
    { days: '1..90', from: 6, to: 8, at: 'ouxiang', room: '藕香榭', act: 'visit', host: 'xichun', src: '★', ev: ['GEV0312'],
      cond: { dayMod: [3, 0], stageOf: { who: 'daiyu', in: ['0..4'] } }, requires: {},
      note: '原作：黛玉阶段≤4 且 day mod 3=0 且 午–申（hour 6–8），在藕香榭与惜春别过' },
    { day: 58, from: 11, to: 11, at: 'aojing', act: 'listen_verse', src: '☆', requires: {},
      note: '中秋夜听黛玉湘云联诗，邀二人回庵续完（原著第76回）' },
  ],
};

// ---- baochai.js ----
// 薛宝钗 · 90 天作息（格式同黛玉样板）
// 游戏依据：蘅芜院大厅 AREA30（子–巳等出游 GEV0406、午–申弹琴 GEV0407/0408、阶段12 午后大厅 GEV0413），
// 蘅芜院厢房 AREA31（午–申在厢房 GEV0402–0404；酉以后“不要闯入宝钗姊姊的闺房”）。阶段 flag07，冷却 flag08，好感 flag91。

const baochai = {
  id: 'baochai', name: '薛宝钗', short: '宝钗', home: 'hengwu', color: '#D4A017',
  stageFlag: 'flag07', cooldownFlag: 'flag08', favorFlag: 'flag91', defaultStage: 1,

  stages: [
    { v: 0,  label: '未拜访（薛蟠在）', ev: ['GEV0401'], src: '★' },
    { v: 1,  label: '厢房相见', ev: ['GEV0401', 'GEV0402', 'GEV0403'], src: '★' },
    { v: 2,  label: '劝他多陪黛玉、催回去准备考试', ev: ['GEV0403', 'GEV0404', 'GEV0405'], src: '★' },
    { v: 3,  label: '约出游', ev: ['GEV0404', 'GEV0406', 'GEV04061'], src: '★' },
    { v: 4,  label: '弹琴（一）', ev: ['GEV0406', 'GEV0407'], src: '★' },
    { v: 5,  label: '弹琴（二）、赠琴谱', ev: ['GEV0407', 'GEV0408', 'GEV0409'], src: '★' },
    { v: 10, minDay: 45, label: '庙会之后（第45天晚上龙头寺）', ev: ['GEV02101', 'GEV0410', 'GEV0411'], src: '★' },
    { v: 11, label: '沁芳源戏水（被黛玉撞见）', ev: ['GEV0412', 'GEV04121'], src: '★' },
    { v: 12, label: '定情', ev: ['GEV0412', 'GEV04121', 'GEV0413', 'GEV0414'], src: '★' },
    { v: 15, label: '弃救之后（落水由薛蟠救回，宝钗线停住）', ev: ['GEV0412'], src: '★' },   // 2026-12-20 收官：GEV0412 沁芳源戏水被黛玉撞见→选“追上去”→宝钗失足落水→再选“继续追黛玉”（宝钗好感 −10−20），宝玉叫薛蟠去救、自己追到潇湘馆被紫鹃挡回；置 flag07=15（黛玉 30 赌气）。原文无任何条件判断 flag07=15，宝钗线不再推进；仍 <90，故 ENDTHEME 照常送行、GEV2402 日常串门照常，CHECKHIGH 宝钗结局在好感>85 等条件下理论上仍可
  ],

  base: [
    { from: 0, to: 2, at: 'hengwu', room: '厢房', act: 'sleep', src: '☆', note: '蘅芜苑安歇（原著第40回蘅芜苑屋里“雪洞一般”，宝钗起居俭素）' },
    { from: 3, to: 5, at: 'hengwu', room: '大厅', act: 'needlework', src: '★', ev: ['GEV0406'], note: '上午在大厅' },
    { from: 6, to: 8, at: 'hengwu', room: '厢房', act: 'read', src: '★', ev: ['GEV0402', 'GEV0404'], note: '午–申在厢房' },
    { from: 9, to: 9, at: 'daoxiang', act: 'chat', host: 'liwan', src: '☆', note: '黄昏到稻香村闲话（原著第45回众人常聚稻香村商议诗社；3D 黄昏作息）',
      alt: { at: 'hengwu', room: '大厅', act: 'needlework', note: '李纨不在稻香村，宝钗留在蘅芜苑做针线（原著第8回宝钗在家做针线）' } },
    { from: 10, to: 11, at: 'hengwu', room: '厢房', act: 'rest', src: '☆', note: '夜里在闺房（游戏 AREA31：酉以后宝玉不宜闯入；原著第42回宝钗夜里与黛玉“兰言解疑癖”前也是在自己屋里）' },
  ],

  season: {
    summer: [{ from: 9, to: 9, at: 'yihong', act: 'visit', cond: { dayMod: [5, 2] }, src: '☆', note: '傍晚到怡红院坐坐，叫莺儿替宝玉打络子（原著第35回“黄金莺巧结梅花络”）' }],
    winter: [{ from: 9, to: 9, at: 'hengwu', room: '大厅', act: 'warm', src: '☆', note: '冬日黄昏在家围炉做针线（原著第8回雪天宝玉来探，宝钗坐在炕上做针线）' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'hengwu', room: '大厅', act: 'needlework', src: '☆', note: '雨天不出门，做针线（原著第8回宝钗在家做针线）' }],
  },

  stage: [
    { when: 's in 4..5', override: [{ from: 6, to: 8, at: 'hengwu', room: '大厅', act: 'music', src: '★', ev: ['GEV0407', 'GEV0408'], note: '午–申在大厅弹琴' }] },
    { when: 's=10', override: [{ from: 3, to: 6, at: 'yihong', act: 'visit', src: '★', ev: ['GEV0411'], note: '来怡红院找宝玉（原作子–午，☆去掉深夜）' }] },
    { when: 's=12', override: [{ from: 6, to: 11, at: 'hengwu', room: '大厅', act: 'wait', src: '★', ev: ['GEV0413'], note: '午–亥在大厅' }] },
    { when: 's=15', rule: '弃救之后：原文再无 flag07=15 的事件（宝钗线停住），按基础作息；GEV2402 串门（flag07 3–89）、ENDTHEME 送行照常（2026-12-20 收官定）', ref: ['GEV0412', 'GEV2402'] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 4, to: 5, at: 'dicui', act: 'butterfly', src: '☆', requires: {}, note: '滴翠亭扑蝶（3D 园事 pudie，原著第27回芒种饯花日“杨妃戏彩蝶”）' },
    { day: 28, from: 8, to: 10, at: 'yihong', room: '缀锦阁', act: 'visit', src: '★', ev: ['GEV0420'],
      cond: { stageNotIn: [0], stageOf: { who: 'yuanchun', in: [1] } }, requires: {},
      note: '原作：天数=28 且 宝钗阶段>0 且 元春阶段=1，申–戌来宝玉处' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: {},
      note: '随贾母来看宝玉伤（原著第34回宝钗托丸药来、第35回又随贾母来）' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {},
      note: '红香圃寿宴（原著第62回）' },
    { day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', with: 'baoyu', cond: { stageIn: [10] }, src: '★', ref: ['GEV1501', 'GEV0410'],
      note: '游戏 GEV0410：“今天晚上有庙会”，黄昏（hour=8）在怡红院集合，同宝玉、薛蟠去，玩了两个时辰（inctime 2）；之后 flag07=10。龙头寺已搬进园中' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆', requires: {}, note: '海棠诗社（原著第37回）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', host: 'liwan', src: '☆', requires: {}, note: '芦雪庵赏秋芦（借原著第49回芦雪庵“四面都是芦苇掩覆”）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
      note: '芦雪庵即景联句（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {},
      note: '制春灯谜（原著第50回宝钗作灯谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {},
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    { day: 90, from: 3, to: 11, at: 'hengwu', room: '大厅', act: 'farewell', cond: { stageIn: [12] }, src: '★', ev: ['GEV0414'], requires: {},
      note: '送考：原作 天数≥90 且 阶段=12' },
  ],
};

// ---- yingchun.js ----
// 贾迎春 · 90 天作息（格式同黛玉样板）
// 游戏依据：紫菱州 AREA14/15/17；天然庄 GEV0516、蓼汀花溆 GEV0517 两条日期轮换规则；孙绍祖线 GEV0502–0511。
// 2026-12-18：天然庄（王夫人处，荣府）改到园中凸碧山庄。
// 对照 GAME_SCR 原文更正：游戏里迎春已嫁孙绍祖、夫妇住紫菱洲（GEV0501“自从迎春姊姊结婚之后”、GEV05011 孙绍祖“你来我家”）；
// 阶段 7 不是“被带走”，而是 GEV0508 她领宝玉看紫菱洲密室（AREA16，对白称“含芳阁地窖”），孙绍祖“几乎每晚折磨到天亮”；
// GEV0509/0510 的触发地（梨香院/枕霞居）是宝玉去找薛蟠、湘云帮忙的地方，不是迎春所在。阶段 99 是 GEV0513 被薛蟠欺负后哭诉，不是出嫁。
// 阶段 flag09，冷却 flag10，好感 flag96。

const yingchun = {
  id: 'yingchun', name: '贾迎春', short: '迎春', home: 'zilingzhou', color: '#9575CD',
  stageFlag: 'flag09', cooldownFlag: 'flag10', favorFlag: 'flag96', defaultStage: 0,

  stages: [
    { v: 0,  label: '未探望', ev: ['GEV0501'], src: '★' },
    { v: 1,  label: '孙绍祖初现', ev: ['GEV0501', 'GEV05011', 'GEV0502'], src: '★' },
    { v: 2,  label: '孙绍祖纠缠', ev: ['GEV0502', 'GEV0503', 'GEV0504'], src: '★' },
    { v: 3,  label: '宝玉被打', ev: ['GEV0502', 'GEV05021'], src: '★' },
    { v: 4,  label: '再探', ev: ['GEV05021', 'GEV0505'], src: '★' },
    { v: 5,  label: '哭泣', ev: ['GEV0505', 'GEV0506'], src: '★' },
    { v: 6,  label: '诉苦', ev: ['GEV0506', 'GEV0507', 'GEV0508'], src: '★' },
    { v: 7,  label: '揭出紫菱洲密室（孙绍祖夜夜折磨）', ev: ['GEV0508', 'GEV0509', 'GEV0510', 'GEV0511'], src: '★' },
    { v: 10, label: '湘云相助救回', ev: ['GEV0510', 'GEV0512', 'GEV0513'], src: '★' },
    { v: 20, label: '薛蟠相助救回', ev: ['GEV0509', 'GEV0512', 'GEV0513'], src: '★' },
    { v: 99, label: '薛蟠线·第90天被薛蟠欺负后哭诉', ev: ['GEV0513'], src: '★' },
  ],

  base: [
    { from: 9, to: 11, at: 'tubi', room: '嘉荫堂（王夫人处）', act: 'serve', cond: { dayMod: [5, 3], stageIn: ['0..6'] }, src: '★', ev: ['GEV0516'],
      note: '原作：day mod 5=3 且 酉–亥 且 阶段≤6（原在荣府天然庄，改到园中凸碧山庄，王夫人已搬进园）' },
    { from: 9, to: 11, at: 'liaoting', act: 'sigh', cond: { dayMod: [4, 2], notDayMod: [5, 3], stageIn: ['0..6'], weather: 'clear' }, src: '★', ev: ['GEV0517'],
      note: '原作：day mod 4=2 且 酉–亥 且 阶段≤6；与天然庄同日时让给天然庄、雨天不去' },
    { from: 0, to: 2, at: 'zilingzhou', room: '厢房', act: 'sleep', src: '☆', note: '紫菱洲安歇（原著第73回迎春住紫菱洲缀锦楼）' },
    { from: 3, to: 8, at: 'zilingzhou', room: '大厅', act: 'chess', src: '★', ev: ['GEV0501', 'GEV0514'], note: '子–申在紫菱洲，大厅随时可见' },
    { from: 9, to: 9, at: 'xiaoxiang', act: 'chat', host: 'daiyu', src: '☆', note: '黄昏去潇湘馆闲话（原著第73回黛玉等来紫菱洲看迎春，姊妹常相往来；3D 黄昏作息）',
      alt: { at: 'zilingzhou', room: '大厅', act: 'chess', note: '黛玉不在潇湘馆，迎春留在紫菱洲下棋（原著第5回迎春好弈）' } },
    { from: 10, to: 11, at: 'zilingzhou', room: '厢房', act: 'read', src: '☆', note: '灯下看《太上感应篇》（原著第73回迎春“倚在床上看《太上感应篇》”）' },
  ],

  season: {
    autumn: [{ from: 6, to: 6, at: 'ouxiang', room: '花阴下', act: 'needlework', host: 'xichun', cond: { dayMod: [6, 4] }, src: '☆', note: '在藕香榭花阴下拿花针穿茉莉花（原著第38回）',
      alt: { at: 'zilingzhou', room: '大厅', act: 'chess', note: '惜春不在藕香榭，迎春留在紫菱洲（原著第5回迎春好弈）' } }],
    winter: [{ from: 9, to: 9, at: 'zilingzhou', room: '厢房', act: 'warm', cond: { notDayMod: [[5, 3], [4, 2]] }, src: '☆',
      note: '冬日天短，黄昏在屋里围炉，不再去潇湘馆（原著第49–50回雪天众人各披斗篷、围炉；迎春性懦好静，第73回）；逢游戏 GEV0516/0517 的日子照原作' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'zilingzhou', room: '大厅', act: 'chess', src: '☆', note: '雨天不出门，在家下棋（原著第5回迎春好弈）' }],
  },

  stage: [
    { when: 's in 2..4', rule: '孙绍祖常在紫菱洲大厅（GEV0503），迎春照常', ref: ['GEV0503'] },
    { when: 's in 5..6', override: [{ from: 3, to: 6, at: 'zilingzhou', room: '大厅', act: 'weep', src: '★', ev: ['GEV0506', 'GEV0507'], note: '子–午在大厅垂泪' }] },
    { when: 's=7',
      override: [
        { from: 9, to: 11, at: 'zilingzhou', room: '密室', act: 'captive', status: 'held', src: '★', ref: ['GEV0508'], nightOk: '游戏 GEV0508：孙绍祖“几乎每晚折磨到天亮”，夜里被关在自家密室（仍在紫菱洲）',
          note: '夜里在紫菱洲密室受孙绍祖折磨（GEV0508，含蓄处理）；宝玉找薛蟠（GEV0509）或湘云（GEV0510）来救' },
        { from: 0, to: 2, at: 'zilingzhou', room: '密室', act: 'captive', status: 'held', src: '★', ref: ['GEV0508'], nightOk: '游戏 GEV0508：孙绍祖“几乎每晚折磨到天亮”，子–寅仍被关在自家密室（在紫菱洲，不算离开住处）', note: '子–寅仍在密室（GEV0508“折磨到天亮”）' },
      ],
      rule: '白天照常在紫菱洲（GEV0508 在大厅子–午触发）' },
    { when: 's in [10,20]', rule: '救回后照常住紫菱洲（GEV0512）', ref: ['GEV0512'] },
    { when: 's=99', override: [{ from: 3, to: 11, at: 'zilingzhou', room: '厢房', act: 'weep', src: '★', ref: ['GEV0513'], note: 'GEV0513：被薛蟠欺负后在厢房哭，“明天你就要出发去考试了”' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [7] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [7] },
      note: '芒种饯花会，与姊妹在园中顽耍（原著第27回“迎春、探春、宝钗、黛玉……与众丫鬟们在园内顽耍”）' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴',
      requires: { stageNotIn: [7] }, note: '红香圃寿宴（原著第62回）' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆',
      requires: { stageNotIn: [7] }, note: '海棠诗社，迎春限韵（原著第37回）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚',
      requires: { stageNotIn: [7] }, note: '芦雪庵即景联句（原著第50回迎春也联了句）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚',
      requires: { stageNotIn: [7] }, note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    { day: 90, from: 3, to: 11, at: 'zilingzhou', room: '厢房', act: 'weep', cond: { stageIn: [10, 20] }, src: '★', ev: ['GEV0513'],
      requires: { stageNotIn: [7] }, note: '原作：天数≥90 且 阶段 10/20，闻将出嫁哭泣' },
  ],
};

// ---- liwan.js ----
// 李纨 · 90 天作息（格式同黛玉样板）
// 游戏依据：稻香村 AREA33/34/35（子–申在村中、午–酉大厅教贾兰、戌–亥大厅仍可见 GEV0608）；
// 终南仙境 GEV0612（带贾兰去东阳塾）、天然庄 GEV0613（陪王夫人）。阶段 flag11，冷却 flag12，好感 flag94。
// 2026-12-18：终南仙境→园中凹晶馆、东阳塾→园中试院（兼家塾）、天然庄（荣府）→园中凸碧山庄，理由见 places.js。

const liwan = {
  id: 'liwan', name: '李纨', short: '李纨', home: 'daoxiang', color: '#8D6E63',
  stageFlag: 'flag11', cooldownFlag: 'flag12', favorFlag: 'flag94', defaultStage: 0,

  stages: [
    { v: 0,  label: '贾兰顽皮', ev: ['GEV0601'], src: '★' },
    { v: 1,  label: '帮嫂子的忙', ev: ['GEV0601', 'GEV0602', 'GEV0612'], src: '★' },
    { v: 2,  label: '答应照顾贾兰', ev: ['GEV0602', 'GEV0603'], src: '★' },
    { v: 3,  label: '教贾兰', ev: ['GEV0603', 'GEV0604', 'GEV1111'], src: '★' },
    { v: 4,  label: '天天来教', ev: ['GEV0604', 'GEV06041', 'GEV0605', 'GEV0606', 'GEV0613'], src: '★' },
    { v: 5,  label: '教贾兰临帖（被画花脸）', ev: ['GEV0605'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV0606', 'GEV0610', 'GEV0611'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'daoxiang', room: '厢房', act: 'sleep', src: '☆', ref: ['GEV0609'], note: '稻香村安歇（原著第4回李纨“竟如槁木死灰一般”，守节静居）' },
    { from: 3, to: 5, at: 'daoxiang', room: '院中', act: 'spin', src: '★', ev: ['GEV0601'], note: '子–申在稻香村' },
    { from: 6, to: 9, at: 'daoxiang', room: '大厅', act: 'teach', src: '★', ev: ['GEV0603'], note: '午–酉在大厅督贾兰读书' },
    { from: 10, to: 11, at: 'daoxiang', room: '大厅', act: 'sew', src: '★', ev: ['GEV0608'], note: '戌–亥灯下做针线' },
  ],

  season: {
    winter: [{ from: 3, to: 5, at: 'daoxiang', room: '大厅', act: 'spin', src: '☆', note: '冬日在屋里围炉纺绩、针黹（原著第4回李纨“惟知侍亲养子，外则陪侍小姑等针黹诵读”；第49回雪天李纨张罗众人）' }],
  },
  weather: {
    rain: [{ from: 3, to: 5, at: 'daoxiang', room: '大厅', act: 'spin', src: '☆', note: '雨天在屋里纺绩（原著第4回李纨针黹纺绩）' }],
  },

  stage: [
    { when: 's in 1..3', override: [{ from: 3, to: 5, at: 'aojing', room: '终南仙境（去试院的路上）', act: 'escort', cond: { dayMod: [4, 2] }, src: '★', ev: ['GEV0612'],
        note: '原作：day mod 4=2 且 hour<6，在终南仙境带贾兰去东阳塾（终南仙境改到园中凹晶馆，东阳塾改到园中试院；子–寅不出门）' }] },
    { when: 's=4', override: [{ from: 3, to: 5, at: 'tubi', room: '嘉荫堂（王夫人处）', act: 'serve', cond: { dayMod: [3, 1] }, src: '★', ev: ['GEV0613'],
        note: '原作：day mod 3=1 且 hour<6，陪王夫人（原在荣府天然庄，改到园中凸碧山庄）' }] },
    { when: 's=10', rule: '定情后照常（GEV0610 大厅随时可见）', ref: ['GEV0610'] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [1, 2, 3] },
      note: '芒种饯花会（原著第27回）；阶段 1–3 逢送贾兰上学的日子不来' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {},
      note: '红香圃寿宴（原著第62回）' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆', requires: {}, note: '海棠诗社，李纨自荐掌坛（原著第37回）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', src: '☆', requires: {}, note: '芦雪庵赏秋芦（借原著第49回芦雪庵“四面都是芦苇掩覆”，李纨张罗）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
      note: '芦雪庵即景联句，李纨作东、罚宝玉去栊翠庵乞红梅（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {},
      note: '制春灯谜（原著第50回李纨编灯谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {},
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
  ],
};

// ---- yuanyang.js ----
// 鸳鸯 · 90 天作息（格式同黛玉样板）
// 贾母的大丫鬟：3D 里 follow 贾母；游戏里贾母住忘秦舍（荣府），鸳鸯平日在那里（GEV0709/0710）。
// 2026-12-18：忘秦舍搬进园中省亲别墅（大观楼东侧缀锦阁一带），鸳鸯随贾母住那里；剧情里去沁芳亭哭泣、蓼风轩被纠缠、夜入缀锦阁。
// 阶段 flag13，冷却 flag14，好感 flag97。

const yuanyang = {
  id: 'yuanyang', name: '鸳鸯', short: '鸳鸯', home: 'xingqin', color: '#00897B', follow3D: 'jiamu',
  stageFlag: 'flag13', cooldownFlag: 'flag14', favorFlag: 'flag97', defaultStage: 0,

  stages: [
    { v: 0,  label: '沁芳亭独泣', ev: ['GEV0700'], src: '★' },
    { v: 1,  label: '聚宝阁之后', ev: ['GEV0114', 'GEV0701'], src: '★' },
    { v: 2,  label: '蓼风轩撞见之后', ev: ['GEV0701', 'GEV0702'], src: '★' },
    { v: 3,  label: '求宝玉相助', ev: ['GEV0702', 'GEV0703', 'GEV0704'], src: '★' },
    { v: 4,  label: '找贾赦说情', ev: ['GEV0703', 'GEV07031', 'GEV0704'], src: '★' },
    { v: 5,  label: '仍被欺负', ev: ['GEV07031', 'GEV0704', 'GEV0705'], src: '★' },
    { v: 6,  label: '贾赦训斥贾琏', ev: ['GEV0705', 'GEV07051', 'GEV0706'], src: '★' },
    { v: 7,  label: '稍安', ev: ['GEV07051', 'GEV0706'], src: '★' },
    { v: 8,  label: '沁芳亭再泣之后', ev: ['GEV0704', 'GEV0706', 'GEV0707'], src: '★' },
    { v: 9,  label: '夜访缀锦阁', ev: ['GEV0707', 'GEV0708'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV0708', 'GEV0710', 'GEV0123'], src: '★' },
    { v: 90, label: '鸳鸯出走（下落不明至终局）', ev: ['GEV0706'], src: '★' },   // 2026-12-20 收官定：GEV0706 袭人报“昨儿晚上跟我聊说她再也不能承受琏二爷的轻薄了，今天就已经找不到人了”，置 flag13=90、好感 flag97=0；原文此后再无任何事件让她回来（GEV0709 只剩宝玉自己去见贾母、ENDTHEME 无鸳鸯、CHECKHIGH 要 flag13<90）。原著鸳鸯并未出走（第46回誓绝鸳鸯偶后仍守在贾母身边，第111回贾母死后自缢殉主）——本作依原脚本“出走、下落不明”，不补回园戏、不写死讯；贾母身边由琥珀接替（原著第46回起贾母处另有琥珀、珍珠），GEV1002 元春那两句按 standin.js 由琥珀代说
  ],

  base: [
    { from: 0, to: 2, at: 'xingqin', room: '贾母处·暖阁外间', act: 'sleep', src: '☆', note: '在贾母屋里外间上夜安歇（原著第46回鸳鸯是贾母离不得的人，第40回贾母处诸事都由她）；原在荣府忘秦舍，改到园中省亲别墅' },
    { from: 3, to: 11, at: 'xingqin', room: '贾母处', act: 'serve', src: '★', ev: ['GEV0709'], note: '伺候贾母，随时在忘秦舍（原在荣府，改到园中省亲别墅，贾母住处已搬进园）' },
  ],

  season: {
    winter: [{ from: 3, to: 5, at: 'xingqin', room: '贾母处·暖阁', act: 'warm', src: '☆', note: '冬日上午贾母在暖阁里，鸳鸯伺候手炉茶水（原著第50回贾母雪天出门要围大斗篷、戴灰鼠暖兜、坐小竹轿，平日畏寒）' }],
  },
  weather: {},

  stage: [
    { when: 's=0', override: [{ from: 9, to: 10, at: 'qinfangting', act: 'weep', cond: { dayMin: 16, dayMod: [3, 1] }, src: '★', ev: ['GEV0700'],
        note: '原作：天数>15 且 day mod 3=1 且 酉以后在沁芳亭哭泣（☆亥时回去）' }] },
    { when: 's=1', override: [{ from: 6, to: 9, at: 'nuanxiang', room: '蓼风轩', act: 'harassed', src: '★', ev: ['GEV0701'], note: '午–酉在蓼风轩被贾琏纠缠（含蓄处理）' }] },
    { when: 's=2', override: [{ from: 7, to: 8, act: 'seek_help', src: '★', ev: ['GEV0702'], cyclePeriod: 1,
        atCycle: [{ at: 'xingqin' }, { at: 'liaoting' }, { at: 'xingqin' }, { at: 'yihong' }],
        note: '原作未–申在荣府大殿/蓼汀花溆/天仙宝境/怡红院后院之一；荣府大殿已改到园中省亲别墅（与天仙宝境同在一处）；按天轮换' }] },
    { when: 's in 3..5', override: [{ from: 9, to: 10, at: 'qinfangting', act: 'weep', src: '★', ev: ['GEV0704'], note: '酉–戌沁芳亭哭泣' }] },
    { when: 's in 6..8', rule: '回忘秦舍伺候贾母（GEV07051/GEV0707）', ref: ['GEV07051', 'GEV0707'] },
    { when: 's=9', override: [{ from: 9, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'night_visit', src: '★', ev: ['GEV0708'], note: '酉–亥在宝玉卧房等他' }] },
    { when: 's=10', rule: '照常伺候贾母（GEV0710）', ref: ['GEV0710'] },
    { when: 's=90', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'xingqin', room: '（出走，下落不明，不在场）', act: 'missing', src: '★', ref: ['GEV0706'], note: '鸳鸯出走后直到第90天终局都不在任何场景（锚点：贾母处；贾母身边由琥珀接替）。原文无回园戏，原著第111回殉主的结局不搬进来（2026-12-20 收官定）' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [90] },
      note: '宝钗生日，伺候贾母看戏（原著第22回）' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: { stageNotIn: [90] },
      note: '随贾母到怡红院看宝玉（原著第35回）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: [90] }, note: '中秋陪贾母在凸碧山庄赏月（原著第75–76回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: { stageNotIn: [90] },
      note: '雪天随贾母到惜春处看画、制灯谜（原著第50回）' },
    { day: 86, from: 9, to: 11, at: 'yihong', room: '缀锦阁外间', act: 'chat', src: '☆', requires: { stageNotIn: [90] },
      note: '元宵夜因母丧不上席，与守孝的袭人在怡红院灯下对面说话（原著第54回宝玉回园看见袭人、鸳鸯“二人对面歪着”）' },
  ],
};

// ---- xiangyun.js ----
// 史湘云 · 90 天作息（格式同黛玉样板）
// 游戏里湘云奔丧三年后回府，住“枕霞居”（3D 无，映射到湘云在 3D 的住处红香圃 hongxiang）。
// 阶段 0–1 尚未回府（GEV0801 设 10 天冷却，冷却完 GEV0803 才见到她）。早晨练剑（GEV0805–0812），
// 阶段≥8 起黄昏常去终南仙境（GEV0819；游戏虚构去处，2026-12-18 改到园中凹晶馆，理由见 places.js）。阶段 flag15，冷却 flag16，好感 flag95。

const ZN_EVENING = { from: 9, to: 10, at: 'aojing', room: '终南仙境', act: 'stroll', cond: { dayMod: [9, 3] }, src: '★', ev: ['GEV0819'],
  note: '原作：阶段≥8 且（flag72=0 或 day mod 9=3）且 酉–戌；不追踪 flag72，统一按 day mod 9=3（终南仙境改到园中凹晶馆）' };

const xiangyun = {
  id: 'xiangyun', name: '史湘云', short: '湘云', home: 'hongxiang', color: '#F4511E',
  stageFlag: 'flag15', cooldownFlag: 'flag16', favorFlag: 'flag95', defaultStage: 2,

  stages: [
    { v: 0,  label: '奔丧未归', ev: ['GEV0801'], src: '★' },
    { v: 1,  label: '等她回府（冷却10天）', ev: ['GEV0801', 'GEV0802', 'GEV0803'], src: '★' },
    { v: 2,  minDay: 11, label: '回府·舞剑', ev: ['GEV0803', 'GEV0804'], src: '★' },
    { v: 3,  label: '再看练剑', ev: ['GEV0804', 'GEV0805'], src: '★' },
    { v: 4,  label: '约每天早来', ev: ['GEV0805', 'GEV0806'], src: '★' },
    { v: 5,  label: '晨练（一）', ev: ['GEV0806', 'GEV0807'], src: '★' },
    { v: 6,  label: '晨练（二）', ev: ['GEV0807', 'GEV0808'], src: '★' },
    { v: 7,  label: '晨练（三）', ev: ['GEV0808', 'GEV0809'], src: '★' },
    { v: 8,  label: '晨练（四）', ev: ['GEV0809', 'GEV0810', 'GEV0819'], src: '★' },
    { v: 9,  label: '晨练（五）', ev: ['GEV0810', 'GEV0811'], src: '★' },
    { v: 10, label: '晨练（六）', ev: ['GEV0811', 'GEV0812'], src: '★' },
    { v: 11, label: '夜遇终南仙境', ev: ['GEV0812', 'GEV0814', 'GEV1109'], src: '★' },
    { v: 12, label: '寻剑谱', ev: ['GEV0814', 'GEV0813', 'GEV08131', 'GEV08132'], src: '★' },
    { v: 13, label: '得剑谱', ev: ['GEV0813', 'GEV0817'], src: '★' },
    { v: 14, label: '湘云外出不见', ev: ['GEV0813', 'GEV0815', 'GEV0816'], src: '★' },
    { v: 15, label: '定情', ev: ['GEV0816', 'GEV0817', 'GEV0818', 'GEV0510'], src: '★' },
  ],

  base: [
    { from: 6, to: 7, at: 'yihong', act: 'bring_news', cond: { stageOf: { who: 'youerjie', in: [52] } }, src: '★', ev: ['GEV01271'],
      note: '尤二姐阶段 52 时来怡红院报信（原作任意时辰，☆取午–未）' },
    { from: 8, to: 9, at: 'yihong', room: '缀锦阁', act: 'bring_news', cond: { stageOf: { who: 'youerjie', in: [54] } }, src: '★', ev: ['GEV01273'],
      note: '尤二姐阶段 54 时申–戌来缀锦阁找宝玉' },
    { from: 0, to: 2, at: 'hongxiang', room: '卧房', act: 'sleep', src: '☆', note: '安歇（原著第21回湘云睡相“一把青丝拖于枕畔”）' },
    { from: 3, to: 4, at: 'hongxiang', room: '院中', act: 'sword', src: '★', ev: ['GEV0807', 'GEV0810'], note: '早晨练剑' },
    { from: 5, to: 7, at: 'hongxiang', room: '大厅', act: 'chat', src: '★', ev: ['GEV0127'], note: '子–申在枕霞居大厅' },
    { from: 8, to: 8, at: 'yihong', act: 'visit', src: '☆', note: '申时到怡红院找宝玉说笑（原著第31–32回湘云一来就找“爱哥哥”说笑；3D 黄昏作息）' },
    { from: 9, to: 11, at: 'hongxiang', room: '大厅', act: 'drink', src: '★', ev: ['GEV0510', 'GEV0818'], note: '酉–亥在枕霞居大厅' },
  ],

  season: {
    winter: [{ from: 8, to: 8, at: 'luxue', room: '雪地', act: 'snow_play', cond: { dayMod: [2, 0] }, src: '☆', note: '隔天到芦雪庵一带踏雪顽（原著第49回湘云扮作“小骚达子”，雪天最是高兴）' }],
  },
  weather: {
    rain: [
      { from: 3, to: 4, at: 'hongxiang', room: '石室', act: 'sword', src: '☆', ref: ['GEV0813'], note: '雨天在石室练功（游戏枕霞居有石室；原著第49回湘云爱作男装、好动）' },
      { from: 8, to: 8, at: 'hongxiang', room: '大厅', act: 'chat', src: '☆', note: '雨天不出门（原著第37回湘云在屋里与宝钗拟菊花题）' },
    ],
  },

  stage: [
    { when: 's in 0..1', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'hongxiang', room: '（奔丧未归，不在场）', act: 'away', src: '★', ref: ['GEV0801', 'GEV0802'], note: '尚未回府，不在任何场景（锚点：红香圃）；阶段1冷却到0那天回到枕霞居（GEV0803）' }] },
    { when: 's in 8..10', override: [ZN_EVENING] },
    { when: 's=11', override: [
        { from: 10, to: 11, at: 'aojing', room: '终南仙境', act: 'night_walk', src: '★', ev: ['GEV0814'], note: '戌–亥在终南仙境（改到园中凹晶馆）' },
        { ...ZN_EVENING, from: 9, to: 9 },
      ] },
    { when: 's=12', override: [
        { from: 5, to: 7, at: 'hongxiang', room: '石室', act: 'sword', src: '☆', ref: ['GEV0813'], note: '大厅不见人，“可能去练剑了”（游戏 GEV0813；原著第49回湘云好武装）' },
        ZN_EVENING,
      ] },
    { when: 's=13', override: [ZN_EVENING] },
    { when: 's=14',   // 2026-12-20 收尾：不在场改写在各槽上（不写在阶段上），好让黄昏终南仙境那一槽不算不在场
      override: [{ ...ZN_EVENING, note: ZN_EVENING.note + '；2026-12-20 收尾：阶段14（外出不见）原文 GEV0819 条件 flag15>=8 仍成立，黄昏照样会在终南仙境遇见她，此槽不算不在场' },
                 { from: 3, to: 11, at: 'hongxiang', room: '（外出去向不明，不在场）', act: 'away', status: 'offstage', src: '★', ref: ['GEV0815', 'GEV0816'], note: '“妳在家吗？……会上哪儿去”：不在任何场景（锚点：红香圃）' },
                 { from: 0, to: 2, at: 'hongxiang', room: '（外出去向不明，不在场）', act: 'away', status: 'offstage', src: '★', ref: ['GEV0815', 'GEV0816'], note: '同上' }] },
    { when: 's=15', override: [ZN_EVENING] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [0, 1, 14] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 42, from: 5, to: 5, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: { stageNotIn: [0, 1, 14] },
      note: '红香圃寿宴，湘云划拳行令（原著第62回）' },
    { day: 42, from: 6, to: 7, at: 'hongxiang', room: '芍药裀', act: 'drunk_nap', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: { stageNotIn: [0, 1, 14] },
      note: '醉眠芍药裀（3D 园事 xiangyun，原著第62回）' },
    { day: 58, from: 9, to: 9, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: [0, 1, 14] }, note: '中秋赏月（原著第75–76回）' },
    { day: 58, from: 10, to: 11, at: 'aojing', act: 'linked_verse', src: '☆', requires: { stageNotIn: [0, 1, 14] }, note: '凹晶馆联诗（原著第76回，湘云提议）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', host: 'liwan', src: '☆', requires: { stageNotIn: [0, 1, 14] }, note: '芦雪庵赏秋芦（借原著第49回芦雪庵芦苇）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: { stageNotIn: [0, 1, 14] },
      note: '割腥啖膻、芦雪庵联句，湘云联得最多（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: { stageNotIn: [0, 1, 14] },
      note: '制春灯谜（原著第50回湘云编《点绛唇》谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: { stageNotIn: [0, 1, 14] },
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
  ],
};

// ---- youerjie.js ----
// 尤二姐 · 90 天作息（格式同黛玉样板）
// 游戏里住凤姐的蓼风轩西厢（映射 nuanxiang）。她的命运跟凤姐主线（flag01）缠在一起：
// 盗宝线 → 投井（95）/冤魂（96）；不盗宝线 → 失踪（51–55）→ 死讯（99）；救出线 → 随柳湘莲离府（80）。
// 阶段 flag17，冷却 flag18；游戏没有她的好感值。3D 底座没有她的模型。
// 2026-12-18：贾母处（忘秦舍，荣府）改到园中省亲别墅；失踪、远走、已故改为“不在场”（锚点：西厢）。

const youerjie = {
  id: 'youerjie', name: '尤二姐', short: '尤二姐', home: 'nuanxiang', color: '#EC407A', in3D: false,
  stageFlag: 'flag17', cooldownFlag: 'flag18', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0,  label: '住蓼风轩西厢', ev: ['GEV0904', 'GEV0901'], src: '★' },
    { v: 2,  label: '与宝玉相识', ev: ['GEV0903'], src: '★' },
    { v: 10, label: '从贾母处救出，藏身西厢', ev: ['GEV0907', 'GEV0908', 'GEV0910'], src: '★' },
    { v: 11, label: '柳湘莲得知', ev: ['GEV0908', 'GEV0909', 'GEV09101'], src: '★' },
    { v: 12, label: '决意随柳湘莲', ev: ['GEV0909', 'GEV09091'], src: '★' },
    { v: 50, label: '凤姐盗宝时', ev: ['GEV0114'], src: '★' },
    { v: 51, label: '不盗宝线·西厢不见人', ev: ['GEV0120', 'GEV0127'], src: '★' },
    { v: 52, label: '湘云打听（一）', ev: ['GEV0127', 'GEV01271'], src: '★' },
    { v: 53, label: '湘云打听（二）', ev: ['GEV01271', 'GEV01272'], src: '★' },
    { v: 54, label: '湘云打听（三）', ev: ['GEV01272', 'GEV01273'], src: '★' },
    { v: 55, label: '仍无消息', ev: ['GEV0122', 'GEV01273'], src: '★' },
    { v: 80, label: '随柳湘莲离府', ev: ['GEV09091'], src: '★' },
    { v: 90, label: '夜见宝玉之后', ev: ['GEV01173'], src: '★' },
    { v: 95, label: '投井身亡', ev: ['GEV01171', 'GEV01172'], src: '★' },
    { v: 96, label: '冤魂入梦之后', ev: ['GEV01172'], src: '★' },
    { v: 99, label: '死讯（不盗宝线）', ev: ['GEV0129'], src: '★' },
  ],

  base: [
    { from: 0, to: 9, at: 'xingqin', room: '贾母处', act: 'held', cond: { stageOf: { who: 'xifeng', in: [24] } }, src: '★', ev: ['GEV0907'],
      nightOk: '游戏 GEV0907 规定凤姐对质期间子–酉都被留在贾母处',
      note: '凤姐阶段 24（贾母处对质）时，子–酉在忘秦舍等宝玉（原在荣府忘秦舍，改到园中省亲别墅）' },
    { from: 6, to: 8, at: 'yihong', act: 'plead', cond: { stageOf: { who: 'xifeng', in: [17] }, stageNotIn: [90] }, src: '★', ev: ['GEV01173'],
      note: '凤姐阶段 17 且自己阶段≠90 时去怡红院见宝玉（原作任意时辰，☆取午–申）' },
    { from: 0, to: 2, at: 'nuanxiang', room: '西厢', act: 'sleep', src: '☆', note: '西厢安歇（原著第68回尤二姐被凤姐接来，安置在厢房）' },
    { from: 3, to: 11, at: 'nuanxiang', room: '西厢', act: 'embroider', src: '★', ev: ['GEV0904'], note: '西厢随时可见' },
  ],

  season: {
    winter: [{ from: 9, to: 11, at: 'nuanxiang', room: '西厢', act: 'warm', src: '☆', note: '冬夜独坐西厢围炉（原著第68–69回尤二姐入府后孤处厢房、受冷遇，“恹恹得了一病”）' }],
  },
  weather: {},

  stage: [
    { when: 's in 10..12', rule: '藏身西厢（GEV0910）', ref: ['GEV0910'] },
    // 2026-12-19 fix4（用户授权按最佳判断）：“下落不明 / 关在酒窖”只在凤姐仍在不盗宝线（flag01 不在 15–19）时成立。
    // 凤姐回到盗宝线（GEV0125 宝玉没拿库房清单就把四宝交给凤姐 → flag01=15 → GEV0116 迎春说“恐怕尤二姐脱不了关系”→ 17）后，
    // 原文接下来的 GEV01173（她到怡红院“宝二爷……”）、GEV0117（凤姐“这事情就让尤二姐扛吧”）、GEV01171（投井）都默认她在西厢——
    // 凤姐既已拿到四宝、要她顶罪，便把她放回西厢（原文没演放人这一步，作息按此补定；原 GEV 一字不动）。
    { when: 's in 51..55', cond: { stageOf: { who: 'xifeng', in: ['15..19'] } },
      rule: '凤姐回到盗宝线（flag01=15–19）：已被放回西厢顶罪，照常在西厢（GEV0116/GEV01173/GEV01171 原文都默认她在西厢）', ref: ['GEV0116', 'GEV01173'] },
    { when: 's in 51..55', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（下落不明，不在场）', act: 'missing', src: '★', ref: ['GEV0120'], note: '西厢“尤二姐怎会不在”，湘云四处打听：不在任何场景（锚点：西厢）' }] },
    { when: 's=80', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（随柳湘莲远走，不在场）', act: 'gone', src: '★', ref: ['GEV09091'], note: '“她对这边已不再有任何留恋了”：不在任何场景（锚点：西厢）' }] },
    { when: 's in [95,96,99]', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（已故，不在场）', act: 'deceased', src: '★', ref: ['GEV01171', 'GEV0129'], note: '已故，只在梦里出现（GEV01172）：不在任何场景（锚点：西厢）' }] },
  ],

  events: [
    { days: '1..90', from: 9, to: 10, at: 'nuanxiang', room: '西厢', act: 'receive', cond: { dayMod: [7, 1], stageOf: { who: 'xifeng', in: ['0..9'] } }, src: '★', ev: ['GEV3104'], requires: {},
      note: '柳湘莲来蓼风轩探望的晚上（GEV3104：凤姐阶段<10 且 day mod 7=1 且 酉以后），在西厢待客' },
  ],
};

// ---- yuanchun.js ----
// 贾元春 · 90 天作息（格式同黛玉样板）
// 何时在园：第 1–30 天未回府（游戏里不出场）；第 15–30 天茗烟报信省亲（GEV1000）；第 31 天起回府，住天仙宝境（=省亲别墅 xingqin，GEV1001）；
// 在园直到告别戏 GEV1008（第60天后首次进怡红院后院；标准路线第61天子时）为止（2026-12-19 改，原为“第61天起回去”）。白天常被各家邀去（GEV10021“看来又被哪一家给邀过去了”）。
// 2026-12-18：游戏里皇宫从不作为场景出现，作息里不写“在宫中”；不在园的日子 status 'offstage'（不在场），锚点定在省亲别墅。
// 被各家邀去应酬的时辰同样是“不在场”。阶段 flag19，冷却 flag20；游戏没有她的好感值。

// 告别戏 GEV1008 在标准路线上的最早触发时刻：第61天子时（原文 AREA41：Day>60 即可，不限时辰；模拟 5000 局辞行分支最早第61天子时）
const GEV1008_STD = { day: 61, hour: 0 };

const AWAY = [
  { from: 0, to: 11, at: 'xingqin', room: '（尚未回府，不在场）', act: 'offstage', cond: { dayMax: 30 }, status: 'offstage', src: '★', ref: ['GEV1000', 'GEV1001'], note: '第30天前未回府，游戏里不出场（锚点：省亲别墅）' },
  // 2026-12-19 用户批准（12-18）：“已回去”以告别戏 GEV1008 为界。GEV1008 = 第60天后宝玉进怡红院后院即演（不限时辰），
  // 标准路线最早第61天子时（模拟 剧本/simulate.js 5000 局 GEV1008 辞行分支最早触发时刻）。没明确给元春阶段时按这个时刻算；
  // 明确给了 GEV1008 之前的阶段（0–22）表示告别戏还没演，她仍在园（unlessStageIn）；阶段 98/99（演过 GEV1008）见下面阶段层。
  { from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', cond: { fromDayHour: [GEV1008_STD.day, GEV1008_STD.hour], dayMax: 68, unlessStageIn: ['0..22'] }, status: 'offstage', src: '★', ref: ['GEV1008'], note: '告别戏 GEV1008（标准路线第61天子时）后“今天要回去了”，游戏里不再出场（锚点：省亲别墅）' },
  { from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', cond: { fromDayHour: [GEV1008_STD.day, GEV1008_STD.hour], dayMin: 69, unlessStageIn: ['0..22'] }, status: 'offstage', src: '★', ref: ['GEV1008'],
    note: '冬季仍不在场（告别戏 GEV1008 后回去）；原著第22回元宵元春只是差人送出灯谜给众人猜、本人不在，正合“不在场”。3D 的冬季园事“元妃省亲”因此不用' },
];

// 第60天后、告别戏 GEV1008 之前（明确给了 0–22 阶段时才会走到这里）：不再出门应酬，午–申在天仙宝境收拾行装、等着辞行。
// 依据：GEV1008 元春亲到怡红院辞行（原文任意时辰，“回去的行列你不能来送行，所以我先到这里跟你说一声”），不会是“被邀出去不在”。
const PRE1008 = [
  { from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'farewell', cond: { dayMin: 61 }, src: '★', ref: ['GEV1008'],
    note: '第60天后、告别前不再出门应酬，在天仙宝境收拾行装、等着向宝玉辞行（GEV1008 她亲到怡红院辞行，任意时辰）' },
];

const yuanchun = {
  id: 'yuanchun', name: '贾元春', short: '元春', home: 'xingqin', color: '#6A1B9A',
  stageFlag: 'flag19', cooldownFlag: 'flag20', favorFlag: null, defaultStage: 2,

  stages: [
    { v: 0,  label: '未回府（游戏中不出场）', ev: ['GEV1000', 'GEV1001'], src: '★' },
    { v: 1,  minDay: 15, label: '得知将省亲', ev: ['GEV1000', 'GEV1001', 'GEV0420'], src: '★' },
    { v: 2,  minDay: 31, label: '回府相见', ev: ['GEV1001', 'GEV1002'], src: '★' },
    { v: 3,  label: '讲宫中事（一）', ev: ['GEV1002', 'GEV1003'], src: '★' },
    { v: 4,  label: '讲宫中事（二）', ev: ['GEV1003', 'GEV1004'], src: '★' },
    { v: 5,  label: '督宝玉读书', ev: ['GEV1004', 'GEV1005'], src: '★' },
    { v: 11, label: '撞见秦钟（一）', ev: ['GEV1005', 'GEV1008'], src: '★' },
    { v: 21, label: '撞见秦钟（二）', ev: ['GEV1005', 'GEV1007'], src: '★' },
    { v: 22, label: '姐弟谈心', ev: ['GEV1007'], src: '★' },
    { v: 98, label: '已回去（秦钟线）', ev: ['GEV1008', 'GEV2401'], src: '★' },
    { v: 99, label: '已回去', ev: ['GEV1008', 'GEV2401'], src: '★' },
  ],

  // 基础作息＝在园那 30 天（第 31–60 天）的一天；不在园的日子由阶段层的 AWAY 盖掉
  base: [
    { from: 0, to: 2, at: 'xingqin', room: '寝殿', act: 'sleep', src: '☆', note: '省亲别墅寝殿安歇（原著第18回元妃在省亲别墅更衣、受礼，本作游戏让她回府住天仙宝境）' },
    { from: 3, to: 5, at: 'xingqin', room: '天仙宝境大厅', act: 'read', src: '★', ev: ['GEV1005'], note: '上午在大厅' },
    { from: 6, to: 8, at: 'xingqin', room: '（被各家邀去应酬，不在场）', act: 'social', status: 'offstage', src: '★', ref: ['GEV10021'], note: '白天常被各家邀去（GEV10021），这时不在任何场景（锚点：省亲别墅）' },
    { from: 9, to: 11, at: 'xingqin', room: '天仙宝境大厅', act: 'talk', src: '★', ev: ['GEV1002', 'GEV1003'], note: '酉–亥在大厅讲宫中事' },
  ],

  season: {},
  weather: {
    rain: [{ from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'rest', src: '☆', note: '雨天不出门应酬，在大厅歇着（原著第18回元妃在大观楼正殿与家人叙话）' }],
  },

  stage: [
    // 2026-12-19 fix3：阶段 0–1（第31天起已回府、还没与宝玉相见）午–申不算“被各家邀去”：GEV1001 原文 Day>30 且阶段0/1、宝玉一进缀锦阁
    // 袭人就领她来（任意时辰，“早啊！宝玉”“我还没去给娘请安，我得过去了”）——见宝玉之前还没开始出门应酬；
    // “白天几乎都得探访家里的那些奶奶、姨姑”是相见后 GEV1002 才说的。
    { when: 's in 0..1', override: [...AWAY,
        { from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'just_back', cond: { dayMin: 31, dayMax: 60 }, src: '★', ref: ['GEV1001'],
          note: '刚回府、还没与宝玉相见，先不出门应酬（GEV1001 宝玉一回缀锦阁，袭人就领她来，任意时辰；“我还没去给娘请安”）' },
        ...PRE1008], rule: '第31天起已回府（GEV1001 在缀锦阁与宝玉相见）' },
    { when: 's in 2..3', override: [...AWAY, ...PRE1008] },
    { when: 's=4', override: [...AWAY,
        { from: 6, to: 8, at: 'yihong', room: '缀锦阁书房', act: 'inspect', src: '★', ev: ['GEV1004'], note: '来书房看宝玉读书（原作任意时辰，☆取午–申；2026-12-19 由午–未扩到申，免得申时 GEV1004 撞上“被邀出去”）' }, ...PRE1008] },
    // 2026-12-19：阶段5（督宝玉读书）GEV1005 在天仙宝境、原文 Hour<=6，午时也在大厅，不出门应酬
    { when: 's=5', override: [...AWAY,
        { from: 6, to: 6, at: 'xingqin', room: '天仙宝境大厅', act: 'read', src: '★', ev: ['GEV1005'], note: '督宝玉读书期间午时仍在大厅（GEV1005 原文 Hour<=6）' }, ...PRE1008] },
    { when: 's in [11,21,22]', override: [...AWAY, ...PRE1008] },
    { when: 's in 98..99', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', src: '★', ref: ['GEV1008'], note: '已回去，游戏里不再出场（锚点：省亲别墅）' }] },
  ],

  events: [
    { day: 35, from: 3, to: 4, at: 'xingqin', room: '天仙宝境大厅', act: 'receive', src: '☆', requires: { stageNotIn: ['98..99'] },
      note: '端午分赏节礼给众姊妹，宝玉与宝钗的一样（原著第28回元春赐端午节礼）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: ['98..99'] },
      note: '中秋在园，随贾母凸碧山庄赏月（借原著第75–76回中秋家宴；元春按游戏第31–60天在园）' },
    { day: 31, from: 6, to: 8, at: 'yihong', room: '缀锦阁', act: 'return_home', cond: { stageIn: [0, 1] }, src: '★', ev: ['GEV1001'],
      requires: { stageNotIn: ['98..99'] }, note: '原作：天数>30 且阶段 0/1，袭人领元春到缀锦阁' },
  ],
};

// ---- xiren.js ----
// 袭人 · 90 天作息（格式同黛玉样板）
// 游戏里袭人在宝玉住处（缀锦阁→映射怡红院 yihong），剧情都发生在“就寝时/起床时”（GEV1301–1304，跟秦可卿梦境阶段挂钩）。
// 阶段 flag21，冷却 flag22，好感 flag92（2026-12-20 更正：原写在 xifeng.js；依据原文 SLEEP 聊天 flag92=flag92+skill2/75+skill7/80+1、GEV05021 +5、gev0708 −10，CHECKHIGH 袭人结局 flag92>85）。

const xiren = {
  id: 'xiren', name: '袭人', short: '袭人', home: 'yihong', color: '#5C6BC0',
  stageFlag: 'flag21', cooldownFlag: 'flag22', favorFlag: 'flag92', defaultStage: 0,

  stages: [
    { v: 0,  label: '日常服侍', ev: ['GEV1301'], src: '★' },
    { v: 1,  label: '晨起（一）', ev: ['GEV1301', 'GEV1302'], src: '★' },
    { v: 2,  label: '晨起（二）', ev: ['GEV1302'], src: '★' },
    { v: 3,  label: '晨起（三）', ev: ['GEV1302', 'GEV1303'], src: '★' },
    { v: 4,  label: '晨起（四）', ev: ['GEV1303', 'GEV1304'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV1304'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'yihong', room: '外间', act: 'night_watch', src: '☆', note: '在外间上夜（原著第6回、第21回袭人睡在宝玉外床伺候）' },
    { from: 3, to: 3, at: 'yihong', room: '缀锦阁厢房', act: 'wake_master', src: '★', ref: ['GEV1301', 'GEV1302'], note: '叫宝玉起床（剧情在“就寝/起床时”）' },
    { from: 4, to: 8, at: 'yihong', room: '缀锦阁', act: 'sew', src: '★', ev: ['GEV1001', 'GEV0706'], note: '白天在宝玉住处，常是她来报信' },
    { from: 9, to: 9, at: 'daoxiang', act: 'chat', host: 'liwan', src: '☆', note: '黄昏到稻香村走动（原著第39回袭人等常往李纨处送东西、说话；3D 黄昏作息）',
      alt: { at: 'yihong', room: '缀锦阁', act: 'sew', note: '李纨不在稻香村，袭人留在怡红院做针线（原著第36回袭人做针线）' } },
    { from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'make_bed', src: '☆', note: '铺床、伺候宝玉就寝（原著第21回袭人服侍宝玉就寝；游戏 ENDGAME 袭人为宝玉更衣）' },
  ],

  season: {
    spring: [{ from: 6, to: 6, at: 'hengwu', act: 'weave', host: 'baochai', cond: { dayMod: [5, 0] }, src: '☆', note: '被宝钗请去蘅芜苑帮着打结子（原著第24回“袭人被宝钗烦了去打结子”）',
      alt: { at: 'yihong', room: '缀锦阁', act: 'sew', note: '宝钗不在蘅芜苑，袭人留在怡红院（原著第36回袭人做针线）' } }],
    winter: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'sew', src: '☆', note: '冬日天短，黄昏不出门，在屋里做针线（原著第51回冬夜怡红院众丫鬟围着熏笼）' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'sew', src: '☆', note: '雨天不出门（原著第30回大雨，袭人等在院内顽、关着院门）' }],
  },

  stage: [
    // 2026-12-18 NEV 整合（主管决定2）：第77天省母（NEV-xiren-08），母亲病故，第78–85天在家奔丧不在园中；第86天回园守孝（元宵夜不上席，见 events）
    { when: 's in 0..10', cond: { dayMin: 78, dayMax: 85 }, status: 'offstage', rule: '第78–85天省母奔丧，不在园中（原著第51回袭人回家省母、第54回袭人母丧守孝）',
      override: [{ from: 0, to: 11, at: 'yihong', room: '（回家省母奔丧，不在场）', act: 'offstage', status: 'offstage', src: '☆',
                   note: '袭人之母病故，袭人在家料理丧事，第78–85天不在园中（原著第51回“袭人之母病重回家”、第54回袭人母丧守孝；不在场）' }] },
    { when: 's in 0..10', rule: '各阶段作息相同，剧情只在宝玉起床时触发（GEV1301–1304）', ref: ['GEV1304'] },
  ],

  events: [
    { day: 35, from: 9, to: 9, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '晴雯撕扇那晚在场（3D 园事 sishan，原著第31回端阳）' },
    { day: 86, from: 9, to: 11, at: 'yihong', room: '缀锦阁外间', act: 'chat', src: '☆', requires: {}, note: '元宵夜守孝不上席，看屋子，鸳鸯来作伴说话（原著第54回）' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '抄检大观园，袭人在怡红院陪着开箱（原著第74回）' },
  ],
};

// ---- qingwen.js ----
// 晴雯 · 90 天作息（格式同黛玉样板）
// 游戏里晴雯守在宝玉住处（缀锦阁→怡红院 yihong），几乎每条“有人来找宝玉”的剧情都由她通报。
// 阶段 flag29，冷却 flag30；游戏没有她的好感值。

const qingwen = {
  id: 'qingwen', name: '晴雯', short: '晴雯', home: 'yihong', color: '#29B6F6',
  stageFlag: 'flag29', cooldownFlag: 'flag30', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0, label: '初见', ev: ['GEV1503'], src: '★' },
    { v: 1, label: '相熟之后', ev: ['GEV1503'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'yihong', room: '缀锦阁', act: 'sleep', src: '☆', note: '在怡红院安歇（原著第51回晴雯睡在宝玉外边熏笼上）' },
    { from: 3, to: 8, at: 'yihong', room: '缀锦阁', act: 'tidy', src: '★', ev: ['GEV1502', 'GEV01021'], note: '缀锦阁四处随时可见' },
    { from: 9, to: 9, at: 'qinfangting', act: 'play', src: '☆', note: '黄昏到沁芳亭顽（原著第31回晴雯爱顽爱笑；3D 黄昏作息）' },
    { from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'chat', src: '☆', note: '夜里在屋里与麝月等说笑（原著第51、52回）' },
  ],

  season: {
    spring: [{ from: 9, to: 9, at: 'yihong', room: '院门', act: 'guard', cond: { dayMod: [4, 0] }, src: '☆', note: '黄昏在院里，跟碧痕拌嘴、不肯开门（原著第26回黛玉叩门晴雯不开）' }],
    winter: [
      { from: 3, to: 11, at: 'yihong', room: '缀锦阁·暖阁', act: 'sick', status: 'sick', cond: { dayMin: 78, dayMax: 81 }, src: '☆', note: '夜里只穿小袄出去吓麝月，着了凉，病了几天（原著第51回“胡庸医乱用虎狼药”）' },
      { from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'warm', src: '☆', note: '冬日黄昏围着熏笼不出门（原著第51回晴雯“围着熏笼”）' },
    ],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'tidy', src: '☆', note: '雨天不出门（原著第30回大雨，怡红院关着院门）' }],
  },

  stage: [
    { when: 's in 0..1', rule: '作息相同' , ref: ['GEV1503'] },
  ],

  events: [
    { day: 35, from: 9, to: 9, at: 'yihong', act: 'tear_fan', src: '☆', requires: {}, note: '撕扇子作千金一笑（3D 园事 sishan，原著第31回端阳）' },
    { day: 45, from: 4, to: 10, at: 'yihong', room: '缀锦阁', act: 'good_news', src: '★', ev: ['GEV1501'], requires: {}, note: '原作：天数=45，晴雯报“龙头寺今天晚上有庙会”' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'confront', src: '☆', requires: {}, note: '抄检大观园，晴雯挽着头发闯进来，豁啷一声将箱子掀开倒出（原著第74回）' },
    { day: 80, from: 10, to: 11, at: 'yihong', room: '缀锦阁·暖阁', act: 'mend_fur', src: '☆', requires: {}, note: '病中连夜补雀金裘（原著第52回“勇晴雯病补雀金裘”，补到四更）' },
  ],
};

// ---- qinkeqing.js ----
// 秦可卿 · 90 天作息（格式同黛玉样板）
// 游戏里可卿已故：只在宝玉梦中（警幻/太虚幻境，GEV1102–1111）出现（2026-12-18 起记作“不在场”，锚点凸碧山庄）；蓉珍丛（映射凸碧山庄 tubi）是她的冥诞祭处（GEV11011，第20天）。
// 结局 GEV1117：集齐女娲石等后“下凡来与你再续一日之缘”，在宝玉就寝时出现（flag33=99）。阶段 flag33，冷却 flag34。3D 底座没有她的模型。

const qinkeqing = {
  id: 'qinkeqing', name: '秦可卿', short: '可卿', home: 'tubi', color: '#B0BEC5', in3D: false,
  stageFlag: 'flag33', cooldownFlag: 'flag34', favorFlag: null, defaultStage: 1,

  stages: [
    { v: 0,  label: '未入梦', ev: ['GEV0106'], src: '★' },
    { v: 1,  label: '初梦', ev: ['GEV0106', 'GEV1102'], src: '★' },
    { v: 2,  label: '梦（二）', ev: ['GEV1102', 'GEV1103'], src: '★' },
    // 2026-12-18 NEV 整合（主管决定9）：flag33 在游戏里是计数器——GEV1102 置 2，DREAM 里 GEV1103–1106、1108–1111 共 8 个梦每个 flag33+1，
    // 所以实际取值是 0、1、2…10 与 99（GEV1117）。原表只列代表值 0/1/2/5/8/99，现按游戏实际值补全 3、4、6、7、9、10。
    { v: 3,  label: '梦（三）', ev: ['GEV1103', 'GEV1104', 'GEV1302'], src: '★' },
    { v: 4,  label: '梦（四）', ev: ['GEV1104', 'GEV1105', 'GEV1303'], src: '★' },
    { v: 5,  label: '梦（若干次之后）', ev: ['GEV1103', 'GEV1304'], src: '★' },
    { v: 6,  label: '梦（六）', ev: ['GEV1106', 'GEV1108'], src: '★' },
    { v: 7,  label: '梦（七）', ev: ['GEV1108', 'GEV1109'], src: '★' },
    { v: 8,  label: '梦满七次以上', ev: ['GEV1112'], src: '★' },
    { v: 9,  label: '梦（九）', ev: ['GEV1110', 'GEV1112'], src: '★' },
    { v: 10, label: '八梦俱全', ev: ['GEV1111', 'GEV1112'], src: '★' },
    { v: 99, label: '下凡再续一日之缘', ev: ['GEV1117'], src: '★' },
  ],

  base: [
    { from: 0, to: 11, at: 'tubi', room: '（已故，只在梦中，不在场）', act: 'deceased', status: 'offstage', src: '★', ref: ['GEV1102', 'GEV1105'], note: '已故，只在宝玉梦中出现，不在任何场景（锚点：凸碧山庄蓉珍丛，她的冥诞祭处 GEV11011）' },
  ],

  season: {},
  weather: {},

  stage: [
    { when: 's in 0..98', status: 'offstage', rule: '已故，不在园中；梦境事件不占地点' },
    { when: 's=99', status: 'offstage',
      override: [{ from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'apparition', status: 'apparition', src: '★', ref: ['GEV1117'],
                   note: '“下凡来与你再续一日之缘”，宝玉就寝时出现在他房中（☆取戌–亥）' }] },
  ],

  events: [],
};

// ---- maids.js ----
// 丫鬟 / 小厮：只写跟随谁（follow）和例外（except）。以 3D people.js 为准：紫鹃、莺儿、平儿、茗烟（鸳鸯另有完整作息，见 yuanyang.js）。
// 侍书、司棋、素云、翠缕、雪雁、入画在 3D 里没有模型（in3D:false），按原著补充，供以后加模型时用。
// 麝月（2026-12-19 加，in3D:false）不跟随主子、单写全天作息，见文件末尾。
// 琥珀（2026-12-19 fix4 加，in3D:false）跟随贾母；鸳鸯失踪后 GEV1002 由她代鸳鸯说话（standin.js）。
// except 的 cond 可用 masterAct（主子此刻的动作）、stageOf（某人阶段）、hours；at:'home' 表示回自己住处。
// 优先级：自己的当天事件 > 例外 > 跟随主子。

const MAIDS = [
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

// ---- others.js ----
// 其他人物：宝玉（玩家）、无剧情线的姐妹（探春、惜春、香菱）、长辈、男配与只在事件里出现的人。
// 2026-12-18：荣府各处全部搬进园中 —— 贾母（忘秦舍）→省亲别墅缀锦阁一带；王夫人、贾政（天然庄）→凸碧山庄嘉荫堂；
// 贾赦（惜福斋）→蓼汀花溆；包勇（荣府前院）→正门；薛蟠（梨香院）→省亲别墅含芳阁东跨院；家塾（东阳塾）→新建试院；
// 贾敬（炼丹房）→新建龙头寺后院丹房。没有“园外”；不在任何场景的人记 status:'offstage'（锚点见各条）。理由见 places.js 与各条 note。

const OTHERS = [
  {
    id: 'baoyu', name: '贾宝玉', short: '宝玉', home: 'yihong', color: '#8B1A1A', role: 'player',
    note: '玩家角色：实际位置由玩家操作，这里只是查看器的默认位置（借 3D 昼/昏/夜作息）',
    base: [
      { from: 0, to: 2, at: 'yihong', room: '缀锦阁厢房', act: 'sleep', src: '☆', note: '怡红院安歇（原著第21回袭人在外床伺候宝玉睡）' },
      { from: 3, to: 8, at: 'yihong', room: '缀锦阁书房', act: 'play', src: '☆', note: '白天在屋里顽（原著第23回宝玉进园后“每日只和姊妹丫头们一处，或读书，或写字，或弹琴下棋”）' },
      { from: 9, to: 9, at: 'qinfangting', act: 'chat', src: '☆', note: '黄昏在沁芳亭一带闲逛（原著第23回宝玉常在沁芳闸桥边看书；3D 黄昏作息）' },
      { from: 10, to: 11, at: 'yihong', room: '缀锦阁书房', act: 'read', src: '☆', note: '灯下读书（原著第73回宝玉怕贾政问书，连夜温书）' },
    ],
    events: [    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },

      { day: 16, from: 4, to: 5, at: 'qinfangzha', room: '桃花树下', act: 'read_xixiang', src: '☆', requires: {}, note: '共读西厢（原著第23回）' },
      { day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', src: '★', ref: ['GEV1501', 'GEV02101', 'GEV0410'], requires: {},
        note: '游戏：第45天晚上龙头寺庙会（GEV1501 报信，GEV02101/GEV0410 同去）；龙头寺已搬进园中' },
      { day: 74, from: 4, to: 5, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
        note: '芦雪庵联句，宝玉落第被罚（原著第50回）' },
      { day: 74, from: 6, to: 6, at: 'longcui', room: '庵前梅林', act: 'beg_plum', host: 'miaoyu', src: '☆', requires: {},
        note: '栊翠庵乞红梅（原著第50回“访妙玉乞红梅”）' },
      { day: 74, from: 7, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
        note: '拿红梅回芦雪庵，众人作《访妙玉乞红梅》诗（原著第50回）' },
      { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {},
        note: '制春灯谜（原著第50回）' },
      { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {},
        note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    ],
  },
  {
    id: 'tanchun', name: '贾探春', short: '探春', home: 'qiushuang', color: '#D98A5F',
    note: '游戏里住荇叶渚（映射秋爽斋），白天晚上都在（GEV1901/1903），无剧情线',
    base: [
      { from: 0, to: 2, at: 'qiushuang', room: '卧房', act: 'sleep', src: '☆', note: '秋爽斋安歇（原著第40回秋爽斋三间屋子不曾隔断，卧榻拔步床）' },
      { from: 3, to: 8, at: 'qiushuang', room: '荇叶渚大厅', act: 'music', src: '★', ev: ['GEV1901'], note: '子–申在大厅，可教宝玉琴' },
      { from: 9, to: 11, at: 'qiushuang', room: '荇叶渚大厅', act: 'read', src: '★', ev: ['GEV1903'], note: '酉–亥仍在（“有问题早上再来吧”）' },
    ],
    events: [    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },

      { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: {}, note: '芒种饯花会（原著第27回）' },
      { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {}, note: '红香圃寿宴，探春张罗（原著第62回）' },
      { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', src: '☆', requires: {}, note: '海棠诗社发起人（原著第37回）' },
      { day: 64, from: 11, to: 11, at: 'qiushuang', act: 'confront', src: '☆', requires: {}, note: '抄检到秋爽斋，探春秉烛开门、怒打王善保家的（原著第74回）' },
      { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {}, note: '芦雪庵即景联句（原著第49–50回）' },
      { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {}, note: '制春灯谜（原著第50回）' },
      { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {}, note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    ],
  },
  {
    id: 'xichun', name: '贾惜春', short: '惜春', home: 'ouxiang', color: '#B7C9D6',
    note: '游戏里住藕香榭（GEV2001/2002）；3D 设她住暖香坞，这里以游戏为准（暖香坞让给凤姐的蓼风轩）',
    base: [
      { from: 0, to: 2, at: 'ouxiang', room: '卧房', act: 'sleep', src: '☆', note: '藕香榭安歇（原著第74回惜春“杜绝宁国府”，独守居处）' },
      { from: 3, to: 8, at: 'ouxiang', room: '藕香榭大厅', act: 'paint', src: '★', ev: ['GEV2001'], note: '子–申在大厅画园子' },
      { from: 9, to: 11, at: 'ouxiang', room: '藕香榭大厅', act: 'read', src: '★', ev: ['GEV2002'], note: '酉–亥也在（“怎么连晚上都来呢”）' },
    ],
    events: [    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },

      { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: {}, note: '芒种饯花会（原著第27回）' },
      { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {}, note: '红香圃寿宴（原著第62回）' },
      { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆', requires: {}, note: '海棠诗社，惜春誊录（原著第37回）' },
      { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {}, note: '芦雪庵即景联句（原著第49–50回）' },
      { day: 74, from: 8, to: 9, at: 'ouxiang', room: '藕香榭大厅', act: 'lantern_riddle', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {}, note: '贾母来看画、制春灯谜（原著第50回在惜春暖香坞；本作惜春按游戏住藕香榭）' },
      { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {}, note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    ],
  },
  {
    id: 'xiangling', name: '香菱', short: '香菱', home: 'hengwu', color: '#C78F9A',
    note: '游戏里没有香菱，全部按原著与 3D 补充',
    base: [
      { from: 0, to: 2, at: 'hengwu', room: '厢房', act: 'sleep', src: '☆', note: '随宝钗住蘅芜苑（原著第48回宝钗带香菱进园）' },
      { from: 3, to: 8, at: 'hengwu', room: '厢房', act: 'read_poems', src: '☆', note: '在屋里读诗（原著第48回香菱“茶饭无心，坐卧不定”地读诗）' },
      { from: 9, to: 9, at: 'daoxiang', act: 'read_poems', host: 'liwan', src: '☆', note: '黄昏在稻香村（原著第48回香菱到处请教作诗；3D 黄昏作息）',
        alt: { at: 'hengwu', room: '厢房', act: 'read_poems', note: '李纨不在，回蘅芜苑读诗（原著第48回）' } },
      { from: 10, to: 11, at: 'hengwu', room: '厢房', act: 'read_poems', src: '☆', note: '灯下读诗（原著第48回香菱夜里也不睡，在灯下苦吟）' },
    ],
    season: { autumn: [{ from: 8, to: 8, at: 'xiaoxiang', act: 'learn_poetry', host: 'daiyu', cond: { dayMin: 55, dayMax: 64 }, src: '☆', note: '香菱学诗（3D 园事 xiangling，原著第48回“慕雅女雅集苦吟诗”）' }] },
    weather: { rain: [{ from: 9, to: 9, at: 'hengwu', room: '厢房', act: 'read_poems', src: '☆', note: '雨天不出门，在屋里读诗（原著第48回）' }] },
    events: [
      { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: {}, note: '芒种饯花会（原著第27回“香菱与众丫鬟们在园内顽耍”）' },
      { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {}, note: '红香圃寿宴，后与众人斗草（原著第62回）' },
      { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {}, note: '芦雪庵联句，香菱也联了（原著第50回）' },
    ],
  },
  {
    id: 'jiamu', name: '贾母', short: '贾母', home: 'xingqin', color: '#6F3B45', role: 'elder',
    note: '游戏里住忘秦舍（荣府）；2026-12-18 改到园中省亲别墅（大观楼东侧缀锦阁一带），理由见 places.js“忘秦舍”',
    base: [
      { from: 0, to: 2, at: 'xingqin', room: '贾母处（缀锦阁一带）', act: 'sleep', src: '★', ev: ['GEV0711'], note: '子–寅安歇（原作子–酉在忘秦舍；原在荣府忘秦舍，改到园中省亲别墅）' },
      { from: 3, to: 9, at: 'xingqin', room: '贾母处（缀锦阁一带）', act: 'rest', src: '★', ev: ['GEV0711'], note: '卯–酉在屋里（原在荣府忘秦舍，改到园中省亲别墅）' },
      { from: 10, to: 11, at: 'xingqin', room: '贾母处（缀锦阁一带）', act: 'sleep', src: '★', ref: ['GEV0710'], note: '“老夫人她已安睡”' },
    ],
    events: [    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },

      { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: {}, note: '到怡红院看挨打的宝玉（原著第35回）' },
      { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: {}, note: '中秋凸碧山庄赏月、听笛（原著第75–76回）' },
      { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {}, note: '雪天坐小竹轿到惜春处，催画园子、看众人制灯谜（原著第50回）' },
      { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {}, note: '元宵开夜宴（原著第53–54回，原在荣府大花厅，改到园中省亲别墅：贾母就住这里）' },
    ],
  },
  {
    id: 'wangfuren', name: '王夫人', short: '王夫人', home: 'tubi', color: '#7A6A58', role: 'elder',
    note: '游戏里住天然庄（荣府）；2026-12-18 改到园中凸碧山庄嘉荫堂，理由见 places.js“天然庄”',
    base: [
      { from: 0, to: 2, at: 'tubi', room: '嘉荫堂', act: 'sleep', src: '★', ev: ['GEV2301'], note: '子–寅安歇（原作子–申在天然庄；原在荣府天然庄，改到园中凸碧山庄）' },
      { from: 3, to: 8, at: 'tubi', room: '嘉荫堂', act: 'chant', src: '★', ev: ['GEV2301'], note: '卯–申在屋里念佛（原在荣府天然庄，改到园中凸碧山庄）' },
      { from: 9, to: 11, at: 'tubi', room: '嘉荫堂', act: 'sleep', src: '★', ref: ['GEV2302'], note: '“爹娘都睡了”' },
    ],
    events: [    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },

      { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: {}, note: '随贾母看宝玉伤（原著第35回）' },
      { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: {}, note: '中秋赏月（原著第75–76回）' },
      { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {}, note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    ],
  },
  {
    id: 'jiazheng', name: '贾政', short: '贾政', home: 'tubi', color: '#415A74', role: 'elder',
    note: '游戏里住天然庄（荣府）；2026-12-18 改到园中凸碧山庄嘉荫堂',
    base: [
      { from: 5, to: 5, cond: { dayMod: [3, 2] }, act: 'patrol', src: '★', ev: ['GEV3303'], cyclePeriod: 3,
        atCycle: [{ at: 'xingqin' }, { at: 'zhengmen' }, { at: 'qinfangting' }, { at: 'ouxiang' }, { at: 'xiaoxiang' }, { at: 'yihong' }, { at: 'hengwu' }, { at: 'daoxiang' }, { at: 'xingqin' }],
        note: '原作：day mod 3=2 且（分钟条件）且 hour<9 时在九处之一撞见宝玉；固定巳时、每3天换一处（荣府大殿已改到园中省亲别墅）' },
      { from: 0, to: 2, at: 'tubi', room: '嘉荫堂', act: 'sleep', src: '☆', note: '安歇（原著第33回贾政住处；原在荣府天然庄，改到园中凸碧山庄）' },
      { from: 3, to: 8, at: 'tubi', room: '嘉荫堂书房', act: 'office', src: '☆', note: '在书房看公文、会清客（原著第8回贾政在梦坡斋书房；原在荣府，改到园中凸碧山庄嘉荫堂）' },
      { from: 9, to: 11, at: 'tubi', room: '嘉荫堂', act: 'quiz', src: '★', ev: ['GEV33020'], ref: ['GEV3301'], note: '酉–亥在天然庄考问宝玉（GEV3301 戌时问功课；原在荣府天然庄，改到园中凸碧山庄）' },
    ],
    events: [{ day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: {}, note: '中秋赏月击鼓传花，贾政说笑话（原著第75回）' }],
  },
  {
    id: 'jialan', name: '贾兰', short: '贾兰', home: 'daoxiang', follow: 'liwan', color: '#8D9479', in3D: false,
    except: [{ from: 4, to: 8, at: 'kaochang', room: '家塾', act: 'study', cond: { dayMod: [4, 2] }, src: '★', ref: ['GEV0612'],
      note: '逢 day mod 4=2 去家塾上学（游戏 GEV0612 李纨带贾兰去东阳塾；东阳塾改到园中试院；原著第9回贾兰在家塾读书）' },
      { from: 3, to: 9, at: 'home', room: '大厅', act: 'study', cond: { masterAct: ['poetry_club', 'reed_view', 'snow_verse', 'lantern_riddle', 'birthday', 'farewell_flowers', 'serve'] }, src: '☆',
      note: '母亲出门赴社、赴宴时在家读书（原著第4回李纨“以纺绩井臼为要”教子，第9回贾兰上学）' }],
    events: [{ day: 90, from: 9, to: 11, at: 'daoxiang', act: 'farewell', cond: { stageOf: { who: 'liwan', in: [10] } }, src: '★', ev: ['GEV0611'], requires: {},
      note: '原作：天数≥90 且李纨阶段 10，酉–亥在稻香村祝宝玉金榜题名' }],
  },
  // —— 男配 / 仅事件出现 ——
  {
    id: 'liuxianglian', name: '柳湘莲', short: '柳湘莲', home: 'qujing', color: '#5A6B7A', in3D: false, role: 'male',
    base: [
      { from: 0, to: 11, at: 'qujing', room: '（随尤二姐远走，不在场）', act: 'gone', status: 'offstage', cond: { stageOf: { who: 'youerjie', in: [80] } }, src: '★', ref: ['GEV09091'], note: '尤二姐阶段 80 时已随她远走，不在任何场景（锚点：曲径通幽）' },
      { from: 9, to: 10, at: 'nuanxiang', room: '蓼风轩', act: 'visit', host: 'youerjie', cond: { dayMod: [7, 1], stageOf: { who: 'xifeng', in: ['0..9'] } }, src: '★', ev: ['GEV3104'],
        note: '原作：凤姐阶段<10 且 day mod 7=1 且 酉以后在蓼风轩' },
      { from: 0, to: 2, at: 'qujing', room: '山石后草亭', act: 'sleep', src: '★', ev: ['GEV3102'], note: '子–寅在曲径通幽（原作子–申在此）歇宿' },
      { from: 3, to: 8, at: 'qujing', act: 'wait', src: '★', ev: ['GEV3102'], note: '卯–申在曲径通幽' },
      { from: 9, to: 11, at: 'kaochang', room: '含芳阁厢房', act: 'rest', src: '★', ev: ['GEV3103'], note: '晚上回含芳阁厢房' },
    ],
  },
  {
    id: 'qinzhong', name: '秦钟', short: '秦钟', home: 'kaochang', color: '#6F8FA0', in3D: false, role: 'male',
    base: [
      { from: 4, to: 5, at: 'xiaoxiang', act: 'visit', host: 'daiyu', cond: { dayMod: [4, 3], stageOf: { who: 'daiyu', in: ['4..89'] } }, src: '★', ev: ['GEV2402'],
        note: '原作：day mod 4=3 且黛玉阶段 4–89 且 hour<8 在潇湘馆（取辰–巳）' },
      { from: 4, to: 5, at: 'hengwu', act: 'visit', host: 'baochai', cond: { dayMod: [4, 1], stageOf: { who: 'baochai', in: ['4..89'] } }, src: '★', ev: ['GEV2402'],
        note: '原作：day mod 4=1 且宝钗阶段 4–89 且 hour<8 在蘅芜院' },
      { from: 0, to: 2, at: 'kaochang', room: '含芳阁', act: 'sleep', src: '★', ev: ['GEV2400'], note: '客居含芳阁，夜里安歇' },
      { from: 3, to: 11, at: 'kaochang', room: '含芳阁', act: 'stay', src: '★', ev: ['GEV2400'], note: '客居含芳阁' },
    ],
  },
  {
    id: 'xuepan', name: '薛蟠', short: '薛蟠', home: 'kaochang', color: '#7A5A3A', in3D: false, role: 'male',
    note: '游戏里住梨香院（荣府）；2026-12-18 梨香院改到园中试院客舍（原含芳阁东跨院）',
    base: [
      { from: 3, to: 5, at: 'hengwu', room: '蘅芜院大厅', act: 'visit', host: 'baochai', cond: { stageOf: { who: 'baochai', in: [0] } }, src: '★', ev: ['GEV0401'], note: '宝钗阶段 0 时在妹妹处' },
      { from: 7, to: 9, at: 'kaochang', room: '含芳阁东跨院（原梨香院）', act: 'drink', src: '★', ev: ['GEV1601'], note: '未–酉在梨香院（原在荣府梨香院，改到园中试院客舍（原含芳阁东跨院））' },
      { from: 0, to: 6, at: 'kaochang', room: '（外头吃酒顽乐，不在场）', act: 'offstage', status: 'offstage', src: '★', ref: ['GEV1602'], note: '其余时辰梨香院“看样子人不在”：不在任何场景（锚点：含芳阁东跨院）' },
      { from: 10, to: 11, at: 'xingqin', room: '（外头吃酒顽乐，不在场）', act: 'offstage', status: 'offstage', src: '★', ref: ['GEV1602'], note: '同上' },
    ],
    events: [{ day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', cond: { stageOf: { who: 'baochai', in: [10] } }, src: '★', ref: ['GEV0410'], requires: {},
      note: '游戏 GEV0410：同宝玉、宝钗去庙会，到了便“我要风流去了”' }],
  },
  {
    id: 'sunshaozu', name: '孙绍祖', short: '孙绍祖', home: 'kaochang', note: '游戏里是迎春之夫（GEV0501/05011），夫妇住紫菱洲；只在剧情里出场，平时不在场', color: '#4A3A3A', in3D: false, role: 'male',
    base: [
      { from: 3, to: 9, at: 'zilingzhou', room: '紫菱州大厅', act: 'harass', host: 'yingchun', cond: { stageOf: { who: 'yingchun', in: ['1..4'] } }, src: '★', ev: ['GEV0503'],
        note: '迎春阶段 1–4 时常在紫菱洲大厅（原作子–酉，子–寅不在）' },
      { from: 9, to: 11, at: 'zilingzhou', room: '密室', act: 'hold', cond: { stageOf: { who: 'yingchun', in: [7] } }, src: '★', ref: ['GEV0508', 'GEV0510'],
        nightOk: '游戏设定孙绍祖是迎春之夫、夫妇住紫菱洲（GEV0501、GEV05011“你来我家”），阶段 7 夜里在密室折磨她（GEV0508）',
        note: '迎春阶段 7 时夜里在紫菱洲密室（GEV0508“几乎每晚折磨到天亮”；GEV0510 宝玉湘云在此撞见），含蓄处理' },
      { from: 0, to: 2, at: 'zilingzhou', room: '密室', act: 'hold', cond: { stageOf: { who: 'yingchun', in: [7] } }, src: '★', ref: ['GEV0508'],
        nightOk: '游戏设定孙绍祖是迎春之夫、夫妇住紫菱洲（GEV0501、GEV05011“你来我家”），阶段 7 子–寅仍在密室（GEV0508“折磨到天亮”）', note: '子–寅仍在密室（GEV0508）' },
      { from: 0, to: 11, at: 'kaochang', room: '（在外，不在场）', act: 'offstage', status: 'offstage', src: '☆', note: '仅事件出现，平时不在任何场景（锚点：省亲别墅含芳阁；原著第79回孙绍祖“一味好色、好赌酗酒”，常不在家）' },
    ],
  },
  {
    id: 'jialian', name: '贾琏', short: '贾琏', home: 'zhengmen', color: '#5A4A6A', in3D: false, role: 'male',
    base: [
      { from: 6, to: 9, at: 'nuanxiang', room: '蓼风轩', act: 'harass', cond: { stageOf: { who: 'yuanyang', in: [1] } }, src: '★', ev: ['GEV0701'], note: '鸳鸯阶段 1 时在蓼风轩（含蓄处理）' },
      { from: 0, to: 11, at: 'zhengmen', room: '（仅事件出现，不在场）', act: 'offstage', status: 'offstage', src: '☆', note: '仅事件出现，平时不在任何场景（锚点：园门议事厅；原著第16回贾琏常出门办事、在外书房料理外务）' },
    ],
  },
  { id: 'jiashe', name: '贾赦', short: '贾赦', home: 'liaoting', color: '#5A3A2A', in3D: false, role: 'elder',
    note: '游戏里住惜福斋（荣府）；2026-12-18 改到园中蓼汀花溆，理由见 places.js“惜福斋”',
    base: [
      { from: 0, to: 2, at: 'liaoting', room: '惜福斋（蓼汀花溆旁）', act: 'sleep', src: '★', ev: ['GEV2103'], note: '安歇（原在荣府惜福斋，改到园中蓼汀花溆）' },
      { from: 3, to: 11, at: 'liaoting', room: '惜福斋（蓼汀花溆旁）', act: 'office', src: '★', ev: ['GEV2103'], note: '在惜福斋（原在荣府，改到园中蓼汀花溆）' },
    ] },
  { id: 'jiajing', name: '贾敬', short: '贾敬', home: 'miaohui', color: '#6A6A5A', in3D: false, role: 'elder',
    note: '游戏里在炼丹房；原著第2回在城外玄真观修道。2026-12-18 改到园中新建的龙头寺后院丹房',
    base: [
      { from: 0, to: 8, at: 'miaohui', room: '龙头寺后院丹房', act: 'alchemy', src: '★', ev: ['GEV3201'], nightOk: '原著第2回贾敬“一味好道，只爱烧丹炼汞”，夜里守炉是修道的常态；丹房在龙头寺，不在任何姑娘住处',
        note: '在丹房炼丹（原在炼丹房，改到园中龙头寺后院）' },
      { from: 9, to: 11, at: 'miaohui', room: '龙头寺后院丹房', act: 'alchemy', src: '★', ev: ['GEV3202'], note: '同上' },
    ] },
  { id: 'baoyong', name: '包勇', short: '包勇', home: 'zhengmen', color: '#6A5A4A', in3D: false, role: 'male',
    note: '游戏里在荣府前院；2026-12-18 改到园中正门（原著第111回包勇看守园门）',
    base: [
      { from: 0, to: 6, at: 'zhengmen', room: '园门', act: 'guard', src: '★', ev: ['GEV2504'], nightOk: '看门护院，夜里本就要值守（原著第111回包勇夜里在园中打退强盗）',
        note: '子–午在园门（单数日可遇；原在荣府前院，改到园中正门）' },
      { from: 7, to: 11, at: 'zhengmen', room: '园门一带', act: 'patrol', src: '☆', note: '午后在园门一带巡看（原著第93、111回包勇看园、巡夜；原写“荣府各处”，改到园中正门一带）' },
    ] },
  { id: 'jiadairu', name: '贾代儒', short: '贾代儒', home: 'kaochang', color: '#5A5A5A', in3D: false, role: 'elder',
    note: '游戏里在东阳塾（家塾）；2026-12-18 家塾改到园中新建的试院（平日兼家塾）',
    base: [
      { from: 0, to: 2, at: 'kaochang', room: '塾后卧房', act: 'sleep', src: '★', ref: ['GEV2902'], note: '安歇（原作“先生已经回去休息了”；园中无先生家，住在试院塾后卧房，原著第9回贾代儒掌家塾）' },
      { from: 3, to: 9, at: 'kaochang', room: '家塾', act: 'teach', src: '★', ev: ['GEV2901'], note: '在塾里授课（原在东阳塾，改到园中试院）' },
      { from: 10, to: 11, at: 'kaochang', room: '塾后卧房', act: 'rest', src: '★', ref: ['GEV2902'], note: '“先生已经回去休息了”：回塾后卧房' },
    ] },
  { id: 'jiayucun', name: '贾雨村', short: '贾雨村', home: 'kaochang', color: '#4A5A6A', in3D: false, role: 'male',
    base: [
      { from: 0, to: 2, at: 'kaochang', room: '含芳阁客房', act: 'sleep', src: '★', ev: ['GEV2701'], note: '客居含芳阁，夜里安歇（原作子–酉在客房）' },
      { from: 3, to: 9, at: 'kaochang', room: '含芳阁客房', act: 'talk', src: '★', ev: ['GEV2701'] },
      { from: 10, to: 11, at: 'kaochang', room: '含芳阁客房', act: 'rest', src: '★', ev: ['GEV2702'] },
    ] },
  { id: 'jiarui', name: '贾瑞', short: '贾瑞', home: 'kaochang', color: '#7A6A4A', in3D: false, role: 'male',
    note: '游戏里客居蓼风轩客房（任意时辰可见）；按审校③，子–寅不留宿女眷院落，回含芳阁客房',
    base: [
      { from: 0, to: 2, at: 'kaochang', room: '含芳阁客房', act: 'sleep', src: '☆', note: '夜里不留宿凤姐的蓼风轩，回含芳阁客房（原著第11–12回贾瑞并不住在凤姐处，夜里在穿堂苦等、被冻）' },
      { from: 3, to: 11, at: 'nuanxiang', room: '蓼风轩客房', act: 'stay', src: '★', ev: ['GEV3001'], note: '卯–亥在蓼风轩客房（原作任意时辰）' },
    ] },
  {
    id: 'miaomiao', name: '渺渺真人', short: '渺渺真人', home: 'qujing', color: '#9A9A7A', in3D: false, role: 'male',
    stageFlag: 'flag27', cooldownFlag: 'flag28', defaultStage: 0,
    stages: [
      { v: 0, label: '未现身', ev: ['GEV2810'], src: '★' }, { v: 1, label: '曲径再见', ev: ['GEV2811'], src: '★' },
      { v: 2, label: '天仙宝境', ev: ['GEV2812'], src: '★' }, { v: 3, label: '沁芳源', ev: ['GEV2813'], src: '★' },
      { v: 4, label: '聚宝阁', ev: ['GEV2814'], src: '★' }, { v: 99, label: '云游去了', ev: ['GEV2810'], src: '★' },
    ],
    base: [{ from: 0, to: 11, at: 'qujing', room: '（云游，不在场）', act: 'offstage', status: 'offstage', src: '☆', note: '仅事件出现，平时不在任何场景（锚点：曲径通幽；原著第1回渺渺真人与茫茫大士云游四方）' }],
    stage: [
      { when: 's=0', override: [{ from: 10, to: 11, at: 'yihong', room: '缀锦阁书房', act: 'riddle', cond: { dayMin: 46 }, src: '★', ev: ['GEV2810'], note: '天数>45 戌–亥在宝玉书房' }] },
      { when: 's=1', override: [{ from: 11, to: 11, at: 'qujing', act: 'riddle', src: '★', ev: ['GEV2811'] }] },
      { when: 's=2', override: [{ from: 6, to: 6, at: 'xingqin', room: '天仙宝境', act: 'riddle', src: '★', ev: ['GEV2812'] }] },
      { when: 's=3', override: [{ from: 3, to: 3, at: 'qinfangzha', room: '沁芳源', act: 'riddle', src: '★', ev: ['GEV2813'] }] },
      { when: 's=4', override: [{ from: 10, to: 11, at: 'xingqin', room: '缀锦阁库房（原聚宝阁）', act: 'riddle', src: '★', ev: ['GEV2814'], note: '戌–亥在聚宝阁（原在荣府聚宝阁，改到园中省亲别墅缀锦阁库房）' }] },
    ],
  },
];

// ---- standin.js ----
// 代演表（2026-12-18 用户批准方案 A，2026-12-19 落实）
// 袭人第77天省母（NEV-xiren-08），母亲病故，第78–85天在家奔丧、不在园中（xiren.js 阶段层 offstage）。
// 原游戏 GEV 一字不改，只在运行时（呈现层 / 触发时机）处理：
//   1) 代演：下列场次若落在第78–85天，原文里“袭人”的台词由麝月（sheyue）代说——只换说话人显示（名字、立绘、音色），台词不动。
//      依据：原著第51回袭人回家省母，麝月、晴雯在怡红院上夜，就寝服侍正是麝月。
//   2) 顺延：GEV1301–1304（袭人晨起四场私戏）若在第78–85天满足触发条件，则这一次跳过不演、不执行其中任何语句，flag21/flag33 不变；
//      第86天起条件仍成立，就寝后自然触发（内容一字不动）。
// “某天”指那几句台词实际说出的那一天（游戏 day 变量当时的值）；SLEEP 里袭人就寝前的几句在 INCDAY 之前，取就寝当天，
// 醒来后的普通叫起（“宝二爷，该起床啰！”）在 INCDAY 之后，取醒来那天（2026-12-19 fix3 明确：第77天夜就寝、第78天早上叫起的是麝月）；
// SICK 里袭人的台词在 INCDAY 之后，取醒来那天。
//   3) 补演（2026-12-19 fix3，用户授权按最佳判断落实原“第九节新发现2·方案B”）：被顺延过的场次，第86天起只要袭人 flag21 仍停在
//      顺延时那一步，就补演一次，不看 flag33（第78–85天这几夜可卿梦照常推进 flag33，原条件常已不再成立）。
//      时机：就寝醒来（SLEEP 里 INCDAY 之后）原文的晨起戏 GEV04121 / GEV1301–1304 / GEV1117 都没触发、本该是“宝二爷，该起床啰！”
//      那句普通叫起时，改演补演的那场，演完照原文一样 EXIT（与原文各晨起戏 CALL 后 EXIT 同）。内容一字不动，场内 flag21 照原文推进。
//      只补一次：补演过、或原文条件自己成立先演了（flag21 已前进），就不再补；flag21 被别处改走也不补。
//      依据：四场都是“晨起袭人服侍更衣”，前提（警幻/宝鉴之梦）只会随 flag33 增加而更成立，晚演不与 flag33 矛盾；
//      flag21 只在这四场与 GEV1304 选项里被写，补演不会跳步、不会重复。
// 另：运行时规则 RUNTIME_RULES（不涉代演，同放此处，都是“原文一字不动、只在运行时多一条判断”的规则）——见文件末尾。

const STANDIN_RULES = [
  {
    id: 'xiren-sheyue-78-85',
    who: 'xiren', whoName: '袭人', by: 'sheyue', byName: '麝月',
    dayMin: 78, dayMax: 85,
    scenes: ['SLEEP', 'SICK', 'GEV0101', 'GEV0108', 'GEV04121', 'GEV05021', 'GEV0706', 'GEV1001'],
    defer: ['GEV1301', 'GEV1302', 'GEV1303', 'GEV1304'],
    resumeDay: 86,
    // 补演：flag21 在顺延时停在哪一步（取自 GAME_SCR SLEEP：1301 要 flag21=0；1302 要 1 或 2；1303 要 3；1304 要 4）
    makeup: { fromDay: 86, flag: 21, once: true, slot: 'SLEEP醒来、原文晨起戏都不触发时（替代普通叫起）',
      steps: { GEV1301: [0], GEV1302: [1, 2], GEV1303: [3], GEV1304: [4] } },
    src: '☆',
    note: '袭人第78–85天回家奔丧，原游戏里袭人的台词由麝月代说、袭人晨起四场私戏顺延到第86天后（原著第51回袭人回家省母、麝月上夜；第54回袭人母丧守孝）',
  },
  // 2026-12-19 fix4（用户授权按最佳判断）：鸳鸯失踪（GEV0706 置 flag13=90，此后原文再不让她露面，GEV0709 也按 ≥90 走“不在”分支），
  // 但 GEV1002 结尾“鸳鸯：元春姑娘，老夫人叫我来找妳过去呢！”“宝二爷！我告退了！”不看 flag13。
  // 处理同袭人：flag13=90 时这 2 句由贾母处另一个大丫鬟琥珀代说——只换说话人显示（名字、立绘、音色），台词不动。
  // 依据：原著琥珀是贾母屋里的大丫鬟，常被贾母差去传话叫人（第49回琥珀来传贾母的话“叫宝姑娘别管紧了琴姑娘”；第38回螃蟹宴随侍贾母）。
  // 已知残留（原文不改就改不了）：同场元春那句“好吧！鸳鸯我们走吧！”仍叫“鸳鸯”——元春的台词，不在代演之列；呈现层如需可在字幕处理，台词本身不动。
  {
    id: 'yuanyang-hupo-gone',
    who: 'yuanyang', whoName: '鸳鸯', by: 'hupo', byName: '琥珀',
    dayMin: 1, dayMax: 90,
    when: { stageOf: 'yuanyang', in: [90], flag: 13 },        // 鸳鸯阶段 flag13=90（失踪）时才代演；运行时传 getFlag，作息查询传阶段
    scenes: ['GEV1002'],
    defer: [],
    resumeDay: null,
    src: '☆',
    note: '鸳鸯失踪（flag13=90）后，GEV1002 里她来请元春的 2 句由琥珀代说（原著第49回琥珀替贾母传话叫人；第38回随侍贾母）',
  },
];

const norm = s => String(s || '').toUpperCase();

// 条件代演（fix4）：rule.when = { stageOf, in, flag } —— 运行时用 getFlag(flag)，作息查询用 getStage(stageOf)；两者都没给时这类规则不成立。
function whenOk(r, getFlag, getStage) {
  const w = r.when; if (!w) return true;
  let v;
  if (typeof getFlag === 'function' && w.flag != null) v = getFlag(w.flag);
  else if (typeof getStage === 'function' && w.stageOf) v = getStage(w.stageOf);
  else return false;
  return w.in.includes(v);
}
const inDays = (r, day) => day >= r.dayMin && day <= r.dayMax;

// 某场（原 GEV 过程名，如 'SLEEP'、'GEV0706'）在某天由谁代说：返回 { who, whoName, by, byName, rule } 或 null。
// getFlag(n)（可选）：游戏 flag 读取函数；条件代演（鸳鸯→琥珀，flag13=90）要它才成立。opts.getStage(id) 作息查询时代替 getFlag。
function standinsFor(scene, day, getFlag, opts = {}) {
  const s = norm(scene); const out = [];
  for (const r of STANDIN_RULES) if (inDays(r, day) && r.scenes.includes(s) && whenOk(r, getFlag, opts.getStage)) {
    out.push({ who: r.who, whoName: r.whoName, by: r.by, byName: r.byName, rule: r.id, note: r.note, when: r.when ? { ...r.when } : null });
  }
  return out;
}
function standinFor(scene, day, getFlag, opts = {}) {
  const a = standinsFor(scene, day, getFlag, opts);
  if (opts.who) return a.find(x => x.who === opts.who) || null;
  return a[0] || null;
}

// 某场在某天是否顺延（跳过不演、flag 不动）：返回 { who, resumeDay, rule } 或 null
function isDeferred(scene, day) {
  const s = norm(scene);
  for (const r of STANDIN_RULES) if (inDays(r, day) && r.defer.includes(s)) {
    return { who: r.who, resumeDay: r.resumeDay, rule: r.id, note: r.note };
  }
  return null;
}

// whereIs 用：某人某天是“被代演者”还是“代演者”。getStage(id)：此刻阶段（条件代演要它；不给则条件规则不算）
function standinInfoOf(id, day, getStage) {
  const res = {};
  for (const r of STANDIN_RULES) {
    if (!inDays(r, day) || !whenOk(r, null, getStage)) continue;
    const w = r.when ? { ...r.when } : null;
    if (id === r.who && !res.standin) res.standin = { by: r.by, byName: r.byName, scenes: [...r.scenes], deferred: [...r.defer], resumeDay: r.resumeDay, makeupFromDay: r.makeup?.fromDay ?? null, days: [r.dayMin, r.dayMax], when: w, rule: r.id };
    if (id === r.by && !res.standinFor) res.standinFor = { who: r.who, whoName: r.whoName, scenes: [...r.scenes], days: [r.dayMin, r.dayMax], when: w, rule: r.id };
  }
  return Object.keys(res).length ? res : null;
}

// ---------- 补演（2026-12-19 fix3） ----------
// 记录一次顺延：deferLog 是调用方保存的数组（存档里要带上），scene 被顺延时 flag21 的值为 flagVal。同一 (scene, flagVal) 只记一条。
function recordDeferral(deferLog, scene, day, flagVal) {
  const s = norm(scene);
  const r = STANDIN_RULES.find(x => x.defer.includes(s)); if (!r) return deferLog;
  if (!deferLog.some(e => e.scene === s && e.flagVal === flagVal)) deferLog.push({ scene: s, day, flagVal, rule: r.id, done: false });
  return deferLog;
}
// 醒来那天 day、当前 flag 读取函数 getFlag(n)：有该补演的场次就返回 { scene, entry, rule }，否则 null。
// 调用方须在“原文晨起戏都没触发”时才问；演完把 entry.done 设为 true（markMadeUp）。
function makeupDue(deferLog, day, getFlag) {
  for (const e of deferLog || []) {
    if (e.done) continue;
    const r = STANDIN_RULES.find(x => x.id === e.rule); const m = r?.makeup; if (!m || day < m.fromDay) continue;
    const cur = getFlag(m.flag);
    if (cur !== e.flagVal || !(m.steps[e.scene] || []).includes(cur)) { e.done = true; e.void = true; continue; }   // flag21 已前进（原文先演了）或被改走：不再补
    return { scene: e.scene, entry: e, rule: r.id, note: '补演：第78–85天顺延过，flag21 仍停在这一步，不看 flag33' };
  }
  return null;
}
function markMadeUp(entry, day) { if (entry) { entry.done = true; entry.madeUpDay = day; } }

// ---------- 运行时规则（原文一字不动，只多一条判断） ----------
const RUNTIME_RULES = [
  {
    id: 'tianxian-closed-98', area: 40, areaName: '天仙宝境', flag: 19, closedAlso: [98],
    msg: '天仙宝境是关闭著的。', say: ['宝玉', '这是元春姊姊的行宫，若元春姊姊不在，是不开放的。'],
    src: '★',
    note: '原文 BEFOREMOVE 只在 flag19≤1、=99、=12 时关天仙宝境；秦钟分支 GEV1008 置 flag19=98（晴雯报“元春皇妃今天一早就回去了”）却漏了 98，'
      + '之后戌–亥时进去 GEV10021 元春又露面。运行时把 98 也当关闭，提示语照抄原文关闭时那两句（2026-12-19 fix3）',
  },
];
// BEFOREMOVE 跑完、areaNo 仍是 area 时再问：返回 { closed: true, rule, msg, say } 或 null（调用方照原文把 areaNo 置 0）
function extraAreaClosed(areaNo, getFlag) {
  for (const r of RUNTIME_RULES) if (r.area === areaNo && r.closedAlso.includes(getFlag(r.flag))) return { closed: true, rule: r.id, msg: r.msg, say: r.say, note: r.note };
  return null;
}

// ---- 剧本/ending_rule.js ----
// 结局判定（只读求值）— 照原游戏 GAME_SCR_简体.txt 的 PROC CHECKHIGH（第12156行起）与 ENDTHEME / HAPPYEND1/2 / BADEND1/2 一字不差地复刻，
// 不改原判定、不写任何游戏 flag。2026-12-20 结局分支轮。
//
// 用法：evalEnding(get) —— get(name) 返回游戏变量当前值（'flag13'、'skill7' 等；没有的按 0）。
//       返回 { f31, f32, pass, kind, girl, sub, monk, lonely }：
//         f31   CHECKHIGH 求出的 flag31（0 无、1 黛玉 2 宝钗 3 李纨 4 湘云 5 迎春 6 袭人 7 鸳鸯 8 妙玉）
//         f32   CHECKHIGH 求出的 flag32（四宝：flag01≥90 为 1）
//         pass  skill3>500（ENDTHEME：中举）
//         kind  'HAPPYEND1'（中举且 f32=1）| 'HAPPYEND2'（中举、f32=0）| 'BADEND2'（落榜、f32=1）| 'BADEND1'（落榜、f32=0，抄家）
//         girl  结局里真正出场收尾的女主 id（BADEND1 没有女主；HAPPYEND2/BADEND2 只认 3–7、BADEND2 另认 8）；没有为 null
//         sub   结局里调用的收尾过程名：HENDGIRLn / LONELY1 / LONELY2 / BENDGIRLn / 'BADEND2-出家' / 'BADEND1-抄家'
//         monk  宝玉出家（HAPPYEND1 且 f31=8 的 HENDGIRL8，或 BADEND2 一律“顿悟离府”）
//         lonely 中举却无知己（LONELY1/LONELY2）
//       matchEnding(spec, res) —— NEV 的 requires.ending 用：spec 各键都须相符
//         { girl: 'daiyu' | null | [ids], kind: 'HAPPYEND1' | [kinds], sibao: true|false（= f32===1）, pass: bool, monk: bool, lonely: bool }
//
// CHECKHIGH 原文要点（覆盖顺序 鸳鸯7→袭人6→李纨3→妙玉8→迎春5→湘云4→宝钗2→黛玉1，后成立者覆盖前者）：
//   flag00>0：f32=0、f31=0（并扣学养，本作模拟不出现）。
//   f32 = flag01>=90 ? 1 : 0。
//   鸳鸯：0<flag13<90 且 flag97>85 且 skill7+skill6+skill4>650
//   袭人：flag92>85 且 skill2…skill7 都 >150
//   李纨：0<flag11<90 且 flag94>85 且 skill2+skill7+skill3>1000
//   妙玉：f32=1 且 0<flag05<90 且 flag93>85 且 skill5>500 且 skill2+skill7>400 且 skill6<350
//   迎春：0<flag09<90 且 flag96>85 且 skill7>400 且 skill4+skill6>500
//   湘云：0<flag15<90 且 flag95>85 且 skill6>550 且 skill5+skill4>500
//   以下要 f32=1 且 skill3>500：
//   宝钗：0<flag07<90 且 flag91>85 且 skill2+skill4+skill7>1300
//   黛玉：0<flag03<90 且 flag90>85 且 skill2…skill7 都 >200 且 skill2+skill4+skill5>1400
// 注：CHECKHIGH 在 ENDTHEME 里 IF skill3>500 之前调用，skill3 在两处取同一值。

const GIRL_OF_F31 = { 1: 'daiyu', 2: 'baochai', 3: 'liwan', 4: 'xiangyun', 5: 'yingchun', 6: 'xiren', 7: 'yuanyang', 8: 'miaoyu' };
const F31_OF_GIRL = Object.fromEntries(Object.entries(GIRL_OF_F31).map(([k, v]) => [v, +k]));
const GIRL_CN = { daiyu: '黛玉', baochai: '宝钗', liwan: '李纨', xiangyun: '湘云', yingchun: '迎春', xiren: '袭人', yuanyang: '鸳鸯', miaoyu: '妙玉' };
const ENDING_KINDS = ['HAPPYEND1', 'HAPPYEND2', 'BADEND2', 'BADEND1'];
const KIND_CN = { HAPPYEND1: '中举·四宝在', HAPPYEND2: '中举·四宝失（父被押）', BADEND2: '落榜·四宝在（顿悟离府）', BADEND1: '落榜·抄家' };
// 每位女主的条件（与 CHECKHIGH 同序；needSibao/needPass 为 CHECKHIGH 本身要求，不含结局过程里的显示限制）
const GIRL_RULES = [
  { girl: 'yuanyang', f31: 7, line: 13, favor: 97, needSibao: false, needPass: false, test: g => inLine(g('flag13')) && g('flag97') > 85 && g('skill7') + g('skill6') + g('skill4') > 650, desc: '0<flag13<90、flag97>85、skill7+6+4>650' },
  { girl: 'xiren', f31: 6, line: null, favor: 92, needSibao: false, needPass: false, test: g => g('flag92') > 85 && [2, 3, 4, 5, 6, 7].every(k => g('skill' + k) > 150), desc: 'flag92>85、skill2–7 都>150' },
  { girl: 'liwan', f31: 3, line: 11, favor: 94, needSibao: false, needPass: false, test: g => inLine(g('flag11')) && g('flag94') > 85 && g('skill2') + g('skill7') + g('skill3') > 1000, desc: '0<flag11<90、flag94>85、skill2+7+3>1000' },
  { girl: 'miaoyu', f31: 8, line: 5, favor: 93, needSibao: true, needPass: false, test: g => sibao(g) && inLine(g('flag05')) && g('flag93') > 85 && g('skill5') > 500 && g('skill2') + g('skill7') > 400 && g('skill6') < 350, desc: '四宝、0<flag05<90、flag93>85、skill5>500、skill2+7>400、skill6<350' },
  { girl: 'yingchun', f31: 5, line: 9, favor: 96, needSibao: false, needPass: false, test: g => inLine(g('flag09')) && g('flag96') > 85 && g('skill7') > 400 && g('skill4') + g('skill6') > 500, desc: '0<flag09<90、flag96>85、skill7>400、skill4+6>500' },
  { girl: 'xiangyun', f31: 4, line: 15, favor: 95, needSibao: false, needPass: false, test: g => inLine(g('flag15')) && g('flag95') > 85 && g('skill6') > 550 && g('skill5') + g('skill4') > 500, desc: '0<flag15<90、flag95>85、skill6>550、skill5+4>500' },
  { girl: 'baochai', f31: 2, line: 7, favor: 91, needSibao: true, needPass: true, test: g => sibao(g) && g('skill3') > 500 && inLine(g('flag07')) && g('flag91') > 85 && g('skill2') + g('skill4') + g('skill7') > 1300, desc: '四宝、skill3>500、0<flag07<90、flag91>85、skill2+4+7>1300' },
  { girl: 'daiyu', f31: 1, line: 3, favor: 90, needSibao: true, needPass: true, test: g => sibao(g) && g('skill3') > 500 && inLine(g('flag03')) && g('flag90') > 85 && [2, 3, 4, 5, 6, 7].every(k => g('skill' + k) > 200) && g('skill2') + g('skill4') + g('skill5') > 1400, desc: '四宝、skill3>500、0<flag03<90、flag90>85、skill2–7 都>200、skill2+4+5>1400' },
];
function inLine(v) { return v > 0 && v < 90; }
function sibao(g) { return g('flag01') >= 90; }

function evalEnding(get) {
  const g = n => +(get(n) || 0);
  let f31 = 0, f32;
  if (g('flag00') > 0) { f32 = 0; f31 = 0; }
  else {
    f32 = g('flag01') >= 90 ? 1 : 0;
    for (const r of GIRL_RULES) if (r.test(g)) f31 = r.f31;
  }
  const pass = g('skill3') > 500 && !(g('flag00') > 0);   // flag00>0 时原文 addskill 3,-999，必落榜
  const kind = pass ? (f32 === 1 ? 'HAPPYEND1' : 'HAPPYEND2') : (f32 === 1 ? 'BADEND2' : 'BADEND1');
  let girl = null, sub;
  if (kind === 'HAPPYEND1') { girl = GIRL_OF_F31[f31] || null; sub = f31 ? `HENDGIRL${f31}` : 'LONELY2'; }
  else if (kind === 'HAPPYEND2') { girl = f31 >= 3 && f31 <= 7 ? GIRL_OF_F31[f31] : null; sub = girl ? `HENDGIRL${f31}` : 'LONELY1'; }
  else if (kind === 'BADEND2') { girl = f31 >= 3 && f31 <= 8 ? GIRL_OF_F31[f31] : null; sub = f31 >= 3 && f31 <= 7 ? `BENDGIRL${f31}+出家` : f31 === 8 ? '出家·妙玉送别' : '出家'; }
  else { girl = null; sub = '抄家'; }
  const monk = kind === 'BADEND2' || (kind === 'HAPPYEND1' && f31 === 8);
  const lonely = (kind === 'HAPPYEND1' || kind === 'HAPPYEND2') && !girl;
  return { f31, f32, pass, kind, girl, sub, monk, lonely };
}

// 结局键（统计用）：kind + 收尾
function endingKey(res) { return `${res.kind}/${res.sub}`; }

const SPEC_KEYS = ['girl', 'kind', 'sibao', 'pass', 'monk', 'lonely'];
function matchEnding(spec, res) {
  if (!spec) return true;
  for (const [k, want] of Object.entries(spec)) {
    const have = k === 'sibao' ? res.f32 === 1 : res[k];
    if (Array.isArray(want)) { if (!want.includes(have)) return false; }
    else if (want !== have) return false;
  }
  return true;
}
// 规格检查用：requires.ending 只认这些键、取值合法
function endingSpecErrors(spec) {
  const errs = [];
  if (spec == null || typeof spec !== 'object' || Array.isArray(spec)) return ['requires.ending 应为对象'];
  for (const [k, v] of Object.entries(spec)) {
    if (!SPEC_KEYS.includes(k)) { errs.push(`requires.ending 不认识的键 ${k}`); continue; }
    const vals = Array.isArray(v) ? v : [v];
    if (!vals.length) errs.push(`requires.ending.${k} 为空`);
    for (const x of vals) {
      if (k === 'girl' && !(x === null || F31_OF_GIRL[x])) errs.push(`requires.ending.girl=${x} 不是八位结局女主`);
      if (k === 'kind' && !ENDING_KINDS.includes(x)) errs.push(`requires.ending.kind=${x} 不合法`);
      if (['sibao', 'pass', 'monk', 'lonely'].includes(k) && typeof x !== 'boolean') errs.push(`requires.ending.${k} 应为布尔`);
    }
  }
  return errs;
}
// 某结局规格在原判定下能否成立（静态：如 girl:'daiyu' 只能在 HAPPYEND1）
function endingSpecPossible(spec) {
  const girls = [null, ...Object.values(GIRL_OF_F31)];
  for (const kind of ENDING_KINDS) for (const girl of girls) {
    const f32 = kind === 'HAPPYEND1' || kind === 'BADEND2' ? 1 : 0, pass = kind.startsWith('HAPPY');
    const f31 = girl ? F31_OF_GIRL[girl] : 0;
    if (girl && (f31 === 1 || f31 === 2) && kind !== 'HAPPYEND1') continue;
    if (girl === 'miaoyu' && !(kind === 'HAPPYEND1' || kind === 'BADEND2')) continue;
    if (kind === 'BADEND1' && girl) continue;
    const res = { f31, f32, pass, kind, girl, monk: kind === 'BADEND2' || (kind === 'HAPPYEND1' && f31 === 8), lonely: pass && !girl };
    if (matchEnding(spec, res)) return true;
  }
  return false;
}

// ---- 剧本/nev_qingwen.js ----
const NEV_qingwen = (function(){
// 晴雯 · 补写新事件（NEV）— 2026-12-18
// 规格：剧本/规格.md。游戏原有 GEV1501（第45天报庙会）与作息园事（撕扇35、抄检64、病78–81、补裘80）一字不动，这里只新增。
// 阶段 flag29（作息 qingwen.js stageFlag）：GEV1503 初见后=1。本文件只读不写数字 flag；新状态一律 nf_qingwen_*。
// 对白取原著（维基文库《红楼梦》程乙本系，现代简体，略改通顺）；改动处在 .md 逐条说明。

const NEV_qingwen = [
  {
    id: 'NEV-qingwen-01',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '晴雯放走大鱼风筝',
    ref: '第70回 林黛玉重建桃花社 史湘云偶填柳絮词',
    bridge: true,
    season: ['spring'],
    bridgeNote: '原著第70回只借小丫头之口说宝玉的大鱼风筝“晴姑娘昨儿放走了”，放的经过没写；本作补出这一场，台词为补写，放晦气剪线的风俗取同回众人放风筝“这一去把病根儿可都带了去了”。',
    when: { dayMin: 8, dayMax: 14, hours: [5, 6, 7], weather: null },
    at: 'qinfangting', room: '亭外空地',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_kite: true },
    summary: '春日好风，晴雯拿了赖大娘送宝玉的大鱼风筝到沁芳亭外放，拉宝玉替她拿籰子；风筝放得老高，她要剪线放晦气。',
    lines: [
      ['晴雯', '宝二爷快来瞧！赖大娘昨儿送你的这个大鱼，再不放，可就辜负了这好风了。'],
      ['宝玉', '好大一条鱼！你会放么？'],
      ['晴雯', '这有什么难的？你替我拿着籰子，等我喊“放”，你就撒手。'],
      ['宝玉', '放——起来了，起来了！'],
      ['晴雯', '你瞧它游得多高，倒像在天上的水里头。'],
      ['宝玉', '线快放完了，收回来罢。'],
      ['晴雯', '收它做什么？放风筝原是放晦气的，越远越好。'],
      ['宝玉', '那可是赖大娘送我的。'],
      ['晴雯', '送你的，我放了，晦气也替你放了，你还不谢我？'],
    ],
    choice: {
      prompt: '晴雯拿着剪子，回头看宝玉——',
      options: [
        { text: '由她剪了线，看大鱼飘走', sets: { nf_qingwen_kite_free: true } },
        { text: '收回来，留着明儿再放', sets: { nf_qingwen_kite_free: false } },
      ],
    },
    video: '晴雯仰头扬手，宝玉在她身后握着籰子；线一断，大鱼风筝飘向天边，两人并肩望着。',
  },
  {
    id: 'NEV-qingwen-02',
    owner: 'qingwen',
    cast: ['qingwen', 'xiren'],
    title: '跌折扇骨',
    ref: '第31回 撕扇子作千金一笑 因麒麟伏白首双星',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 35, dayMax: 35, hours: [6, 7], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_fan_quarrel: true },
    summary: '端阳午宴不欢而散，宝玉闷闷回房；晴雯换衣时失手跌折扇骨，两人顶起嘴来，袭人来劝反被晴雯抢白，宝玉要回太太打发晴雯，袭人跪下才拦住。是当晚“撕扇”园事的前因。',
    lines: [
      ['宝玉', '蠢才，蠢才！将来怎么样？明日你自己当家立事，难道也是这么顾前不顾后的？'],
      ['晴雯', '二爷近来气大得很，行动就给脸子瞧。前儿连袭人都打了，今儿又来寻我们的不是。要踢要打凭爷去。'],
      ['晴雯', '先时连那么样的玻璃缸、玛瑙碗，不知弄坏了多少，也没见个大气儿，这会子一把扇子就这么着了。何苦来！'],
      ['宝玉', '你不用忙，将来有散的日子！'],
      ['袭人', '好好的，又怎么了？可是我说的，一时我不到，就有事故儿。'],
      ['晴雯', '姐姐既会说，就该早来，也省了爷生气。'],
      ['宝玉', '你也大了，我回太太去，打发你出去好不好？'],
      ['晴雯', '为什么我出去？要嫌我，变着法儿打发我出去，也不能够。'],
      ['晴雯', '我多早晚闹着要去了？饶生了气，还拿话压派我。只管去回，我一头碰死了也不出这门儿。'],
      ['袭人', '好没意思！真个的去回，你也不怕臊了？'],
      ['宝玉', '叫我怎么样才好！这个心使碎了也没人知道。'],
    ],
    choice: null,
    video: '折断的扇骨落在青砖地上的特写；晴雯含泪倔强地抬着头，袭人在一旁跪下。',
  },
  {
    id: 'NEV-qingwen-03',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '送旧帕',
    ref: '第34回 情中情因情感妹妹 错里错以错劝哥哥',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 36, dayMax: 37, hours: [10], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_handkerchief: true },
    summary: '宝玉挨打后躺在床上，支开袭人，叫晴雯去潇湘馆看黛玉；晴雯嫌白眉赤眼没个由头，宝玉便撂给她两条半新不旧的手帕。晴雯送了回来，一路猜不透这哑谜。',
    lines: [
      ['宝玉', '你到林姑娘那里看看她做什么呢。她要问我，只说我好了。'],
      ['晴雯', '白眉赤眼，做什么去呢？到底说句话儿，也像一件事。'],
      ['宝玉', '没有什么可说的。'],
      ['晴雯', '若不然，或是送件东西，或是取件东西，不然我去了怎么搭讪呢？'],
      ['宝玉', '也罢，就说我叫你送这个给她去了。'],
      ['晴雯', '这又奇了。她要这半新不旧的两条手帕子？她又要恼了，说你打趣她。'],
      ['宝玉', '你放心，她自然知道。'],
      ['晴雯', '回来了。林姑娘先说，叫你留着送别人去，她这会子不用这个；我说不是新的，就是家常旧的，她倒怔了半日，才叫放下。'],
      ['宝玉', '她收下了？'],
      ['晴雯', '收下了。你们两个打的什么哑谜，我一路也没想明白。'],
    ],
    choice: null,
    video: '宝玉趴在枕上，把两条旧帕子撂给晴雯；晴雯捏着帕子歪头不解。',
  },
  {
    id: 'NEV-qingwen-04',
    owner: 'qingwen',
    cast: ['qingwen', 'xiren'],
    title: '我宁可不要',
    ref: '第37回 秋爽斋偶结海棠社 蘅芜苑夜拟菊花题',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 49, dayMax: 51, hours: [9], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_pride: true },
    summary: '海棠社那几日，袭人寻缠丝白玛瑙碟子，引出秋纹炫耀太太赏衣；晴雯一句“把好的给了人，挑剩下的才给你”，又夹枪带棒说到袭人。宝玉回来正赶上屋里笑闹。',
    lines: [
      ['袭人', '这一个缠丝白玛瑙碟子哪去了？'],
      ['晴雯', '给三姑娘送荔枝去的，还没送来呢。他说这个碟子配上鲜荔枝才好看。'],
      ['秋纹', '那日二爷折了桂花孝敬太太，太太一喜欢，现成的衣裳就赏了我两件。几百钱是小事，难得这个脸面。'],
      ['晴雯', '呸！没见世面的小蹄子！那是把好的给了人，挑剩下的才给你，你还充有脸呢。'],
      ['秋纹', '凭他给谁剩的，到底是太太的恩典。'],
      ['晴雯', '要是我，我就不要。一样这屋里的人，难道谁又比谁高贵些？把好的给她，剩下的才给我，我宁可不要，冲撞了太太，我也不受这口软气。'],
      ['袭人', '你们这起烂了嘴的！得了空就拿我取笑打牙儿。'],
      ['宝玉', '我一进门就听见晴雯的嗓子，又是谁惹着你了？'],
      ['晴雯', '谁惹我？我去取太太屋里那对联珠瓶。虽然碰不见衣裳，或者太太看见我勤谨，一个月也把太太的公费里分出二两银子来给我，也定不得。'],
      ['晴雯', '你们别和我装神弄鬼的，什么事我不知道。'],
    ],
    choice: null,
    video: '晴雯掷下针线，一扭身笑着跑出门去，秋纹、袭人在后面又气又笑。',
  },
  {
    id: 'NEV-qingwen-05',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '病西施',
    ref: '第74回 惑奸谗抄检大观园 矢孤介杜绝宁国府',
    bridge: true,
    season: ['autumn'],
    bridgeNote: '原著写王夫人当面骂晴雯“病西施”，晴雯“一头走，一头哭，直哭到园门内去”，没写她向宝玉诉说；本作宝玉是玩家，补一场她回怡红院说给宝玉听，转述的王夫人原话与她的答话全用原著。',
    when: { dayMin: 64, dayMax: 64, hours: [8, 9], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_wronged: true },
    summary: '抄检当天下午，晴雯正不自在、睡中觉才起，被王夫人叫去，劈头一句“好个美人！真像个病西施了”。她拿帕子捂着脸哭回怡红院，对宝玉学了一遍。当晚戌时便是抄检园事。',
    lines: [
      ['宝玉', '晴雯，太太叫你去做什么？怎么哭成这样？'],
      ['晴雯', '我睡中觉才起来，头也没梳，太太一见就冷笑说：“好个美人！真像个病西施了。你天天作这轻狂样儿给谁看？”'],
      ['晴雯', '又说：“你干的事，打量我不知道呢！我且放着你，自然明儿揭你的皮！”'],
      ['宝玉', '你干了什么事？是谁在太太跟前嚼的舌头？'],
      ['晴雯', '我哪里知道。太太问你今日可好些，我只说：我不大到宝玉房里去，又不常和宝玉在一处，好歹我不能知道，只问袭人麝月两个。'],
      ['宝玉', '你何苦这样说？'],
      ['晴雯', '我原是跟老太太的人，老太太叫我来外间屋里上夜，不过看屋子。不这样说，还等着人拿住话柄？'],
      ['晴雯', '太太末了还喝一声：“谁许你这样花红柳绿的妆扮！”——我今儿连一朵花儿都没戴。'],
      ['宝玉', '好姐姐，别哭了，先洗把脸。'],
    ],
    choice: null,
    video: '晴雯钗亸鬓松，拿帕子捂着脸进门；宝玉迎上去，她背过身去抹泪。',
  },
  {
    id: 'NEV-qingwen-06',
    owner: 'qingwen',
    cast: ['qingwen', 'xiren'],
    title: '绛芸轩贴字',
    ref: '第8回 比通灵金莺微露意 探宝钗黛玉半含酸',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 69, dayMax: 70, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_warm_hands: true },
    summary: '初冬，宝玉早起写了“绛芸轩”三个字就出门去了；晴雯怕别人贴坏，亲自爬高上梯贴上门斗，冻得手僵。宝玉回来替她渥手，又问起给她留的豆腐皮包子。',
    lines: [
      ['晴雯', '好，好，要我研了那些墨，早起高兴，只写了三个字，丢下笔就走了，哄得我们等了一日。快来与我写完这些墨才罢！'],
      ['宝玉', '我写的那三个字在哪里呢？'],
      ['晴雯', '这个人可醉了。你头里出去，嘱咐贴在这门斗上，这会子又这么问。我生怕别人贴坏了，亲自爬高上梯的贴上，这会子还冻得手僵冷的呢。'],
      ['宝玉', '我忘了。你的手冷，我替你渥着。'],
      ['宝玉', '袭人姐姐呢？'],
      ['晴雯', '（向里间炕上努嘴）那不是。'],
      ['宝玉', '好，太渥早了些。——今儿早饭有一碟子豆腐皮的包子，我想着你爱吃，叫人送过来的，你可吃了？'],
      ['晴雯', '快别提。一送了来，我知道是我的，偏我才吃了饭，就放在那里。后来李奶奶来了看见，说“宝玉未必吃了，拿了给我孙子吃去罢”，她就叫人拿了家去了。'],
    ],
    choice: null,
    video: '门斗上新贴的“绛芸轩”三字；宝玉握着晴雯冻红的手呵气，两人一同仰头看字。',
  },
  {
    id: 'NEV-qingwen-07',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '交杯盏还没吃，倒上头了',
    ref: '第20回 王熙凤正言弹妒意 林黛玉俏语谑娇音',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 75, dayMax: 76, hours: [10, 11], weather: null },
    at: 'yihong', room: '缀锦阁外间',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_comb_tease: true },
    summary: '袭人着了凉睡在里间，丫鬟们都去顽了，只麝月一人看屋子；宝玉替她篦头，晴雯进来取钱撞见，冷笑一句又摔帘子走了，转身又跑回来问“我怎么磨牙了”。',
    lines: [
      ['宝玉', '早上你说头痒，这会子没什么事，我替你篦头罢。'],
      ['麝月', '就是这样。'],
      ['晴雯', '（进来取钱）哦，交杯盏还没吃，倒上头了！'],
      ['宝玉', '你来，我也替你篦一篦。'],
      ['晴雯', '我没那么大福。'],
      ['宝玉', '（向镜中笑）满屋里就只是她磨牙。'],
      ['晴雯', '（又跑进来）我怎么磨牙了？咱们倒得说说。'],
      ['麝月', '你去你的罢，又来问人了。'],
      ['晴雯', '你又护着。你们那瞒神弄鬼的，我都知道。等我捞回本儿来再说话。'],
    ],
    choice: null,
    video: '灯下镜中，宝玉替麝月篦头；帘子一响，晴雯探进半张脸来瞪着两人。',
  },
  {
    id: 'NEV-qingwen-08',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '月夜唬麝月',
    ref: '第51回 薛小妹新编怀古诗 胡庸医乱用虎狼药',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 77, dayMax: 77, hours: [10, 11], weather: null },
    at: 'yihong', room: '缀锦阁·暖阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_chill: true },
    summary: '袭人回家探母的头一夜，晴雯、麝月在屋里上夜。麝月出去看月色，晴雯只穿小袄溜出去要唬她，被宝玉一声叫破；冷风一激，回来便打喷嚏——这就是第78天起那场病的由头。',
    lines: [
      ['麝月', '你今儿别装小姐了，我劝你也动一动儿。'],
      ['晴雯', '等你们都去尽了我再动不迟。有你们一日，我且受用一日。'],
      ['宝玉', '你们两个都在那上头睡了，我这外边没个人，我怪怕的，一夜也睡不着。'],
      ['晴雯', '我是在这里。麝月往他外边睡去。'],
      ['晴雯', '（见麝月开门出去）外头有个鬼等着你呢。'],
      ['宝玉', '看冻着，不是顽的。——晴雯出去了！'],
      ['晴雯', '哪里就唬死了她？偏你惯会这蝎蝎蛰蛰老婆汉像的！'],
      ['宝玉', '倒不为唬坏了她。头一则你冻着也不好，二则她不防，不免一喊，倘或唬醒了别人，倒说袭人才去了一夜，你们就见神见鬼的。'],
      ['宝玉', '好冷手！我说看冻着。快回熏笼上渥渥罢。'],
      ['宝玉', '如何？到底伤了风了。'],
      ['晴雯', '不相干，哪里这么娇嫩起来了。'],
    ],
    choice: null,
    video: '月光如水，晴雯只穿小袄蹑手蹑脚出了房门，一阵风过，她缩了缩肩；回屋后打了两个喷嚏。',
  },
  {
    id: 'NEV-qingwen-09',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '虾须镯',
    ref: '第52回 俏平儿情掩虾须镯 勇晴雯病补雀金裘',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 78, dayMax: 80, hours: [8, 9], weather: null },
    at: 'yihong', room: '缀锦阁·暖阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_zhuier_known: true },
    summary: '平儿悄悄来告诉麝月：凤姐丢的虾须镯是小丫头坠儿偷的，叫瞒着病中的晴雯。宝玉听见，回房还是一五一十说了；晴雯气得蛾眉倒蹙，当时就要叫坠儿。',
    lines: [
      ['宝玉', '方才平儿来，悄悄告诉麝月：前儿二奶奶丢的那只虾须镯，是坠儿偷的。'],
      ['宝玉', '平儿说你是个要强的，如今病着，听了这话越发要添病，叫等你好了再告诉你。'],
      ['晴雯', '坠儿！坠儿呢？叫她进来！'],
      ['宝玉', '你这一喊出来，岂不辜负了平儿待你我之心了。不如领她这个情，过后打发她就完了。'],
      ['晴雯', '虽如此说，只是这口气如何忍得！'],
      ['晴雯', '那小蹄子，拈不得针，拿不动线，眼皮子又浅，爪子又轻，打嘴现世的！'],
      ['宝玉', '这有什么气的？你只养病就是了。'],
    ],
    choice: {
      prompt: '晴雯撑着要起来叫人——',
      options: [
        { text: '按她躺下：先养病，过两日再打发', sets: { nf_qingwen_zhuier: 1 } },
        { text: '由她做主，今儿就叫人领坠儿出去', sets: { nf_qingwen_zhuier: 2 } },
      ],
    },
    video: '晴雯拥被坐起，凤眼圆睁；宝玉一手按住她肩头，一手替她掖被。',
  },
  {
    id: 'NEV-qingwen-10',
    owner: 'qingwen',
    cast: ['qingwen'],
    title: '鼻烟与依弗哪',
    ref: '第52回 俏平儿情掩虾须镯 勇晴雯病补雀金裘',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 79, dayMax: 81, hours: [3, 4, 5], weather: null },
    at: 'yihong', room: '缀锦阁·暖阁',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qingwen_snuff: true },
    summary: '晴雯吃了药仍头疼鼻塞，宝玉叫麝月取西洋鼻烟给她嗅，她连打五六个喷嚏，直说痛快；又讨来凤姐的西洋膏药“依弗哪”贴在两太阳上。当夜便是补雀金裘。',
    lines: [
      ['宝玉', '麝月，取鼻烟来，给她嗅些，痛打几个嚏喷，就通了关窍。'],
      ['晴雯', '这盒子上画的是什么？黄头发的女人，两肋还长着肉翅。'],
      ['宝玉', '嗅些，走了气就不好了。'],
      ['晴雯', '（连打几个嚏喷）了不得，好爽快！拿纸来。'],
      ['宝玉', '如何？'],
      ['晴雯', '果觉通快些，只是太阳还疼。'],
      ['宝玉', '索性尽用西洋药治一治，只怕就好了。二奶奶那里常有贴头疼的膏子药，叫做“依弗哪”，去寻一点儿来。'],
      ['麝月', '（替她贴上）病得蓬头鬼一样，如今贴了这个，倒俏皮了。'],
    ],
    choice: null,
    video: '晴雯拿着靶镜，两太阳各贴一块指顶大的红缎膏药，对镜一笑。',
  },
];

return NEV_qingwen;
})();
// ---- 剧本/nev_xiren.js ----
const NEV_xiren = (function(){
// 袭人 · 补写新事件（NEV）— 2026-12-18
// 规格：剧本/规格.md。游戏原有 GEV1301–1304（晨起四段，跟可卿梦境 flag33 挂钩）与作息园事（撕扇在场35、抄检64、元宵守孝86）一字不动，这里只新增。
// 阶段 flag21（作息 xiren.js stageFlag）只读；本文件事件不以阶段为条件（她的游戏剧情只在宝玉起床时触发，与这些日间事件并行）。
// 新状态一律 nf_xiren_*。对白取原著，改动处在 .md 逐条说明。

const NEV_xiren = [
  {
    id: 'NEV-xiren-01',
    owner: 'xiren',
    cast: ['xiren'],
    title: '茜香罗',
    ref: '第28回 蒋玉菡情赠茜香罗 薛宝钗羞笼红麝串',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 24, dayMax: 27, hours: [3], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_sash: true },
    summary: '宝玉把袭人的松花汗巾送了人，换回一条茜香国的大红汗巾，夜里悄悄换给了她；袭人早起发觉，又恼又羞，掷还给他。随后说起贵妃娘娘赏的端午节礼，宝玉的竟和宝姑娘的一样。',
    lines: [
      ['袭人', '昨儿夜里我就瞧见了，你那条血点似的大红汗巾子，必是外头得来的。你有了好的，把我那条还我罢。'],
      ['宝玉', '那条……我给了人了。我赔你一条罢。'],
      ['袭人', '我就知道你又干这些事！也不该拿着我的东西给那起混帐人去。'],
      ['袭人', '（低头一看）这是什么？你夜里竟换到我身上来了！我不希罕这行子，趁早儿拿了去！'],
      ['宝玉', '好姐姐，这是茜香国女国王所贡之物，夏天系着，肌肤生香，不生汗渍。'],
      ['袭人', '凭它什么国的，我也不要。——倒是有一件正经事：昨儿贵妃打发夏太监出来，送了一百二十两银子，叫在清虚观初一到初三打三天平安醮。还有端午儿的节礼也赏了。'],
      ['宝玉', '都是些什么？'],
      ['袭人', '你的是上等宫扇两柄，红麝香珠二串，凤尾罗二端，芙蓉簟一领。宝姑娘的同你一样。林姑娘同二姑娘、三姑娘、四姑娘只单有扇子同数珠儿。'],
      ['宝玉', '这是怎么个原故？怎么林姑娘的倒不同我的一样，倒是宝姐姐的同我一样！别是传错了罢？'],
    ],
    choice: null,
    video: '晨光里袭人低头发现身上多了一条大红汗巾，又羞又恼一把解下掷给宝玉，宝玉手忙脚乱接住。',
  },
  {
    id: 'NEV-xiren-02',
    owner: 'xiren',
    cast: ['xiren', 'qingwen'],
    title: '窝心脚',
    ref: '第30回 宝钗借扇机带双敲 龄官划蔷痴及局外',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 33, dayMax: 34, hours: [8, 9], weather: null },
    at: 'yihong', room: '院门',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_kicked: true },
    summary: '伏中骤雨，宝玉淋得落汤鸡似的跑回来，院门关着，丫头们在里头顽水不理；他满心要踢开门的人，抬腿便踢，却是袭人。袭人忍痛不声张，夜里竟吐了一口血，又拦着宝玉别闹得人知道。（演出自带雨景，见 .md）',
    lines: [
      ['宝玉', '（拍门）开门！是我！'],
      ['麝月', '是宝姑娘的声音。'],
      ['晴雯', '胡说！宝姑娘这会子做什么来。'],
      ['袭人', '让我隔着门缝儿瞧瞧——哎哟，这么大雨地里跑什么？'],
      ['宝玉', '（抬腿便踢）下流东西们！我素日担待你们得了意，一点儿也不怕，越发拿我取笑儿了。'],
      ['宝玉', '哎哟，是你来了！踢在哪里了？'],
      ['袭人', '没有踢着。还不换衣裳去。'],
      ['宝玉', '我长了这么大，今日是头一遭儿生气打人，不想就偏遇见了你！'],
      ['袭人', '我是个起头儿的人，不论事大事小、事好事歹，自然也该从我起。但只是别说打了我，明儿顺了手也打起别人来。'],
      ['宝玉', '（夜里秉灯）你梦里“哎哟”，必定踢重了。我瞧瞧。'],
      ['袭人', '我头上发晕，嗓子里又腥又甜，你倒照一照地下罢。'],
      ['宝玉', '了不得了！'],
      ['袭人', '你这一闹不打紧，闹起多少人来，倒抱怨我轻狂。正经明儿你打发小子问问王太医去，弄点子药吃吃就好了。人不知鬼不觉的可不好？'],
    ],
    choice: null,
    video: '大雨中院门一开，宝玉一脚踢出，袭人捂着肋下弯下腰；夜里一盏灯照见地上一口血，两人对望。',
  },
  {
    id: 'NEV-xiren-03',
    owner: 'xiren',
    cast: ['xiren'],
    title: '错诉肺腑',
    ref: '第32回 诉肺腑心迷活宝玉 含耻辱情烈死金钏',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 36, dayMax: 36, hours: [4, 5], weather: null },
    at: 'qinfangting', room: '亭边小路',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_overheard: true },
    summary: '宝玉才跟黛玉说了“你放心”，黛玉拭泪去了，他还站着发呆；袭人怕他热，拿扇子赶来，宝玉出了神，一把拉住她，把满腹心事当成对黛玉的说了出来。袭人吓得魂飞魄散，从此暗暗担心。当天便是金钏投井、宝玉挨打。',
    lines: [
      ['袭人', '你也不带了扇子去，亏我看见，赶了送来。'],
      ['宝玉', '（一把拉住）好妹妹，我的这心事，从来也不敢说，今儿我大胆说出来，死也甘心！'],
      ['宝玉', '我为你也弄了一身的病在这里，又不敢告诉人，只好掩着。只等你的病好了，只怕我的病才得好呢。睡里梦里也忘不了你！'],
      ['袭人', '神天菩萨，坑死我了！这是哪里的话！敢是中了邪？还不快去？'],
      ['宝玉', '（醒过神来）袭人？……扇子给我！'],
      ['袭人', '（独自）方才这话，一定是因林姑娘而起。如此看来，将来难免不才之事，令人可惊可畏……这可怎么处治才好。'],
    ],
    choice: null,
    video: '烈日下花荫小路，宝玉握着袭人的手急切倾诉，袭人脸色煞白；宝玉醒悟，夺了扇子满面通红跑开，袭人怔怔落泪。',
  },
  {
    id: 'NEV-xiren-04',
    owner: 'xiren',
    cast: ['xiren'],
    title: '木樨清露',
    ref: '第34回 情中情因情感妹妹 错里错以错劝哥哥',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 36, dayMax: 36, hours: [8, 9], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_trusted_by_madam: true },
    summary: '宝玉挨打后，王夫人叫袭人去问话，袭人趁机进言；回来带了两瓶进上的木樨、玫瑰清露。宝玉追问太太说了什么，袭人只拣能说的说了，末了一句“太太把你交给我了”。',
    lines: [
      ['袭人', '太太赏了两瓶香露，说一碗水里只用挑一茶匙儿，就香得了不得。'],
      ['宝玉', '拿来我瞧。“木樨清露”“玫瑰清露”——好金贵的小瓶子。'],
      ['袭人', '那是进上的，你没看见鹅黄笺子？太太叫我好生替你收着，别糟蹋了。'],
      ['宝玉', '（尝了一口）果然香妙非常。太太叫你去，还说什么了？'],
      ['袭人', '也没甚话，白问问你这会子疼得怎么样。我回太太说，宝姑娘送来的药给你敷上了，比先好些了。'],
      ['袭人', '你嚷着要吃酸梅汤，我想着酸梅是个收敛的东西，才挨了打，倘或激在心里，再弄出大病来可怎么样，才劝住了。'],
      ['宝玉', '就为这些，去了这半日？'],
      ['袭人', '（低头）太太说了：她就把你交给我了，好歹留心，保全了你，就是保全了她。'],
    ],
    choice: {
      prompt: '宝玉望着袭人——',
      options: [
        { text: '笑说：那往后我都听你的', sets: { nf_xiren_trust: true } },
        { text: '只道：你往宝姑娘那里替我借本书来', sets: { nf_xiren_sent_away: true } },
      ],
    },
    video: '两个三寸高的玻璃小瓶，螺丝银盖、鹅黄笺子；袭人挑一茶匙兑进碗里，喂给趴着的宝玉。',
  },
  {
    id: 'NEV-xiren-05',
    owner: 'xiren',
    cast: ['xiren'],
    title: '识分定情',
    ref: '第36回 绣鸳鸯梦兆绛芸轩 识分定情悟梨香院',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 38, dayMax: 41, hours: [10, 11], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: ['NEV-xiren-04'] },
    sets: { nf_xiren_raise: true },
    summary: '王夫人从自己月例里拨出二两银子一吊钱给袭人，等同姨娘分例；袭人白天含糊应付，夜深人静才告诉宝玉。宝玉喜不自禁，说着说着又说起“死得其时”的疯话，袭人推说困了不理他。',
    lines: [
      ['宝玉', '今儿凤姐姐叫你去，又叫你给太太磕头，到底是什么事？'],
      ['袭人', '太太把我的月钱，从她自己的分例上匀出二两银子一吊钱来给我。'],
      ['宝玉', '我可看你回家去不去了！从今以后，我可看谁来敢叫你去。'],
      ['袭人', '你倒别这么说。从此以后我是太太的人了，我要走连你也不必告诉，只回了太太就走。'],
      ['宝玉', '就便算我不好，你回了太太竟去了，叫别人听见说我不好，你去了你也没意思。'],
      ['袭人', '有什么没意思，难道作了强盗贼，我也跟着罢。再不然，还有一个死呢。'],
      ['宝玉', '（忙握她的嘴）罢，罢，罢，不用说这些话了。'],
      ['宝玉', '人谁不死，只要死的好。比如我此时若果有造化，该死于此时的，趁你们在，我就死了，再能够你们哭我的眼泪流成大河，把我的尸首漂起来，送到那鸦雀不到的幽僻之处，随风化了，自此再不要托生为人，就是我死的得时了。'],
      ['袭人', '又说这些疯话。我困了，不理你了。'],
    ],
    choice: null,
    video: '夜灯下宝玉笑着要去握袭人的手，袭人一句“还有一个死呢”，宝玉急忙捂住她的嘴。',
  },
  {
    id: 'NEV-xiren-06',
    owner: 'xiren',
    cast: ['xiren', 'qingwen'],
    title: '凑份子',
    ref: '第63回 寿怡红群芳开夜宴 死金丹独艳理亲丧',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 42, dayMax: 42, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_birthday_fund: true },
    summary: '宝玉生日，红香圃寿宴散后回房，与袭人商议晚间吃酒；原来袭人、晴雯等八个丫头早凑了份子，备下四十碟果子、一坛绍兴酒，单替他过生日。晴雯照旧拿硬话村他。夜宴本身留给整合阶段。',
    lines: [
      ['宝玉', '晚间吃酒，大家取乐，不可拘泥。如今吃什么，好早说给他们备办去。'],
      ['袭人', '你放心，我和晴雯、麝月、秋纹四个人，每人五钱银子，共是二两。芳官、碧痕、小燕、四儿四个人，每人三钱银子，早已交给了柳嫂子，预备四十碟果子。'],
      ['袭人', '我和平儿说了，已经抬了一坛好绍兴酒藏在那边了。我们八个人单替你过生日。'],
      ['宝玉', '她们是哪里的钱，不该叫她们出才是。'],
      ['晴雯', '她们没钱，难道我们是有钱的！这原是各人的心。哪怕她偷的呢，只管领她们的情就是。'],
      ['宝玉', '你说的是。'],
      ['袭人', '你一天不挨她两句硬话村你，你再过不去。'],
      ['晴雯', '你如今也学坏了，专会架桥拨火儿。'],
      ['宝玉', '关院门去罢。'],
      ['袭人', '怪不得人说你是“无事忙”，这会子关了门，人倒疑惑，索性再等一等。'],
    ],
    choice: null,
    video: '黄昏的怡红院，袭人掰着指头算份子钱，晴雯在旁抿嘴斜睨宝玉，三人一齐笑开。',
  },
  {
    id: 'NEV-xiren-07',
    owner: 'xiren',
    cast: ['xiren'],
    title: '花解语',
    ref: '第19回 情切切良宵花解语 意绵绵静日玉生香',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 70, dayMax: 72, hours: [10, 11], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_pledge_asked: true },
    summary: '袭人从家里回来，夜里假说母兄明年要赎她出去，试宝玉的心；宝玉急得泪痕满面，她才笑说只要依她两三件事，“刀搁在脖子上也不出去”。（原著当天宝玉去了袭人家，那段在园外，本作略去。）',
    lines: [
      ['袭人', '我今儿听见我妈和哥哥商议，叫我再耐烦一年，明年他们上来，就赎我出去的呢。'],
      ['宝玉', '为什么要赎你？'],
      ['袭人', '这话奇了！我又比不得是你这里的家生子儿，一家子都在别处，独我一个人在这里，怎么是个了局？'],
      ['宝玉', '依你说，你是去定了？'],
      ['袭人', '去定了。'],
      ['宝玉', '早知道都是要去的，我就不该弄了来，临了剩我一个孤鬼儿。'],
      ['袭人', '（推他，笑）这有什么伤心的，你果然留我，我自然不出去了。我另说出两三件事来，你果然依了我，就是你真心留我了，刀搁在脖子上，我也是不出去的了。'],
      ['宝玉', '好姐姐，好亲姐姐，别说两三件，就是两三百件，我也依。只求你们同看着我，守着我，等我有一日化成了飞灰……'],
      ['袭人', '（忙握他的嘴）好好的，正为劝你这些，倒更说的狠了。这是头一件要改的。'],
      ['袭人', '第二件，你真喜读书也罢，假喜也罢，只是在老爷跟前或在别人跟前，你别只管批驳诮谤，只作出个喜读书的样子来，也教老爷少生些气。'],
      ['袭人', '再不可毁僧谤道，调脂弄粉。还有更要紧的一件，再不许吃人嘴上擦的胭脂了，与那爱红的毛病儿。'],
    ],
    choice: {
      prompt: '袭人说完，望着宝玉等他回话——',
      options: [
        { text: '都改，都改。再有什么，快说。', sets: { nf_xiren_pledge: 1 } },
        { text: '头两件依你，胭脂的事……容我慢慢改。', sets: { nf_xiren_pledge: 2 } },
      ],
    },
    video: '灯前剥了一半的风干栗子；宝玉泪痕未干，袭人伸手掩住他的嘴，又忍不住笑。',
  },
  {
    id: 'NEV-xiren-08',
    owner: 'xiren',
    cast: ['xiren', 'qingwen'],
    title: '袭人省母',
    ref: '第51回 薛小妹新编怀古诗 胡庸医乱用虎狼药',
    bridge: true,
    season: ['winter'],
    bridgeNote: '原著第51回袭人是在凤姐处被打扮停当后直接坐车回家，宝玉不在场；本作宝玉是玩家，补一场她临行回怡红院辞行。她转述的凤姐嘱咐与衣裳来历都用原著，“晚上催他早睡，早上催他早起”原是凤姐吩咐嬷嬷的话，改由袭人嘱咐晴雯；晴雯答话与袭人叮嘱晴雯两句为补写。',
    when: { dayMin: 77, dayMax: 77, hours: [8, 9], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiren_away: true },
    summary: '冬日傍晚，袭人的哥哥来说母亲病重，王夫人准她回家。袭人穿着凤姐借的天马皮褂子来辞行，把宝玉托给晴雯、麝月。她这一去，母亲没能好转（第86天元宵守孝园事由此而来），当夜晴雯便唬麝月着了凉。',
    lines: [
      ['袭人', '我哥哥进来说，我妈病重了，想我。太太开恩，叫我家去走走。'],
      ['宝玉', '你去罢，好生伺候你母亲。几时回来？'],
      ['袭人', '二奶奶说了：我妈若好了就罢，若不中用了，只管住下，打发人来回她，再另打发人给我送铺盖去。'],
      ['宝玉', '这褂子倒眼生。'],
      ['袭人', '太太只给了这灰鼠的，二奶奶嫌太素，穿着也冷，把她那件石青刻丝八团天马皮褂子给我穿了。'],
      ['袭人', '（向晴雯）我不在家，夜里你和麝月两个在屋里上夜。晚上催他早睡，早上催他早起。'],
      ['晴雯', '知道了，姐姐只管去。难道你不在，我们就把他弄丢了不成？'],
      ['袭人', '你那爆炭脾气也收着些。天冷，别冻着自己。'],
      ['宝玉', '外头冷，手炉拿好。'],
    ],
    choice: null,
    video: '雪后黄昏，袭人披着石青天马皮褂、捧着手炉在院门回望；宝玉站在廊下，晴雯在他身后。',
  },
  {
    id: 'NEV-xiren-09',
    owner: 'xiren',
    cast: ['xiren'],
    title: '玉簪一跌两段',
    ref: '第21回 贤袭人娇嗔箴宝玉 俏平儿软语救贾琏',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 87, dayMax: 89, hours: [3, 4], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: ['NEV-xiren-07'] },
    sets: { nf_xiren_hairpin: true },
    summary: '正月里宝玉天不亮就往姊妹处梳洗，袭人前回的箴规全成了耳旁风；她赌气冷了宝玉一天一夜。次日清早宝玉赔话不成，拿起枕边一根玉簪一跌两段起誓，袭人才回转。',
    lines: [
      ['宝玉', '怎么宝姐姐和你说的这么热闹，见我进来就跑了？'],
      ['袭人', '你问我么？我哪里知道你们的原故。只是从今以后别再进这屋子了。横竖有人伏侍你，再别来支使我。我仍旧还伏侍老太太去。'],
      ['宝玉', '我又怎么了？你劝我也罢了，才刚又没见你劝我，一进来你就不理我。'],
      ['袭人', '你心里还不明白，还等我说呢！'],
      ['宝玉', '（次日清早）起来好生睡，看冻着了。你到底怎么了？'],
      ['袭人', '我也不怎么。你睡醒了，你自过那边房里去梳洗，再迟了就赶不上。'],
      ['袭人', '从今咱们两个丢开手，省得鸡声鹅斗，叫别人笑。比不得你，拿着我的话当耳旁风，夜里说了，早起就忘了。'],
      ['宝玉', '（拿起一根玉簪，一跌两段）我再不听你说，就同这个一样。'],
      ['袭人', '（忙拾起簪子）大清早起，这是何苦来！听不听什么要紧，也值得这种样子。'],
      ['宝玉', '你哪里知道我心里急！'],
      ['袭人', '你也知道着急么！可知我心里怎么样？快起来洗脸去罢。'],
    ],
    choice: null,
    video: '清晨窗纸发白，玉簪在宝玉手中断成两截；袭人一怔，慌忙拾起断簪，嗔中带笑。',
  },
];

return NEV_xiren;
})();
// ---- 剧本/nev_mingyan.js ----
const NEV_mingyan = (function(){
// 茗烟（宝玉的小厮）· 补写配角小事件（NEV）— 2026-12-18
// 规格：剧本/规格.md。游戏原有 gev1701（存档/读档）与 GEV1000（第15–30天报省亲喜讯）一字不动，这里只新增。
// 三条都挂在宝玉线上（宝玉是玩家）；第3条的余波落在袭人身上（原著“把花姑娘急疯了”）。
// 茗烟夜里在园门值房歇（作息 maids.js），本文件事件都在白天。原著第24回后多作“焙茗”，本作随游戏一律叫茗烟。
// 2026-12-19 天数均衡二轮：NEV-mingyan-03 窗口 54–56→54–55（让开第56天惜春02同时辰撞车）。

const NEV_mingyan = [
  {
    id: 'NEV-mingyan-01',
    owner: 'mingyan',
    hang: null,            // 宝玉的小厮，挂宝玉（玩家）主线
    cast: ['mingyan'],
    title: '茗烟淘书',
    ref: '第23回 西厢记妙词通戏语 牡丹亭艳曲警芳心',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 12, dayMax: 15, hours: [4, 5], weather: null },
    at: 'yihong', room: '缀锦阁书房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_mingyan_books: true },
    summary: '宝玉进园后静中生烦恼，这也不好那也不好；茗烟想法子替他开心，从书坊里淘来古今小说、外传与传奇角本。宝玉如得珍宝，只拣文理细密的几套带进园去——其中一套《会真记》，便是第16天“共读西厢”园事的由来。',
    lines: [
      ['茗烟', '二爷这几日闷闷的，这也不好，那也不好。小的倒寻了一样新鲜顽意儿，保管二爷没见过。'],
      ['宝玉', '什么东西？'],
      ['茗烟', '（掀开包袱）书坊里买的：古今小说，历朝美人的外传，还有好些传奇角本。'],
      ['宝玉', '哎呀，这可是宝贝！'],
      ['茗烟', '二爷可千万别拿进园去。若叫人知道了，我就吃不了兜着走呢。'],
      ['宝玉', '我只拣那文理细密的几套带进去，放在床顶上，无人时自己看。那粗俗的，都锁在书房柜子里。'],
      ['宝玉', '这一套是什么？《会真记》……'],
      ['茗烟', '那是西厢的本子。二爷看了，好歹别说是小的弄来的。'],
    ],
    choice: null,
    video: '书房窗下，茗烟鬼鬼祟祟掀开蓝布包袱，宝玉眼睛一亮，抽出一套《会真记》揣进袖里。',
  },
  {
    id: 'NEV-mingyan-02',
    owner: 'mingyan',
    hang: null,            // 宝玉的小厮，挂宝玉（玩家）主线
    cast: ['mingyan', 'xuepan'],
    title: '老爷叫你',
    ref: '第26回 蜂腰桥设言传心事 潇湘馆春困发幽情',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 18, dayMax: 21, hours: [7, 8], weather: null },
    at: 'kaochang', room: '含芳阁东跨院（原梨香院）',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_mingyan_tricked: true },
    summary: '茗烟来催“老爷叫你”，宝玉吓得雷打了一般赶出来，转过墙角却是薛蟠拍手大笑——原来薛蟠逼着茗烟诓他出来吃生日酒。茗烟忙跪下赔罪。',
    lines: [
      ['茗烟', '二爷快出来罢，老爷叫你呢！横竖是见去的，到那里就知道了。'],
      ['宝玉', '你可知道叫我是为什么？'],
      ['薛蟠', '（墙角边呵呵大笑）要不说姨夫叫你，你哪里出来的这么快！'],
      ['茗烟', '（忙跪下）爷别怪我。'],
      ['薛蟠', '好兄弟，不要难为了小子，都是我逼他去的。'],
      ['宝玉', '你哄我也罢了，怎么说我父亲呢？我告诉姨娘去，评评这个理，可使得么？'],
      ['薛蟠', '好兄弟，我原为求你快些出来，就忘了忌讳这句话。改日你也哄我，说我的父亲就完了。'],
      ['宝玉', '嗳，嗳，越发该死了。——还跪着做什么！'],
      ['薛蟠', '明儿是我的生日，古董行的程日兴送了这么粗这么长粉脆的鲜藕，这么大的大西瓜，这么长一尾新鲜的鲟鱼。除我之外，惟有你还配吃，所以特请你来。'],
    ],
    choice: null,
    video: '宝玉慌慌张张整着衣冠快步转过墙角，薛蟠跳出来拍手大笑，茗烟扑通跪在一旁缩着脖子。',
  },
  {
    id: 'NEV-mingyan-03',
    owner: 'mingyan',
    hang: null,            // 宝玉的小厮，挂宝玉（玩家）主线
    cast: ['mingyan'],
    title: '撮土为香',
    ref: '第43回 闲取乐偶攒金庆寿 不了情暂撮土为香',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 54, dayMax: 55, hours: [3, 4, 5], weather: null },   // 2026-12-19 天数均衡二轮：54–56→54–55，让开第56天惜春02（辰巳）同时辰撞车
    at: 'miaohui', room: '寺后井台',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_mingyan_rite: true },
    summary: '凤姐生日那天，宝玉一身素服，只带茗烟悄悄出来，到龙头寺后井台上焚香——祭的是投井的金钏（原著在城外水仙庵，本作按规格移到园中龙头寺）。茗烟磕头代祝，说得宝玉撑不住笑了，又劝他早些回去，免得老太太、太太和袭人悬心。',
    lines: [
      ['宝玉', '这里可有卖香的？须得檀、芸、降三样。'],
      ['茗烟', '这三样可难得。我见二爷时常小荷包里有散香，何不找一找。'],
      ['宝玉', '（摸出荷包）竟有两星沉速。——只是不恭些。'],
      ['茗烟', '这院里拣不出一块干净地方儿，那井台儿上如何？'],
      ['茗烟', '（磕头）我茗烟跟二爷这几年，二爷的心事，我没有不知道的，只有今儿这一祭祀没有告诉我，我也不敢问。只是这受祭的阴魂虽不知名姓，想来自然是那人间有一，天上无双，极聪明极俊雅的一位姐姐妹妹了。'],
      ['茗烟', '二爷心事不能出口，让我代祝：若芳魂有感，香魂多情，虽然阴阳间隔，既是知己之间，时常来望候二爷，未尝不可。你在阴间保佑二爷来生也变个女孩儿，和你们一处相伴，再不可又托生这须眉浊物了。'],
      ['宝玉', '（撑不住笑，踢他一下）休胡说，看人听见笑话。'],
      ['茗烟', '我知道今儿咱们里头大排筵宴，热闹非常，二爷为此才躲了出来的。横竖在这里清净一会，也就尽到礼了。只是还有人不放心，二爷须得回去才是：第一老太太、太太也放了心，第二礼也尽了。'],
      ['宝玉', '你的意思我猜着了。这已完了心愿，赶着回去，大家放心，岂不两尽其道。'],
    ],
    choice: null,
    video: '秋晨寺后井台，宝玉素服焚香含泪施礼；茗烟趴在地上念念有词，宝玉忍不住笑着轻踢他一脚。',
  },
];

return NEV_mingyan;
})();
// ---- 剧本/nev_qinkeqing.js ----
const NEV_qinkeqing = (function(){
// 秦可卿 · 补写事件（NEV）— 2026-12-18
// 游戏设定：可卿已故，只在宝玉梦中以“警幻仙子”出现（GEV0106、GEV1102–1111，DREAM 过程在就寝时调用）；
// GEV1112 渺渺真人点破“警幻就是可卿的魂体”；GEV1117 集齐三宝后下凡再续一日之缘（flag33=99）。
// 作息包里她全程 offstage。故本线新增事件全部是“梦境”：地点记在宝玉卧房（怡红院·缀锦阁厢房），
// 每条写 dream:true 和 offstageOk 说明——她不在园中任何地点出现，梦境不占地点（同游戏 GEV1102–1111 的做法）。
// 阶段 flag33 实际按 1、2、3… 递增（GEV1103–1111 都是 flag33+1），作息包 stages 只列了 0/1/2/5/8/99 几个代表值，
// 这里 requires.stage 写实际可能出现的整数。

const NEV_qinkeqing = [
  {
    id: 'NEV-qinkeqing-01',
    owner: 'qinkeqing',
    cast: ['qinkeqing'],
    title: '太虚幻境·薄命司',
    ref: '第5回 游幻境指迷十二钗 饮仙醪曲演红楼梦',
    bridge: true,
    bridgeNote: '原著是宝玉在可卿房中午睡入梦、由警幻引游；游戏里可卿已故，且警幻即可卿魂体（GEV1112），故改为宝玉在自己房中午睡入梦、由警幻（可卿）引游。对白与对联、判词照原著。',
    dream: true,
    offstageOk: '梦境：可卿已故，只在宝玉梦中以警幻身份出现（同 GEV0106/GEV1102），不占园中地点',
    season: ['spring'],
    when: { dayMin: 4, dayMax: 15, hours: [6], weather: null },
    at: 'yihong', room: '缀锦阁厢房（午睡·梦中）',
    requires: { stage: { qinkeqing: [1, 2] }, favor: {}, flags: {}, after: [] },
    sets: { nf_qinkeqing_huanjing: true },
    summary: '宝玉午睡入梦，警幻仙子引他过“太虚幻境”“孽海情天”，到薄命司偷看簿册，刚看到一句判词，仙姑便掩了卷册。',
    lines: [
      ['警幻', '宝玉，随我来。此离吾境不远，试随吾一游否？'],
      ['旁白', '石牌横建，上书“太虚幻境”四个大字，两边一副对联：假作真时真亦假，无为有处有还无。'],
      ['旁白', '转过牌坊，宫门上横书“孽海情天”，又有一联：厚地高天，堪叹古今情不尽；痴男怨女，可怜风月债难偿。'],
      ['宝玉', '原来如此。但不知何为“古今之情”，何为“风月之债”？从今倒要领略领略。'],
      ['宝玉', '敢烦仙姑引我到那各司中游玩游玩，不知可使得？'],
      ['警幻', '此各司中皆贮的是普天之下所有的女子过去未来的簿册，尔凡眼尘躯，未便先知的。'],
      ['宝玉', '好姐姐，只看一眼。'],
      ['警幻', '也罢，就在此司内略随喜随喜罢了。'],
      ['旁白', '匾上是“薄命司”三字，两边对联：春恨秋悲皆自惹，花容月貌为谁妍。宝玉翻开一册，画着一盆茂兰，旁有一位凤冠霞帔的美人。'],
      ['宝玉', '“桃李春风结子完，到头谁似一盆兰”……这说的是谁？'],
      ['警幻', '且随我去游玩奇景，何必在此打这闷葫芦！'],
      ['旁白', '一阵香风过处，宝玉醒来，仍在自己床上，枕边似还留着一缕幽香。'],
    ],
    choice: null,
    video: '云雾里的石牌坊，仙子回眸一笑，素手掩上卷册。',
  },

  {
    id: 'NEV-qinkeqing-02',
    owner: 'qinkeqing',
    cast: ['qinkeqing'],
    title: '梦演红楼梦曲',
    ref: '第5回 游幻境指迷十二钗 饮仙醪曲演红楼梦',
    bridge: true,
    bridgeNote: '原著是同一场午梦里接着听曲；本作拆成另一夜的梦，便于分次触发。警幻收尾一句“花非花，雾非雾”借游戏 GEV1103 警幻原话呼应。',
    dream: true,
    offstageOk: '梦境：可卿只在宝玉梦中出现，不占园中地点',
    season: ['spring'],
    when: { dayMin: 14, dayMax: 23, hours: [0, 1], weather: null },
    at: 'yihong', room: '缀锦阁厢房（夜·梦中）',
    requires: { stage: { qinkeqing: [1, 2, 3, 4, 5] }, favor: {}, flags: { nf_qinkeqing_huanjing: true }, after: ['NEV-qinkeqing-01'] },
    sets: { nf_qinkeqing_hongloumengqu: true },
    summary: '警幻令舞女演《红楼梦》仙曲，宝玉听到“白茫茫大地真干净”只觉无趣、告醉求卧，警幻叹他“痴儿竟尚未悟”。',
    lines: [
      ['警幻', '上回你只看了簿册，尚未觉悟。今夜请你听一套新填的《红楼梦》仙曲十二支。'],
      ['警幻', '此曲不比尘世中所填传奇之曲，必有生旦净末之则。此或咏叹一人，或感怀一事，若非个中人，不知其中之妙。'],
      ['旁白', '舞女们轻敲檀板，款按银筝，歌道：开辟鸿蒙，谁为情种？都只为风月情浓……'],
      ['宝玉', '这词句好生缠绵，只是听不大懂。'],
      ['旁白', '一支一支唱下去，唱到收尾：好一似食尽鸟投林，落了片白茫茫大地真干净。'],
      ['宝玉', '好姐姐，叫她们别唱了罢，我有些醉了。'],
      ['警幻', '痴儿竟尚未悟！'],
      ['宝玉', '姐姐别恼。曲子我记不全，只记得姐姐的声音。'],
      ['警幻', '罢了。花非花，雾非雾，记住这一句便是了。'],
      ['旁白', '檀板声渐渐远了，宝玉翻了个身，又沉沉睡去。'],
    ],
    choice: null,
    video: '烛影里舞女执檀板，宝玉支颐欲睡，仙子在纱帘后轻叹。',
  },

  {
    id: 'NEV-qinkeqing-03',
    owner: 'qinkeqing',
    cast: ['qinkeqing'],
    title: '梦回那年九月',
    ref: '第11回 庆寿辰宁府排家宴 见熙凤贾瑞起淫心（探可卿病）',
    bridge: true,
    bridgeNote: '原著是宝玉随凤姐探病，可卿的话是对凤姐说的，“忒婆婆妈妈的了”也是凤姐说宝玉；本作改为宝玉梦中重回那一日，可卿对宝玉说原话，末两句为补写的梦中告别。',
    dream: true,
    offstageOk: '梦境：宝玉梦见生前的可卿，她本人不在园中',
    season: ['autumn'],
    when: { dayMin: 46, dayMax: 57, hours: [0, 1], weather: null },
    at: 'yihong', room: '缀锦阁厢房（夜·梦中）',
    requires: { stage: { qinkeqing: [2, 3, 4, 5, 6, 7, 8] }, favor: {}, flags: {}, after: ['NEV-qinkeqing-01'] },
    sets: { nf_qinkeqing_tanbing: true },
    summary: '秋夜里宝玉梦回东府，可卿病中拉着他说“未必熬得过年去”；他望着《海棠春睡图》落泪，梦里的可卿却笑着问他“这里是哪里”。',
    lines: [
      ['旁白', '梦里又回到那年九月，东府里黄花满地，白柳横坡。可卿倚在榻上，比先前瘦了许多。'],
      ['宝玉', '可卿姐姐，怎么几日不见，就瘦得这么着了！'],
      ['可卿', '这都是我没福。这样人家，公公婆婆当自己的女孩儿似的待；就是一家子的长辈同辈之中，也从无不疼我的。'],
      ['可卿', '这如今得了这个病，把我那要强的心一分也没了。我自想着，未必熬得过年去呢。'],
      ['旁白', '宝玉正眼瞅着那《海棠春睡图》，并秦太虚写的“嫩寒锁梦因春冷，芳气笼人是酒香”的对联，如万箭攒心，眼泪不知不觉就流下来了。'],
      ['可卿', '宝叔，你忒婆婆妈妈的了。'],
      ['可卿', '任凭神仙也罢，治得病治不得命。'],
      ['宝玉', '姐姐别说这话！你如今……如今不是好好的在这里么？'],
      ['可卿', '是呀，在这里。只是这里是哪里，你可想过？'],
      ['宝玉', '……'],
      ['可卿', '醒来别哭。往后黄花开时，替我多看两眼就是了。'],
    ],
    choice: null,
    video: '秋光里的病榻，可卿含笑伸手，宝玉身后墙上的《海棠春睡图》慢慢模糊成雾。',
  },

  {
    id: 'NEV-qinkeqing-04',
    owner: 'qinkeqing',
    cast: ['qinkeqing'],
    title: '托梦·盛筵必散',
    ref: '第13回 秦可卿死封龙禁尉 王熙凤协理宁国府',
    bridge: true,
    bridgeNote: '原著可卿托梦的对象是凤姐；游戏里可卿只入宝玉之梦，故改托宝玉，称呼“婶子”改“宝叔”，其余语句用原著（祖茔一节从略，只留家塾一句）。',
    dream: true,
    offstageOk: '梦境：可卿托梦，不占园中地点',
    season: ['winter'],
    when: { dayMin: 69, dayMax: 75, hours: [0, 1, 2], weather: null },
    at: 'yihong', room: '缀锦阁厢房（夜·梦中）',
    requires: { stage: { qinkeqing: [2, 3, 4, 5, 6, 7, 8] }, favor: {}, flags: {}, after: ['NEV-qinkeqing-03'] },
    sets: { nf_qinkeqing_tuomeng: true },
    summary: '初冬夜里可卿来辞行，告诉宝玉“月满则亏，水满则溢”“盛筵必散”，临别赠他“三春过后诸芳尽，各自须寻各自门”。云板四响，宝玉惊醒。',
    lines: [
      ['可卿', '宝叔好睡！我今日回去，你也不送我一程。因素日相好，舍不得你，故来别你一别。'],
      ['宝玉', '姐姐要往哪里去？'],
      ['可卿', '常言“月满则亏，水满则溢”，又道是“登高必跌重”。如今我们家赫赫扬扬，已将百载，一日倘或乐极悲生，若应了那句“树倒猢狲散”的俗语，岂不虚称了一世的诗书旧族了！'],
      ['宝玉', '这话虑的极是，但有何法可以永保无虞？'],
      ['可卿', '痴儿。否极泰来，荣辱自古周而复始，岂人力能可保常的。但如今能于荣时筹划下将来衰时的世业，亦可谓常保永全了。'],
      ['可卿', '家塾虽立，无一定的供给。便败落下来，子孙回家读书务农，也有个退步。'],
      ['可卿', '眼见又有一件非常喜事，真是烈火烹油，鲜花着锦之盛。要知道，也不过是瞬间的繁华，一时的欢乐，万不可忘了那“盛筵必散”的俗语。'],
      ['宝玉', '什么喜事？'],
      ['可卿', '天机不可泄漏。只是我与你好了一场，临别赠你两句话，须要记着：三春过后诸芳尽，各自须寻各自门。'],
      ['旁白', '只听远处云板连叩四下，宝玉一惊而醒，窗外已落了薄薄一层雪。'],
    ],
    choice: {
      prompt: '醒来之后，你想……',
      options: [
        { text: '把那两句话写下来，压在砚台底下', sets: { nf_qinkeqing_jiyu: 1 } },
        { text: '只当是一场梦，翻身再睡', sets: { nf_qinkeqing_jiyu: 2 } },
      ],
    },
    video: '雪夜窗纸透进微光，可卿立在床前含笑辞别；云板四响，宝玉惊坐而起。',
  },

  {
    id: 'NEV-qinkeqing-05',
    owner: 'qinkeqing',
    cast: ['qinkeqing'],
    title: '梦问兼美',
    ref: '第5回 游幻境指迷十二钗 饮仙醪曲演红楼梦（“吾妹一人，乳名兼美字可卿”）',
    bridge: true,
    bridgeNote: '游戏里警幻即可卿要到 GEV1112 由渺渺真人点破，且此后宝玉再没在梦里与她对质；本作补一场梦中相认，但不依赖 GEV1112（那条要三项学识合计过1200、梦满七次，模拟里几乎走不到）：入梦多次之后宝玉自己起了疑，梦里问她。不提寻宝三物，不点破谜底。警幻的话取原著第5回“乳名兼美字可卿”“留意于孔孟之间”“迷津”诸语，相认的问答为补写。（2026-12-18 整合改）',
    dream: true,
    offstageOk: '梦境：警幻（可卿）入梦，不占园中地点',
    season: ['winter'],
    when: { dayMin: 76, dayMax: 88, hours: [0, 1], weather: null },
    at: 'yihong', room: '缀锦阁厢房（夜·梦中）',
    requires: { stage: { qinkeqing: [5, 6, 7, 8, 9, 10] }, favor: {}, flags: {}, after: ['NEV-qinkeqing-01'] },
    sets: { nf_qinkeqing_jianmei: true },
    summary: '入梦多次之后，宝玉在梦里问警幻是不是可卿；她笑说初见时就告诉过他“乳名兼美，字可卿”，又把当日没说完的“迷津”之戒说给他听。',
    lines: [
      ['警幻', '宝玉……宝玉……'],
      ['宝玉', '仙子姐姐！我梦里见你这几回，越看越像可卿姐姐——你可就是她？'],
      ['警幻', '你头一回到太虚幻境，我便说过：吾妹一人，乳名兼美，字可卿。你那时只顾看花，竟不曾听真。'],
      ['宝玉', '原来是这样。那我叫你仙子，还是叫你姐姐？'],
      ['警幻', '梦里头，叫什么都使得。'],
      ['宝玉', '姐姐，我往后还见得着你么？'],
      ['警幻', '见得着见不着，都是缘法，不必强求。倒是有句话，当日不曾说完。'],
      ['警幻', '而今后万万解释，改悟前情，留意于孔孟之间，委身于经济之道。'],
      ['宝玉', '姐姐也劝我读书？'],
      ['警幻', '不是劝你。前头是迷津，深有万丈，中无舟楫可通，但遇有缘者渡之。你若堕落其中，便深负我从前谆谆警戒之语了。'],
      ['宝玉', '可卿姐姐——'],
      ['旁白', '一句没喊完，宝玉已醒了。窗外天色未明，掌心里攥得发热，摊开来，却什么也没有。'],
    ],
    choice: null,
    video: '雾中仙子转身，面容渐渐与可卿重合；宝玉醒来，摊开空空的手心，怔怔出神。',
  },
];

return NEV_qinkeqing;
})();
// ---- 剧本/nev_liwan.js ----
const NEV_liwan = (function(){
// 李纨 · 补写事件（NEV）— 2026-12-18
// 游戏原线（GEV0601–0613，阶段 flag11、好感 flag94）只围着“帮她教贾兰”转；本线补她自己的身世、
// 守寡的心事、诗社东道和送考，全部取原著第4、5、17、39、49、119回。
// 已有园事（宝钗生日12、饯花22、寿宴42、海棠社50、赏芦66、芦雪庵联句与灯谜74、元宵86）不重复，第49回一条作芦雪庵（74）的前置。

const NEV_liwan = [
  {
    id: 'NEV-liwan-01',
    owner: 'liwan',
    cast: ['liwan'],
    title: '一畦春韭绿',
    ref: '第17回 大观园试才题对额 荣国府归省庆元宵（题“稻香村”）；第18回《杏帘在望》',
    bridge: true,
    bridgeNote: '原著宝玉随贾政游园时题稻香村、作《杏帘在望》，李纨入住在第23回，两人并无这番对话；本作补宝玉向新住进来的李纨说起题名来由，宝玉的话、诗句用原著，李纨的话依第4回“唯知侍亲养子”的性子补写。按游戏元春第31天才回府，这里不提元妃改名。',
    season: ['spring'],
    when: { dayMin: 3, dayMax: 5, hours: [3, 4, 5], weather: null },
    at: 'daoxiang', room: '院中（篱笆边）',
    requires: { stage: { liwan: [0, 1, 2] }, favor: {}, flags: {}, after: [] },
    sets: { nf_liwan_xinglian: true },
    summary: '宝玉来稻香村，李纨问起“稻香村”的名字。宝玉说起当日在老爷面前嫌这里“人力穿凿”，又把《杏帘在望》念给她听，李纨说要在篱下也种一畦春韭。',
    lines: [
      ['李纨', '宝二叔来了。我正想问你：这“稻香村”三个字，听说是你起的？'],
      ['宝玉', '是我胡诌的。旧诗有云“红杏梢头挂酒旗”，我先说用“杏帘在望”四字；又有古人诗云“柴门临水稻花香”，何不就用“稻香村”的妙？'],
      ['李纨', '好个“稻花香”。'],
      ['宝玉', '嫂子不知道，那日我还当着老爷说这里不好呢，挨了一顿骂。'],
      ['李纨', '这是为什么？'],
      ['宝玉', '此处置一田庄，分明见得人力穿凿扭捏而成。远无邻村，近不负郭……古人云“天然图画”四字，正畏非其地而强为其地。'],
      ['李纨', '这话也有理。只是我住着，倒觉得正合适：纸窗木榻，富贵气象一洗皆尽。'],
      ['宝玉', '嫂子不嫌冷清？'],
      ['李纨', '冷清些好。我只教兰儿念书，纺纺线，别的一概无见无闻。'],
      ['宝玉', '那我把那首《杏帘在望》念给嫂子听：杏帘招客饮，在望有山庄。菱荇鹅儿水，桑榆燕子梁。一畦春韭绿，十里稻花香。盛世无饥馁，何须耕织忙。'],
      ['李纨', '“一畦春韭绿”——明儿我叫人在篱笆底下也种上一畦。'],
    ],
    choice: null,
    video: '青篱茅舍，杏帘随风，李纨倚着篱笆含笑听诗。',
  },

  {
    id: 'NEV-liwan-02',
    owner: 'liwan',
    cast: ['liwan'],
    title: '课子灯下',
    ref: '第4回 薄命女偏逢薄命郎 葫芦僧乱判葫芦案（李纨身世）；第5回《晚韶华》',
    bridge: true,
    bridgeNote: '第4回是叙述文字，本作化为李纨自述；《晚韶华》是太虚幻境里的曲子，由宝玉说是“梦里听来的”，与可卿线 NEV-qinkeqing-02 呼应（不设前置，未触发也说得通）。',
    season: ['summer'],
    when: { dayMin: 28, dayMax: 44, hours: [9], weather: null },
    at: 'daoxiang', room: '大厅（灯下）',
    requires: { stage: { liwan: [3, 4, 5, 10] }, favor: {}, flags: {}, after: [] },
    sets: { nf_liwan_kezi: true },
    summary: '黄昏的稻香村，贾兰描红，李纨做针线，说起父亲“女子无才便有德”只叫她念《女四书》《列女传》。宝玉提起梦里听来的一句“镜里恩情，更那堪梦里功名”，她手里的针停了一停。',
    lines: [
      ['旁白', '黄昏时分，稻香村里点了灯。贾兰伏在案上描红，李纨在一旁做针线。'],
      ['宝玉', '嫂子，兰儿这几个字写得比我还端正。'],
      ['李纨', '他哪里比得上二叔。只是我们娘儿俩没有别的指望，不逼他些，将来靠什么。'],
      ['宝玉', '听说嫂子娘家是读书人家？'],
      ['李纨', '我父亲做过国子监祭酒，族中男女无有不诵诗读书的。偏到我，父亲说“女子无才便有德”，只叫我念了《女四书》《列女传》《贤媛集》，认得几个字，记得前朝几个贤女便罢了，却只以纺绩井臼为要。'],
      ['宝玉', '怪不得嫂子名唤“宫裁”。'],
      ['李纨', '你倒知道。'],
      ['宝玉', '我前些日子做了个梦，梦里有人唱：“镜里恩情，更那堪梦里功名；那美韶华去之何迅……”醒来倒想起嫂子来。'],
      ['李纨', '（手里的针停了一停）梦里的话，二叔也当真。'],
      ['李纨', '我这一辈子，只图兰儿念出书来，别的都是虚的。'],
    ],
    choice: {
      prompt: '你想对李纨说……',
      options: [
        { text: '“嫂子守着兰儿，比那些虚名强十倍。”', sets: { nf_liwan_xinjie: 1 } },
        { text: '“嫂子也该替自己想想，别太苦着了。”', sets: { nf_liwan_xinjie: 2 } },
      ],
    },
    video: '一盏油灯，母子二人的影子投在纸窗上；李纨抬眼，针尖停在半空。',
  },

  {
    id: 'NEV-liwan-03',
    owner: 'liwan',
    cast: ['liwan', 'suyun'],
    title: '螃蟹宴后忆珠大哥',
    ref: '第39回 村姥姥是信口开合 情哥哥偏寻根究底（螃蟹宴上李纨论平儿、鸳鸯、袭人）',
    bridge: true,
    bridgeNote: '原著是在藕香榭螃蟹宴上当着平儿、宝钗、探春等人说的；本作只留李纨主仆与宝玉，平儿等人只在话里提到（同席的交叉戏留整合阶段）。素云代原著“众人”劝一句；宝玉末一句为补写。',
    season: ['autumn'],
    when: { dayMin: 51, dayMax: 54, hours: [6, 7], weather: null },
    at: 'ouxiang', room: '藕香榭亭中（宴散之后）',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_liwan_yizhu: true },
    summary: '螃蟹宴散，李纨还坐在亭里，望着平儿去的方向说“可惜这么个好体面模样儿，命却平常”，又说起珠大哥在时屋里的两个人，“若有一个守得住，我倒有个膀臂”，说着滴下泪来。',
    lines: [
      ['李纨', '（望着平儿去的方向）可惜这么个好体面模样儿，命却平常，只落得屋里使唤。不知道的人，谁不拿她当作奶奶太太看。'],
      ['宝玉', '平儿姐姐是百个里头挑不出一个来的。'],
      ['李纨', '大小都有个天理。比如老太太屋里，要没那个鸳鸯如何使得。'],
      ['李纨', '（指着宝玉）你这一个小爷屋里要不是袭人，你们度量到个什么田地！凤丫头就是楚霸王，也得这两只膀子好举千斤鼎。'],
      ['宝玉', '嫂子屋里不也有素云她们？'],
      ['李纨', '想当初你珠大哥在日，何曾也没两个人。你们看我还是那容不下人的？天天只见她两个不自在。'],
      ['李纨', '所以你珠大哥一没了，趁年轻我都打发了。若有一个守得住，我倒有个膀臂。'],
      ['旁白', '说着滴下泪来。'],
      ['素云', '奶奶，又何必伤心，不如散了倒好。'],
      ['宝玉', '嫂子，螃蟹寒凉，我叫人烫一壶热酒来。'],
      ['李纨', '罢了，你有这份心就好。兰儿还等我回去呢。'],
    ],
    choice: null,
    video: '残席上一盘蟹壳，秋水映着亭子，李纨低头拭泪，素云轻轻替她披上斗篷。',
  },

  {
    id: 'NEV-liwan-04',
    owner: 'liwan',
    cast: ['liwan', 'suyun'],
    title: '趁雪凑社',
    ref: '第49回 琉璃世界白雪红梅 脂粉香娃割腥啖膻',
    bridge: true,
    bridgeNote: '原著众姊妹都聚在稻香村，李纨当众出主意；本作只留宝玉与李纨主仆，其余人只在话里提到（同场交叉留整合阶段）。末两句为补写，预告第50回罚宝玉乞红梅（园事第74天）。',
    season: ['winter'],
    when: { dayMin: 72, dayMax: 73, hours: [8, 9], weather: null },
    at: 'daoxiang', room: '大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_liwan_xueshe: true },
    summary: '下雪了，李纨打发人各处去请，要趁雪凑个社、替新来的妹妹们接风；她已叫人去芦雪庵笼地炕，“咱们大家拥炉作诗”，题目却卖关子不说。',
    lines: [
      ['素云', '宝二爷来了。奶奶正打发人各处去请姑娘们呢。'],
      ['李纨', '宝玉来得正好。我的主意：想来昨儿的正日已过了，再等正日又太远，可巧又下雪，不如大家凑个社，又替新来的妹妹们接风，又可以作诗。你意思怎么样？'],
      ['宝玉', '这话很是。只是今日晚了，若到明儿，晴了又无趣。'],
      ['李纨', '这雪未必晴，纵晴了，这一夜下的也够赏了。'],
      ['李纨', '我这里虽好，又不如芦雪庵好。我已经打发人笼地炕去了，咱们大家拥炉作诗。'],
      ['宝玉', '老太太那里可要回？'],
      ['李纨', '老太太想来未必高兴，况且咱们小顽意儿，单给凤丫头个信儿就是了。你们每人一两银子就够了，送到我这里来。'],
      ['宝玉', '题目呢？限什么韵？'],
      ['李纨', '我心里自己定了，等到了明日临期，横竖知道。'],
      ['宝玉', '嫂子又卖关子。'],
      ['李纨', '你今晚好生睡，明儿别又落了第，罚你去讨梅花。'],
    ],
    choice: null,
    video: '窗外大雪，稻香村里炭盆正旺，李纨披着青哆罗呢褂子笑着点人头。',
  },

  {
    id: 'NEV-liwan-05',
    owner: 'liwan',
    cast: ['liwan', 'jialan'],
    title: '凤冠霞帔',
    ref: '第119回 中乡魁宝玉却尘缘 沐皇恩贾家延世泽（高鹗续）',
    bridge: true,
    bridgeNote: '原著是赴考当日在王夫人处，宝玉与贾兰同场；游戏结局只有宝玉第91天一人赴考（ENDING who:[baoyu]），本作挪到前一两天在稻香村辞行，“爷儿两个都是必中的”改为宝玉一人，贾兰一句为补写。',
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [3, 4, 5], weather: null },
    at: 'daoxiang', room: '大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_liwan_songkao: true },
    summary: '宝玉临考前来稻香村辞行，作揖说“日后兰哥还有大出息，大嫂子还要带凤冠穿霞帔呢”。李纨笑说“但愿应了叔叔的话，也不枉——”，话到嘴边又咽住了。',
    lines: [
      ['李纨', '宝兄弟，听说后儿一早就要下场了？'],
      ['宝玉', '是。今儿特来给嫂子辞行。'],
      ['李纨', '这是大喜的事。宝兄弟近来很知好歹，又肯用功，只要进去好好的作文章，早早的回来，写出来请咱们的世交老先生们看了，等着报喜就完了。'],
      ['贾兰', '二叔，等我大了，也跟你一样下场去！'],
      ['宝玉', '（作了个揖）嫂子放心，我是必中的。日后兰哥还有大出息，大嫂子还要带凤冠穿霞帔呢。'],
      ['李纨', '但愿应了叔叔的话，也不枉——'],
      ['旁白', '说到这里，李纨连忙咽住了，只把针线笸箩往怀里拢了拢。'],
      ['宝玉', '只要有了个好儿子能够接续祖基，就是大哥哥不能见，也算他的后事完了。'],
      ['李纨', '（点点头）天气不早了，你回去歇着罢，考篮我叫素云再替你检点一遍。'],
    ],
    choice: null,
    video: '冬日清晨的稻香村，宝玉深深一揖，李纨含泪带笑，贾兰扯着母亲的衣角。',
  },
];

return NEV_liwan;
})();
// ---- 剧本/nev_jialan.js ----
const NEV_jialan = (function(){
// 贾兰 · 配角小弧线（挂李纨线）— 2026-12-18
// 游戏里贾兰是李纨线的“顽皮孩子”（GEV0601–0611）；本弧线补原著里他“省事”“好强”“少年能诗”的三面：
// 第9回闹学堂、第26回演习骑射、第78回《姽婳词》。cast 都含李纨。
// 学塾按作息包已映射到园中试院（kaochang），贾兰逢 day mod 4=2 上学（others.js jialan 例外）。

const NEV_jialan = [
  {
    id: 'NEV-jialan-01',
    owner: 'jialan',
    hang: 'liwan',
    cast: ['jialan', 'liwan', 'qinzhong'],
    title: '好兄弟，不与咱们相干',
    ref: '第9回 恋风流情友入家塾 起嫌疑顽童闹学堂',
    bridge: true,
    bridgeNote: '原著家塾在府外、闹学后李纨并未到场；本作家塾按作息包映射到园中试院，散学时李纨来接（与游戏 GEV0612 李纨送贾兰上学一致），李纨与贾兰末三句为补写。金荣、贾菌、茗烟只在旁白与台词中出现。',
    season: ['spring'],
    when: { dayMin: 5, dayMax: 20, hours: [3, 4], weather: null, dayMod: [4, 2] },
    at: 'kaochang', room: '家塾学堂',
    requires: { stage: { liwan: [1, 2, 3] }, favor: {}, flags: {}, after: [] },
    sets: { nf_jialan_naoxue: true },
    summary: '家塾里金荣一伙起哄，一方砚瓦飞来砸在贾兰、贾菌桌上。贾菌要打回去，贾兰按住砚台劝“好兄弟，不与咱们相干”。散学时李纨来接，宝玉夸满屋子就数兰儿明白。',
    lines: [
      ['旁白', '家塾里先生不在，金荣带着几个人起哄，屋里乱成一团。忽然一方砚瓦飞来，正落在贾兰、贾菌的桌上，溅了一书黑水。'],
      ['贾菌', '好囚攮的们，这不都动了手了么！'],
      ['贾兰', '好兄弟，不与咱们相干。'],
      ['旁白', '贾菌哪里忍得住，抱起书匣子抡了过去，终是身小力薄，刚到宝玉、秦钟桌上就落了下来，把宝玉的一碗茶也砸得碗碎茶流。'],
      ['秦钟', '哎哟——宝兄，你的茶！'],
      ['宝玉', '兰儿，你倒比我们都省事。'],
      ['贾兰', '我娘说，进了学堂只管念书，别的不与咱们相干。'],
      ['旁白', '外边李贵等几个大仆人听见里边闹，忙都进来一齐喝住，众人这才散了。'],
      ['李纨', '（在门口）兰儿，可伤着没有？'],
      ['贾兰', '娘，我没事，是贾菌兄弟的砚水壶碎了。'],
      ['李纨', '宝二叔，叫你见笑了。这孩子胆小，只会躲。'],
      ['宝玉', '嫂子别这么说，满屋子就数兰儿明白。'],
    ],
    choice: null,
    video: '飞来的砚台溅起墨花，小小的贾兰两手按住砚台，一脸正经。',
  },

  {
    id: 'NEV-jialan-02',
    owner: 'jialan',
    hang: 'liwan',
    cast: ['jialan', 'liwan'],
    title: '演习骑射',
    ref: '第26回 蜂腰桥设言传心事 潇湘馆春困发幽情',
    bridge: true,
    bridgeNote: '原著只有宝玉与贾兰几句对话；李纨远远叫他回去、贾兰求宝玉别告诉他娘及末句为补写，用以挂在李纨线上。',
    season: ['spring'],
    when: { dayMin: 18, dayMax: 23, hours: [6], weather: 'clear' },
    at: 'qinfangting', room: '沁芳溪边山坡',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_jialan_qishe: true },
    summary: '宝玉在沁芳溪边看金鱼，两只小鹿箭也似的跑来，贾兰拿着小弓追下山坡，说“这会子不念书，闲着作什么？所以演习演习骑射”。李纨远远叫他回去写字。',
    lines: [
      ['旁白', '宝玉顺着沁芳溪看了一回金鱼，只见那边山坡上两只小鹿箭也似的跑来。'],
      ['旁白', '贾兰在后面拿着一张小弓追了下来，一见宝玉在前面，便站住了。'],
      ['贾兰', '二叔叔在家里呢，我只当出门去了。'],
      ['宝玉', '你又淘气了。好好的射它作什么？'],
      ['贾兰', '这会子不念书，闲着作什么？所以演习演习骑射。'],
      ['宝玉', '把牙栽了，那时才不演呢。'],
      ['贾兰', '二叔叔，你可别告诉我娘。'],
      ['李纨', '（远远地）兰儿——该回去写字了！'],
      ['贾兰', '来了！二叔叔，我明儿射一只雀儿给你看。'],
      ['宝玉', '射什么都使得，可别射那鹿。'],
    ],
    choice: {
      prompt: '贾兰求你别告诉他娘：',
      options: [
        { text: '替他瞒下', sets: { nf_jialan_mansan: 1 } },
        { text: '叫他自己去跟嫂子说', sets: { nf_jialan_mansan: 2 } },
      ],
    },
    video: '晚春山坡，小鹿窜过溪边，背小弓的孩子刹住脚，冲宝玉吐舌头。',
  },

  {
    id: 'NEV-jialan-03',
    owner: 'jialan',
    hang: 'liwan',
    cast: ['jialan', 'liwan', 'jiazheng'],
    title: '姽婳词',
    ref: '第78回 老学士闲征姽婳词 痴公子杜撰芙蓉诔',
    bridge: true,
    bridgeNote: '原著贾政在自己书房召三人作诗（荣府书房本作已并入凸碧山庄嘉荫堂）；散后李纨问贾兰、宝玉称赞的三句为补写。贾环与众幕宾只在旁白出现。',
    season: ['autumn'],
    when: { dayMin: 62, dayMax: 68, hours: [9], weather: null },
    at: 'tubi', room: '嘉荫堂（贾政处）',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_jialan_guihua: true },
    summary: '贾政命宝玉、贾环、贾兰各作《姽婳词》，贾兰头一个交卷：“姽婳将军林四娘，玉为肌骨铁为肠。”贾政只说“稚子口角，也还难为他”。散后李纨说，老爷这一句，比别人说十句还难得。',
    lines: [
      ['贾政', '今日的题目是《姽婳词》，咏那恒王的姽婳将军林四娘。你们三个各吊一首，谁先成者赏，佳者额外加赏。'],
      ['旁白', '贾环、贾兰低头思索，一时贾兰先有了，录出呈上。'],
      ['贾兰', '姽婳将军林四娘，玉为肌骨铁为肠。捐躯自报恒王后，此日青州土亦香。'],
      ['旁白', '众幕宾看了，都大赞：“小哥儿十三岁的人就如此，可知家学渊源，真不诬矣。”'],
      ['贾政', '稚子口角，也还难为他。'],
      ['贾政', '宝玉，你怎么样？'],
      ['宝玉', '这个题目似不称近体，须得古体，或歌或行，长篇一首，方能恳切。'],
      ['旁白', '散后，嘉荫堂外。'],
      ['李纨', '兰儿，听说老爷夸你了？'],
      ['贾兰', '老爷只说“也还难为他”。'],
      ['李纨', '（替他理了理衣领）老爷说这一句，比别人说十句还难得。'],
      ['宝玉', '嫂子，兰儿这首比我的干净利落。'],
    ],
    choice: null,
    video: '秋日厅堂，少年贾兰站得笔直朗声念诗；门外李纨悄悄抿嘴笑。',
  },
];

return NEV_jialan;
})();
// ---- 剧本/nev_yuanchun.js ----
const NEV_yuanchun = (function(){
// 贾元春 · 补写事件（NEV）— 2026-12-18
// 游戏设定：第31天回府（GEV1001），住天仙宝境（=省亲别墅 xingqin）；第61天起“今天要回去了”（GEV1008），之后不在场。
// 白天午–申（6–8）常被各家邀去，作息记“不在场”（GEV10021）——本线事件都避开这三个时辰。
// 原著省亲（第18回）只一夜，游戏把它摊成30天；本线把第18回里的姐弟情、游园题匾、试才、点戏、回銮叮嘱拆成五场，
// 季节随游戏（夏、秋），不按原著元宵。
// 阶段 flag19：2 回府、3/4 讲宫中事、5 督读书、11/21 撞见秦钟、22 姐弟谈心、98/99 已回去。
// 阶段 11（宝玉撞见后决裂，GEV1008 她不辞而别）时温情戏不触发，故 02 以后 requires 不含 11。

const PRESENT = [2, 3, 4, 5, 21, 22];

const NEV_yuanchun = [
  {
    id: 'NEV-yuanchun-01',
    owner: 'yuanchun',
    cast: ['yuanchun'],
    title: '比先竟长了好些',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻',
    bridge: true,
    bridgeNote: '原著在省亲当夜大观楼正殿、众人皆在；游戏元春第31天回府住天仙宝境，本作挪到回府后头几天晚上在大厅单独叙话。“比先竟长了好些”“不得见人的去处”“田舍之家”诸语用原著（后两句原对贾母、贾政说）；“手引口传”一事原为叙述，化为对话。',
    season: ['summer'],
    when: { dayMin: 32, dayMax: 34, hours: [9, 10], weather: null },
    at: 'xingqin', room: '天仙宝境大厅',
    requires: { stage: { yuanchun: [2, 3] }, favor: {}, flags: {}, after: [] },
    sets: { nf_yuanchun_xujiu: true },
    summary: '回府后头一个清静的晚上，元春把宝玉揽在怀里，抚着他的头说“比先竟长了好些”，一语未终泪如雨下；又说宫里是“不得见人的去处”，田舍之家倒能聚天伦之乐。',
    lines: [
      ['元春', '宝玉，过来，到姐姐跟前来。'],
      ['旁白', '元春携手拦于怀内，又抚其头颈笑道——'],
      ['元春', '比先竟长了好些……'],
      ['旁白', '一语未终，泪如雨下。'],
      ['宝玉', '姐姐别哭，好容易回来一趟。'],
      ['元春', '当日既送我到那不得见人的去处，好容易今日回家娘儿们一会，不说说笑笑，反倒哭起来。一会子我去了，又不知多早晚才来！'],
      ['宝玉', '姐姐还记得么，我三四岁时，姐姐手把手教我认字。'],
      ['元春', '怎么不记得。我手引口传，教了你几本书、数千字在肚里，名分上是姊弟，倒像母子一般。'],
      ['元春', '田舍之家，虽齑盐布帛，终能聚天伦之乐；今虽富贵已极，骨肉各方，然终无意趣！'],
      ['宝玉', '那姐姐就多住些日子。'],
      ['元春', '（拭泪笑道）听说园中亭台都是你题的？果进益了。明儿你领我各处走走。'],
    ],
    choice: null,
    video: '宫装的元春把宝玉揽在怀里，抚着他的头发，灯下泪光一闪。',
  },

  {
    id: 'NEV-yuanchun-02',
    owner: 'yuanchun',
    cast: ['yuanchun'],
    title: '“花溆”二字便妥',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻（舟入蓼汀花溆）；第17回 题“蓼汀花溆”；第23回 元妃命姊妹入园',
    bridge: true,
    bridgeNote: '原著元妃是元宵夜乘舟见匾、太监飞传改字；本作改为白天宝玉陪她泛舟，宝玉当面说当日题名缘故（第17回原话）。“以后不可太奢”为第18回原话；末句化用第23回元妃命宝玉与姊妹入园居住之意。',
    season: ['summer'],
    when: { dayMin: 37, dayMax: 43, hours: [3, 4], weather: 'clear' },
    at: 'liaoting', room: '石港舟中',
    requires: { stage: { yuanchun: PRESENT }, favor: {}, flags: {}, after: ['NEV-yuanchun-01'] },
    sets: { nf_yuanchun_fanzhou: true },
    summary: '宝玉陪元春泛舟入石港，匾上“蓼汀花溆”四字。元春笑说“‘花溆’二字便妥，何必‘蓼汀’”，又叹园子修得太奢，嘱咐以后让姊妹们住着。',
    lines: [
      ['旁白', '清流一带，势如游龙。小舟入一石港，港上一面匾，明现着“蓼汀花溆”四字。'],
      ['元春', '这四个字也是你题的？'],
      ['宝玉', '是。那日随老爷进园，众清客说用“武陵源”“秦人旧舍”。我说“秦人旧舍”说避乱之意，如何使得？莫若“蓼汀花溆”。'],
      ['元春', '（笑）“花溆”二字便妥，何必“蓼汀”？'],
      ['宝玉', '姐姐，“蓼汀”是说岸上的蓼花……'],
      ['元春', '一处处铺陈不一，一桩桩点缀新奇。宝玉，以后不可太奢，此皆过分之极。'],
      ['宝玉', '都是为迎姐姐回来才修的。'],
      ['元春', '我知道。所以心里才不安。'],
      ['旁白', '舟过花溆，水上落花愈多，其水愈清。'],
      ['元春', '这园子空着可惜。以后让你和姊妹们住着，倒不辜负了。'],
    ],
    choice: {
      prompt: '元春要删去“蓼汀”二字：',
      options: [
        { text: '“姐姐说的是，‘花溆’更清爽。”', sets: { nf_yuanchun_huaxu: 1 } },
        { text: '“蓼花秋天开得最好，姐姐留到秋天再看一回？”', sets: { nf_yuanchun_huaxu: 2 } },
      ],
    },
    video: '小舟穿过垂柳石港，元春掀帘仰看匾额，水面落花随桨荡开。',
  },

  {
    id: 'NEV-yuanchun-03',
    owner: 'yuanchun',
    cast: ['yuanchun'],
    title: '当面试过',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻（试宝玉四律）',
    bridge: true,
    bridgeNote: '原著元妃当夜命宝玉作四首五律、“杏帘在望”是黛玉代作、“绿蜡”是宝钗点拨；本作只留元春与宝玉，宝钗一字之师只在宝玉话里提到，黛玉代笔一节不写（交叉留整合阶段）。“大考将近”一句呼应游戏 GEV1001。按游戏地名已定，不写改名。',
    season: ['summer'],
    when: { dayMin: 38, dayMax: 45, hours: [9, 10], weather: null },
    at: 'xingqin', room: '天仙宝境大厅',
    requires: { stage: { yuanchun: PRESENT }, favor: {}, flags: {}, after: ['NEV-yuanchun-01'] },
    sets: { nf_yuanchun_shicai: true },
    summary: '元春要当面试宝玉，命他为潇湘馆、蘅芜苑、怡红院、稻香村各作五律一首。宝玉念了“绿蜡春犹卷”和“十里稻花香”，元春喜之不尽，点“杏帘在望”为四首之冠。',
    lines: [
      ['元春', '“潇湘馆”“蘅芜苑”二处，我所极爱，次之“怡红院”“稻香村”。此四大处，必得别有章句题咏方妙。'],
      ['元春', '前所题之联虽佳，如今再各赋五言律一首，使我当面试过，方不负我自幼教授之苦心。'],
      ['宝玉', '姐姐当面考我？'],
      ['元春', '怎么，怕了？大考将近，权当先演一演。'],
      ['宝玉', '（念）深庭长日静，两两出婵娟。绿蜡春犹卷，红妆夜未眠。凭栏垂绛袖，倚石护青烟。对立东风里，主人应解怜。'],
      ['元春', '“绿蜡”——是用钱珝“冷烛无烟绿蜡干”？这一字下得好。'],
      ['宝玉', '是……宝姐姐提了一句，我才想起来。'],
      ['元春', '一字之师，也是你的造化。还有呢？'],
      ['宝玉', '杏帘招客饮，在望有山庄。菱荇鹅儿水，桑榆燕子梁。一畦春韭绿，十里稻花香。盛世无饥馁，何须耕织忙。'],
      ['元春', '果然进益了！这一首为四首之冠。'],
      ['元春', '宝玉，一字一句，都要自己下工夫。姐姐在宫里，盼着听你的信儿。'],
    ],
    choice: null,
    video: '大厅烛火通明，宝玉执笔立于案前，元春展开诗笺，眉眼含笑。',
  },

  {
    id: 'NEV-yuanchun-04',
    owner: 'yuanchun',
    cast: ['yuanchun'],
    title: '龄官极好',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻（点戏、龄官）',
    bridge: true,
    bridgeNote: '原著元妃点戏在省亲当夜，宝玉并未与她同席说话；本作让宝玉陪看。点的四出戏、龄官执意改唱《相约》《相骂》、元妃“不可难为了这女孩子”及赏赐均照原著；元春与宝玉的三两句议论为补写。',
    season: ['summer'],
    when: { dayMin: 40, dayMax: 45, hours: [10, 11], weather: null },
    at: 'xingqin', room: '大观楼下戏台',
    requires: { stage: { yuanchun: PRESENT }, favor: {}, flags: {}, after: ['NEV-yuanchun-01'] },
    sets: { nf_yuanchun_lingguan: true },
    summary: '元春点了《豪宴》《乞巧》《仙缘》《离魂》四出，命唱得最好的龄官再作两出。龄官不肯唱《游园》《惊梦》，执意要唱《相约》《相骂》，元春反而喜欢，命“不可难为了这女孩子”。',
    lines: [
      ['旁白', '省亲别墅楼下，贾蔷领着十二个女戏候着。太监传出戏目：《豪宴》《乞巧》《仙缘》《离魂》。'],
      ['元春', '宝玉，你也坐。在宫里难得听一回家里的戏。'],
      ['宝玉', '姐姐点的这四出，怎么都这样悲？'],
      ['元春', '戏里的悲欢，看着总比真的好受些。'],
      ['旁白', '演毕，一太监执一金盘糕点进来，问：“谁是龄官？”'],
      ['元春', '龄官极好，再作两出戏，不拘哪两出就是了。'],
      ['旁白', '贾蔷命龄官作《游园》《惊梦》二出。龄官自为此二出原非本角之戏，执意不作，定要作《相约》《相骂》二出。'],
      ['宝玉', '这丫头好大胆子，娘娘的意思也敢驳。'],
      ['元春', '（反倒笑了）不可难为了这女孩子，好生教习。额外赏她两匹宫缎、两个荷包。'],
      ['元春', '你瞧她，宁可不讨好，也只唱自己的本角。这样的心性，宫里是没有的。'],
      ['宝玉', '姐姐……'],
      ['元春', '罢了，听戏。'],
    ],
    choice: null,
    video: '灯火戏台上龄官执拗地福了一福，楼上帘内元春隔着珠帘微笑。',
  },

  {
    id: 'NEV-yuanchun-05',
    owner: 'yuanchun',
    cast: ['yuanchun'],
    title: '不须挂念',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻（回銮叮咛）',
    bridge: true,
    bridgeNote: '原著回銮时这番叮咛是拉着贾母、王夫人说的，“千万好生扶养，不严不能成器”是元妃入宫后带信给父母的话；本作在游戏 GEV1008 辞行之前补一场，对宝玉说。“好生待姊妹们”一句为补写。',
    season: ['autumn'],
    when: { dayMin: 59, dayMax: 60, hours: [3, 4], weather: null },
    at: 'xingqin', room: '天仙宝境大厅',
    requires: { stage: { yuanchun: PRESENT }, favor: {}, flags: {}, after: ['NEV-yuanchun-01'] },
    sets: { nf_yuanchun_zhulian: true },
    summary: '回宫前两日的清早，元春拉着宝玉叮咛：“不须挂念，好生自养……倘明岁天恩仍许归省，万不可如此奢华靡费了！”说着满眼又滚下泪来，却勉强堆笑，不肯放手。',
    lines: [
      ['元春', '宝玉，过两日我就要回去了。趁早上清静，跟你说几句话。'],
      ['宝玉', '姐姐……'],
      ['元春', '不须挂念，好生自养。如今天恩浩荡，一月许进内省视一次，见面是尽有的，何必伤惨。'],
      ['元春', '倘明岁天恩仍许归省，万不可如此奢华靡费了！你替我跟老爷太太说。'],
      ['宝玉', '我记下了。'],
      ['元春', '我自入宫后，时时带信出来说：千万好生扶养，不严不能成器，过严恐生不虞。如今看你，倒也没有辜负。'],
      ['宝玉', '姐姐放心，我好好念书。'],
      ['元春', '念书是一件，心也要宽。园里那些姊妹，好生待她们。'],
      ['旁白', '元春说着，不由得满眼又滚下泪来，却又勉强堆笑，紧紧拉住宝玉的手不放。'],
      ['元春', '去罢，别叫人看见咱们姐弟俩哭。'],
    ],
    choice: null,
    video: '晨光里的大厅，元春紧紧握着宝玉的手，一边落泪一边勉强微笑。',
  },
];

return NEV_yuanchun;
})();
// ---- 剧本/nev_yingchun.js ----
const NEV_yingchun = (function(){
// 贾迎春 · 补写事件（NEV）— 2026-12-18
// 游戏设定：迎春已嫁孙绍祖、夫妇住紫菱洲；阶段 flag09：0–6 受欺、7 揭出密室（夜里 held）、10/20 被湘云/薛蟠救回、99 薛蟠线。
// 游戏原线全是孙绍祖的欺凌与救援；本线补原著里迎春自己的性子：第73回“懦小姐不问累金凤”，第79–80回紫菱洲与“心净日子”。
// 阶段 7 夜里她被关密室，事件一律避开阶段 7。司棋小弧线另见 nev_siqi.js。

const NEV_yingchun = [
  {
    id: 'NEV-yingchun-01',
    owner: 'yingchun',
    cast: ['yingchun', 'siqi'],
    title: '懦小姐不问累金凤',
    ref: '第73回 痴丫头误拾绣春囊 懦小姐不问累金凤',
    bridge: true,
    bridgeNote: '原著进来解围的是探春、黛玉、宝钗、平儿（交叉戏，留整合阶段），本作改由宝玉在场；黛玉那句“虎狼屯于阶陛尚谈因果”改由宝玉说。绣桔、王住儿媳妇不在人物表，以旁白与台词出现。绣桔原话“预备八月十五要戴”因本作中秋（第58天）在前，删去。',
    season: ['autumn'],
    when: { dayMin: 59, dayMax: 63, hours: [4, 5, 6], weather: null },
    at: 'zilingzhou', room: '厢房',
    requires: { stage: { yingchun: [0, 1, 2, 3, 4, 5, 6, 10, 20] }, favor: {}, flags: {}, after: [] },
    sets: { nf_yingchun_leijinfeng: true },
    summary: '迎春的攒珠累丝金凤被乳母偷去典了放头儿，绣桔要去回二奶奶，迎春只说“宁可没有了，又何必生事”。乳母的儿媳反来闹，司棋带病帮腔，迎春拿起《太上感应篇》来看。',
    lines: [
      ['绣桔', '姑娘，那一个攒珠累丝金凤竟不知哪里去了。我说必是老奶奶拿去典了银子放头儿的，姑娘就该问一声。'],
      ['迎春', '何用问，自然是她拿去暂时借一肩儿。我只说她悄悄的拿了出去，不过一时半晌，仍旧悄悄的送来就完了，谁知她就忘了。'],
      ['绣桔', '何曾是忘记！她是试准了姑娘的性格。我竟到二奶奶房里将此事回了去。'],
      ['迎春', '罢，罢，罢，省些事罢。宁可没有了，又何必生事。'],
      ['旁白', '王住儿媳妇在外头听见，进来反说姑娘使了她们的钱。司棋病着，也听不过，勉强过来帮着绣桔问她。'],
      ['司棋', '姑娘何曾和你要什么了？你倒说说！'],
      ['宝玉', '二姐姐，这明明是她们欺负你，我去替你说。'],
      ['迎春', '（拿起一本《太上感应篇》）你们若说我好性儿，没个决断，竟有好主意可以八面周全，不使太太们生气，任凭你们处治，我总不知道。'],
      ['宝玉', '……真是“虎狼屯于阶陛尚谈因果”。'],
      ['迎春', '（笑）正是。多少男人尚如此，何况我哉。'],
    ],
    choice: {
      prompt: '金凤的事，你打算：',
      options: [
        { text: '去找平儿，悄悄把金凤赎回来', sets: { nf_yingchun_jinfeng: 1 } },
        { text: '依二姐姐，不去生事', sets: { nf_yingchun_jinfeng: 2 } },
      ],
    },
    video: '吵嚷声里，迎春倚在床头低眉翻书，仿佛什么都没听见。',
  },

  {
    id: 'NEV-yingchun-02',
    owner: 'yingchun',
    cast: ['yingchun'],
    title: '不闻永昼敲棋声',
    ref: '第79回 薛文龙悔娶河东狮 贾迎春误嫁中山狼（紫菱洲歌）；第80回（迎春回门：“我不信我的命就这么不好”）',
    bridge: true,
    bridgeNote: '原著是迎春出嫁后宝玉独在紫菱洲吟歌，回门时迎春向王夫人诉苦、想在旧屋住几天；游戏里孙绍祖被赶出府、迎春留在紫菱洲，本作倒过来写：宝玉吟歌，获救的迎春听见，说出那几句话。末尾拂棋枰、下棋为补写（呼应歌里“燕泥点点污棋枰”与原著第5回迎春好弈）。',
    season: ['autumn', 'winter'],
    // 2026-12-18 整合：窗口放宽到获救后任何时候（第55–85天）；对白按季节两版：秋用 lines（原著紫菱洲歌的秋景），冬用 linesBySeason.winter
    when: { dayMin: 55, dayMax: 85, hours: [5, 6], weather: null },
    at: 'zilingzhou', room: '池边',
    requires: { stage: { yingchun: [10, 20] }, favor: {}, flags: {}, after: [] },
    sets: { nf_yingchun_zilingge: true },
    summary: '孙绍祖被赶走后，宝玉在紫菱洲池边吟“池塘一夜秋风冷”，迎春听见了，说“我不信我的命就这么不好”，只想在旧屋子里过几天心净日子；她拂去棋枰上的燕泥，叫宝玉陪她下一局。',
    lines: [
      ['旁白', '秋深了，紫菱洲岸上的蓼花苇叶、池内的翠荇香菱，都摇摇落落的。'],
      ['宝玉', '（信口吟）池塘一夜秋风冷，吹散芰荷红玉影。蓼花菱叶不胜愁，重露繁霜压纤梗。'],
      ['迎春', '你又发什么呆呢？'],
      ['宝玉', '二姐姐！前些日子这里轩窗寂寞，我天天来这一带徘徊，只怕再见不着你了。'],
      ['宝玉', '不闻永昼敲棋声，燕泥点点污棋枰。古人惜别怜朋友，况我今当手足情！'],
      ['迎春', '（眼圈一红）我不信我的命就这么不好！从小儿没了娘，幸而过婶子这边过了几年心净日子……'],
      ['迎春', '如今那人走了，我只想在这旧屋子里，安安静静再住些日子，死也甘心了。'],
      ['宝玉', '快休乱说。往后谁也不能再来欺负姐姐。'],
      ['迎春', '（取出棋枰，拂去燕泥）好些日子没下了。你陪我一局？'],
      ['宝玉', '姐姐让我三子。'],
    ],
    linesBySeason: {
      winter: [
        ['旁白', '天寒了，紫菱洲池面结了一层薄冰，岸上的蓼花苇叶都枯尽了。'],
        ['宝玉', '（望着冰面出神）那些日子这里轩窗寂寞，我在这池边胡诌了几句歌，如今想起来还心里发酸。'],
        ['迎春', '你又发什么呆呢？'],
        ['宝玉', '二姐姐！前些日子这里冷冷清清的，我天天来这一带徘徊，只怕再见不着你了。'],
        ['宝玉', '不闻永昼敲棋声，燕泥点点污棋枰。古人惜别怜朋友，况我今当手足情！'],
        ['迎春', '（眼圈一红）我不信我的命就这么不好！从小儿没了娘，幸而过婶子这边过了几年心净日子……'],
        ['迎春', '如今那人走了，我只想在这旧屋子里，安安静静再住些日子，死也甘心了。'],
        ['宝玉', '快休乱说。往后谁也不能再来欺负姐姐。'],
        ['迎春', '（取出棋枰，拂去积尘）好些日子没下了。屋里生着炭盆，你陪我一局？'],
        ['宝玉', '姐姐让我三子。'],
      ],
    },
    choice: {
      prompt: '迎春摆好了棋：',
      options: [
        { text: '认真下，输了也高兴', sets: { nf_yingchun_qiping: 1 } },
        { text: '故意输给她，逗她一笑', sets: { nf_yingchun_qiping: 2 } },
      ],
    },
    video: '池边（秋：蓼花菱叶摇落；冬：池面薄冰、屋里炭盆），迎春用袖子轻轻拂去棋枰上的尘泥，抬头对宝玉露出久违的笑。',
  },
];

return NEV_yingchun;
})();
// ---- 剧本/nev_siqi.js ----
const NEV_siqi = (function(){
// 司棋 · 配角小弧线（挂迎春线）— 2026-12-18
// 原著司棋：迎春的大丫头，性子刚烈（第61回大闹厨房），与表弟潘又安私定终身（第71–72回），抄检时箱中搜出鞋袜字帖（第74回），
// 被逐出园（第77回）。本作尺度含蓄：不写私会细节，不描述香囊，只写人情。
// 第71回“鸳鸯撞见”是司棋与鸳鸯（主线人物）的交叉戏，本线不写，建议整合阶段作 NEV-X。
// 抄检大观园已有园事（第64天亥时：怡红院、秋爽斋，凤姐等），本线第03条是它的后续一站（紫菱洲，第65天子时）。
// 所有事件避开迎春阶段 7（夜里被关密室）。
// 2026-12-19 天数均衡二轮：新增 NEV-siqi-05（第7回窗下围棋，早期戏，桥段为主——原著司棋早期只有这一段叙述），抄本 work/balance2/yz/c007.txt。

const YC_OK = [0, 1, 2, 3, 4, 5, 6, 10, 20];

const NEV_siqi = [
  {
    id: 'NEV-siqi-01',
    owner: 'siqi',
    hang: 'yingchun',
    cast: ['siqi', 'yingchun'],
    title: '要碗炖鸡蛋',
    ref: '第61回 投鼠忌器宝玉瞒赃 判冤决狱平儿行权（司棋大闹厨房）',
    bridge: true,
    bridgeNote: '原著口角在厨房（莲花儿与柳家的），司棋随后带人去砸，迎春不知；本作场景放在紫菱洲，由莲花儿回来学舌，司棋动气带人去，厨房一场只在台词与旁白里带出；宝玉、迎春的话为补写。',
    season: ['summer'],
    when: { dayMin: 37, dayMax: 42, hours: [3, 4], weather: null },
    at: 'zilingzhou', room: '大厅',
    requires: { stage: { yingchun: YC_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_siqi_jidan: true },
    summary: '司棋打发莲花儿去厨房要碗嫩嫩的炖鸡蛋，柳家的推说鸡蛋短，莲花儿回来学舌。司棋说这不是一碗鸡蛋的事，是欺负姑娘好性儿，带着小丫头们一阵风去了。',
    lines: [
      ['旁白', '迎春房里的小丫头莲花儿气鼓鼓地从厨房回来。'],
      ['莲花儿', '司棋姐姐，柳婶子说今年鸡蛋短得很，十个钱一个还找不出来，叫你改日吃罢。'],
      ['司棋', '我就不信连鸡蛋都没有了。'],
      ['莲花儿', '我揭起菜箱一看，里头明明有十来个！她倒骂我“你娘才下蛋呢”。'],
      ['司棋', '好啊，前儿要吃豆腐，弄些馊的，今儿要鸡蛋又没有了。拿我们作筏子是不是？'],
      ['宝玉', '司棋姐姐，一碗鸡蛋，我叫怡红院的人给你送来便是。'],
      ['司棋', '二爷别管。这不是一碗鸡蛋的事，是欺负我们姑娘好性儿！'],
      ['迎春', '司棋，算了罢……'],
      ['司棋', '姑娘总是算了。今儿我偏不算。莲花儿，叫上小丫头们，跟我走！'],
      ['旁白', '司棋带着人一阵风似的去了。后来听说，厨房里的菜蔬被她们丢了一地。'],
      ['迎春', '（叹了口气，低头拣棋子）她从小就是这个脾气。'],
      ['宝玉', '二姐姐身边有这么个人，倒也不坏。'],
    ],
    choice: null,
    video: '高大丰壮的司棋把袖子一挽，领着一串小丫头大步出门；迎春在后面无奈地摇头。',
  },

  {
    id: 'NEV-siqi-02',
    owner: 'siqi',
    hang: 'yingchun',
    cast: ['siqi', 'yingchun'],
    title: '纵是闹了出来，也该死在一处',
    ref: '第72回 王熙凤恃强羞说病 来旺妇倚势霸成亲（司棋因表弟逃走一病不起）；第71回 鸳鸯女无意遇鸳鸯（前因）',
    bridge: true,
    bridgeNote: '原著探病的是鸳鸯（交叉戏，留整合阶段）；本作改由迎春托宝玉去瞧。司棋那两句心里话原为她的心念，“千里搭长棚”一段原是对鸳鸯说的；宝玉并不知内情，只听出她伤心。不写私会。',
    season: ['autumn'],
    when: { dayMin: 52, dayMax: 57, hours: [7, 8], weather: null },
    at: 'zilingzhou', room: '厢房',
    requires: { stage: { yingchun: YC_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_siqi_bing: true },
    summary: '司棋忽然病倒，茶饭不进。迎春托宝玉去瞧，司棋恍惚中说“纵是闹了出来，也该死在一处。他自为是男人，先就走了”，回过神又说宝玉听岔了，求他只当没听见。',
    lines: [
      ['迎春', '宝玉，你来得正好。司棋这两天病得起不来，茶饭也不吃，我又不会劝人，你替我瞧瞧她。'],
      ['旁白', '厢房里，司棋恹恹的歪在枕上，脸上一红一白。'],
      ['宝玉', '司棋姐姐，哪里不好？请大夫没有？'],
      ['司棋', '二爷……不相干，是我自己气的。'],
      ['宝玉', '谁敢给你气受？'],
      ['司棋', '（低声，像是自言自语）纵是闹了出来，也该死在一处。他自为是男人，先就走了，可见是个没情意的。'],
      ['宝玉', '姐姐说谁？'],
      ['司棋', '（回过神，别过脸去）没谁。二爷听岔了。'],
      ['司棋', '俗语说，“千里搭长棚，没有不散的筵席”。再过三二年，咱们都是要离这里的。'],
      ['宝玉', '好好的，说这些做什么。你只管养好了，别白糟蹋了身子。'],
      ['司棋', '（眼泪落在枕上）二爷今儿听见的，只当没听见。'],
    ],
    choice: {
      prompt: '司棋求你：',
      options: [
        { text: '“我什么也没听见。”', sets: { nf_siqi_mi: 1 } },
        { text: '“有什么难处，我去求二姐姐替你做主。”', sets: { nf_siqi_mi: 2 } },
      ],
    },
    video: '昏暗的厢房，病中的司棋别过脸去，一滴泪滑进枕头。',
  },

  {
    id: 'NEV-siqi-03',
    owner: 'siqi',
    hang: 'yingchun',
    cast: ['siqi', 'yingchun', 'xifeng'],
    title: '紫菱洲夜检',
    ref: '第74回 惑奸谗抄检大观园 矢孤介杜绝宁国府',
    bridge: false,
    baoyuPresent: false,
    cutscene: '宝玉不在场，作过场（旁白）呈现；接在已有园事“抄检大观园”（第64天亥时 怡红院→秋爽斋）之后，按原著顺序最后到紫菱洲',
    season: ['autumn'],
    when: { dayMin: 65, dayMax: 65, hours: [0], weather: null },
    at: 'zilingzhou', room: '丫鬟房',
    requires: { stage: { yingchun: YC_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_siqi_chajian: true },
    summary: '抄检的人最后到紫菱洲，迎春已睡。从司棋箱里搜出一双男子锦带袜、一双缎鞋、一个同心如意和表弟潘又安的字帖。带人来搜的王善保家的正是她外祖母，又气又臊，自打嘴巴；司棋低头不语，并无畏惧惭愧之意。',
    lines: [
      ['旁白', '夜深，抄检的人到了紫菱洲。迎春已经睡着了，众人叩门半日才开。'],
      ['凤姐', '不必惊动小姐。'],
      ['旁白', '众人往丫鬟们房里来，先从别人箱子搜起，皆无别物。及到了司棋箱子中搜了一回——'],
      ['王善保家的', '也没有什么东西。'],
      ['周瑞家的', '且住，这是什么？'],
      ['旁白', '伸手掣出一双男子的锦带袜并一双缎鞋，又有一个小包袱，里面一个同心如意并一个字帖儿。'],
      ['凤姐', '（看罢帖子，不怒反笑）你是司棋的老娘，她的表弟也该姓王，怎么又姓潘呢？'],
      ['王善保家的', '司棋的姑妈给了潘家……上次逃走了的潘又安，就是她表弟。'],
      ['凤姐', '这倒也好。不用你们作老娘的操一点儿心，她鸦雀不闻的给你们弄了一个好女婿来，大家倒省心。'],
      ['王善保家的', '（回手打着自己的脸）老不死的，怎么造下孽了！说嘴打嘴，现世现报！'],
      ['旁白', '司棋低头不语，也并无畏惧惭愧之意。凤姐怕她夜里寻拙志，唤两个婆子监守着她。'],
      ['司棋', '（极轻）……他到底还记得我。'],
    ],
    choice: null,
    video: '烛光照着翻开的箱笼，众人围看一张红笺，司棋垂首站着，神色平静。',
  },

  {
    id: 'NEV-siqi-04',
    owner: 'siqi',
    hang: 'yingchun',
    cast: ['siqi', 'yingchun'],
    title: '姑娘好狠心',
    ref: '第77回 俏丫鬟抱屈夭风流 美优伶斩情归水月',
    bridge: true,
    bridgeNote: '原著迎春在屋里送别、司棋出院门后宝玉在园中撞见，绢包是绣桔追出来递的；本作合在紫菱洲院门一场，绢包改由迎春亲手给。其余对白照原著。',
    season: ['autumn'],
    when: { dayMin: 66, dayMax: 68, hours: [4, 5], weather: null },
    at: 'zilingzhou', room: '院门',
    requires: { stage: { yingchun: YC_OK }, favor: {}, flags: { nf_siqi_chajian: true }, after: ['NEV-siqi-03'] },
    sets: { nf_siqi_chuyuan: true },
    summary: '周瑞家的来带司棋出园。司棋哭“姑娘好狠心”，迎春含泪说“将来终有一散，不如你各人去罢”，又塞给她一个绢包。院门口正撞见宝玉，他拦不住，望着去远了恨道：“怎么这些人只一嫁了汉子……比男人更可杀了！”',
    lines: [
      ['周瑞家的', '太太们说了，司棋大了，连日她娘求了太太，已赏了她娘配人，今日叫她出去，另挑好的与姑娘使。'],
      ['司棋', '（跪下哭）姑娘好狠心！哄了我这两日，如今怎么连一句话也没有？'],
      ['迎春', '（含泪）我知道你干了什么大不是，我还十分说情留下，岂不连我也完了。'],
      ['迎春', '你瞧入画也是几年的人，怎么说去就去了。自然不止你两个，想这园里凡大的都要去呢。依我说，将来终有一散，不如你各人去罢。'],
      ['司棋', '（向迎春耳根）好歹打听我要受罪，替我说个情儿，就是主仆一场！'],
      ['迎春', '放心。这个绢包你拿着，作个想念罢。'],
      ['旁白', '走到院门，正撞见宝玉从外头进来。'],
      ['宝玉', '哪里去？好姐姐们，且站一站，我有道理。'],
      ['周瑞家的', '太太不许少挨一刻，又有什么道理。我们只知遵太太的话，管不得许多。'],
      ['司棋', '（拉住宝玉哭）他们做不得主，你好歹求求太太去。'],
      ['宝玉', '我不知你作了什么大事，如今你又去。都要去了，这却怎么的好。'],
      ['宝玉', '（望着去远了，恨道）奇怪，奇怪，怎么这些人只一嫁了汉子，染了男人的气味，就这样混帐起来，比男人更可杀了！'],
    ],
    choice: null,
    video: '秋日院门，司棋抱着包袱一步三回头，迎春倚门含泪，宝玉追出几步又停住。',
  },
  // ---- 2026-12-19 天数均衡二轮补写（早期戏） ----
  {
    id: 'NEV-siqi-05',
    owner: 'siqi',
    hang: 'yingchun',
    cast: ['siqi', 'yingchun', 'tanchun'],
    title: '窗下围棋 · 我不替她急，谁替她急',
    ref: '第7回 送宫花贾琏戏熙凤 宴宁府宝玉会秦钟（迎春探春窗下围棋）',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（司棋开头第1–36天无戏，补一条早期戏）。原著司棋早期只在第7回有一段叙述：“迎春的丫鬟司棋与探春的丫鬟待书二人正掀帘子出来，手里都捧着茶钟……只见迎春探春二人正在窗下围棋”，此外第27回只一句“没理论”；第61回以后的事已写在 NEV-siqi-01–04。本作取第7回这一幕作她的头一次出场，宫花一节已由 NEV-xichun-04 写在冬天，这里不提。对白为补写，只取原著里定下的性情：司棋刚烈护主（第61、74回），迎春懦弱不争（第73回“问我，我也没什么法子”），不添原著没有的情节方向。侍书不在名册对白里，只在旁白。',
    season: ['summer'],
    when: { dayMin: 29, dayMax: 29, hours: [3, 4, 5], weather: null },
    at: 'zilingzhou', room: '紫菱洲·窗下',
    requires: { stage: { yingchun: YC_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_siqi_weiqi: true },
    summary: '宝玉信步到紫菱洲，司棋、侍书正捧着茶钟出来，迎春、探春在窗下围棋。迎春一子迟迟不落，司棋在旁看着替她急，探春笑说二姐姐的棋倒是司棋替她下的；司棋说姑娘好性儿，吃了亏也不言语，“我不替她急，谁替她急”。迎春只是笑，输了一角也不恼。',
    lines: [
      ['旁白', '宝玉信步到紫菱洲。司棋与侍书正掀帘子出来，手里都捧着茶钟；里头迎春、探春二人在窗下围棋。'],
      ['司棋', '二爷来得巧，姑娘们正下到要紧处。（把一钟茶放在迎春手边）'],
      ['探春', '（拈着子）二姐姐，该你了。'],
      ['迎春', '（半日方落一子）就这里罢。'],
      ['司棋', '（在旁看了，忍不住）姑娘，那一角让三姑娘吃了去，后头就都输了。'],
      ['迎春', '输就输了，又不是赌什么。'],
      ['探春', '（笑）二姐姐的棋，倒是司棋替你急。'],
      ['司棋', '我们姑娘好性儿，吃了亏也不言语。我不替她急，谁替她急？'],
      ['迎春', '（向宝玉笑笑）她就是这么个脾气。'],
      ['宝玉', '有人替姐姐急，是姐姐的福气。'],
      ['旁白', '司棋回头见茶有些凉了，一面叫小丫头重沏，一面嘟囔一句：“这起人，一眼看不到就懒。”'],
      ['探春', '（落下一子，笑）二姐姐，这一角是我的了。'],
      ['迎春', '（也不恼，只把棋子一粒粒拣回盒里）你的就你的。'],
    ],
    choice: null,
    video: '夏日紫菱洲窗下，两位姑娘对坐围棋；高大的司棋端着茶钟站在迎春身后，眉头比下棋的人皱得还紧。',
  },
];

return NEV_siqi;
})();
// ---- 剧本/nev_miaoyu.js ----
const NEV_miaoyu = (function(){
// 妙玉 · 补写事件（NEV）— 2026-12-18
// 游戏原线（GEV0301–0312，阶段 flag05、好感 flag93）是对禅句、坐禅、“风动叶动”；本线补原著里妙玉与宝玉的三处私交：
// 第63回“槛外人”拜帖、第41回绿玉斗与梅花雪水、第87回“你从何处来”。
// 已有园事：第58天凹晶馆听联诗、第74天栊翠庵乞红梅，不重复。
// 栊翠庵卯–午（3–6）可见（GEV0301/0303）；藕香榭午–申（6–8）惜春处（GEV0302/0312）。

const NEV_miaoyu = [
  {
    id: 'NEV-miaoyu-01',
    owner: 'miaoyu',
    cast: ['miaoyu'],
    title: '槛内人宝玉熏沐谨拜',
    ref: '第63回 寿怡红群芳开夜宴 死金丹独艳理亲丧',
    bridge: true,
    bridgeNote: '原著宝玉不知如何回帖，是邢岫烟点破“槛外人”出处，宝玉隔门缝投帖便回；邢岫烟不在本作人物表，改为宝玉自己悟出；妙玉隔门说的三句为补写，门始终不开（守住她的孤僻）。',
    season: ['summer'],
    when: { dayMin: 43, dayMax: 45, hours: [3, 4], weather: null },
    at: 'longcui', room: '山门外',
    requires: { stage: { miaoyu: [3, 4, 5, 6, 7, 8, 9, 10, 11] }, favor: {}, flags: {}, after: [] },
    sets: { nf_miaoyu_kannei: true },
    summary: '宝玉生日后在砚台下见到“槛外人妙玉恭肃遥叩芳辰”的粉笺，想起“纵有千年铁门槛”，回了一张“槛内人宝玉熏沐谨拜”，亲自送到栊翠庵从门缝投进去。门里妙玉问是谁教的，门始终没开。',
    lines: [
      ['旁白', '宝玉生日第二天，砚台底下压着一张粉笺子，上写“槛外人妙玉恭肃遥叩芳辰”。'],
      ['宝玉', '“槛外人”……我回个什么字样才相敌？'],
      ['宝玉', '（想了半日，拍手）是了！“纵有千年铁门槛，终须一个土馒头。”她自谓蹈于铁槛之外，我便下“槛内人”。'],
      ['旁白', '宝玉写了帖子，上面只写“槛内人宝玉熏沐谨拜”几字，亲自拿到栊翠庵，只隔门缝儿投了进去。'],
      ['妙玉', '（门内）门外是谁？'],
      ['宝玉', '是个俗人。帖子投了，不敢扰姑娘清修。'],
      ['妙玉', '（半晌）“槛内人”……这三个字，是谁教你的？'],
      ['宝玉', '没人教。我想姑娘既在槛外，我自然只配在槛内。'],
      ['妙玉', '（轻声）倒也明白。去罢。'],
      ['旁白', '门始终没开。宝玉走出好远回头看，山门里的竹影一动不动。'],
    ],
    choice: null,
    video: '清晨的山门，宝玉俯身把帖子塞进门缝；门内一只素手拈起粉笺，停了一停。',
  },

  {
    id: 'NEV-miaoyu-02',
    owner: 'miaoyu',
    cast: ['miaoyu'],
    title: '绿玉斗',
    ref: '第41回 栊翠庵茶品梅花雪 怡红院劫遇母蝗虫',
    bridge: true,
    bridgeNote: '原著是贾母带刘姥姥来吃茶，妙玉拉宝钗、黛玉进耳房吃体己茶，宝玉跟来；本作只留宝玉与妙玉（黛钗同席属交叉戏，留整合阶段），贾母、刘姥姥只在话里提到。“梅花上的雪”一段原是答黛玉，“托他两个福”一句改为“你今日独来”。',
    season: ['autumn'],
    when: { dayMin: 47, dayMax: 56, hours: [5], weather: null },   // 2026-12-18：辰时随老太太来（同黛钗）演交叉戏 NEV-X-01，巳时独来演本条
    at: 'longcui', room: '耳房',
    requires: { stage: { miaoyu: [8, 9, 10, 11] }, favor: {}, flags: { nf_x_tijicha: false }, after: [] },   // 2026-12-18：与交叉戏 NEV-X-01（同黛钗吃体己茶）是同一场的两版，互斥
    sets: { nf_miaoyu_lvyudou: true },
    summary: '老太太带客人来吃过茶，妙玉嫌那成窑杯被村妪用过，叫撂在外头。宝玉讨了去送那贫婆子，还说叫小幺儿打水来洗地。妙玉另泡梅花雪水，用自己常日吃茶的绿玉斗斟给他。',
    lines: [
      ['妙玉', '（向道婆）将那成窑的茶杯别收了，搁在外头去罢。'],
      ['宝玉', '（会意）那茶杯虽然脏了，白撂了岂不可惜？依我说，不如就给那贫婆子罢，她卖了也可以度日。你道可使得？'],
      ['妙玉', '这也罢了。幸而那杯子是我没吃过的，若我使过，我就砸碎了也不能给她。你要给她，我也不管你，只交给你，快拿了去罢。'],
      ['宝玉', '等我们出去了，我叫几个小幺儿来河里打几桶水来洗地如何？'],
      ['妙玉', '这更好了，只是你嘱咐他们，抬了水只搁在山门外头墙根下，别进门来。'],
      ['旁白', '妙玉自向风炉上扇滚了水，另泡一壶茶，仍将自己常日吃茶的那只绿玉斗来斟与宝玉。'],
      ['宝玉', '常言“世法平等”，怎么到我就是个俗器了？'],
      ['妙玉', '这是俗器？不是我说狂话，只怕你家里未必找得出这么一个俗器来呢。'],
      ['宝玉', '俗说“随乡入乡”，到了你这里，自然把那金玉珠宝一概贬为俗器了。'],
      ['妙玉', '（十分欢喜）你可知道：一杯为品，二杯即是解渴的蠢物，三杯便是饮牛饮骡了。'],
      ['宝玉', '这水轻浮无比，也是旧年的雨水？'],
      ['妙玉', '你这么个人，竟是大俗人，连水也尝不出来。这是五年前我在玄墓蟠香寺住着，收的梅花上的雪，总舍不得吃，埋在地下。我只吃过一回，这是第二回了。'],
      ['妙玉', '（正色）你今日独来，我原是不给你吃的。'],
      ['宝玉', '我深知道的。我也不领你的情，只谢这一瓮雪便是了。'],
    ],
    choice: null,
    video: '风炉上水汽袅袅，妙玉执壶，把一只碧绿的玉斗推到宝玉面前，眼睛却不看他。',
  },

  {
    id: 'NEV-miaoyu-03',
    owner: 'miaoyu',
    cast: ['miaoyu', 'xichun'],
    title: '你从何处来',
    ref: '第87回 感秋声抚琴悲往事 坐禅寂走火入邪魔（高鹗续）',
    bridge: true,
    bridgeNote: '原著下棋在惜春的蓼风轩（本作惜春按游戏住藕香榭）；后半宝玉引路、同到潇湘馆外听黛玉抚琴属交叉戏，只写到“二爷前请”为止。对白照原著。',
    season: ['autumn'],
    when: { dayMin: 60, dayMax: 68, hours: [6, 7], weather: null },
    at: 'ouxiang', room: '藕香榭大厅',
    requires: { stage: { miaoyu: [8, 9, 10, 11] }, favor: {}, flags: {}, after: [] },
    sets: { nf_miaoyu_laichu: true },
    summary: '宝玉悄悄进藕香榭，看妙玉与惜春下棋，妙玉一着“倒脱靴势”。宝玉一笑惊了两人，妙玉红了脸，半日痴痴问他“你从何处来”，宝玉答不出；惜春替他说“从来处来”。妙玉起身要回庵，宝玉说替她引路。',
    lines: [
      ['旁白', '藕香榭里静悄悄的，只听拍的一响，又是一响。宝玉轻轻掀帘进去，原来是妙玉和惜春在下棋。'],
      ['妙玉', '你这个“畸角儿”不要了么？'],
      ['惜春', '怎么不要。你那里头都是死子儿，我怕什么。'],
      ['妙玉', '（微微笑着，把边上子一接，却搭转一吃）这叫做“倒脱靴势”。'],
      ['旁白', '宝玉在旁情不自禁，哈哈一笑，把两个人都唬了一大跳。'],
      ['惜春', '你这是怎么说，进来也不言语，这么使促狭唬人。'],
      ['宝玉', '妙公轻易不出禅关，今日何缘下凡一走？'],
      ['旁白', '妙玉忽然把脸一红，也不答言，低了头自看那棋。半日，痴痴的问宝玉——'],
      ['妙玉', '你从何处来？'],
      ['旁白', '宝玉疑是妙玉的机锋，转红了脸，答应不出来。'],
      ['惜春', '二哥哥，这什么难答的，你没的听见人家常说的“从来处来”么。'],
      ['妙玉', '（站起来）我来得久了，要回庵里去了。久已不来这里，弯弯曲曲的，回去的路头都要迷住了。'],
      ['宝玉', '这倒要我来指引指引何如？'],
      ['妙玉', '不敢，二爷前请。'],
    ],
    choice: null,
    video: '棋盘上黑白交错，妙玉抬眼一问，脸颊泛红；惜春掩口笑，宝玉愣在原地。',
  },
];

return NEV_miaoyu;
})();
// ---- 剧本/nev_baochai.js ----
const NEV_baochai = (function(){
// 宝钗 · 补写事件（NEV）  2026-12-18
// 规格：剧本/规格.md。原有 GEV 不动；只新增。命名 flag 一律 nf_baochai_*。
// 原文依据：维基文库《红楼梦》第28、34、35、36回（繁转简），抄本存 work/yz/c0NN.txt。
// season：本事件要求的时节（春1–23 夏24–45 秋46–68 冬69–90），由 check_nev.js 核对。

const NEV_baochai = [
  {
    id: 'NEV-baochai-01',
    owner: 'baochai',
    cast: ['baochai', 'jiamu'],
    title: '薛宝钗羞笼红麝串',
    ref: '第28回 蒋玉菡情赠茜香罗 薛宝钗羞笼红麝串',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 30, dayMax: 34, hours: [3, 4], weather: null },
    at: 'xingqin', room: '贾母处',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_baochai_hongshe: true },
    summary: '端午前元妃赐节礼，独宝钗与宝玉的一样，宝钗因“金玉”之说越发远着宝玉。宝玉在贾母处要看她的红麝串，宝钗褪下递来，宝玉看着她怔住，忘了去接；宝钗不好意思，丢下串子转身走了。',
    lines: [
      ['旁白', '昨儿贵妃打发人送了端午的节礼来：上等宫扇两柄，红麝香珠二串……宝二爷的同宝姑娘的一样。'],
      ['宝玉', '宝姐姐，我瞧瞧你的红麝串子？'],
      ['旁白', '可巧宝钗左腕上笼着一串，见宝玉问，少不得褪了下来。她生得肌肤丰泽，一时竟褪不下来。'],
      ['宝钗', '（低着头，慢慢地褪）……你瞧罢。'],
      ['旁白', '宝玉忽然想起“金玉”一事来，再看宝钗：脸若银盆，眼似水杏，唇不点而红，眉不画而翠，另具一种妩媚风流，不觉就呆了。'],
      ['旁白', '宝钗褪了串子来递与他，他也忘了接。'],
      ['宝钗', '……'],
      ['旁白', '宝钗见他怔了，自己倒不好意思的，丢下串子，回身便走。'],
      ['宝玉', '（回过神来）宝姐姐——'],
    ],
    choice: {
      prompt: '串子落在案上，宝钗已到门边……',
      options: [
        { text: '拾起串子，追上去还给宝姐姐', sets: { nf_baochai_hongshe_return: true } },
        { text: '由她去，把串子交给鸳鸯转送', sets: { nf_baochai_hongshe_return: false } },
      ],
    },
    video: '腕上红麝串一颗颗褪下的特写；宝玉出神的脸；宝钗低头、红了脸，串子轻轻落在案上，她转身掀帘而去。',
  },
  {
    id: 'NEV-baochai-02',
    owner: 'baochai',
    cast: ['baochai', 'xiren'],
    title: '托丸药 · 早听人一句话',
    ref: '第34回 情中情因情感妹妹 错里错以错劝哥哥',
    bridge: false,
    withGardenEvent: '第36天午–未 随贾母到怡红院看宝玉伤（作息园事，xifeng/baochai events day 36）——本条是那一时段的对白展开，不另占时段',
    bridgeNote: '原著是挨打当天傍晚（“天色将晚”）。本作园事里撕扇在第35天酉时、贾母探伤在第36天午–未时，挨打只能落在两者之间，且 NEV-xiren-03（第32回错诉肺腑）占了第36天辰–巳、NEV-xiren-04（袭人回宝玉“宝姑娘送来的药给你敷上了”）在申–酉，故送药放在第36天午–未，与已有园事“随贾母来看宝玉伤”（作息 baochai.js 第36天，note 里已提第34回托丸药）同时同地，作为那一槽的对白展开；情节不变。',
    season: ['summer'],
    when: { dayMin: 36, dayMax: 36, hours: [6, 7], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_baochai_wanyao: true },
    summary: '宝玉挨了父亲的打，宝钗托着一丸药来，嘱袭人晚上用酒研开敷上。她说了半句“早听人一句话，也不至今日……就是我们看着，心里也疼”，又忙咽住，红了脸低下头。',
    lines: [
      ['宝钗', '晚上把这药用酒研开，替他敷上，把那淤血的热毒散开，可以就好了。'],
      ['袭人', '多谢姑娘。'],
      ['宝钗', '这会子可好些？'],
      ['宝玉', '好了。姐姐请坐。'],
      ['宝钗', '早听人一句话，也不至今日。别说老太太、太太心疼，就是我们看着，心里也疼——'],
      ['旁白', '刚说了半句，又忙咽住，自悔说的话急了，不觉红了脸，低下头只管弄衣带。'],
      ['宝玉', '（心中大畅，倒把疼痛丢在九霄云外了）'],
      ['宝钗', '明儿再来看你，你好生养着罢。'],
      ['袭人', '姑娘倒费心了。改日宝二爷好了，亲自来谢。'],
      ['宝钗', '有什么谢处。你只劝他好生静养，别胡思乱想的就好了。不必惊动老太太、太太众人。'],
    ],
    choice: null,
    video: '宝钗掌心托着一丸药进门；说到“心里也疼”时忽然住口，红着脸低头捻衣带——宝玉看在眼里。',
  },
  {
    id: 'NEV-baochai-03',
    owner: 'baochai',
    cast: ['baochai', 'xiren'],
    title: '绣鸳鸯梦兆绛芸轩',
    ref: '第36回 绣鸳鸯梦兆绛芸轩 识分定情悟梨香院',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 38, dayMax: 41, hours: [6], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: { nf_baochai_wanyao: true }, after: ['NEV-baochai-02'] },
    sets: { nf_baochai_mengzhao: true },
    summary: '盛暑午间，宝玉养伤午睡。宝钗顺路进怡红院，见袭人坐在床边绣一件“鸳鸯戏莲”的活计；袭人出去走走，宝钗不由得拿起针来替她代刺。刚做了两三个花瓣，忽听宝玉在梦中喊：“和尚道士的话如何信得？什么是金玉姻缘，我偏说是木石姻缘！”宝钗不觉怔了。',
    lines: [
      ['旁白', '一入院来，鸦雀无闻，连两只仙鹤在芭蕉下都睡着了。宝玉在床上睡着，袭人坐在身旁做针线。'],
      ['宝钗', '（悄悄的）你也过于小心了，这个屋里哪里还有苍蝇蚊子，还拿蝇帚子赶什么？'],
      ['袭人', '姑娘来了，唬了我一跳。有一种小虫子，从这纱眼里钻进来，人也看不见，只睡着了，咬一口，就像蚂蚁夹的。'],
      ['宝钗', '嗳哟，好鲜亮活计！红莲绿叶，五色鸳鸯，也值的费这么大工夫？'],
      ['袭人', '今儿做的工夫大了，脖子低的怪酸的。好姑娘，你略坐一坐，我出去走走就来。'],
      ['旁白', '宝钗只顾看着活计，不留心便坐在袭人方才坐的所在，见那活计实在可爱，不由的拿起针来，替她代刺。'],
      ['宝玉', '（梦中喊道）和尚道士的话如何信得？什么是金玉姻缘，我偏说是木石姻缘！'],
      ['旁白', '薛宝钗听了这话，不觉怔了。'],
      ['袭人', '（回来，笑道）还没有醒呢。'],
      ['宝钗', '（摇摇头，放下针线）……'],
    ],
    choice: null,
    video: '静悄悄的午后，纱帐、蝇帚、绣绷上一对鸳鸯；宝钗低头刺花瓣，忽听梦话，针停在半空，她慢慢抬眼看床上的人。',
  },
];

return NEV_baochai;
})();
// ---- 剧本/nev_yuanyang.js ----
const NEV_yuanyang = (function(){
// 鸳鸯 · 补写事件（NEV）  2026-12-18
// 规格：剧本/规格.md。原有 GEV0700–0711 不动；命名 flag 一律 nf_yuanyang_*。
// 原文依据：维基文库《红楼梦》第24、46回（繁转简），抄本存 work/yz/c024.txt、c046.txt。
// 尺度：第46回贾赦求妾只经由旁人转述，“大老爷”不出场；第24回删去宝玉凑近闻颈、摩挲的动作，只留讨胭脂的顽话。
// 游戏阶段 flag13：0 未开始 / 1–6 贾琏纠缠之事未了 / 7 稍安 / 8 沁芳亭再泣后 / 9 夜访缀锦阁 / 10 定情 / 90 失踪（不在场）。

const YY_NOT_MISSING = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// 凤姐阶段 24（贾母处对质）、99（失势闭门）时平儿随主子不得闲，带平儿的事件排除这两个值
// 2026-12-18 整合（主管决定6）：第46回“誓绝”与游戏 GEV0708 夜访（以身相许，flag13 9→10）不得在同一局里先后出现。
// 读 GEV0700–0711：flag13=1 只由 GEV0114 选“先不要动这些宝物”（凤姐线 14→20）写入；之后 0701→2、0702→3、0704 选“找老奶奶”→8、
// 0707→9、0708→10。阶段 6（贾赦训斥贾琏）、7（稍安）只能再走到 0706 失踪(90)，到不了 9/10；阶段 0 而凤姐已在 15–18（盗宝线）
// 时 GEV0114 不会再出现，鸳鸯线永远开不了头。所以：
//   NEV-yuanyang-03 誓绝（铰发起誓“横竖不嫁人”）只在 鸳鸯阶段 6/7，或 鸳鸯阶段 0 且凤姐阶段 15–18 时触发；
//   NEV-yuanyang-04 回贾母（同一场戏的不发誓版：只拒大老爷、不起誓、不铰发）在其余阶段触发；两条共用 nf_yuanyang_huimu 互斥，一局只演一次。
//   NEV-yuanyang-02 枫树下把原著“剪了头发作姑子去……一辈子不嫁男人”一句换成同回前半句“老太太在一日，我一日不离这里……三年的孝”，不含誓言。
const VOW_SAFE = [{ stage: { yuanyang: [6, 7] } }, { stage: { yuanyang: [0], xifeng: [15, 16, 17, 18] } }];
const VOW_UNSAFE = [{ stage: { yuanyang: [1, 2, 3, 4, 5, 8, 9, 10] } }, { stage: { yuanyang: [0] }, stageNot: { xifeng: [15, 16, 17, 18] } }];
const XF_OK = [0, 1, 2, 3, 4, 5, 6, 71, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 30, 90];

const NEV_yuanyang = [
  {
    id: 'NEV-yuanyang-01',
    owner: 'yuanyang',
    cast: ['yuanyang', 'xiren'],
    title: '好姐姐，把你嘴上的胭脂赏我',
    ref: '第24回 醉金刚轻财尚义侠 痴女儿遗帕惹相思',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 6, dayMax: 14, hours: [3, 4], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: { yuanyang: YY_NOT_MISSING }, favor: {}, flags: {}, after: [] },
    sets: { nf_yuanyang_yanzhi: true },
    summary: '鸳鸯奉贾母之命来叫宝玉过那边给大老爷请安，歪在床上看袭人的针线。宝玉一面等靴子，一面涎着脸讨她嘴上的胭脂吃；鸳鸯叫袭人出来管他，袭人催着宝玉换衣服，同鸳鸯去见贾母。',
    lines: [
      ['鸳鸯', '你往哪里去了？老太太等着你呢，叫你过那边请大老爷的安去。还不快换了衣服走呢。'],
      ['旁白', '袭人进房去取衣服。宝玉坐在床沿上褪了鞋等靴子，回头见鸳鸯穿着水红绫子袄儿，青缎子背心，低着头看针线。'],
      ['宝玉', '（笑嘻嘻凑过去）好姐姐，把你嘴上的胭脂赏我吃了罢。'],
      ['鸳鸯', '（往后一让）袭人，你出来瞧瞧。你跟他一辈子，也不劝劝，还是这么着。'],
      ['袭人', '左劝也不改，右劝也不改，你到底是怎么样？你再这么着，这个地方可就难住了。'],
      ['宝玉', '好好好，我换衣服就是了。'],
      ['鸳鸯', '快些罢，大老爷身上不好，老太太叫你明儿也过去问问。'],
      ['旁白', '袭人催他穿了衣服，同鸳鸯往前面来见贾母。'],
    ],
    choice: null,
    video: '鸳鸯水红袄子侧坐床沿看绣活；宝玉笑着探身讨胭脂，她一扭身躲开、嗔着唤袭人——轻快的一场，不碰触。',
  },
  {
    id: 'NEV-yuanyang-02',
    owner: 'yuanyang',
    cast: ['yuanyang', 'pinger', 'xiren'],
    title: '枫树下 · 六个眼睛',
    ref: '第46回 尴尬人难免尴尬事 鸳鸯女誓绝鸳鸯偶',
    bridge: false,
    season: ['autumn', 'winter'],
    when: { dayMin: 67, dayMax: 70, hours: [4, 5], weather: null },
    at: 'qinfangting', room: '枫树下山石',
    requires: { stage: { yuanyang: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_yuanyang_refuse: true },
    summary: '大太太来讨鸳鸯给大老爷作屋里人，鸳鸯躲进园子。平儿、袭人在枫树下山石边先取笑、后劝她，鸳鸯赌咒不去；宝玉从山石后笑着走出来，三人都唬了一跳，宝玉拉起伏在石上装睡的鸳鸯，邀她们回怡红院吃茶。',
    lines: [
      ['平儿', '（见左右无人，笑道）新姨娘来了！'],
      ['鸳鸯', '（红了脸）怪道你们串通一气来算计我！'],
      ['鸳鸯', '这话我且放在你心里，且别和二奶奶说：别说大老爷要我做屋里人，就是三媒六聘的娶我去作大老婆，我也不能去。'],
      ['袭人', '（从山石后出来）他们两个都不愿意，我就和老太太说，叫老太太说把你已经许了宝玉了，大老爷也就死了心了。'],
      ['鸳鸯', '人家有为难的事，拿着你们当正经人，你们倒替换着取笑儿！'],
      ['平儿', '你不去未必得干休。大老爷的性子你是知道的。'],
      ['鸳鸯', '（冷笑）老太太在一日，我一日不离这里；若是老太太归西去了，他横竖还有三年的孝呢，没个娘才死了他先纳小老婆的！等过三年，知道又是怎么个光景，那时再说。'],
      ['宝玉', '（从三人身后笑道）四个眼睛没见你？你们六个眼睛竟没见我！'],
      ['袭人', '叫我好找，你哪里来？'],
      ['宝玉', '我从四妹妹那里出来，见你们藏藏躲躲的，我就绕到你身后了。'],
      ['旁白', '鸳鸯已知话俱被宝玉听了，只伏在石头上装睡。'],
      ['宝玉', '（推她）这石头上冷，咱们回房里去，岂不好？我那里有茶。'],
    ],
    choice: {
      prompt: '回到怡红院，平儿、袭人在外间说笑，鸳鸯只是不言语……',
      options: [
        { text: '默默歪在床上，由她们说（原著）', sets: { nf_yuanyang_refuse_comfort: false } },
        { text: '倒一盏茶递给鸳鸯：“姐姐别怕，老太太离不得你。”', sets: { nf_yuanyang_refuse_comfort: true } },
      ],
    },
    video: '深秋红枫，三个丫头并坐山石；鸳鸯红着脸赌咒；宝玉从石后探出头笑；鸳鸯伏石装睡，枫叶落在她背上。',
  },
  {
    id: 'NEV-yuanyang-03',
    owner: 'yuanyang',
    cast: ['yuanyang', 'jiamu', 'wangfuren'],
    title: '鸳鸯女誓绝鸳鸯偶',
    ref: '第46回 尴尬人难免尴尬事 鸳鸯女誓绝鸳鸯偶',
    bridge: false,
    season: ['autumn', 'winter'],
    when: { dayMin: 68, dayMax: 71, hours: [6, 7], weather: null },
    at: 'xingqin', room: '贾母处',
    requires: { stage: {}, anyOf: VOW_SAFE, favor: {}, flags: { nf_yuanyang_refuse: true, nf_yuanyang_huimu: false }, after: ['NEV-yuanyang-02'] },
    sets: { nf_yuanyang_vow: true, nf_yuanyang_huimu: true },
    summary: '鸳鸯被哥嫂逼不过，拉了嫂子到贾母跟前跪下，当着众人哭诉，赌誓一辈子不嫁人，袖里一把剪子铰下半绺头发。贾母气得浑身乱战，错怪了王夫人；宝玉替母亲认了不是。',
    lines: [
      ['鸳鸯', '（跪下，一行哭一行说）因为不依，大老爷越性说我恋着宝玉，不然要等着往外聘，我到天上，这一辈子也跳不出他的手心去。'],
      ['鸳鸯', '我是横了心的，当着众人在这里，我这一辈子莫说是“宝玉”，便是“宝金”“宝银”“宝天王”“宝皇帝”，横竖不嫁人就完了！'],
      ['鸳鸯', '伏侍老太太归了西，我也不跟着我老子娘哥哥去，我或是寻死，或是剪了头发当尼姑去！'],
      ['旁白', '原来她一进来时，便袖了一把剪子，一面说，一面左手打开头发，右手便铰。众人忙来拉住，已剪下半绺来了。'],
      ['贾母', '（气的浑身乱战）我通共剩了这么一个可靠的人，他们还要来算计！'],
      ['贾母', '（向王夫人）你们原来都是哄我的！外头孝敬，暗地里盘算我。'],
      ['王夫人', '（忙站起来，不敢还一言）……'],
      ['贾母', '宝玉，我错怪了你娘，你怎么也不提我，看着你娘受委屈？'],
      ['宝玉', '我偏着娘说大爷大娘不成？通共一个不是，我娘在这里不认，却推谁去？我倒要认是我的不是，老太太又不信。'],
      ['贾母', '这也有理。你快给你娘跪下，你说太太别委屈了，老太太有年纪了，看着宝玉罢。'],
    ],
    choice: null,
    video: '满堂人静；鸳鸯跪着，袖中剪刀一闪，半绺青丝落地；贾母拄杖发抖。全场不露贾赦。',
  },
  {
    id: 'NEV-yuanyang-04',
    owner: 'yuanyang',
    cast: ['yuanyang', 'jiamu', 'wangfuren'],
    title: '鸳鸯女回贾母（不发誓版）',
    ref: '第46回 尴尬人难免尴尬事 鸳鸯女誓绝鸳鸯偶',
    bridge: true,
    bridgeNote: '与 NEV-yuanyang-03 是同一场戏的另一版：鸳鸯线已经开了头（或还可能开头）的局里，鸳鸯以后可能走到 GEV0708 夜访，故去掉原著的誓言（“横竖不嫁人”“剪了头发当尼姑”）和铰发，只保留她当众拒绝大老爷；台词全取原著第46回，只删不添，旁白一句为衔接。',
    season: ['autumn', 'winter'],
    when: { dayMin: 68, dayMax: 71, hours: [6, 7], weather: null },
    at: 'xingqin', room: '贾母处',
    requires: { stage: {}, anyOf: VOW_UNSAFE, favor: {}, flags: { nf_yuanyang_refuse: true, nf_yuanyang_huimu: false }, after: ['NEV-yuanyang-02'] },
    sets: { nf_yuanyang_huimu: true, nf_yuanyang_refuse_gm: true },
    summary: '鸳鸯被哥嫂逼不过，拉了嫂子到贾母跟前跪下，当着众人哭诉大老爷相逼，说老太太便是逼她也不能从命。贾母气得浑身乱战，错怪了王夫人；宝玉替母亲认了不是。这一版鸳鸯不起誓、不铰发。',
    lines: [
      ['鸳鸯', '（拉了嫂子到贾母跟前跪下，一行哭一行说）因为不依，方才大老爷越性说我恋着宝玉，不然要等着往外聘，我到天上，这一辈子也跳不出他的手心去，终久要报仇。'],
      ['鸳鸯', '就是老太太逼着我，我一刀抹死了，也不能从命！若有造化，我死在老太太之先。'],
      ['旁白', '说着哽咽难言，伏在地下只是哭。众人忙上来搀住。'],
      ['贾母', '（气的浑身乱战）我通共剩了这么一个可靠的人，他们还要来算计！'],
      ['贾母', '（向王夫人）你们原来都是哄我的！外头孝敬，暗地里盘算我。'],
      ['王夫人', '（忙站起来，不敢还一言）……'],
      ['贾母', '宝玉，我错怪了你娘，你怎么也不提我，看着你娘受委屈？'],
      ['宝玉', '我偏着娘说大爷大娘不成？通共一个不是，我娘在这里不认，却推谁去？我倒要认是我的不是，老太太又不信。'],
      ['贾母', '这也有理。你快给你娘跪下，你说太太别委屈了，老太太有年纪了，看着宝玉罢。'],
    ],
    choice: null,
    video: '满堂人静；鸳鸯跪着哭诉，贾母拄杖发抖；没有剪刀、没有誓言。全场不露贾赦。',
  },
];

return NEV_yuanyang;
})();
// ---- 剧本/nev_zijuan.js ----
const NEV_zijuan = (function(){
// 紫鹃 · 配角小弧线（挂黛玉线）  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_zijuan_*。owner=zijuan，cast 含黛玉。
// 原文依据：维基文库《红楼梦》第30、57回（繁转简），抄本存 work/yz/c030.txt、c057.txt。
// 与游戏关系：游戏里紫鹃只有挡驾/传话（GEV0203、0211、0212、02121），没有“情辞试忙玉”，故可写。
//   短剧第14集《情辞试忙玉》已拍过同一回，这里的对白与第14集同取原著第57回，互不冲突。
// 黛玉阶段 flag03：0 未入园、1–2 卧病、91 结局向卧病 = 不触发（offstage/sick/pending）；
//   30–39 赌气期间紫鹃在门外挡驾（GEV0212），与第30回“开门迎宝玉”相反，故第30回一条排除；
//   第57回两条只放春天（第8–15天），那时黛玉只可能在 3–12。

const DY_OK = [3, 4, 5, 6, 10, 11, 12];

const NEV_zijuan = [
  {
    id: 'NEV-zijuan-01',
    owner: 'zijuan',
    hang: 'daiyu',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['zijuan'],
    title: '慧紫鹃情辞试忙玉',
    ref: '第57回 慧紫鹃情辞试忙玉 慈姨妈爱语慰痴颦',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 8, dayMax: 17, hours: [6, 7], weather: null },
    at: 'qinfangting', room: '沁芳亭后桃花树下',
    requires: { stage: { daiyu: DY_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_zijuan_shiyu: true },
    summary: '黛玉歇午觉，紫鹃在回廊做针线，对宝玉说“从此咱们只可说话，别动手动脚的”，携了针线进屋。宝玉呆坐在沁芳亭后桃花树下落泪。紫鹃寻来，挨着他坐，借燕窝一事说起“明年家去”，编了林姑娘要回苏州的话试他；宝玉如头顶响了个焦雷，一头热汗、满脸紫胀，呆住了。',
    lines: [
      ['旁白', '方才回廊上，宝玉见她穿得单薄，说她不该在风口里坐着；紫鹃只道：“从此咱们只可说话，别动手动脚的。一年大二年小的，叫人看着不尊重。”便携了针线进屋去了。'],
      ['紫鹃', '（寻到桃花树下，含笑）我不过说了那两句话，为的是大家好，你就赌气跑了这风地里来哭，作出病来唬我。'],
      ['宝玉', '谁赌气了！我想你们既这样说，自然别人也是这样说，将来渐渐的都不理我了，我所以想着自己伤心。'],
      ['紫鹃', '（挨着他坐了）前日你和姑娘才说了一句“燕窝”就歇住了——原来是你在老太太跟前说了，这又多谢你费心。'],
      ['宝玉', '这要天天吃惯了，吃上三二年就好了。'],
      ['紫鹃', '在这里吃惯了，明年家去，哪里有这闲钱吃这个。'],
      ['宝玉', '（吃了一惊）谁？往那个家去？'],
      ['紫鹃', '你妹妹回苏州家去。林家虽贫到没饭吃，也是世代书宦之家，断不肯将他家的人丢在亲戚家，落人的耻笑。早则明年春天，迟则秋天。'],
      ['紫鹃', '前日夜里姑娘和我说了，叫我告诉你：将从前小时顽的东西，有她送你的，叫你都打点出来还她。她也将你送她的打叠了在那里呢。'],
      ['旁白', '宝玉听了，便如头顶上响了一个焦雷一般。紫鹃看他怎样回答，只不作声。'],
      ['紫鹃', '（见他呆了，起身）你且坐着，我回去了。'],
    ],
    choice: null,
    video: '早春桃花树下，宝玉托腮呆坐；紫鹃挨着坐下，语气轻巧；“回苏州”三字一出，宝玉脸色一点点变白、眼神直了。',
  },
  {
    id: 'NEV-zijuan-02',
    owner: 'zijuan',
    hang: 'daiyu',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['zijuan', 'xiren'],
    title: '活着一处活着',
    ref: '第57回 慧紫鹃情辞试忙玉 慈姨妈爱语慰痴颦',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 9, dayMax: 18, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: { daiyu: DY_OK }, favor: {}, flags: { nf_zijuan_shiyu: true }, after: ['NEV-zijuan-01'] },
    sets: { nf_zijuan_huahui: true },
    summary: '宝玉急痛迷心病倒，死拉着紫鹃不放，贾母只得命紫鹃在怡红院守着他。几日后宝玉渐好，无人时拉她问为什么唬他；紫鹃说出实话：她是替姑娘着急，怕姑娘回去了自己也得跟去。宝玉道：“活着，咱们一处活着；不活着，咱们一处化灰化烟。”紫鹃心下暗暗筹划，收拾铺盖回潇湘馆，宝玉留下她一面小菱花镜。',
    lines: [
      ['袭人', '（笑向紫鹃）都是你闹的，还得你来治。也没见我们这呆子听了风就是雨，往后怎么好。'],
      ['宝玉', '（无人时拉她的手）你为什么唬我？'],
      ['紫鹃', '不过是哄你顽的，你就认真了。那些顽话都是我编的。林家实没了人口，纵有人来接，老太太必不放去的。'],
      ['宝玉', '便老太太放去，我也不依。'],
      ['宝玉', '我只愿这会子立刻我死了，把心迸出来你们瞧见了，然后连皮带骨一概都化成一股灰，——灰还有形迹，不如再化一股烟，一阵大乱风吹的四面八方都登时散了，这才好！'],
      ['紫鹃', '（忙握他的嘴，替他擦眼泪）你不用着急。这原是我心里着急，故来试你。'],
      ['紫鹃', '我并不是林家的人，偏把我给了林姑娘使。偏生她又和我极好，一时一刻我们两个离不开。她倘或要去了，我必要跟了她去的……所以设出这谎话来问你，谁知你就傻闹起来。'],
      ['宝玉', '原来是你愁这个，所以你是傻子。从此后再别愁了。我只告诉你一句趸话：活着，咱们一处活着，不活着，咱们一处化灰化烟，如何？'],
      ['旁白', '紫鹃听了，心下暗暗筹划。'],
      ['紫鹃', '你也好了，该放我回去瞧瞧我们那一个去了。'],
      ['宝玉', '正是这话。我看见你文具里头有三两面镜子，你把那面小菱花的给我留下罢。我搁在枕头旁边，睡着好照。'],
    ],
    choice: null,
    video: '灯下病床，宝玉攥着紫鹃的手说“化灰化烟”，紫鹃伸手掩住他的嘴；临走她把一面小菱花镜放在枕边。',
  },
  {
    id: 'NEV-zijuan-03',
    owner: 'zijuan',
    hang: 'daiyu',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['zijuan', 'daiyu'],
    title: '紫鹃开门 · 姑娘太浮躁了些',
    ref: '第30回 宝钗借扇机带双敲 龄官划蔷痴及局外',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 30, dayMax: 34, hours: [7, 8], weather: null },
    at: 'xiaoxiang', room: '大厅',
    requires: { stage: { daiyu: DY_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_zijuan_kaimen: true },
    summary: '清虚观回来宝黛又拌了嘴，宝玉砸玉、黛玉剪了穗子。紫鹃劝黛玉“宝玉只有三分不是，姑娘倒有七分不是”；院外叫门，黛玉说“不许开门”，紫鹃偏说这么热天毒日头晒坏了他如何使得，开门迎宝玉进来，然后退开，让他们自己说话。',
    lines: [
      ['紫鹃', '若论前日之事，竟是姑娘太浮躁了些。别人不知宝玉那脾气，难道咱们也不知道的。为那玉也不是闹了一遭两遭了。'],
      ['黛玉', '你倒来替人派我的不是。我怎么浮躁了？'],
      ['紫鹃', '好好的，为什么又剪了那穗子？岂不是宝玉只有三分不是，姑娘倒有七分不是。我看他素日在姑娘身上就好，皆因姑娘小性儿，常要歪派他，才这么样。'],
      ['旁白', '只听院外叫门。'],
      ['紫鹃', '（听了一听，笑道）这是宝玉的声音，想必是来赔不是来了。'],
      ['黛玉', '不许开门！'],
      ['紫鹃', '姑娘又不是了。这么热天毒日头地下，晒坏了他如何使得呢！'],
      ['紫鹃', '（开了门，笑道）我只当是宝二爷再不上我们这门了，谁知这会子又来了。'],
      ['宝玉', '你们把极小的事倒说大了。好好的为什么不来？我便死了，魂也要一日来一百遭。妹妹可大好了？'],
      ['紫鹃', '身上病好了，只是心里气不大好。'],
      ['旁白', '紫鹃让他进去，自己悄悄退到廊下，把帘子放了下来。'],
    ],
    choice: null,
    video: '盛夏毒日头下竹影满地；紫鹃一手推门一手掩口笑；她让宝玉进屋，自己退到廊下把湘帘放下。',
  },
];

return NEV_zijuan;
})();
// ---- 剧本/nev_yinger.js ----
const NEV_yinger = (function(){
// 莺儿 · 配角小弧线（挂宝钗线）  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_yinger_*。owner=yinger，cast 含宝钗。
// 原文依据：维基文库《红楼梦》第59、35回，及项目原著稿第20回（繁转简），抄本存 work/yz/、/workspace/work/honglou/script/yuanzhu/c020.txt。
// 与游戏关系：游戏里没有莺儿。第8回“金锁上两句话是一对儿”游戏已有（GEV0405 宝钗找锁片），不重复。
// 2026-12-19 天数均衡二轮：NEV-yinger-03 改回宽窗口 75–85 巳午（保可达率）。

const NEV_yinger = [
  {
    id: 'NEV-yinger-01',
    owner: 'yinger',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['yinger'],
    title: '柳堤编花篮',
    ref: '第59回 柳叶渚边嗔莺咤燕 绛芸轩里召将飞符',
    bridge: true,
    bridgeNote: '原著这一段宝玉不在场（与莺儿同行的是蕊官，后来春燕的姑妈来吵）。本作让宝玉路过柳堤、看莺儿编篮，只取莺儿编篮、“这一个咱们送林姑娘”几句原话；不写婆子吵闹，也不写“分了地基”（那是第56回探春兴利之后的事，本作时间线里还没发生）。宝钗只以画外音出现一句（原著她在蘅芜苑差莺儿去取硝），cast 列宝钗以挂线。',
    season: ['spring'],
    when: { dayMin: 7, dayMax: 16, hours: [4, 5], weather: null },
    at: 'liaoting', room: '柳堤',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_yinger_lanzi: true },
    summary: '宝钗差莺儿去潇湘馆要蔷薇硝，莺儿走到柳堤，见柳叶才吐浅碧、丝若垂金，一时兴起，且不去取硝，一行走一行折嫩柳编出个玲珑过梁的花篮，随路采花放上。宝玉路过看她编，她说这一个要送林姑娘，回来再多编几个大家顽。',
    lines: [
      ['宝钗（画外）', '前儿剩的都给了妹子。颦儿配了许多，我正要和她要些。莺儿，你去潇湘馆取些蔷薇硝来。'],
      ['旁白', '莺儿出了蘅芜苑，顺着柳堤走来。柳叶才吐浅碧，丝若垂金。'],
      ['莺儿', '（自言自语）什么编不得？顽的使的都可。等我摘些下来，带着这叶子编个花篮儿。'],
      ['旁白', '她且不去取硝，挽翠披金，采了许多嫩条，一行走一行编。'],
      ['宝玉', '莺儿，你手里编的是什么？'],
      ['莺儿', '二爷瞧，拿柳条子编个花篮儿，采了各色花放在里头，才是好顽呢。'],
      ['宝玉', '好精巧！你不是去取硝的么？'],
      ['莺儿', '这就去。这一个咱们送林姑娘，回来咱们再多采些，编几个大家顽。'],
      ['旁白', '篮子编成，玲珑过梁，枝上自有本来翠叶满布，将花放上，却也别致有趣。'],
      ['宝玉', '回来也替我编一个。'],
      ['莺儿', '（笑）二爷只管等着。'],
    ],
    choice: null,
    video: '早春柳堤，嫩黄柳丝；莺儿边走边编，花篮在指间一点点成形，插上几枝花递给镜头。',
  },
  {
    id: 'NEV-yinger-02',
    owner: 'yinger',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['yinger', 'baochai', 'xiren'],
    title: '黄金莺巧结梅花络',
    ref: '第35回 白玉钏亲尝莲叶羹 黄金莺巧结梅花络',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 37, dayMax: 37, hours: [6, 7], weather: null },
    at: 'yihong', room: '缀锦阁厢房',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_yinger_luozi: true },
    summary: '宝玉养伤，烦宝钗叫莺儿来打几根络子。宝玉看她打络子，问年纪、问姓，笑她“果然是个黄莺儿”；莺儿说她们姑娘“有几样世人都没有的好处呢，模样儿还在次”。正说着宝钗来了，出主意用金线配黑珠儿线，打个络子把玉络上。',
    lines: [
      ['莺儿', '装什么的络子？'],
      ['宝玉', '不管装什么的，你都每样打几个罢。'],
      ['莺儿', '（拍手笑）这还了得！要这样，十年也打不完了。'],
      ['宝玉', '汗巾子就好。大红的。'],
      ['莺儿', '大红的须是黑络子才好看的，或是石青的才压的住颜色。'],
      ['宝玉', '松花色配什么？'],
      ['莺儿', '松花配桃红。'],
      ['宝玉', '你十几岁了？本姓什么？'],
      ['莺儿', '十六岁了。姓黄。我的名字本来是两个字，叫作金莺。姑娘嫌拗口，就单叫莺儿。'],
      ['宝玉', '这个名姓倒对了，果然是个黄莺儿。'],
      ['莺儿', '你还不知道我们姑娘有几样世人都没有的好处呢，模样儿还在次。'],
      ['宝钗', '（进来）怎么这样静悄悄的！这有什么趣儿，倒不如打个络子把玉络上呢。'],
      ['宝钗', '若用杂色断然使不得，大红又犯了色，黄的又不起眼，黑的又过暗。把那金线拿来，配着黑珠儿线，一根一根的拈上，打成络子，这才好看。'],
      ['宝玉', '（拍手）倒是姐姐说得是！袭人，快取金线来。'],
    ],
    choice: {
      prompt: '莺儿说到一半：“我告诉你，你可不许又告诉他去。”',
      options: [
        { text: '“这个自然的。好姐姐，细细告诉我听。”', sets: { nf_yinger_secret: true } },
        { text: '“罢了，你们姑娘的好处，我自己慢慢看。”', sets: { nf_yinger_secret: false } },
      ],
    },
    video: '彩线在莺儿指间翻飞成攒心梅花；宝钗俯身看半截络子，提一缕金线配到通灵玉上。',
  },
  {
    id: 'NEV-yinger-03',
    owner: 'yinger',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['yinger', 'baochai', 'xiangling'],
    title: '赶围棋 · 一个作爷的还赖我们这几个钱',
    ref: '第20回 王熙凤正言弹妒意 林黛玉俏语谑娇音',
    bridge: false,
    season: ['winter'],
    when: { dayMin: 75, dayMax: 85, hours: [5, 6], weather: null },   // 2026-12-19 天数均衡二轮：改回原宽窗口（保可达率），第81–83天改由新补的 X-15、X-18 等填
    at: 'hengwu', room: '大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_yinger_ganweiqi: true },
    summary: '正月闺阁忌针，宝钗、香菱、莺儿赶围棋作耍，贾环也要顽。贾环输急了，抓起骰子硬说是六点；宝钗喝莺儿放下钱来，莺儿委屈嘟囔“前儿我和宝二爷顽，他输了那些，也没着急”。宝玉走来，把哭着的贾环打发到别处顽去。',
    lines: [
      ['旁白', '正月内闺阁中忌针，都是闲时。宝钗、香菱、莺儿三个赶围棋作耍，贾环也上来坐了一处。'],
      ['莺儿', '（拍手）幺！'],
      ['贾环', '（瞪着眼）六——七——八！（伸手抓起骰子就拿钱）是个六点！'],
      ['莺儿', '分明是个幺！'],
      ['宝钗', '越大越没规矩，难道爷们还赖你？还不放下钱来呢！'],
      ['莺儿', '（放下钱，嘟囔）一个作爷的，还赖我们这几个钱，连我也不放在眼里。前儿我和宝二爷顽，他输了那些，也没着急。下剩的钱，还是几个小丫头子们一抢，他一笑就罢了。'],
      ['贾环', '我拿什么比宝玉呢。你们怕他，都和他好，都欺负我不是太太养的。（哭起来）'],
      ['宝钗', '好兄弟，快别说这话，人家笑话你。（又骂莺儿）'],
      ['宝玉', '（走进来）大正月里哭什么？这里不好，你别处顽去。你原是来取乐顽的，既不能取乐，就往别处去寻乐顽去。哭一会子，难道算取乐顽了不成？'],
      ['旁白', '贾环只得去了。莺儿低着头收棋子，眼圈还红着。'],
    ],
    choice: {
      prompt: '贾环走了，莺儿还委屈着。',
      options: [
        { text: '笑说：“方才那一局算你赢，钱是你的。”', sets: { nf_yinger_weiqi_comfort: true } },
        { text: '不提这事，坐下陪宝姐姐再赶一局', sets: { nf_yinger_weiqi_comfort: false } },
      ],
    },
    video: '炕桌上围棋子和铜钱，骰子乱转；莺儿噘嘴放钱；宝玉掀帘进来，一句话把场面压住。',
  },
];

return NEV_yinger;
})();
// ---- 剧本/nev_xiangling.js ----
const NEV_xiangling = (function(){
// 香菱 · 配角小弧线（挂宝钗线）  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_xiangling_*。owner=xiangling，cast 含宝钗。
// 原文依据：维基文库《红楼梦》第62、48、49回（繁转简），抄本存 work/yz/c062.txt、c048.txt、c049.txt。
// 与作息关系：作息 others.js 已有“香菱学诗”秋季槽（第55–64天申时在潇湘馆向黛玉请教，3D 园事 xiangling）——
//   这里不重写拜师，只补它的前因（宝钗“得陇望蜀”）、中段（苦吟成痴）和结果（梦中得句），与该槽首尾呼应。
// 香菱在游戏里没有，作息里第1天起就随宝钗住蘅芜苑，所以第48回“搬进园”的说法改为“趁空学诗”。
// 2026-12-19 天数均衡二轮：新增 NEV-xiangling-05（第7回，早期戏）、NEV-xiangling-06（第49回，冬日），抄本 work/balance2/yz/c007.txt、c049.txt。

const NEV_xiangling = [
  {
    id: 'NEV-xiangling-01',
    owner: 'xiangling',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['xiangling', 'xiren'],
    title: '呆香菱情解石榴裙',
    ref: '第62回 憨湘云醉眠芍药裀 呆香菱情解石榴裙',
    bridge: false,
    bridgeNote: '三处小改以合本作时间线：①不写荳官“你汉子去了大半年”的取笑（游戏里薛蟠一直在府）；②裙子来历不说“琴姑娘带来的”（宝琴本作未出场），只说是新做的、和宝姑娘一人一条；③袭人那条不说“因有孝不穿”（袭人母丧在本作冬天），改为“还没上身”。情节不变。',
    season: ['summer'],
    when: { dayMin: 42, dayMax: 42, hours: [7], weather: null },
    at: 'hongxiang', room: '芍药栏外草地',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiangling_qunzi: true },
    summary: '红香圃寿宴后，香菱和小丫头们斗草，她拿出一枝“夫妻蕙”被众人笑闹，滚在草地上，新石榴红绫裙拖进了泥水。宝玉替她发愁，回去请袭人拿一条一模一样的来给她换上；香菱叫宝玉背过脸去换了裙子。宝玉把夫妻蕙与并蒂菱用落花铺垫埋了；香菱回头叮嘱：“裙子的事可别向你哥哥说才好。”',
    lines: [
      ['香菱', '我有夫妻蕙。一箭一花为兰，一箭数花为蕙。凡蕙有两枝，并头结花者为夫妻蕙。我这枝并头的，怎么不是？'],
      ['旁白', '众人笑闹着将她压倒，滚在草地下；一旁一汪积雨，香菱的半扇裙子都污湿了。'],
      ['宝玉', '怎么散了？嗳呀，怎么就拖在泥里了？可惜这石榴红绫最不经染。'],
      ['香菱', '这是新做的，姑娘做了一条，我做了一条，今儿才上身。'],
      ['宝玉', '你快休动，只站着方好，不然连小衣儿膝裤鞋面都要拖脏。袭人做了一条和这个一模一样的，还没上身，竟送了你换下这个来，如何？'],
      ['香菱', '（想了一想）就是这样罢了，别辜负了你的心。我等着你，千万叫她亲自送来才好。'],
      ['袭人', '（捧了裙子来）我说你太淘气了，足的淘出个故事来才罢。'],
      ['香菱', '（红了脸）多谢姐姐了。二爷背过脸去。'],
      ['旁白', '宝玉背转身，蹲在地下，用树枝抠了个坑，先抓些落花来铺垫了，将那夫妻蕙与并蒂菱安放好，又将些落花来掩了，方撮土掩埋平服。'],
      ['香菱', '（拉他的手，笑）这又叫做什么？怪道人人说你惯会鬼鬼祟祟使人肉麻的事。你瞧瞧，你这手弄的泥乌苔滑的，还不快洗去。'],
      ['香菱', '（走了几步，又转身回来）裙子的事可别向你哥哥说才好。'],
      ['宝玉', '可不我疯了，往虎口里探头儿去呢。'],
    ],
    choice: null,
    video: '夏日草地上满兜花草；石榴红裙一角浸在绿水里；宝玉背身蹲着埋花，香菱在他身后系好新裙，回头一笑。',
  },
  {
    id: 'NEV-xiangling-02',
    owner: 'xiangling',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['xiangling', 'baochai'],
    title: '得陇望蜀 · 好姑娘，教给我作诗罢',
    ref: '第48回 滥情人情误思游艺 慕雅女雅集苦吟诗',
    bridge: true,
    season: ['autumn'],
    when: { dayMin: 52, dayMax: 55, hours: [3, 4, 5], weather: null },
    at: 'hengwu', room: '大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiangling_xueshi: true },
    summary: '香菱央宝钗教她作诗，宝钗笑她“得陇望蜀”，叫她先各处问候一遍。宝玉在座，香菱说起爱陆放翁“重帘不卷留香久”；宝钗叫她只管去找颦儿。此后香菱便天天往潇湘馆去请教（接作息里的“香菱学诗”）。',
    lines: [
      ['香菱', '好姑娘，你趁着这个工夫，教给我作诗罢。'],
      ['宝钗', '我说你“得陇望蜀”呢。我劝你先从老太太起，各处各人你都瞧瞧，问候一声儿。回来再到各姑娘房里走走。'],
      ['香菱', '我只爱陆放翁的诗“重帘不卷留香久，古砚微凹聚墨多”，说的真有趣！'],
      ['宝玉', '这两句浅近了些。林妹妹说过，一入了这个格局，再学不出来的。'],
      ['香菱', '那我该读什么？'],
      ['宝钗', '你要真学，只管拿了去找颦儿。我是不管的，作诗原不是你我分内之事。'],
      ['香菱', '（笑）姑娘又说这话。我只是心里羡慕，才学着顽罢了。'],
      ['宝玉', '这也算自暴自弃了。你去罢，她那里有《王摩诘全集》。'],
    ],
    choice: null,
    bridgeNote: '原著拜师一段在潇湘馆，宝玉不在；这里把“得陇望蜀”（原在蘅芜苑香菱与宝钗之间）与宝玉对陆放翁两句的评语合在一场。宝玉“这两句浅近”是转述黛玉原话“断不可学这样的诗……一入了这个格局，再学不出来的”；“这也算自暴自弃了”是宝玉第48回原话（原是对探春黛玉说）；宝钗“作诗原不是你我分内之事”取自第42回宝钗劝黛玉语。情节方向（宝钗推香菱去找黛玉学诗）与原著同。',
    video: '秋日蘅芜苑，香菱捧书央求，宝钗低头做针线、嘴角含笑。',
  },
  {
    id: 'NEV-xiangling-03',
    owner: 'xiangling',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['xiangling', 'baochai'],
    title: '苦吟 · 这正是“地灵人杰”',
    ref: '第48回 滥情人情误思游艺 慕雅女雅集苦吟诗',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 56, dayMax: 62, hours: [6, 7], weather: null },
    at: 'hengwu', room: '池边山石',
    requires: { stage: {}, favor: {}, flags: { nf_xiangling_xueshi: true }, after: ['NEV-xiangling-02'] },
    sets: { nf_xiangling_kuyin: true },
    summary: '香菱咏月头两首都被说不好，越性连房也不入，只在池边树下或坐在山石上出神，或蹲在地下抠土。宝钗、宝玉远远站在山坡上瞧她：她皱一回眉，又自己含笑一回。宝钗说她“定要疯了”，宝玉叹“地灵人杰”；宝钗回他一句“你能够像她这苦心就好了”。',
    lines: [
      ['旁白', '香菱默默的回来，越性连房也不入，只在池边树下，或坐在山石上出神，或蹲在地下抠土，来往的人都诧异。'],
      ['宝钗', '（在山坡上）这个人定要疯了！昨夜嘟嘟哝哝直闹到五更天才睡下，没一顿饭的工夫天就亮了。'],
      ['宝钗', '我就听见她起来了，忙忙碌碌梳了头就找颦儿去。一回来了，呆了一日，作了一首又不好，这会子自然另作呢。'],
      ['宝玉', '这正是“地灵人杰”，老天生人再不虚赋情性的。我们成日叹说可惜她这么个人竟俗了，谁知到底有今日。可见天地至公。'],
      ['宝钗', '你能够像她这苦心就好了，学什么有个不成的。'],
      ['旁白', '宝玉不答。只见香菱皱一回眉，又自己含笑一回。'],
      ['香菱', '（喃喃）月挂中天夜色寒……不好，不好。非银非水映窗寒……也不好。'],
      ['宝钗', '何苦自寻烦恼。都是颦儿引的你，我和她算帐去。你本来呆头呆脑的，再添上这个，越发弄成个呆子了。'],
      ['香菱', '好姑娘，别混我。'],
    ],
    choice: null,
    video: '秋水池边，香菱蹲在地上拿树枝划字；远处山坡上宝钗、宝玉并肩看她，一个摇头一个点头。',
  },
  {
    id: 'NEV-xiangling-04',
    owner: 'xiangling',
    hang: 'baochai',            // 挂在哪位姑娘的线上（cast 只列真正出场的人）
    cast: ['xiangling', 'baochai'],
    title: '梦中得句 · 精华欲掩料应难',
    ref: '第48回 慕雅女雅集苦吟诗；第49回 琉璃世界白雪红梅',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 58, dayMax: 65, hours: [3, 4], weather: null },
    at: 'qinfangting', room: '亭中',
    requires: { stage: {}, favor: {}, flags: { nf_xiangling_kuyin: true }, after: ['NEV-xiangling-03'] },
    sets: { nf_xiangling_deju: true },
    summary: '香菱翻腾了一夜，五更才朦胧睡去，天亮时梦中笑道“可是有了”，醒来录出八句，兴冲冲拿去找人。刚到沁芳亭，宝钗正对众人说她梦里作诗说梦话；香菱递上诗：“若使得，我便还学，若还不好，我就死了这作诗的心了。”众人都道“这首不但好，而且新巧有意趣”。',
    lines: [
      ['香菱', '（梦中笑道）可是有了，难道这一首还不好？'],
      ['宝钗', '（唤醒她）得了什么？你这诚心都通了仙了。学不成诗，还弄出病来呢。'],
      ['旁白', '香菱梳洗已毕，忙录出来，自己并不知好歹，拿了一径往沁芳亭来。'],
      ['宝钗', '（在亭中，向宝玉笑）她昨夜梦里还作诗说梦话呢。'],
      ['香菱', '你们看这一首。若使得，我便还学，若还不好，我就死了这作诗的心了。'],
      ['宝玉', '（念）精华欲掩料应难，影自娟娟魄自寒。一片砧敲千里白，半轮鸡唱五更残。'],
      ['宝玉', '绿蓑江上秋闻笛，红袖楼头夜倚栏。博得嫦娥应借问，缘何不使永团圆！'],
      ['宝钗', '这首不但好，而且新巧有意趣。'],
      ['宝玉', '可知俗语说“天下无难事，只怕有心人”。社里一定请你了。'],
      ['香菱', '（心下不信）姑娘，二爷，你们别哄我。'],
    ],
    choice: {
      prompt: '香菱只管追问“真的使得？”',
      options: [
        { text: '“真的。下回起社，我替你写个帖子。”', sets: { nf_xiangling_invite: true } },
        { text: '“你自己再念三遍，就知道好不好了。”', sets: { nf_xiangling_invite: false } },
      ],
    },
    video: '晨光里香菱捧着诗稿一路小跑上亭；宝玉朗声念诗，镜头落在“缘何不使永团圆”；香菱眼眶一红，又笑了。',
  },
  // ---- 2026-12-19 天数均衡二轮补写（早期戏 + 冬日空档） ----
  {
    id: 'NEV-xiangling-05',
    owner: 'xiangling',
    hang: 'baochai',
    cast: ['xiangling', 'baochai'],
    title: '冷香丸 · 不记得了',
    ref: '第7回 送宫花贾琏戏熙凤 宴宁府宝玉会秦钟',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（香菱开头第1–41天无戏，补一条早期戏）。原著在梨香院：周瑞家的来回话，宝钗讲冷香丸，薛姨妈叫香菱捧出宫花匣，周瑞家的出门见香菱，拉手细看，问她身世，香菱都摇头说“不记得了”。本作香菱随宝钗住蘅芜苑，故放在蘅芜苑；宫花一节已由 NEV-xichun-04（冬天）写了，这里不提宫花，只取冷香丸与问香菱身世两段；冷香丸配方里四季花蕊、节气雨露一段略去（窗口在夏天，不念别季字眼）。金钏不在名册，“像蓉大奶奶的品格儿”一句归周瑞家的。宝玉原著不在场，补两句。周瑞家的不在名册，以配角在对白中出场。',
    season: ['summer'],
    when: { dayMin: 26, dayMax: 26, hours: [4, 5], weather: null },
    at: 'hengwu', room: '蘅芜苑·大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xiangling_bujide: true },
    summary: '周瑞家的到蘅芜苑来回话，问起宝钗的病，宝钗说吃的是癞头和尚说下的“冷香丸”。香菱捧茶进来，周瑞家的拉着她的手细细看了一会，说竟有些像东府里蓉大奶奶的品格儿，又问她几岁来的、父母在何处、本处是哪里人，香菱都摇头说“不记得了”。宝玉在旁听了，半日无语。',
    lines: [
      ['旁白', '周瑞家的到蘅芜苑来回话，宝钗家常打扮，正坐在炕里边描花样子。'],
      ['周瑞家的', '姑娘这病，到底吃什么药才好？'],
      ['宝钗', '再不要提吃药。后来还亏了一个和尚，说了个海上方，这也是那癞头和尚说下的，叫作“冷香丸”。'],
      ['周瑞家的', '这病发了时到底觉怎么着？'],
      ['宝钗', '也不觉甚怎么着，只不过喘嗽些，吃一丸下去也就好些了。'],
      ['旁白', '只听帘栊响处，香菱笑嘻嘻地捧了茶进来。周瑞家的拉了她的手，细细的看了一会。'],
      ['周瑞家的', '（向宝玉笑）倒好个模样儿，竟有些像咱们东府里蓉大奶奶的品格儿。'],
      ['周瑞家的', '（又问香菱）你几岁投身到这里？你父母今在何处？今年十几岁了？本处是哪里人？'],
      ['香菱', '（想了一想，都摇头）不记得了。'],
      ['旁白', '周瑞家的听了，倒反为叹息伤感一回。'],
      ['宝玉', '（低声）连自家是哪里人，也记不得了？'],
      ['香菱', '（仍是笑）记不得了。如今跟着姑娘，也很好。'],
      ['宝钗', '（放下笔）香菱，把那新描的花样子拿来，给周姐姐瞧瞧。'],
    ],
    choice: null,
    video: '夏日蘅芜苑，帘栊一响，香菱捧茶进来，被周瑞家的拉住手端详；她想了想，笑着摇头，眼里却是空的。',
  },
  {
    id: 'NEV-xiangling-06',
    owner: 'xiangling',
    hang: 'baochai',
    cast: ['xiangling', 'xiangyun', 'baochai'],
    title: '呆香菱之心苦 疯湘云之话多',
    ref: '第49回 琉璃世界白雪红梅 脂粉香娃割腥啖膻',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第71天冬日空档；香菱第65天后再无戏）。原著湘云挪到蘅芜苑与宝钗同住，香菱缠着她谈诗，没昼没夜，宝钗笑她两个；宝琴、宝玉、黛玉随后才来。本作湘云住处不变（作息红香圃），只说她来蘅芜苑谈诗；宝琴不在名册，略去孔雀裘一段；宝玉在场，补两句。香菱末一句取第48回她求宝钗时“就是我的造化了”的话意。接在香菱学诗三条（NEV-xiangling-02–04，秋天）之后。',
    season: ['winter'],
    when: { dayMin: 71, dayMax: 71, hours: [3, 4, 5], weather: null },
    at: 'hengwu', room: '蘅芜苑·大厅',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: {}, after: [] },
    sets: { nf_xiangling_shimo: true },
    summary: '湘云到蘅芜苑来，香菱又缠着她请教作诗，湘云越发高了兴，杜工部、韦苏州、温八叉、李义山高谈阔论起来。宝钗笑说聒噪得受不得，放着两个现成的诗家不知道——“呆香菱之心苦，疯湘云之话多”。两人都笑了。',
    lines: [
      ['旁白', '宝玉到蘅芜苑，只听里头湘云正高谈阔论，香菱捧着诗本子听得出神。'],
      ['湘云', '……所以杜工部之沉郁，韦苏州之淡雅，是一样；温八叉之绮靡，李义山之隐僻，又是一样。'],
      ['香菱', '好姑娘，你再讲讲那“淡雅”。'],
      ['宝钗', '（笑）我实在聒噪的受不得了。一个女孩儿家，只管拿着诗作正经事讲起来，叫有学问的人听了，反笑话说不守本分的。'],
      ['宝钗', '一个香菱没闹清，偏又添了你这么个话口袋子。放着两个现成的诗家不知道，提那些死人做什么！'],
      ['湘云', '（忙笑问）是那两个？好姐姐，你告诉我。'],
      ['宝钗', '呆香菱之心苦，疯湘云之话多。'],
      ['旁白', '湘云、香菱听了，都笑起来。'],
      ['宝玉', '这两句该写下来，贴在蘅芜苑的门上。'],
      ['香菱', '（红了脸笑）二爷也来取笑。姑娘们肯教我，就是我的造化了。'],
      ['湘云', '怕什么！明儿再起一社，你只管来，我替你作保。'],
    ],
    choice: null,
    video: '冬日蘅芜苑，湘云盘腿坐在炕沿上比划着讲诗，香菱捧着诗本子凑得极近；宝钗在一旁笑着摇头，手里的针线停了下来。',
  },
];

return NEV_xiangling;
})();
// ---- 剧本/nev_pinger.js ----
const NEV_pinger = (function(){
// 平儿 · 配角小弧线（挂凤姐线）  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_pinger_*。owner=pinger，hang=xifeng（cast 只列真正出场的人）。
// 原文依据：维基文库《红楼梦》第61、44、39回（繁转简），抄本存 work/yz/c061.txt、c044.txt、c039.txt。
// 第52回“俏平儿情掩虾须镯”已由 NEV-qingwen-09（晴雯线）写了，这里不重复。
// 与游戏关系：游戏里没有平儿。凤姐阶段（xifeng.js 的 stageFlag）24=贾母处对质、99=失势闭门：
//   平儿随主子不得闲，三条都排除这两个值。
// 尺度：第44回只写挨打后理妆，不写鲍二家的之事的细节与其自缢；换衣在里间，镜头不跟。
// 2026-12-19 天数均衡二轮：新增 NEV-pinger-04（第59回，早期戏）、NEV-pinger-05（第51回，冬日），抄本 work/balance2/yz/c059.txt、c051.txt。

const XF_OK = [0, 1, 2, 3, 4, 5, 6, 71, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 30, 90];

const NEV_pinger = [
  {
    id: 'NEV-pinger-01',
    owner: 'pinger',
    hang: 'xifeng',
    cast: ['pinger', 'xiren'],
    title: '判冤决狱平儿行权',
    ref: '第61回 投鼠忌器宝玉瞒赃 判冤决狱平儿行权',
    bridge: false,
    season: ['summer'],
    when: { dayMin: 38, dayMax: 41, hours: [5], weather: null },
    at: 'yihong', room: '缀锦阁外间',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_pinger_xingquan: true },
    summary: '太太屋里丢了玫瑰露，柳五儿被当贼拿了。平儿一早悄悄来怡红院查访，心里明知是彩云偷了给环哥儿，却怕“打老鼠伤了玉瓶”——伤了三姑娘的体面。宝玉说“这件事我也应起来，就说是我唬他们顽的”；平儿依计了结，保全了好人。',
    lines: [
      ['平儿', '（悄问袭人）那露可果真是芳官给五儿的？'],
      ['袭人', '露却是给芳官，芳官转给何人我却不知。'],
      ['宝玉', '露虽有了，若勾起茯苓霜来，她自然也实供，岂不是人家的好意，反被咱们陷害了。好姐姐，你叫她说也是芳官给她的就完了。'],
      ['平儿', '那边所丢的露也是无主儿，如今有赃证的白放了，又去找谁？谁还肯认？众人也未必心服。'],
      ['平儿', '谁不知是那屋里的彩云拿了去的，但今玉钏儿急的哭，两个人窝里发炮，先吵的合府皆知，我们如何装没事人。'],
      ['宝玉', '也罢，这件事我也应起来，就说是我唬他们顽的，悄悄的偷了太太的来了。两件事都完了。'],
      ['袭人', '也倒是件阴骘事，保全人的贼名儿。只是太太听见又说你小孩子气，不知好歹了。'],
      ['平儿', '这也倒是小事。如今便从赵姨娘屋里起了赃来也容易，我只怕又伤着一个好人的体面。'],
      ['平儿', '（把三个指头一伸）别人都别管，这一个人岂不又生气。我可怜的是她，不肯为打老鼠伤了玉瓶。'],
      ['袭人', '可是这话，竟是我们这里应了起来的为是。'],
      ['平儿', '也须得把彩云和玉钏儿两个叫了来，问准了她们方好。不然他们得了益，以后越发偷的偷，不管的不管了。'],
    ],
    choice: {
      prompt: '平儿看着宝玉：“二爷真肯应？”',
      options: [
        { text: '“我原该承认。只求姐姐们以后省些事，大家就好了。”（原著）', sets: { nf_pinger_yingzang: true } },
        { text: '“我应是应，只别叫三妹妹知道半个字。”', sets: { nf_pinger_yingzang: true, nf_pinger_hu_tanchun: true } },
      ],
    },
    video: '清早怡红院外间，平儿压低声音，伸出三根手指——众人一怔，都明白说的是探春。',
  },
  {
    id: 'NEV-pinger-02',
    owner: 'pinger',
    hang: 'xifeng',
    cast: ['pinger', 'xiren'],
    title: '喜出望外平儿理妆',
    ref: '第44回 变生不测凤姐泼醋 喜出望外平儿理妆',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 55, dayMax: 58, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁·妆台前',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_pinger_lizhuang: true },
    summary: '凤姐生日，琏二爷与人私会被撞破，两口子不好对打，都拿平儿煞性子。宝玉把哭得哽咽的平儿让到怡红院，替兄嫂赔不是，叫袭人拿衣裳给她换、拿烧酒喷了熨；又亲手递上紫茉莉花种研的粉、花露蒸叠的胭脂，剪一枝并蒂秋蕙替她簪在鬓上。平儿走后，宝玉替她熨好衣裳、洗了泪帕，又喜又悲。',
    lines: [
      ['袭人', '我先原要让你的，只因大奶奶和姑娘们都让你，我就不好让的了。'],
      ['平儿', '好好儿的从哪里说起，无缘无故白受了一场气。（禁不住落泪）'],
      ['宝玉', '好姐姐，别伤心，我替他两个赔不是罢。'],
      ['平儿', '与你什么相干？'],
      ['宝玉', '我们弟兄姊妹都一样。他们得罪了人，我替他赔个不是也是应该的。可惜这新衣裳也沾了，这里有你花妹妹的衣裳，何不换了下来，拿些烧酒喷了熨一熨。把头也另梳一梳，洗洗脸。'],
      ['旁白', '袭人特特的开了箱子，拿出两件不大穿的衣裳来，领平儿到里间去换了，洗了脸。'],
      ['宝玉', '姐姐还该擦上些脂粉，不然倒像是和凤姐姐赌气了似的。况且又是她的好日子。'],
      ['宝玉', '（揭开宣窑瓷盒，拈一根玉簪花棒递过去）这不是铅粉，这是紫茉莉花种，研碎了兑上香料制的。'],
      ['宝玉', '那市卖的胭脂都不干净，颜色也薄。这是上好的胭脂拧出汁子来，淘澄净了渣滓，配了花露蒸叠成的。只用细簪子挑一点儿抹在手心里，用一点水化开抹在唇上，手心里就够打颊腮了。'],
      ['旁白', '平儿依言妆饰，果见鲜艳异常，且又甜香满颊。宝玉又将盆内一枝并蒂秋蕙用竹剪刀撷了下来，与她簪在鬓上。'],
      ['旁白', '平儿去后，宝玉见她的手帕子忘下了，上面犹有泪渍，便拿至脸盆中洗了晾上。又喜又悲，闷了一回。'],
    ],
    choice: null,
    video: '妆台前，宣窑小盒里一排玉簪花棒；平儿对镜匀面，宝玉在镜中递过一枝并蒂秋蕙；尾镜：晾在竹竿上的泪帕。',
  },
  {
    id: 'NEV-pinger-03',
    owner: 'pinger',
    hang: 'xifeng',
    cast: ['pinger', 'xiren'],
    title: '月钱 · 因为是你，我才告诉你',
    ref: '第39回 村姥姥是信口开合 情哥哥偏寻根究底',
    bridge: true,
    bridgeNote: '原著是螃蟹宴散后袭人送平儿往前去，路上两人悄悄说月钱，宝玉不在。本作让宝玉落后几步听见末尾（只补宝玉一句与平儿一句应答），平儿、袭人对白都取原著。螃蟹宴上李纨论平儿一段已在 NEV-liwan-03，这里接其后。',
    season: ['autumn'],
    when: { dayMin: 53, dayMax: 56, hours: [8], weather: null },
    at: 'qinfangting', room: '亭前石子路',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_pinger_yueqian: true },
    summary: '螃蟹宴散，袭人送平儿往前去，叫住她问：这个月的月钱连老太太、太太的都还没放，是为什么？平儿见左近无人，才悄悄说：我们奶奶早已支了，放给人使呢，等利钱收齐了才放——“因为是你，我才告诉你”。又说袭人要用钱只管去她那里取。宝玉落后几步，听了个尾巴。',
    lines: [
      ['平儿', '不喝茶了，再来罢。'],
      ['袭人', '（叫住她）这个月的月钱，连老太太和太太还没放呢，是为什么？'],
      ['平儿', '（忙转身至袭人跟前，见左近无人，才悄悄说）你快别问，横竖再迟几天就放了。'],
      ['袭人', '这是为什么，唬得你这样？'],
      ['平儿', '这个月的月钱，我们奶奶早已支了，放给人使呢。等别处的利钱收了来，凑齐了才放呢。因为是你，我才告诉你，你可不许告诉一个人去。'],
      ['袭人', '难道她还短钱使，还没个足厌？何苦还操这心。'],
      ['平儿', '何曾不是呢。这几年拿着这一项银子，翻出有几百来了。她的公费月例又使不着，十两八两零碎攒了放出去，只她这梯己利钱，一年不到，上千的银子呢。'],
      ['袭人', '拿着我们的钱，你们主子奴才赚利钱，哄的我们呆呆的等着。'],
      ['平儿', '你又说没良心的话。你倘若有要紧的事用钱使时，我那里还有几两银子，你先拿来使，明儿我扣下你的就是了。'],
      ['宝玉', '（从后头赶上来）你们两个嘀咕什么呢？'],
      ['平儿', '（笑）没什么，问二爷好。我们奶奶等我回话呢。（一径出了园门）'],
    ],
    choice: {
      prompt: '平儿走远了，袭人看着你。',
      options: [
        { text: '“我什么也没听见。”', sets: { nf_pinger_yueqian_secret: true } },
        { text: '“凤姐姐也太会算计了，回头我问问她。”', sets: { nf_pinger_yueqian_secret: false } },
      ],
    },
    video: '秋日石子路，两个丫头头挨着头低语，平儿伸出手指比个“千”；身后宝玉放慢了脚步。',
  },
  // ---- 2026-12-19 天数均衡二轮补写（早期戏 + 冬末空档） ----
  {
    id: 'NEV-pinger-04',
    owner: 'pinger',
    hang: 'xifeng',
    cast: ['pinger', 'xiren', 'qingwen', 'sheyue'],
    title: '得饶人处且饶人',
    ref: '第59回 柳叶渚边嗔莺咤燕 绛芸轩里召将飞符',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（平儿开头第1–37天无戏，补一条早期戏）。原著春燕被她娘追打跑进怡红院，麝月打发小丫头去请平儿，平儿先只传话“撵出去，打四十板子”，众人求情留下后她才走来；本作依原文次序合为一场。春燕、春燕娘不在名册，以配角在对白中出场。删去春燕娘的粗话。原著时节是暮春，本作放在初夏第24–25天（对白不含季节字眼），与 NEV-yinger-01（第59回前半，莺儿编柳篮，第7–16天）同回，排在它之后，不设前置。',
    season: ['summer'],
    when: { dayMin: 24, dayMax: 25, hours: [4, 5], weather: null },
    at: 'yihong', room: '院中海棠下',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_pinger_raoren: true },
    summary: '春燕挨了她娘的打，跑进怡红院抱住袭人求救，她娘追进来还要打。麝月说请个管得着的人来，打发小丫头去叫平儿；平儿正忙，只传话撵出去、角门外打四十板子，那婆子才慌了央告，宝玉心软留下她。平儿随后走来，笑说“得饶人处且饶人”，这几日各处大小出了八九件事，怡红院这件算不起数儿。',
    lines: [
      ['旁白', '春燕哭着跑进怡红院，一把抱住袭人；她娘随后追来，还要赶着打。'],
      ['春燕', '姑娘救我！我娘又打我呢。'],
      ['袭人', '三日两头儿打了干的打亲的，还是卖弄你女儿多，还是认真不知王法？'],
      ['春燕娘', '姑娘你不知道，别管我们闲事！都是你们纵的。'],
      ['宝玉', '（拉了春燕的手）别怕，有我呢。'],
      ['麝月', '嫂子说我们管不着，我们请出一个管得着的人来管一管。——去把平儿给我叫来！'],
      ['旁白', '小丫头去了回来，说平姑娘正有事，只传了话：既这样，且撵她出去，告诉林大娘在角门外打她四十板子就是了。那婆子这才慌了，泪流满面地央告。'],
      ['晴雯', '理她呢，打发去了是正经。谁和她去对嘴对舌的。'],
      ['旁白', '宝玉见她可怜，只得留下，吩咐她不可再闹。正说着，平儿走来，问系何事。'],
      ['袭人', '已完了，不必再提。'],
      ['平儿', '（笑）“得饶人处且饶人”，得省的将就些事也罢了。能去了几日，只听各处大小人儿都作起反来了，一处不了又一处，叫我不知管那一处的是。'],
      ['袭人', '我只说我们这里反了，原来还有几处。'],
      ['平儿', '这算什么。这三四日的工夫，一共大小出来了八九件了。你这里是极小的，算不起数儿来。'],
    ],
    choice: null,
    video: '初夏怡红院，婆子举着手追进院门，春燕躲到宝玉身后；廊下平儿掀帘进来，抿嘴一笑，满院的人都松了口气。',
  },
  {
    id: 'NEV-pinger-05',
    owner: 'pinger',
    hang: 'xifeng',
    cast: ['pinger', 'xifeng', 'xiren'],
    title: '一件猩猩毡',
    ref: '第51回 薛小妹新编怀古诗 胡庸医乱用虎狼药',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第76天冬日空档）。原著是袭人回家那晚先到凤姐处给她瞧，凤姐赏天马皮褂子，平儿顺手把一件大红羽纱给邢岫烟；宝玉不在场。本作放在袭人辞行（NEV-xiren-08，第77天申酉）前一日第76天卯–午（王夫人准假后，凤姐先叫她来瞧），requires nf_xiren_away 未写，保证先后；宝玉送袭人过来，补一句。周瑞家的、邢岫烟不在名册，岫烟只在台词里提到。与 NEV-xiren-08 里袭人转述的“二奶奶嫌太素”“你妈若好了就罢”两句前后呼应，不重复。',
    season: ['winter'],
    when: { dayMin: 76, dayMax: 76, hours: [3, 4, 5, 6], weather: null },
    at: 'nuanxiang', room: '蓼风轩东厢',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: { nf_xiren_away: false }, after: [] },
    sets: { nf_pinger_xingxingzhan: true },
    summary: '袭人母亲病重，王夫人准她回家。凤姐叫她穿戴了先来瞧，嫌褂子太素，把自己一件天马皮褂子给她。平儿去取雪褂子，顺手把那件大红羽纱的留下，说昨儿下雪人人都是大红斗篷，只邢大姑娘穿着旧毡斗篷拱肩缩背，叫人给她送去。凤姐笑骂她私自拿东西给人，又说“知道我的心的，也就是她还知三分”。',
    lines: [
      ['旁白', '袭人穿戴了来给凤姐瞧，宝玉跟着送过来。凤姐看她身上的青缎灰鼠褂，摇头笑了。'],
      ['凤姐', '这三件衣裳都是太太的，赏了你倒是好的，但只这褂子太素了些，如今穿着也冷，你该穿一件大毛的。'],
      ['袭人', '太太就只给了这灰鼠的，还有一件银鼠的。说赶年下再给大毛的，还没有得呢。'],
      ['凤姐', '我倒有一件大毛的，我嫌凤毛儿出不好了，正要改去。也罢，先给你穿去罢。——平儿，把昨日那件石青刻丝八团天马皮褂子拿出来。'],
      ['旁白', '平儿拿了褂子来，又依凤姐的话去取雪褂子：一件是半旧大红猩猩毡的，一件是大红羽纱的。'],
      ['袭人', '一件就当不起了。'],
      ['平儿', '（笑）你拿这猩猩毡的。把这件顺手拿出来，叫人给邢大姑娘送去。昨儿那么大雪，人人都是有的，不是猩猩毡就是羽缎羽纱的；就只她穿着那件旧毡斗篷，越发显的拱肩缩背，好不可怜见的。'],
      ['凤姐', '我的东西，她私自就要给人。我一个还花不够，再添上你提着，更好了！'],
      ['宝玉', '平姐姐这一句话，倒比二嫂子的大毛衣裳还暖些。'],
      ['凤姐', '（笑）所以知道我的心的，也就是她还知三分罢了。'],
      ['凤姐', '（又嘱咐袭人）你妈若好了就罢，若不中用了，只管住下，打发人来回我。可别使人家的铺盖和梳头的家伙。'],
    ],
    choice: null,
    video: '冬日凤姐屋里，平儿双手捧出两件大红雪褂子，抽出一件搭在臂上往外递；凤姐歪在炕上笑指着她，袭人低头系着天马皮褂的扣子。',
  },
];

return NEV_pinger;
})();
// ---- 剧本/nev_tanchun.js ----
const NEV_tanchun = (function(){
// 探春 · 小弧线  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_tanchun_*。探春本身是小姐、游戏里无剧情线（GEV1901/1903 教琴、GEV04071 赠琴谱），
//   不挂别人的线：hang 记 null。弧线：放风筝（远嫁之兆）→ 饯花日托买玩意、论嫡庶 → 花笺起社 → 理家受辱。
// 原文依据：维基文库《红楼梦》第70、27、37、55回（繁转简），抄本存 work/yz/。
// 已有园事不重写：第22天饯花会、第50天秋爽斋结海棠社、第64天抄检秋爽斋（others.js），此处只作前置/呼应。

const NEV_tanchun = [
  {
    id: 'NEV-tanchun-01',
    owner: 'tanchun',
    hang: null,
    cast: ['tanchun'],
    title: '凤凰风筝 · 喜字来绞',
    ref: '第70回 林黛玉重建桃花社 史湘云偶填柳絮词',
    bridge: false,
    bridgeNote: '原著是桃花社填柳絮词后众姊妹在潇湘馆外一齐放风筝的群戏；这里只取探春与翠墨放“软翅子大凤凰”、被另一只凤凰和一个“喜”字风筝绞断线的一段，其余姊妹不出场（交叉戏留给整合阶段）。宝玉“比美人的强”一句改自宝琴原话“你这个不大好看，不如三姐姐的那一个软翅子大凤凰好”；探春“横竖是给你放晦气罢了”原是她对宝玉说的，原句照用。',
    season: ['spring'],
    when: { dayMin: 17, dayMax: 21, hours: [7, 8], weather: 'clear' },
    at: 'qinfangting', room: '亭外山坡',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_tanchun_fengzheng: true },
    summary: '暮春放晦气。翠墨在山坡上放起探春的软翅子大凤凰。探春正要剪线放走，天上又来了一只凤凰，渐逼近来与她的绞在一处；接着一个门扇大的玲珑“喜”字带响鞭也来绞，三下齐收乱顿，线都断了，三个风筝飘飘摇摇都去了。',
    lines: [
      ['旁白', '翠墨带着几个小丫头子在山坡上把探春的软翅子大凤凰放了起来。'],
      ['宝玉', '三妹妹这一个果然好，比美人的强。'],
      ['探春', '横竖是给你放晦气罢了。'],
      ['旁白', '探春接过籰子，正要剪自己的凤凰，见天上也有一个凤凰。'],
      ['探春', '这也不知是谁家的。'],
      ['宝玉', '且别剪你的，看它倒像要来绞的样儿。'],
      ['旁白', '那凤凰渐逼近来，遂与这凤凰绞在一处。又见一个门扇大的玲珑喜字带响鞭，在半天如钟鸣一般，也逼近来。'],
      ['宝玉', '这一个也来绞了。且别收，让它们三个绞在一处倒有趣呢。'],
      ['旁白', '那喜字果然与这两个凤凰绞在一处。三下齐收乱顿，谁知线都断了，三个风筝飘飘摇摇都去了。'],
      ['宝玉', '（拍手笑）倒有趣，可不知那喜字是谁家的，忒促狭了些。'],
      ['探春', '（仰面看了半日，不言语）……'],
    ],
    choice: null,
    video: '暮春晴空，两只凤凰与一个大红“喜”字缠在一起，线一断，越飘越远；探春仰着脸，手里只剩空籰子。',
  },
  {
    id: 'NEV-tanchun-02',
    owner: 'tanchun',
    hang: null,
    cast: ['tanchun', 'baochai'],
    title: '石榴树下 · 我只管认得老爷太太',
    ref: '第27回 滴翠亭杨妃戏彩蝶 埋香冢飞燕泣残红',
    bridge: false,
    season: ['spring'],
    when: { dayMin: 22, dayMax: 23, hours: [3], weather: null },
    at: 'qinfangting', room: '石榴树下',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_tanchun_xie: true },
    summary: '芒种饯花日，探春把宝玉拉到石榴树下，托他出门时带些“朴而不俗，直而不拙”的小玩意，许他再做一双鞋。宝玉说起赵姨娘为鞋子抱怨，探春登时沉下脸：“我只管认得老爷、太太两个人，别人我一概不管。”宝钗在那边笑着叫他们回去。',
    lines: [
      ['探春', '宝哥哥，你往这里来，我和你说话。这几个月，我又攒下有十来吊钱了，你还拿了去，明儿出门逛去的时候，或是好字画，好轻巧顽意儿，替我带些来。'],
      ['宝玉', '我这么城里城外，大廊小庙的逛，也没见个新奇精致东西。'],
      ['探春', '谁要那些。怎么像你上回买的那柳枝儿编的小篮子，整竹子根抠的香盒儿，胶泥垛的风炉儿，这就好了。你拣那朴而不俗，直而不拙者，多多的替我带了来。我还像上回的鞋作一双你穿，比那一双还加工夫，如何呢？'],
      ['宝玉', '你提起鞋来，我想起个故事：那一回我穿着，可巧遇见了老爷……袭人说这还罢了，赵姨娘气的抱怨的了不得：“正经兄弟，鞋搭拉袜搭拉的没人看的见，且作这些东西！”'],
      ['探春', '（登时沉下脸）这话糊涂到什么田地！怎么我是该作鞋的人么？环儿难道没有分例的，没有人的？我不过是闲着没事儿，作一双半双，爱给那个哥哥弟弟，随我的心。谁敢管我不成！'],
      ['宝玉', '你不知道，她心里自然又有个想头了。'],
      ['探春', '连你也糊涂了！她那想头自然是有的，不过是那阴微鄙贱的见识。她只管这么想，我只管认得老爷、太太两个人，别人我一概不管。就是姊妹弟兄跟前，谁和我好，我就和谁好，什么偏的庶的，我也不知道。'],
      ['宝钗', '（从那边笑道）说完了，来罢。显见的是哥哥妹妹了，丢下别人，且说梯己去。我们听一句儿就使不得了！'],
    ],
    choice: {
      prompt: '探春还气着，宝钗在那边等。',
      options: [
        { text: '“下回出门，柳条篮子、竹根香盒，我一样拉一车来。”', sets: { nf_tanchun_xie_promise: true } },
        { text: '“好妹妹，别气了，鞋我留着过年穿。”', sets: { nf_tanchun_xie_promise: false } },
      ],
    },
    video: '满地凤仙石榴落花；石榴树下探春从笑到沉脸，扭头不看人；远处宝钗招手。',
  },
  {
    id: 'NEV-tanchun-03',
    owner: 'tanchun',
    hang: null,
    cast: ['tanchun'],
    title: '花笺 · 孰谓莲社之雄才独许须眉',
    ref: '第37回 秋爽斋偶结海棠社 蘅芜苑夜拟菊花题',
    bridge: true,
    bridgeNote: '原著是翠墨把探春的花笺送到怡红院，宝玉读了拍手去秋爽斋，到时众人已齐（即本作第50天“海棠诗社”园事）。这里补结社前一日宝玉拿着花笺先到秋爽斋，探春就笺中原话（病中夜月、鲜荔与颜真卿墨迹之谢、“孰谓莲社之雄才独许须眉”）当面说出起社的念头；方向与原著同，对白取自花笺原文改作口语。',
    season: ['autumn'],
    when: { dayMin: 47, dayMax: 49, hours: [4, 5], weather: null },
    at: 'qiushuang', room: '大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_tanchun_huajian: true },
    summary: '探春病了几日刚好，打发翠墨送一副花笺给宝玉，邀他起诗社。宝玉拿着花笺来秋爽斋，探春谢他前日亲来探病、送鲜荔枝和真卿墨迹，又说起心思：历来古人都在山水间结社，咱们也叨栖处于泉石之间，难道东山雅会只许须眉？明儿请姊妹们来。（接第50天结海棠社）',
    lines: [
      ['旁白', '翠墨送来一副花笺：“娣探谨奉二兄文几……若蒙棹雪而来，娣则扫花以待。”'],
      ['宝玉', '（拍手笑）倒是三妹妹的高雅！你可大好了？'],
      ['探春', '好了，今儿也不吃药了，不过是凉着一点儿。前夕新霁，月色如洗，舍不得就睡，在桐槛下徘徊到三更，不防叫风露欺了。'],
      ['探春', '昨儿蒙你亲来看我，又几次打发人来问，还送了鲜荔枝和颜真卿的墨迹来，多谢你想着。'],
      ['探春', '我病里躺着，因想历来古人，处名攻利敌之场，犹置些山滴水之区，结二三同志，或竖词坛，或开吟社。我们也叨栖在这泉石之间，又羡慕宝姐姐、林姐姐的才。'],
      ['探春', '风庭月榭，可惜未宴集诗人；帘杏溪桃，或可醉飞吟盏。谁说莲社的雄才，只许须眉？东山的雅会，偏要让我们脂粉。'],
      ['宝玉', '这是一件正经大事！可惜迟了，早该起个社的。'],
      ['探春', '我不算俗，偶然起个念头，写了几个帖儿试一试。明儿请她们都来，咱们商议。'],
    ],
    choice: null,
    video: '秋爽斋大案上堆着法帖、笔海；探春病后清减，倚窗把花笺递还宝玉，眼里有光。',
  },
  {
    id: 'NEV-tanchun-04',
    owner: 'tanchun',
    hang: null,
    cast: ['tanchun', 'liwan', 'pinger'],
    title: '辱亲女愚妾争闲气',
    ref: '第55回 辱亲女愚妾争闲气 欺幼主刁奴蓄险心',
    bridge: true,
    bridgeNote: '原著宝玉不在议事厅。本作宝玉作旁观者在场（玩家视角），只有末尾一句宝玉的话是补的；赵姨娘、平儿、探春、李纨的对白都取原著，情节不变。凤姐小产卧病、探春与李纨代理家务的背景沿用原著第55回；作息已给凤姐加第87–89天小月卧病窗口（只在凤姐阶段处于无外出戏的阶段时成立），本事件 requires.status 要求凤姐此刻确在卧病。',
    season: ['winter'],
    when: { dayMin: 88, dayMax: 89, hours: [4, 5], weather: null },
    at: 'zhengmen', room: '园门南·议事厅',
    requires: { stage: { xifeng: [9, 12, 13, 14, 16, 17, 18, 20, 21, 22, 30, 90, 99] }, status: { xifeng: 'sick' }, favor: {}, flags: {}, after: [] },
    sets: { nf_tanchun_lijia: true },
    summary: '凤姐病着，探春与李纨在议事厅理家。赵国基死了，探春照旧例只给二十两。赵姨娘进来哭闹“姑娘现踩我”，说探春忘了根本、只拣高枝儿飞；探春气得脸白气噎：“谁是我舅舅？我舅舅年下才升了九省检点！”平儿奉凤姐之命来说“再添些也使得”，探春一口回绝：“我不敢添减，混出主意。”',
    lines: [
      ['赵姨娘', '这屋里的人都踩下我的头去还罢了。姑娘你也想一想，该替我出气才是。（眼泪鼻涕哭起来）'],
      ['探春', '这是祖宗手里旧规矩，人人都依着，偏我改了不成？太太满心疼我，因姨娘每每生事，几次寒心。'],
      ['探春', '我但凡是个男人，可以出得去，我必早走了，立一番事业，那时自有我一番道理。偏我是女孩儿家，一句多话也没有我乱说的。（不禁滚下泪来）'],
      ['赵姨娘', '如今你舅舅死了，你多给了二三十两银子，难道太太就不依你？如今没有长羽毛，就忘了根本，只拣高枝儿飞去了！'],
      ['探春', '（气的脸白气噎）谁是我舅舅？我舅舅年下才升了九省检点，哪里又跑出一个舅舅来？何苦来，谁不知道我是姨娘养的，必要过两三个月寻出由头来，彻底来翻腾一阵，生怕人不知道。'],
      ['李纨', '姨娘别生气。也怨不得姑娘。'],
      ['平儿', '（进来）奶奶说，赵姨奶奶的兄弟没了，若照常例，只得二十两。如今请姑娘裁夺着，再添些也使得。'],
      ['探春', '（早已拭去泪痕）又好好的添什么。你主子真个倒巧，叫我开了例，她做好人，拿着太太不心疼的钱，乐的做人情。你告诉她，我不敢添减，混出主意。'],
      ['旁白', '平儿见探春有怒色，便不敢以往日喜乐之时相待，只一边垂手默侍；见待书不在，便上来替探春挽袖卸镯，接过大手巾来掩了衣襟，伺候她盥沐。'],
      ['宝玉', '（在门边，低声）三妹妹……'],
    ],
    choice: {
      prompt: '众媳妇退下后，探春独坐匀脸。',
      options: [
        { text: '不说话，只把她摔在一边的帐册拾起来理好', sets: { nf_tanchun_lijia_comfort: 1 } },
        { text: '“你方才那几句，句句在理。”', sets: { nf_tanchun_lijia_comfort: 2 } },
      ],
    },
    video: '议事厅里一屋子媳妇屏息；探春从哭到收泪、端坐，平儿跪捧沐盆；宝玉在门边看着这个妹妹。',
  },
];

return NEV_tanchun;
})();
// ---- 剧本/nev_xichun.js ----
const NEV_xichun = (function(){
// 惜春 · 小弧线  2026-12-18
// 规格：剧本/规格.md。命名 flag 一律 nf_xichun_*。惜春本身是小姐、游戏里无剧情线（GEV2001/2002 画画、GEV0302 与妙玉下棋），hang 记 null。
// 弧线：老太太命画园子 → 为难、宝玉相帮 → 抄检后杜绝宁国府 → “我明儿也剃了头作姑子去”。
// 原文依据：维基文库《红楼梦》第40、42、74、7回（繁转简），抄本存 work/yz/。
// 已有园事不重写：第74天贾母雪天到藕香榭问画、制灯谜（原著第50回），此处只作前置。
// 妙玉每日午–申在藕香榭（miaoyu.js GEV0312），故惜春在藕香榭的事件都放在辰–巳，避开。
// 2026-12-19 天数均衡二轮：新增 NEV-xichun-05（第22回灯谜，早期戏），抄本 work/balance2/yz/c022.txt。

const NEV_xichun = [
  {
    id: 'NEV-xichun-01',
    owner: 'xichun',
    hang: null,
    cast: ['xichun', 'jiamu'],
    title: '我这个小孙女儿，他就会画',
    ref: '第40回 史太君两宴大观园 金鸳鸯三宣牙牌令',
    bridge: false,
    bridgeNote: '原著群戏（刘姥姥、凤姐、众姊妹随贾母游园），这里只取沁芳亭上贾母指惜春许画一段；刘姥姥作为不在名册的配角在对白中出场；末尾宝玉“这可推不掉了”与惜春“你还说”两句是补的小收尾。',
    season: ['autumn'],
    when: { dayMin: 53, dayMax: 55, hours: [3, 4], weather: 'clear' },
    at: 'qinfangting', room: '亭中',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xichun_mingtu: true },
    summary: '贾母带刘姥姥游园，在沁芳亭栏杆上歇脚。刘姥姥说这园子比年画还强十倍，“怎么得有人也照着这个园子画一张，我带了家去”；贾母指着惜春笑道：“你瞧我这个小孙女儿，她就会画。等明儿叫她画一张如何？”刘姥姥拉着惜春直夸“别是神仙托生的罢”。',
    lines: [
      ['贾母', '（倚柱坐下）这园子好不好？'],
      ['刘姥姥', '我们乡下人到了年下，都上城来买画儿贴。时常闲了，大家都说，怎么得也到画儿上去逛逛。'],
      ['刘姥姥', '谁知我今儿进这园一瞧，竟比那画儿还强十倍。怎么得有人也照着这个园子画一张，我带了家去，给他们见见，死了也得好处。'],
      ['贾母', '（指着惜春笑）你瞧我这个小孙女儿，她就会画。等明儿叫她画一张如何？'],
      ['刘姥姥', '（喜的忙跑过来，拉着惜春）我的姑娘。你这么大年纪儿，又这么个好模样，还有这个能干，别是神仙托生的罢。'],
      ['惜春', '（红了脸，往贾母身后让）老祖宗……'],
      ['宝玉', '四妹妹，这可推不掉了。'],
      ['惜春', '你还说！'],
    ],
    choice: null,
    video: '秋光里沁芳亭，贾母簪着大红菊花倚柱；刘姥姥拉着惜春的手不放，惜春窘得躲到贾母身后。',
  },
  {
    id: 'NEV-xichun-02',
    owner: 'xichun',
    hang: null,
    cast: ['xichun'],
    title: '画园子 · 我又不会这工细楼台',
    ref: '第42回 蘅芜君兰言解疑癖 潇湘子雅谑补余香',
    bridge: true,
    bridgeNote: '原著在稻香村众姊妹商议惜春告假、宝钗开画具单子、派宝玉相帮。这里只取惜春的为难与画具，以及宝玉“詹子亮的工细楼台就极好，程日兴的美人是绝技”的原话，改在藕香榭两人对话；宝钗议定“派了宝兄弟帮着他”由惜春转述。方向与原著同。',
    season: ['autumn'],
    when: { dayMin: 56, dayMax: 58, hours: [4, 5], weather: null },
    at: 'ouxiang', room: '藕香榭大厅',
    requires: { stage: {}, favor: {}, flags: { nf_xichun_mingtu: true }, after: ['NEV-xichun-01'] },
    sets: { nf_xichun_huayuan: true },
    summary: '惜春为画园子发愁：老太太又说连人都画上，像“行乐”似的，她不会工细楼台，也不会画人物，又不好驳回。宝姐姐说给她半年假，还派了宝玉帮着。宝玉说外头詹子亮的工细楼台极好、程日兴的美人是绝技，不懂的拿出去问；惜春说她不过随手写字的笔画画，颜色只有赭石、广花、藤黄、胭脂四样。',
    lines: [
      ['惜春', '原说只画这园子的，昨儿老太太又说，单画了园子成个房样子了，叫连人都画上，就像“行乐”似的才好。'],
      ['惜春', '我又不会这工细楼台，又不会画人物，又不好驳回，正为这个为难呢。'],
      ['宝玉', '宝姐姐说了，给你半年的假，再派了我帮着你。有不知道的，或难安插的，我拿出去问问那会画的相公。'],
      ['宝玉', '詹子亮的工细楼台就极好，程日兴的美人是绝技，如今就问他们去。'],
      ['惜春', '你又是无事忙。等商议定了再去。'],
      ['宝玉', '家里有雪浪纸，又大又托墨。'],
      ['惜春', '那雪浪纸画写意罢了，画这个又不托色。我何曾有那些画器？不过随手写字的笔画画罢了。就是颜色，只有赭石、广花、藤黄、胭脂这四样。'],
      ['宝玉', '那就照宝姐姐开的单子，和老太太要去。'],
      ['惜春', '（铺开一张草稿，园子的地步方向才勾了几笔）……只怕两年也画不完。'],
    ],
    choice: {
      prompt: '惜春问：“你看，人物该先画谁？”',
      options: [
        { text: '“先画老祖宗，再画你自己。”', sets: { nf_xichun_hua_who: 1 } },
        { text: '“凡会作诗的都画在上头，叫她们快学罢。”', sets: { nf_xichun_hua_who: 2 } },
      ],
    },
    video: '藕香榭水窗下一张大绢，惜春执笔犹豫，四只颜色碟子孤零零摆着；宝玉在旁研墨记单子。',
  },
  {
    id: 'NEV-xichun-03',
    owner: 'xichun',
    hang: null,
    cast: ['xichun', 'ruhua'],
    title: '矢孤介杜绝宁国府',
    ref: '第74回 惑奸谗抄检大观园 矢孤介杜绝宁国府',
    bridge: true,
    bridgeNote: '原著宝玉不在场（惜春与尤氏、入画、奶娘）。本作让宝玉在门外听见，只有末尾宝玉一句是补的；惜春与尤氏的对白都取原著，情节不变。尤氏不在名册，以配角在对白中出场。',
    season: ['autumn'],
    when: { dayMin: 65, dayMax: 67, hours: [3, 4], weather: null },
    at: 'ouxiang', room: '藕香榭大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xichun_juening: true },
    // 2026-12-18 整合：入画被送走，触发后次日起作息里入画不在场（index.js 的 NEV 事件层按 aftermath 处理）
    aftermath: [{ who: 'ruhua', status: 'offstage', room: '（已被惜春送往宁府，不在场）', note: '原著第74回“矢孤介杜绝宁国府”，惜春执意叫尤氏带走入画，此后入画不在园中（不在场）' }],
    summary: '抄检那夜，入画箱中查出她哥哥的私物。第二日惜春请尤氏来，执意叫她把入画带走，“或打，或杀，或卖，我一概不管”；入画跪求，众人求情，惜春咬定不肯，又说从此连自己也不往宁府去了：“我只知道保得住我就够了，不管你们。”尤氏赌气带了入画去。',
    lines: [
      ['惜春', '你们管教不严，反骂丫头。这些姊妹，独我的丫头这样没脸，我如何去见人。嫂子来的恰好，快带了她去。或打，或杀，或卖，我一概不管。'],
      ['入画', '（跪下哭求）再不敢了。只求姑娘看从小儿的情常，好歹生死在一处罢。'],
      ['惜春', '不但不要入画，如今我也大了，连我也不便往你们那边去了。'],
      ['尤氏', '谁议论什么？又有什么可议论的！姑娘是谁，我们是谁。'],
      ['惜春', '古人说得好，“善恶生死，父子不能有所勖助”，何况你我二人之间。我只知道保得住我就够了，不管你们。从此以后，你们有事别累我。'],
      ['尤氏', '可知你是个心冷口冷心狠意狠的人。'],
      ['惜春', '古人曾也说的，“不作狠心人，难得自了汉。”我清清白白的一个人，为什么教你们带累坏了我！'],
      ['尤氏', '（赌气起身）即刻就叫人将入画带了过去！'],
      ['惜春', '若果然不来，倒也省了口舌是非，大家倒还清净。'],
      ['宝玉', '（门外，低声）四妹妹，入画跟了你这些年……'],
      ['惜春', '（不回头）二哥哥也请回罢。'],
    ],
    choice: null,
    video: '藕香榭水面冷光；入画跪着拽惜春的裙角，惜春端坐不动、眼睛只看窗外的残荷。',
  },
  {
    id: 'NEV-xichun-04',
    owner: 'xichun',
    hang: null,
    cast: ['xichun'],
    title: '宫花 · 我明儿也剃了头',
    ref: '第7回 送宫花贾琏戏熙凤 宴宁府宝玉会秦钟',
    bridge: true,
    bridgeNote: '原著在王夫人房后小抱厦，宝玉不在场；时节是初冬，本作放在冬天，排在杜绝宁国府之后，作为她出家之念的回声（原著顺序在前）。周瑞家的、智能儿不在名册，以配角在对白中出场；宝玉在旁只有一句是补的。',
    season: ['winter'],
    when: { dayMin: 83, dayMax: 85, hours: [4, 5], weather: null },
    at: 'ouxiang', room: '藕香榭大厅',
    requires: { stage: {}, favor: {}, flags: { nf_xichun_juening: true }, after: ['NEV-xichun-03'] },
    sets: { nf_xichun_gonghua: true },
    summary: '周瑞家的奉薛姨妈之命送宫里新样的堆纱花来，惜春正同水月庵的小姑子智能儿一处顽耍，笑道：“我这里正和智能儿说，我明儿也剃了头同她作姑子去呢，可巧又送了花儿来，若剃了头，可把这花儿戴在哪里呢？”众人只当顽话，取笑一回。',
    lines: [
      ['周瑞家的', '姨太太叫送宫里头作的新巧堆纱花来，给姑娘们戴。'],
      ['惜春', '（笑）我这里正和智能儿说，我明儿也剃了头同她作姑子去呢，可巧又送了花儿来，若剃了头，可把这花儿戴在哪里呢？'],
      ['旁白', '说着，大家取笑一回。惜春命丫鬟收了花。'],
      ['周瑞家的', '（问智能儿）你是什么时候来的？你师父往哪里去了？'],
      ['智能儿', '我们一早就来了。我师父见了太太，叫我在这里等她呢。'],
      ['惜春', '如今各庙月例银子是谁管着？'],
      ['周瑞家的', '是余信管着。'],
      ['惜春', '这就是了。她师父一来，余信家的就赶上来，和她师父咕唧了半日，想是就为这事了。'],
      ['宝玉', '妹妹又说顽话。'],
      ['惜春', '（拈着一朵花，看了半日，放回匣里）是顽话。'],
    ],
    choice: null,
    video: '冬日暖阁，匣中两朵宫花；惜春拈起一朵在鬓边比了比，又轻轻放回去——智能儿的灰布僧衣在旁。',
  },
  // ---- 2026-12-19 天数均衡二轮补写（早期戏） ----
  {
    id: 'NEV-xichun-05',
    owner: 'xichun',
    hang: null,
    cast: ['xichun', 'jiamu', 'jiazheng', 'yingchun', 'tanchun', 'baochai'],
    title: '灯谜 · 性中自有大光明',
    ref: '第22回 听曲文宝玉悟禅机 制灯谜贾政悲谶语',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（惜春开头第1–50天无戏，补一条早期戏）。原著是上元节后贾母上房设围屏灯、姊妹各作灯谜，贾政来承欢、看了谜语心内悲戚。本作宝钗生日（作息第12天）之后挪到暮春第22–23天傍晚，删去“上元佳节”“节间”字样；元春差小太监送灯谜、贾环“枕头兽头”一段只略过；宝钗的更香诗、贾政猜贾母“荔枝”的谜不引。贾政心里的话原文是他的心念，这里改作旁白。末两句（宝玉、惜春）为补写，只是那一晚的余韵。',
    season: ['spring'],
    when: { dayMin: 22, dayMax: 23, hours: [9], weather: null },
    at: 'xingqin', room: '贾母上房·围屏灯前',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_xichun_haideng: true },
    summary: '贾母上房设了一架围屏灯，姊妹们各作灯谜粘在屏上，贾政也来承欢。他一一猜去：迎春的算盘、探春的风筝、惜春的海灯，心内愈思愈闷，觉得都是不祥之物；贾母见他光景，撵他去歇息。宝玉回到惜春身边说她的海灯倒最清静，惜春只说“清静不好么”。',
    lines: [
      ['旁白', '晚饭后，贾母上房设了一架小巧精致的围屏灯，姊妹们各自暗暗作了灯谜，写出来粘在屏上。贾政也来承欢，众人反倒拘束起来。'],
      ['贾母', '你瞧瞧那屏上，都是她们姊妹做的，再猜一猜我听。'],
      ['贾政', '（念）“天运人功理不穷，有功无运也难逢。因何镇日纷纷乱，只为阴阳数不同。”——是算盘。'],
      ['迎春', '（笑）是。'],
      ['贾政', '“阶下儿童仰面时，清明妆点最堪宜。游丝一断浑无力，莫向东风怨别离。”——这是风筝。'],
      ['探春', '（笑）是。'],
      ['贾政', '“前身色相总无成，不听菱歌听佛经。莫道此生沉黑海，性中自有大光明。”——这是佛前海灯嗄。'],
      ['惜春', '（笑答）是海灯。'],
      ['旁白', '贾政心内沉思：算盘是打动乱如麻，风筝乃飘飘浮荡之物，海灯一发清净孤独……小小之人作此词句，更觉不祥。他只垂头沉思，将适才的精神减去了十分之八九。'],
      ['贾母', '你竟不必猜了，去安歇罢。让我们再坐一会，也好散了。'],
      ['旁白', '贾政连忙答应几个“是”字，退了出去。宝玉早跑至围屏灯前，指手画脚，满口批评。'],
      ['宝钗', '还像适才坐着，大家说说笑笑，岂不斯文些儿。'],
      ['宝玉', '（走回惜春身边）四妹妹这个海灯，倒比我们的都清静。'],
      ['惜春', '清静不好么？（低头剥着果子，不再说话）'],
    ],
    choice: null,
    video: '暮春夜里，贾母上房的纱屏灯一格格亮着，贾政背手在屏前念谜，念到“性中自有大光明”时停住；惜春坐在下首，烛光里神色淡淡的。',
  },
];

return NEV_xichun;
})();
// ---- 剧本/nev_cross.js ----
const NEV_cross = (function(){
// 交叉戏 · 补写事件（NEV-X-NN）  2026-12-18 整合阶段
// 规格：剧本/规格.md（交叉戏：owner:'cross'，leads 列两位以上主角，命名 flag 一律 nf_x_*；hang 可省）。
// 原文依据：维基文库《红楼梦》第18、31、39、41、68、71、73、76、87回（繁转简），抄本存 work/nev_x/cNNN.txt。
// 2026-12-19 天数均衡：新增 X-10（第52回）、X-11（第50回）、X-12（第29回），抄本 work/nev_x/c029.txt、c050.txt、c052.txt；X-02、X-04 窗口后移（见 nev_cross.md 末节）。
// 对白取原著语句（现代简体，“他”指女性处改“她”，略删繁）；尺度含蓄：第31回删去“鬼鬼祟祟干的那事儿”一句，第71回不写小解与私会细节，只写撞见与求情。
// 与已有园事、NEV 不重复：
//   X-01 栊翠庵体己茶 与 NEV-miaoyu-02（宝玉独来版绿玉斗）是同一场的两版，靠 nf_x_tijicha / nf_miaoyu_lvyudou 互斥，一局只演一版；
//   X-02 改绿蜡·代作杏帘 是 NEV-yuanchun-03（元春当面试诗）的幕后前一刻，须在它之前（requires nf_yuanchun_shicai 未写）；
//   X-03 螃蟹宴同席 在 NEV-liwan-03（宴散后忆珠大哥）、NEV-pinger-03（月钱）之前，取第39回开头拉平儿坐、摸钥匙一段；
//   X-04 探春平儿解围 紧接 NEV-yingchun-01（累金凤前半）；X-06 听琴 紧接 NEV-miaoyu-03（倒脱靴势）；X-07 “我们” 紧接 NEV-qingwen-02（跌扇）；
//   X-09 凸碧山庄劝慰 在园事“凹晶馆联诗”（第58天戌–亥）之前一刻，联诗本身不重写。
// 2026-12-20 结局分支：新增 X-20–X-31（结局交叉戏：八条女主收束戏、家运两条、出家预兆、温书；requires.ending 按 剧本/ending_rule.js 的预测结局；echo 回响；抄本 work/endings/yz/cNNN.txt）。
// 2026-12-19 天数均衡二轮：新增 X-13（第37回海棠社，园事对白展开）、X-14（第38回菊花诗）、X-15（第49回梁鸿案）、X-16（第21回湘云梳头）、X-17（第20回李嬷嬷）、X-18（第51回怀古诗）、X-19（第54回鸳鸯袭人），抄本 work/balance2/yz/cNNN.txt。
const MY_CHAN = [8, 9, 10, 11];                 // 妙玉阶段：禅房叙谈之后（同 NEV-miaoyu-02/03）
const YC_PRESENT = [2, 3, 4, 5, 21, 22];        // 元春在园（同 nev_yuanchun.js）
const XF_OK = [0, 1, 2, 3, 4, 5, 6, 71, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 30, 90];  // 平儿得闲（凤姐非对质/失势）
const YC_OK = [0, 1, 2, 3, 4, 5, 6, 10, 20];    // 迎春在紫菱洲（同 nev_siqi.js）
const XF_EARLY = [0, 1, 2, 3, 4, 5, 6, 71, 8, 9, 10, 11, 12, 13];   // 凤姐线盗宝/不盗宝分岔之前，尤二姐安居西厢

const NEV_cross = [
  {
    id: 'NEV-X-01',
    owner: 'cross', leads: ['miaoyu', 'daiyu', 'baochai'],
    cast: ['miaoyu', 'daiyu', 'baochai'],
    title: '栊翠庵茶品梅花雪',
    ref: '第41回 贾宝玉品茶栊翠庵 刘姥姥醉卧怡红院',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 47, dayMax: 56, hours: [4], weather: null },   // 辰时随老太太、刘姥姥一行来；巳时独来则演 NEV-miaoyu-02
    at: 'longcui', room: '耳房',
    requires: { stage: { miaoyu: MY_CHAN }, favor: {}, flags: { nf_miaoyu_lvyudou: false }, after: [] },
    sets: { nf_x_tijicha: true },
    summary: '老太太带客人在栊翠庵吃过茶，妙玉悄悄把宝钗、黛玉的衣襟一拉，请到耳房吃体己茶，宝玉随后跟来。妙玉给宝钗𤫫瓟斝、黛玉点犀𥁢、宝玉绿玉斗；黛玉问“也是旧年的雨水”，妙玉冷笑她“竟是大俗人”——这是五年前收的梅花上的雪。黛玉知她天性怪僻，吃完茶便约宝钗走了。',
    lines: [
      ['旁白', '妙玉把宝钗和黛玉的衣襟一拉，二人随她出去。宝钗坐在榻上，黛玉便坐在妙玉的蒲团上。宝玉悄悄的随后跟了来。'],
      ['宝玉', '偏你们吃梯己茶呢。'],
      ['黛玉', '（笑）你又赶了来骗茶吃。这里并没你的。'],
      ['旁白', '妙玉另拿出两只杯来：一只镌着“𤫫瓟斝”三个隶字，斟与宝钗；一只形似钵而小，镌着“点犀𥁢”，斟与黛玉；仍将自己常日吃茶的那只绿玉斗来斟与宝玉。'],
      ['宝玉', '常言“世法平等”，她两个就用那样古玩奇珍，我就是个俗器了。'],
      ['妙玉', '这是俗器？不是我说狂话，只怕你家里未必找的出这么一个俗器来呢。'],
      ['妙玉', '（正色）你这遭吃的茶是托她两个福，独你来了，我是不给你吃的。'],
      ['宝玉', '我深知道的，我也不领你的情，只谢她二人便是了。'],
      ['黛玉', '这也是旧年的雨水？'],
      ['妙玉', '（冷笑）你这么个人，竟是大俗人，连水也尝不出来。这是五年前我在玄墓蟠香寺住着，收的梅花上的雪，总舍不得吃，埋在地下，今年夏天才开了。隔年蠲的雨水那有这样轻浮，如何吃得。'],
      ['旁白', '黛玉知她天性怪僻，不好多话，亦不好多坐，吃完茶，便约着宝钗走了出来。'],
      ['宝钗', '（出了山门，低声）她就是这个脾气，你别放在心上。'],
    ],
    choice: null,
    video: '秋日禅院耳房，炉上水滚；三只古杯在三人手里，黛玉低头抿茶、宝钗含笑不语、宝玉捧着绿玉斗；妙玉冷着脸却给宝玉多斟了一回。',
  },
  {
    id: 'NEV-X-02',
    owner: 'cross', leads: ['baochai', 'daiyu'],
    cast: ['baochai', 'daiyu'],
    title: '一字师 · 杏帘在望',
    ref: '第18回 皇恩重元妃省亲 天伦乐宝玉呈才藻',
    bridge: true,
    bridgeNote: '原著是元宵省亲当夜宝玉在殿上作四律时的事；本作元春按游戏在园第31–60天，时节随 NEV-yuanchun-03（当面试诗）放在夏天，这一场是那场的幕后前一刻：宝钗悄改“绿玉”为“绿蜡”，黛玉代作《杏帘在望》掷过纸团。对白全取原著，只把地点写成大观楼侧殿书案。',
    season: ['summer'],
    when: { dayMin: 37, dayMax: 44, hours: [7, 8], weather: null },
    at: 'xingqin', room: '大观楼侧殿·书案',
    requires: { stage: { yuanchun: YC_PRESENT }, favor: {}, flags: { nf_yuanchun_shicai: false }, after: [] },
    sets: { nf_x_lvla: true },
    summary: '元春要宝玉为四处各作五律。宝玉起草“怡红院”一首用了“绿玉春犹卷”，宝钗瞥见，悄推他：贵妃不喜“红香绿玉”，你偏用“绿玉”，改“绿蜡”——钱珝“冷烛无烟绿蜡干”。宝玉称她“一字师”。黛玉见他大费神思，走来悄问，替他作了《杏帘在望》，写在纸条上搓成团子掷在他跟前。',
    lines: [
      ['旁白', '宝玉正作“怡红院”一首，起草内有“绿玉春犹卷”一句。宝钗转眼瞥见，便趁众人不理论，急忙回身悄推他。'],
      ['宝钗', '她因不喜“红香绿玉”四字，改了“怡红快绿”；你这会子偏用“绿玉”二字，岂不是有意和她争驰了？你只把“绿玉”的“玉”字改作“蜡”字就是了。'],
      ['宝玉', '（拭汗）“绿蜡”可有出处？'],
      ['宝钗', '（悄悄的咂嘴点头笑）亏你今日不过如此，将来金殿对策，你大约连“赵钱孙李”都忘了呢！唐钱珝咏芭蕉诗头一句：“冷烛无烟绿蜡干”，你都忘了不成？'],
      ['宝玉', '该死，该死！现成眼前之物偏倒想不起来了，真可谓“一字师”了。从此后我只叫你师父，再不叫姐姐了。'],
      ['宝钗', '还不快作上去，只管姐姐妹妹的。谁是你姐姐？那上头穿黄袍的才是你姐姐，你又认我这姐姐来了。'],
      ['旁白', '宝钗抽身走开。黛玉见宝玉独作四律，大费神思，也走至他案旁。'],
      ['黛玉', '（悄问）可都有了？'],
      ['宝玉', '才有了三首，只少“杏帘在望”一首了。'],
      ['黛玉', '既如此，你只抄录前三首罢。赶你写完那三首，我也替你作出这首了。'],
      ['旁白', '黛玉低头一想，早已吟成一律，写在纸条上，搓成个团子，掷在他跟前。宝玉打开一看，只觉此首比自己所作的三首高过十倍。'],
    ],
    choice: {
      prompt: '纸团在手里，宝玉抬头——',
      options: [
        { text: '朝黛玉那边作个揖，不敢出声', sets: { nf_x_lvla_thanks: 1 } },
        { text: '先回头冲宝钗比个“一字师”的手势', sets: { nf_x_lvla_thanks: 2 } },
      ],
    },
    video: '殿侧书案，宝玉满头汗；宝钗经过时手指在纸上一点、低声两句又走开；片刻后一个小纸团从黛玉袖底滚到他笔边。',
  },
  {
    id: 'NEV-X-03',
    owner: 'cross', leads: ['pinger', 'liwan', 'baochai'],
    cast: ['pinger', 'liwan', 'baochai'],
    title: '螃蟹宴 · 一把总钥匙',
    ref: '第39回 村姥姥是信口开合 情哥哥偏寻根究底',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 51, dayMax: 54, hours: [4, 5], weather: null },
    at: 'ouxiang', room: '藕香榭亭中（螃蟹宴）',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_pangxie: true },
    summary: '平儿奉凤姐之命来要螃蟹，众人拉她坐，李纨偏要她坐，端酒送到她嘴边，揽着她摸出一串钥匙，笑她是“你奶奶的一把总钥匙”；宝钗说她们这几个“都是百个里头挑不出一个来”。',
    lines: [
      ['平儿', '我们奶奶说没有好生吃得，又不得来，叫我来问还有没有，要几个拿了家去吃罢。多拿几个团脐的。'],
      ['李纨', '（拉着她笑）偏要你坐。'],
      ['旁白', '李纨拉她身边坐下，端了一杯酒送到她嘴边。平儿忙喝了一口就要走。'],
      ['李纨', '偏不许你去。显见得只有凤丫头，就不听我的话了。'],
      ['平儿', '（一面只管喝，又吃螃蟹）多喝了又把我怎么样？'],
      ['平儿', '奶奶，别只摸的我怪痒的。'],
      ['李纨', '嗳哟！这硬的是什么？'],
      ['平儿', '钥匙。'],
      ['李纨', '什么钥匙？要紧梯己东西怕人偷了去，却带在身上。有个唐僧取经，就有个白马来驮他；有个凤丫头，就有个你。你就是你奶奶的一把总钥匙，还要这钥匙作什么？'],
      ['平儿', '奶奶吃了酒，又拿了我来打趣着取笑儿了。'],
      ['宝钗', '这倒是真话。我们没事评论起人来，你们这几个都是百个里头挑不出一个来，妙在各人有各人的好处。'],
      ['宝玉', '平儿姐姐，再吃一个，我替你剥。'],
    ],
    choice: null,
    video: '秋日水亭，满桌螃蟹菊花；李纨揽着平儿，从她腰间摸出一串钥匙晃了晃，众人哄笑，平儿红着脸夺回去。',
  },
  {
    id: 'NEV-X-04',
    owner: 'cross', leads: ['tanchun', 'pinger', 'yingchun'],
    cast: ['tanchun', 'pinger', 'yingchun'],
    title: '物伤其类 · 探春请平儿',
    ref: '第73回 痴丫头误拾绣春囊 懦小姐不问累金凤',
    bridge: false,
    season: ['autumn'],
    when: { dayMin: 61, dayMax: 64, hours: [5, 6, 7], weather: null },
    at: 'zilingzhou', room: '大厅',
    requires: { stage: { yingchun: YC_OK, xifeng: XF_OK }, favor: {}, flags: { nf_yingchun_leijinfeng: true }, after: ['NEV-yingchun-01'] },
    sets: { nf_x_jiewei: true },
    summary: '累金凤的事还没开交，探春来了，一面盘问王住儿媳妇，一面使眼色叫待书去请平儿。平儿进来呵退媳妇；探春冷笑“物伤其类，齿竭唇亡，我自然有些惊心”；平儿问迎春的主意，迎春只说“我也不能讨情，我也不去苛责就是了”。',
    lines: [
      ['探春', '我才听见什么“金凤”，又是什么“没有钱只和我们奴才要”，谁和奴才要钱了？难道姐姐不是和我们一样有月钱的，一样有用度不成？'],
      ['探春', '我和姐姐一样，姐姐的事和我的也是一般，她说姐姐就是说我。但不知金累丝凤因何又夹在里头？'],
      ['旁白', '探春早使个眼色与待书出去了。正说话，忽见平儿进来。'],
      ['探春', '你奶奶可好些了？真是病糊涂了，事事都不在心上，叫我们受这样的委曲。'],
      ['平儿', '姑娘怎么委曲？谁敢给姑娘气受，姑娘快吩咐我。'],
      ['平儿', '（向王住儿媳妇正色）姑娘这里说话，也有你我混插口的礼！你但凡知礼，只该在外头伺候。'],
      ['探春', '若是别人得罪了我，倒还罢了。如今她仗着是妈妈，又瞅着二姐姐好性儿，私自拿了首饰去赌钱，二姐姐竟不能辖治。所以我请你来问一声：还是谁主使她如此，先把二姐姐制伏，然后就要治我和四姑娘了？'],
      ['平儿', '（忙陪笑）姑娘怎么今日说这话出来？我们奶奶如何当得起！'],
      ['探春', '（冷笑）俗语说的，“物伤其类”，“齿竭唇亡”，我自然有些惊心。'],
      ['平儿', '若论此事，还不是大事，极好处置。但她现是姑娘的奶嫂，据姑娘怎么样为是？'],
      ['迎春', '问我，我也没什么法子。他们的不是，自作自受，我也不能讨情，我也不去苛责就是了。至于私自拿去的东西，送来我收下，不送来我也不要了。'],
      ['宝玉', '（低声向探春）三妹妹，亏得你来。'],
    ],
    choice: null,
    video: '紫菱洲厅上，迎春低头翻《感应篇》；探春端坐冷笑，平儿立在当地，一句话把媳妇喝退；宝玉站在门边看两个妹妹。',
  },
  {
    id: 'NEV-X-05',
    owner: 'cross', leads: ['yuanyang', 'siqi'],
    cast: ['yuanyang', 'siqi'],
    title: '鸳鸯女无意遇鸳鸯',
    ref: '第71回 嫌隙人有心生嫌隙 鸳鸯女无意遇鸳鸯',
    bridge: true,
    bridgeNote: '原著无宝玉，本作作宝玉不在场的过场（cutscene）；含蓄处理：删去鸳鸯“要小解”的由头和私会细节，只写鸳鸯在湖山石后撞见司棋、树后人影一闪、司棋跪求、鸳鸯应允不说；对白取原著。时间放在 NEV-siqi-02（第72回司棋病倒，第52–57天）之前。',
    baoyuPresent: false,
    cutscene: '宝玉不在场，作过场（旁白）呈现：起更时分园门角门边，月色半天；接后面 NEV-siqi-02 司棋因此一病',
    season: ['autumn'],
    when: { dayMin: 46, dayMax: 51, hours: [10], weather: null },
    at: 'zhengmen', room: '园门内湖山石后大桂树下',
    requires: { stage: { yingchun: YC_OK, yuanyang: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_yuyuanyang: true },
    summary: '起更时分，鸳鸯独自一人从园门回来，走到湖山石后大桂树阴下，听见一阵衣衫响，月色里认出是迎春房里的司棋，树后另有个人影一闪。司棋只当被她看见了首尾，跑出来跪下求“好姐姐千万别嚷”；鸳鸯红了脸，应她“我横竖不告诉一个人”。',
    lines: [
      ['旁白', '起更时分，园门角门虚掩，微月半天。鸳鸯独自一个，也不曾提灯笼，脚步又轻，转过一座湖山石后大桂树阴下，只听一阵衣衫响。'],
      ['鸳鸯', '（定睛一看，笑叫）司棋，你不快出来，吓着我，我就喊起来当贼拿了。这么大丫头了，没个黑家白日的只是顽不够。'],
      ['旁白', '司棋从树后跑出来，一把拉住鸳鸯，双膝跪下。'],
      ['司棋', '好姐姐，千万别嚷！'],
      ['鸳鸯', '（忙拉她起来）这是怎么说？'],
      ['旁白', '司棋满脸红胀，流下泪来。鸳鸯再一回想，方才树后人影恍惚，心下便猜疑了八九，自己反羞的面红耳赤。'],
      ['鸳鸯', '（悄问）那个是谁？'],
      ['司棋', '（复跪下）是我姑舅兄弟。我们的性命，都在姐姐身上，只求姐姐超生要紧！'],
      ['鸳鸯', '你放心，我横竖不告诉一个人就是了。'],
      ['旁白', '只听角门上有人说道：“金姑娘已出去了，角门上锁罢。”'],
      ['鸳鸯', '（接声）我在这里有事，且略住手，我出来了。'],
    ],
    choice: null,
    video: '月下湖山石，桂树影里一角红裙；鸳鸯提着裙子转过石后，愣住；司棋扑通跪下拉住她的手；远处角门一盏灯晃动。不拍那个男子的脸。',
  },
  {
    id: 'NEV-X-06',
    owner: 'cross', leads: ['miaoyu', 'daiyu'],
    cast: ['miaoyu', 'daiyu'],
    title: '感秋声抚琴悲往事',
    ref: '第87回 感秋声抚琴悲往事 坐禅寂走火入邪魔（高鹗续）',
    bridge: true,
    bridgeNote: '第87回属高鹗续书；原著听琴在蓼风轩下棋之后，本作紧接 NEV-miaoyu-03（藕香榭倒脱靴势，第60–68天），宝玉引妙玉回庵途经潇湘馆。黛玉在馆内抚琴，只闻其声。对白、琴辞取原著，删去妙玉回庵后走火入魔一段。',
    season: ['autumn'],
    when: { dayMin: 60, dayMax: 68, hours: [7, 8], weather: null },
    at: 'xiaoxiang', room: '潇湘馆外山子石',
    requires: { stage: { miaoyu: MY_CHAN }, favor: {}, flags: { nf_miaoyu_laichu: true }, after: ['NEV-miaoyu-03'] },
    sets: { nf_x_tingqin: true },
    summary: '宝玉引妙玉回庵，走近潇湘馆，忽听叮咚琴声。两人在馆外山子石上坐着静听，黛玉低吟“风萧萧兮秋气深”；妙玉听到第四叠“素心如何天上月”，呀然失色：“如何忽作变徵之声？……恐不能持久。”话音未落，君弦嘣的一声断了，妙玉起身就走：“日后自知，你也不必多说。”',
    lines: [
      ['妙玉', '哪里的琴声？'],
      ['宝玉', '想必是林妹妹那里抚琴呢。咱们去看她。'],
      ['妙玉', '从古只有听琴，再没有“看琴”的。'],
      ['宝玉', '我原说我是个俗人。'],
      ['黛玉', '（馆内低吟）风萧萧兮秋气深，美人千里兮独沉吟。望故乡兮何处，倚栏杆兮涕沾襟。'],
      ['妙玉', '刚才“侵”字韵是第一叠。咱们再听。'],
      ['黛玉', '（又吟）子之遭兮不自由，予之遇兮多烦忧。之子与我兮心焉相投，思古人兮俾无尤。'],
      ['宝玉', '我虽不懂得，但听她音调，也觉得过悲了。'],
      ['妙玉', '君弦太高了，与无射律只怕不配呢。'],
      ['黛玉', '（又吟）人生斯世兮如轻尘，天上人间兮感夙因。感夙因兮不可惙，素心如何天上月。'],
      ['妙玉', '（呀然失色）如何忽作变徵之声？音韵可裂金石矣。只是太过。……恐不能持久。'],
      ['旁白', '正议论时，听得君弦嘣的一声断了。妙玉站起来连忙就走。'],
      ['妙玉', '日后自知，你也不必多说。'],
    ],
    choice: null,
    video: '秋暮竹影，馆外山石上一僧一俗并坐静听；窗内烛影里黛玉抚琴的剪影；弦断一声，妙玉起身，衣袂掠过竹叶。',
  },
  {
    id: 'NEV-X-07',
    owner: 'cross', leads: ['qingwen', 'xiren'],
    cast: ['qingwen', 'xiren'],
    title: '哪里就称起“我们”来了',
    ref: '第31回 撕扇子作千金一笑 因麒麟伏白首双星',
    bridge: true,
    bridgeNote: '原著“我们”之争在跌扇那场争吵中间（袭人刚赶来劝时）；NEV-qingwen-02 已演跌扇争吵而略过这一段，本作把它挪到争吵后宝玉出门的片刻（同日申时），作晴雯、袭人两人的对手戏，对白取原著；删去“鬼鬼祟祟干的那事儿”一句以合尺度。',
    season: ['summer'],
    when: { dayMin: 35, dayMax: 35, hours: [8], weather: null },
    at: 'yihong', room: '缀锦阁外间',
    requires: { stage: { qingwen: [1] }, favor: {}, flags: { nf_qingwen_fan_quarrel: true }, after: ['NEV-qingwen-02'] },
    sets: { nf_x_women: true },
    summary: '跌扇吵过，屋里只剩晴雯、袭人。袭人劝“原是我们的不是”，晴雯听见“我们”两字，冷笑：“明公正道，连个姑娘还没挣上去呢，也不过和我似的，哪里就称起‘我们’来了！”袭人羞的脸紫胀。宝玉回来听见，袭人反拉住他替晴雯开脱；晴雯却又呛她一句。',
    lines: [
      ['旁白', '宝玉赌气出了门，屋里只剩晴雯、袭人两个。'],
      ['袭人', '（推晴雯）好妹妹，你出去逛逛，原是我们的不是。'],
      ['晴雯', '（冷笑几声）我倒不知道你们是谁，别教我替你们害臊了！'],
      ['晴雯', '明公正道，连个姑娘还没挣上去呢，也不过和我似的，哪里就称起“我们”来了！'],
      ['旁白', '袭人羞的脸紫胀起来，想一想，原来是自己把话说错了。宝玉偏在门口听见，走了进来。'],
      ['宝玉', '你们气不忿，我明儿偏抬举她。'],
      ['袭人', '（忙拉了宝玉的手）她一个糊涂人，你和她分证什么？况且你素日又是有担待的，比这大的过去了多少，今儿是怎么了？'],
      ['晴雯', '（冷笑）我原是糊涂人，哪里配和我说话呢！'],
      ['袭人', '姑娘倒是和我拌嘴呢，是和二爷拌嘴呢？要是心里恼我，你只和我说，不犯着当着二爷吵；要是恼二爷，不该这们吵的万人知道。'],
      ['袭人', '我就不多说，让你说去。（说着便往外走）'],
    ],
    choice: {
      prompt: '两个人一个往外走，一个背过脸去——',
      options: [
        { text: '追出去拉住袭人：“好姐姐，都是我不好。”', sets: { nf_x_women_side: 1 } },
        { text: '留下来，把扇子递给晴雯：“你爱撕就撕罢。”', sets: { nf_x_women_side: 2 } },
      ],
    },
    video: '夏日午后外间，竹帘半卷；晴雯斜倚门框冷笑，袭人涨红了脸低头绞帕子；宝玉站在两人中间，左右为难。',
  },
  {
    id: 'NEV-X-08',
    owner: 'cross', leads: ['xifeng', 'youerjie'],
    cast: ['xifeng', 'youerjie'],
    title: '满嘴里姐姐不离口',
    ref: '第68回 苦尤娘赚入大观园 酸凤姐大闹宁国府',
    bridge: true,
    bridgeNote: '游戏里尤二姐一开始就住凤姐的蓼风轩西厢（GEV0904），不演原著“赚入大观园”；本作只取第68回她入园后的光景：丫头善姐渐渐不服使唤，凤姐隔几日来一回，和颜悦色、满嘴姐姐，当面骂丫头，尤二姐反替下人遮掩。只在凤姐线盗宝/不盗宝分岔（GEV0114）之前、尤二姐仍安居西厢时触发，不碰游戏里她的结局。宝玉在场一句、凤姐叫宝玉多来陪她说话一句为补写。',
    season: ['autumn', 'winter'],
    when: { dayMin: 46, dayMax: 75, hours: [6, 7], weather: null },
    at: 'nuanxiang', room: '蓼风轩西厢',
    requires: { stage: { youerjie: [0, 2], xifeng: XF_EARLY }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_youshi: true },
    summary: '宝玉来西厢看尤二姐，正撞见丫头善姐顶撞她“咱们又不是明媒正娶来的”。凤姐恰好进来，满面春风：“倘有下人不到之处，你降不住他们，只管告诉我，我打他们。”转脸骂丫头“软的欺，硬的怕”。尤二姐反替下人遮掩。凤姐去后，她说：“既有她，何必我又多事。”',
    lines: [
      ['尤二姐', '没了头油了，你去回声大奶奶拿些来。'],
      ['善姐', '二奶奶，你怎么不知好歹没眼色。我们奶奶一日少说大事也有一二十件，小事还有三五十件，哪里为这点子小事去烦琐她。咱们又不是明媒正娶来的，我劝你能着些儿罢。'],
      ['旁白', '尤二姐垂了头。帘子一响，凤姐笑吟吟进来了。'],
      ['凤姐', '（和容悦色）姐姐这几日住的可惯？倘有下人不到之处，你降不住他们，只管告诉我，我打他们。'],
      ['凤姐', '（转脸骂丫头）我深知你们，软的欺，硬的怕，背开我的眼，还怕谁。倘或二奶奶告诉我一个不字，我要你们的命。'],
      ['尤二姐', '姐姐快别这样。我这里样样都好。'],
      ['凤姐', '宝兄弟也在这里？你二嫂子初来，园里的事不熟，你闲了多来陪她说说话。'],
      ['旁白', '凤姐满嘴里姐姐不离口，坐了一回，又说了许多自怨自错的话，方去了。'],
      ['宝玉', '二嫂子，方才那丫头……'],
      ['尤二姐', '（摇头）既有她，何必我又多事。下人不知好歹，也是常情。我若告了，他们受了委屈，反叫人说我不贤良。'],
    ],
    choice: {
      prompt: '尤二姐替丫头遮掩——',
      options: [
        { text: '依她，不再提', sets: { nf_x_youshi_tell: 0 } },
        { text: '“二嫂子，往后缺什么，只管打发人到我那里要。”', sets: { nf_x_youshi_tell: 1 } },
      ],
    },
    video: '西厢冷清，尤二姐对着空了的头油瓶；凤姐一身素净进来，携她的手满脸是笑，回身对丫头却是一张冷脸；尤二姐低头不语。',
  },
  {
    id: 'NEV-X-09',
    owner: 'cross', leads: ['xiangyun', 'daiyu'],
    cast: ['xiangyun', 'daiyu'],
    title: '凸碧山庄 · 你我竟有许多不遂心的事',
    ref: '第76回 凸碧堂品笛感凄清 凹晶馆联诗悲寂寞',
    bridge: true,
    bridgeNote: '原著宝玉被王夫人遣去睡了，不在场，本作作过场（cutscene）；接园事“凹晶馆联诗”（作息第58天戌–亥）之前的一刻：凸碧山庄赏月时黛玉俯栏垂泪，湘云宽慰她、提议下山到凹晶馆近水赏月。联诗本身不重写。删去原文“宝玉近因晴雯病势甚重”一句（本作晴雯此时未病）。',
    baoyuPresent: false,
    cutscene: '宝玉已被打发回去睡了（原著第76回），此段作过场；结尾两人下山，接园事凹晶馆联诗',
    season: ['autumn'],
    when: { dayMin: 58, dayMax: 58, hours: [9], weather: null },
    at: 'tubi', room: '凸碧山庄栏边',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_aojing: true },
    summary: '中秋凸碧山庄，贾母犹叹人少，又提宝钗姊妹家去自去赏月，黛玉对景感怀，俯栏垂泪。湘云宽慰她“我也和你一样，我就不似你这样心窄”，又恨宝姐姐弃了咱们，提议两人到山坳近水的凹晶馆赏月联句，“明日羞他们一羞”。黛玉笑说“凸凹”二字还是她当年拟的。',
    lines: [
      ['旁白', '中秋夜，凸碧山庄上人声嘈杂。黛玉对景感怀，自去俯栏垂泪。'],
      ['湘云', '你是个明白人，何必作此形像自苦。我也和你一样，我就不似你这样心窄。何况你又多病，还不自己保养。'],
      ['湘云', '可恨宝姐姐，姊妹天天说亲道热，早已说今年中秋要大家一处赏月，必要起社，大家联句，到今日便弃了咱们，自己赏月去了。'],
      ['湘云', '他们不作，咱们两个竟联起句来，明日羞他们一羞。'],
      ['黛玉', '（笑）你看这里这等人声嘈杂，有何诗兴。'],
      ['湘云', '这山上赏月虽好，终不及近水赏月更妙。这山坡底下就是池沿，山坳里近水一个所在就是凹晶馆。山之高处叫凸碧，山之低洼近水处叫凹晶，竟是特因玩月而设此处。'],
      ['黛玉', '实和你说罢，这两个字还是我拟的呢。那年试宝玉，后来我们大家把没有名色的也都拟出来了，带进去与大姐姐瞧了，凡我拟的，一字不改都用了。'],
      ['湘云', '就如咱们两个，虽父母不在，然却也忝在富贵之乡，只你我竟有许多不遂心的事。'],
      ['黛玉', '不但你我不能趁心，就连老太太、太太以至宝玉、探丫头等人，其不能各遂其心者，同一理也，何况你我旅居客寄之人哉！'],
      ['湘云', '（恐她又伤感，忙道）休说这些闲话，咱们且往凹晶馆去，就在那卷棚底下近水赏月。'],
    ],
    choice: null,
    video: '中秋满月，山庄栏杆边一个垂泪、一个扶肩；两人提着裙子沿竹栏下坡，月光铺在池面上。',
  },
  // ---- 2026-12-19 天数均衡补写：第81–86天（袭人奔丧、元宵之前）原来几乎没有可遇的事件，补两场冬日交叉戏；第26–29天夏初空档补第29回砸玉 ----
  {
    id: 'NEV-X-10',
    owner: 'cross', leads: ['daiyu', 'baochai'],
    cast: ['daiyu', 'baochai', 'zijuan'],
    title: '冬闺集艳 · 你一夜咳嗽几遍',
    ref: '第52回 俏平儿情掩虾须镯 勇晴雯病补雀金裘（潇湘馆一段）',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡补写。原著宝玉从惜春处转到潇湘馆，宝钗、宝琴、邢岫烟都在，后又请来湘云、香菱听宝琴念真真国女儿诗；本作只取宝玉到馆、水仙、“下一社”、众人散后黛玉问袭人归期、宝玉回身问“一夜咳嗽几遍”几段，宝琴、岫烟不在名册，略去她们的对白与真真国诗。原文“袭人到底多早晚回来”正合本作袭人第78–85天在家奔丧（NEV-xiren-08 之后），故放在第82–84天。紫鹃只在暖阁作针黹，无台词。',
    season: ['winter'],
    when: { dayMin: 82, dayMax: 84, hours: [8, 9], weather: null },
    at: 'xiaoxiang', room: '潇湘馆·熏笼旁',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_x_kesou: true },
    summary: '宝玉到潇湘馆，宝钗等围坐熏笼叙家常，紫鹃在暖阁里作针黹。宝玉赞暖阁里一盆单瓣水仙，黛玉说自己是“药培着”的，要转送他；宝玉说下一社就咏水仙腊梅，黛玉握脸说再不敢作诗。众人散了，黛玉叫住宝玉问袭人几时回来，还有话又没出口，只说“你去罢”；宝玉下了台阶又回身问她一夜咳嗽几遍、醒几次。',
    lines: [
      ['旁白', '宝玉转到潇湘馆来。宝钗几个围坐在熏笼上叙家常，紫鹃倒坐在暖阁里，临窗作针黹。'],
      ['宝钗', '（笑）又来了一个！可没了你的坐处了。'],
      ['宝玉', '好一幅“冬闺集艳图”！横竖这屋子比各屋子暖，这椅子坐着并不冷。（便坐在黛玉常坐的那张搭着灰鼠椅搭的椅上）'],
      ['宝玉', '（见暖阁里一盆单瓣水仙）好花！这屋子越发暖，这花香的越清香。昨日未见。'],
      ['黛玉', '我一日药吊子不离火，我竟是药培着呢，哪里还搁的住花香来熏？越发弱了。你若要，我转送你如何？'],
      ['宝玉', '咱们明儿下一社又有了题目了，就咏水仙腊梅。'],
      ['黛玉', '罢，罢！我再不敢作诗了，作一回，罚一回，没的怪羞的。（说着，两手握起脸来）'],
      ['旁白', '大家说了一回方散。宝玉让姊妹们先行，自己落后。'],
      ['黛玉', '（叫住他）袭人到底多早晚回来？'],
      ['宝玉', '自然等送了殡才来呢。'],
      ['旁白', '黛玉还有话说，又不曾出口，出了一回神。'],
      ['黛玉', '你去罢。'],
      ['宝玉', '（下了阶矶，又忙回身）如今的夜越发长了，你一夜咳嗽几遍？醒几次？'],
      ['黛玉', '昨儿夜里好了，只嗽了两遍，却只睡了四更一个更次，就再不能睡了。'],
    ],
    choice: null,
    video: '冬日午后的潇湘馆，熏笼边几个姑娘围坐，窗下紫鹃低头作针黹，暖阁里一盆水仙；散场时黛玉倚门叫住宝玉，欲言又止，宝玉走下台阶又回身相问。',
  },
  {
    id: 'NEV-X-11',
    owner: 'cross', leads: ['liwan', 'xiangyun', 'daiyu', 'baochai'],
    cast: ['liwan', 'xiangyun', 'daiyu', 'baochai', 'xichun'],
    title: '暖香坞创制春灯谜',
    ref: '第50回 芦雪庵争联即景诗 暖香坞创制春灯谜',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡补写。原著是芦雪庵联句（作息园事第74天）次日雪晴，众人到惜春卧房暖香坞看她画园子、编灯谜；本作游戏里“暖香坞”地点另有所用，故放在藕香榭惜春处，并挪到元宵（第86天）前的第84–85天，作正月灯谜的预备——李纨原话“昨儿老太太只叫作灯谜”改“前儿”。只取李纨“四书”谜两条、宝钗“雅俗共赏”、湘云《点绛唇》耍猴儿一段；李纹、李绮、宝琴不在名册，她们的谜与宝琴怀古诗略去。末句原文是众人齐说，本作给惜春。',
    season: ['winter'],
    when: { dayMin: 84, dayMax: 85, hours: [6, 7], weather: null },
    at: 'ouxiang', room: '藕香榭·惜春画室',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_dengmi: true },
    summary: '饭后众人到惜春处看她画园子，惜春只是出神。李纨说老太太要大家作些灯谜正月里顽，出了两条“四书”谜，湘云抢着猜错，黛玉猜中“虽善无征”；宝钗说太雅，不如作些浅近的物儿雅俗共赏。湘云念一枝《点绛唇》，众人猜和尚道士，宝玉猜着是耍的猴儿——“那一个耍的猴子不是剁了尾巴去的？”',
    lines: [
      ['旁白', '饭后，众人都到惜春这里来看她画园子。惜春对着画绢只是出神。'],
      ['李纨', '让她自己想去，咱们且说话儿。前儿老太太说，作诗不如作些灯谜，大家正月里好顽的。我回去睡不着，就编了两个“四书”的。'],
      ['李纨', '“观音未有世家传”，打“四书”一句。'],
      ['湘云', '（接着就说）在止于至善。'],
      ['宝钗', '你也想一想“世家传”三个字的意思再猜。'],
      ['黛玉', '（笑）哦，是了。是“虽善无征”。'],
      ['李纨', '再一个：“一池青草青何名”。'],
      ['湘云', '（忙道）这一定是“蒲芦也”。再不是不成？'],
      ['宝钗', '这些虽好，不合老太太的意思，不如作些浅近的物儿，大家雅俗共赏才好。'],
      ['湘云', '我编了一枝《点绛唇》，恰是俗物，你们猜猜：溪壑分离，红尘游戏，真何趣？名利犹虚，后事终难继。'],
      ['宝玉', '（笑了半日）都不是和尚道士。我猜着了，一定是耍的猴儿。'],
      ['湘云', '正是这个了。那一个耍的猴子不是剁了尾巴去的？'],
      ['惜春', '（搁下笔，也笑）她编个谜儿也是刁钻古怪的。'],
    ],
    choice: null,
    video: '雪后初晴，藕香榭窗明几净，画案上摊着未完的园子图；众姊妹围着火盆猜谜，湘云眉飞色舞念《点绛唇》，宝玉一拍手说出“耍的猴儿”，满屋笑倒。',
  },
  {
    id: 'NEV-X-12',
    owner: 'cross', leads: ['daiyu', 'xiren'],
    cast: ['daiyu', 'xiren', 'zijuan'],
    title: '痴情女情重愈斟情 · 有砸它的，不如来砸我',
    ref: '第29回 享福人福深还祷福 痴情女情重愈斟情',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡补写（第26–29天夏初空档）。原著起因是清虚观张道士给宝玉提亲，本作园内没有清虚观一段，删去“张道士”字样，只留黛玉“好姻缘”一句（金玉之说游戏里已有）。雪雁不在名册，她的捶背略去；贾母、王夫人进园训斥袭人紫鹃一段略去。玉“文风没动”照原著，不碎、不改游戏里通灵玉的任何状态。紧接的第30回和好（NEV-zijuan-03 紫鹃开门，第30–34天）原本就提到剪穗子，这一场正是它的前因，但两条互不设前置。',
    season: ['summer'],
    when: { dayMin: 27, dayMax: 29, hours: [6, 7], weather: null },
    at: 'xiaoxiang', room: '潇湘馆',
    requires: { stage: { daiyu: [3, 4, 5, 6, 10, 11, 12] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_zayu: true },
    summary: '黛玉中了暑在潇湘馆歇着，宝玉放心不下一趟趟来问，黛玉一句“你只管看你的戏去”，两人话赶话吵起来；黛玉说出“好姻缘”，宝玉抓下通灵玉往地下一摔，玉却文风没动。黛玉哭着说“有砸它的，不如来砸我”，吐了刚吃的药；袭人赶来夺下玉，紫鹃劝黛玉保重，四个人无言对泣。黛玉又夺过玉上的穗子剪了几段。',
    lines: [
      ['旁白', '黛玉中了暑，在潇湘馆歇着。宝玉放心不下，饭也懒去吃，不时来问。'],
      ['黛玉', '你只管看你的戏去，在家里作什么？'],
      ['宝玉', '（沉下脸来）我白认得了你。罢了，罢了！'],
      ['黛玉', '（冷笑两声）我也知道白认得了我，哪里像人家有什么配的上呢。'],
      ['宝玉', '（向前来直问到脸上）你这么说，是安心咒我天诛地灭？'],
      ['黛玉', '（又急又愧，颤颤兢兢的）我要安心咒你，我也天诛地灭。何苦来！我知道，你怕阻了你的好姻缘，心里生气，来拿我煞性子。'],
      ['旁白', '宝玉听见“好姻缘”三个字，心里干噎，赌气向颈上抓下通灵宝玉，往地下一摔——偏生那玉坚硬非常，竟文风没动。'],
      ['宝玉', '什么捞什骨子，我砸了你完事！'],
      ['黛玉', '（早已哭起来）何苦来，你摔砸那哑吧物件。有砸它的，不如来砸我。'],
      ['袭人', '（赶来夺下玉，拉着宝玉的手）你同妹妹拌嘴，不犯着砸它，倘或砸坏了，叫她心里脸上怎么过的去？'],
      ['紫鹃', '（用帕子接住黛玉吐的药）虽然生气，姑娘到底也该保重着些。才吃了药好些，这会子因和宝二爷拌嘴，又吐出来。倘或犯了病，宝二爷怎么过的去呢？'],
      ['旁白', '四个人都无言对泣。袭人勉强笑着说玉上的穗子，黛玉也不顾病，赶来夺过去，抓起剪子就剪了几段。'],
      ['黛玉', '我也是白效力。他也不希罕，自有别人替他再穿好的去。'],
      ['宝玉', '你只管剪，我横竖不带它，也没什么。'],
    ],
    choice: null,
    video: '夏日潇湘馆竹影摇窗，药碗搁在几上；宝玉把玉往砖地上一摔，玉滚到黛玉脚边不碎；黛玉掩面哭，袭人紫鹃一左一右劝，最后剪子“咔”的一声，穗子落地。',
  },
  // ---- 2026-12-19 天数均衡二轮补写：X-13–X-19（抄本 work/balance2/yz/cNNN.txt） ----
  {
    id: 'NEV-X-13',
    owner: 'cross', leads: ['tanchun', 'liwan', 'baochai', 'daiyu'],
    cast: ['tanchun', 'liwan', 'baochai', 'daiyu', 'yingchun', 'xichun'],
    title: '秋爽斋偶结海棠社 · 半卷湘帘半掩门',
    ref: '第37回 秋爽斋偶结海棠社 蘅芜苑夜拟菊花题',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第50天空档：园事海棠社有园事、无对白事件）。本条是作息园事“海棠诗社”（第50天未–申，秋爽斋，others.js / 各人 events）那一时段的对白展开，withGardenEvent，不另占时段、不重写园事本身。原著起社、起别号、定社期在前（探春花笺见 NEV-tanchun-03），本作只取迎春限韵、炷梦甜香、宝钗黛玉交卷、李纨评诗一段；宝玉、探春的海棠诗略去，宝钗、黛玉的诗只引两联；原著惜春“誊录监场”、迎春“出题限韵”照旧。湘云原著次日补作，不在本条。',
    crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚（同作息园事）',
    withGardenEvent: '第50天未–申 秋爽斋海棠诗社（作息园事，各人 events day 50）——本条是那一时段的对白展开，不另占时段',
    season: ['autumn'],
    when: { dayMin: 50, dayMax: 50, hours: [7, 8], weather: null },
    at: 'qiushuang', room: '秋爽斋·晓翠堂',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_x_haitang: true },
    summary: '海棠社头一社，两盆白海棠才抬进秋爽斋，李纨说就咏它。迎春随手翻诗限了“门”字韵，又叫小丫头抽了“盆、魂、痕、昏”四块韵牌，炷一支梦甜香为限。宝钗先交卷，黛玉或抚梧桐或看秋色，最后一挥而就“半卷湘帘半掩门”。李纨评：论风流别致是潇湘，论含蓄浑厚终让蘅稿，怡红公子压尾，宝玉也服。',
    lines: [
      ['旁白', '秋爽斋里，两盆白海棠才抬进来。李纨说何不就咏它；迎春从书架上随手抽出一本诗来，又叫倚门的小丫头随口说个字。'],
      ['迎春', '就是“门”字韵，“十三元”了。头一个韵定要这“门”字——再拿四块：“盆”“魂”“痕”“昏”。'],
      ['宝玉', '这“盆”“门”两个字不大好作呢！'],
      ['旁白', '迎春令丫鬟炷了一支“梦甜香”，香烬为限，惜春在旁誊录监场。众人都悄然各自思索，独黛玉或抚梧桐，或看秋色。'],
      ['宝玉', '（向黛玉）你听，他们都有了。'],
      ['黛玉', '你别管我。'],
      ['宝钗', '有却有了，只是不好。——“淡极始知花更艳，愁多焉得玉无痕。”'],
      ['李纨', '（笑）到底是蘅芜君。'],
      ['黛玉', '（提笔一挥而就）“半卷湘帘半掩门，碾冰为土玉为盆。偷来梨蕊三分白，借得梅花一缕魂。”'],
      ['宝玉', '（先喝起彩来）从何处想来！'],
      ['李纨', '若论风流别致，自是这首；若论含蓄浑厚，终让蘅稿。'],
      ['探春', '这评的有理，潇湘妃子当居第二。'],
      ['李纨', '怡红公子是压尾，你服不服？'],
      ['宝玉', '我的那首原不好了，这评的最公。'],
    ],
    choice: null,
    video: '秋日秋爽斋，案上两盆白海棠，一炷细香将尽；众人伏案，黛玉独倚梧桐看天，忽然回身提笔，一挥而就。',
  },
  {
    id: 'NEV-X-14',
    owner: 'cross', leads: ['daiyu', 'xiangyun', 'baochai'],
    cast: ['daiyu', 'xiangyun', 'baochai', 'liwan', 'tanchun'],
    title: '林潇湘魁夺菊花诗',
    ref: '第38回 林潇湘魁夺菊花诗 薛蘅芜讽和螃蟹咏',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第57天秋日空档）。原著湘云做东，螃蟹宴与菊花诗同一日在藕香榭；本作螃蟹宴已是 NEV-X-03 / NEV-liwan-03（第51–54天，藕香榭），这里把菊花诗作为宴后湘云又起的一社，第57天仍在藕香榭，不再写螃蟹，也不重写宝钗的螃蟹咏。只取湘云起号“枕霞旧友”、黛玉《问菊》四句、李纨公评与众人互评一段；十二首诗不全引。',
    season: ['autumn'],
    when: { dayMin: 57, dayMax: 57, hours: [8], weather: null },
    at: 'ouxiang', room: '藕香榭·竹桥边',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_juhua: true },
    summary: '湘云在藕香榭又起一社，十二个菊花题用针绾在墙上，众人各勾了题。探春催湘云起号，宝钗说她家旧有枕霞阁，宝玉代她改作“枕霞旧友”。十二题齐了，李纨公评《咏菊》《问菊》《菊梦》前三，推潇湘妃子为魁；众人互相称赏警句，宝玉自叹又落第，说明儿一个人作出十二首来。',
    lines: [
      ['旁白', '藕香榭里，湘云把十二个菊花题用针绾在墙上。众人各自勾了题，赘上自己的号。'],
      ['探春', '（向湘云）你也该起个号。'],
      ['宝钗', '（笑）老太太说，你们家也有个水亭叫“枕霞阁”，难道不是你的？如今虽没了，你到底是旧主人。'],
      ['旁白', '宝玉不待湘云动手，便代将“湘”字抹了，改了一个“霞”字。又有顿饭工夫，十二题已全。'],
      ['黛玉', '（念《问菊》）“欲讯秋情众莫知，喃喃负手叩东篱。孤标傲世偕谁隐，一样花开为底迟？”'],
      ['李纨', '等我从公评来：《咏菊》第一，《问菊》第二，《菊梦》第三，题目新，诗也新，立意更新，恼不得要推潇湘妃子为魁了。'],
      ['宝玉', '（拍手）极是，极公道。'],
      ['黛玉', '我那首也不好，到底伤于纤巧些。'],
      ['探春', '到底要算蘅芜君沉着，“秋无迹”“梦有知”，把个“忆”字竟烘染出来了。'],
      ['湘云', '“偕谁隐”“为底迟”，真个把个菊花问的无言可对。'],
      ['李纨', '（笑）你的“科头坐”“抱膝吟”，竟一时也不能别开，菊花有知，也必腻烦了。'],
      ['宝玉', '我又落第。明儿闲了，我一个人作出十二首来。'],
    ],
    choice: null,
    video: '秋日藕香榭，墙上一排诗笺被针绾着随风轻动；黛玉负手立在栏边念诗，众人回头看她，湘云拍着手笑。',
  },
  {
    id: 'NEV-X-15',
    owner: 'cross', leads: ['daiyu', 'baochai'],
    cast: ['daiyu', 'baochai', 'zijuan'],
    title: '是几时孟光接了梁鸿案',
    ref: '第49回 琉璃世界白雪红梅 脂粉香娃割腥啖膻',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第81天冬日空档；紫鹃第35天后长段无戏）。原著在宝琴等来后、芦雪庵联句前一日：琥珀说笑、湘云一句、宝钗护着黛玉，宝玉见钗黛竟比他人好十倍，纳闷，后找黛玉问《西厢记》“是几时孟光接了梁鸿案”，黛玉把说错酒令（第40回）、送燕窝（第45回）的事告诉他。宝琴、琥珀那一段（宝琴不在名册）略去，改由宝玉见黛玉送宝钗出门、一口一声“姐姐”起头；后半宝玉问梁鸿案、黛玉说宝钗是好人、“眼泪少了”一段是原文。挪到冬末第81–82天，正在 NEV-X-10（第82–84天，钗黛同在潇湘馆熏笼旁）之前。原著送斗篷的是小丫头，本作给紫鹃。',
    season: ['winter'],
    when: { dayMin: 81, dayMax: 82, hours: [3, 4], weather: null },
    at: 'xiaoxiang', room: '潇湘馆·廊下',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_x_lianghong: true },
    summary: '宝玉到潇湘馆，见黛玉送宝钗出门，一口一声“姐姐”，竟比亲姊妹还亲。宝钗去后，宝玉借《西厢记》一句问她“是几时孟光接了梁鸿案”，黛玉笑说这问得好，把说错酒令、宝钗病中送燕窝的事都告诉他，说“我素日只当她藏奸”。说起自己没有姊妹，黛玉又哭了，说近来只觉心酸，眼泪却比旧年少了。',
    lines: [
      ['旁白', '宝玉到潇湘馆，正见黛玉送宝钗出来，一口一声“姐姐”，亲亲热热，直是亲姊妹一般。宝钗去了，宝玉只是暗暗纳罕。'],
      ['宝玉', '我虽看了《西厢记》，也曾有明白的几句，说了取笑，你曾恼过。如今想来，竟有一句不解，我念出来你讲讲我听。'],
      ['黛玉', '（便知有文章，笑）你念出来我听听。'],
      ['宝玉', '那《闹简》上有一句说得最好：“是几时孟光接了梁鸿案？”难为他这“是几时”三个虚字问的有趣。是几时接了？你说说我听听。'],
      ['黛玉', '（禁不住也笑）这原问的好。他也问的好，你也问的好。'],
      ['宝玉', '先时你只疑我，如今你也没的说，我反落了单。'],
      ['黛玉', '谁知她竟真是个好人，我素日只当她藏奸。（因把说错了酒令起，连送燕窝病中所谈之事，细细告诉了宝玉）'],
      ['宝玉', '我说呢，正纳闷“是几时孟光接了梁鸿案”，原来是从“小孩儿口没遮拦”就接了案了。'],
      ['旁白', '黛玉又想起自己没有姊妹，不免又哭了。'],
      ['宝玉', '你又自寻烦恼了。你瞧瞧，今年比旧年越发瘦了，你还不保养。'],
      ['黛玉', '（拭泪）近来我只觉心酸，眼泪却像比旧年少了些的。心里只管酸痛，眼泪却不多。'],
      ['宝玉', '这是你哭惯了心里疑的，岂有眼泪会少的！'],
      ['紫鹃', '（捧了猩猩毡斗篷出来）姑娘，外头起风了，披上这个。'],
    ],
    choice: null,
    video: '冬日潇湘馆廊下，竹影映在窗纸上；黛玉笑着说着说着低下头拭泪，宝玉手足无措，紫鹃捧着大红斗篷从屋里出来。',
  },
  {
    id: 'NEV-X-16',
    owner: 'cross', leads: ['xiangyun', 'daiyu'],
    cast: ['xiangyun', 'daiyu', 'zijuan', 'cuilv'],
    title: '湘云梳头 · 这不长进的毛病儿',
    ref: '第21回 贤袭人娇嗔箴宝玉 俏平儿软语救贾琏',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第85天冬末空档）。原著正月里湘云宿在黛玉房中，宝玉天明就来；二人睡态（“一弯雪白的膀子”等）不写，从起身梳洗写起；时辰放宽到卯–巳（一早）。随后袭人对宝钗叹气、对宝玉赌气，接 NEV-xiren-09（第87–89天，玉簪一跌两段）；本作袭人第78–85天在家奔丧，故放在第85天，袭人那几句不写，不设前置。卯–巳在姑娘住处，宝玉在场合夜里规矩（子–寅之外）。翠缕在名册。',
    season: ['winter'],
    when: { dayMin: 85, dayMax: 85, hours: [3, 4, 5], weather: null },
    at: 'xiaoxiang', room: '潇湘馆·镜台边',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_shutou: true },
    summary: '湘云宿在潇湘馆，一早宝玉就来了。他就着湘云的残水洗了脸，又央湘云替他梳头；湘云梳着说珠子少了一颗，黛玉冷笑“也不知是给了人镶什么戴去了”。宝玉顺手拈胭脂要往口边送，被湘云一掌打落：“这不长进的毛病儿，多早晚才改过！”',
    lines: [
      ['旁白', '一早，宝玉便披衣靸鞋往潇湘馆来。湘云昨夜在这里歇的，姊妹两个刚起身，紫鹃、翠缕进来伏侍梳洗。'],
      ['黛玉', '这早晚就跑过来作什么？'],
      ['宝玉', '这天还早呢！你起来瞧瞧。'],
      ['旁白', '湘云洗了面，翠缕便拿残水要泼，宝玉忙叫站着，弯腰就着洗了两把。'],
      ['翠缕', '还是这个毛病儿，多早晚才改。'],
      ['宝玉', '（见湘云已梳完了头）好妹妹，替我梳上头罢。'],
      ['湘云', '这可不能了。'],
      ['宝玉', '好妹妹，你先时怎么替我梳了呢？横竖我不出门，不过打几根散辫子就完了。'],
      ['湘云', '（只得扶过他的头来，一一梳篦）这珠子只三颗了，这一颗不是的。我记得是一样的，怎么少了一颗？'],
      ['宝玉', '丢了一颗。'],
      ['湘云', '必定是外头去掉下来，不防被人拣了去，倒便宜他。'],
      ['黛玉', '（一旁盥手，冷笑）也不知是真丢了，也不知是给了人镶什么戴去了！'],
      ['旁白', '宝玉不答，顺手拈起镜台上的胭脂，才要往口边送，湘云在身后一手掠着辫子，“啪”的一下打落了。'],
      ['湘云', '这不长进的毛病儿，多早晚才改过！'],
    ],
    choice: null,
    video: '冬日清晨的潇湘馆，镜台前湘云替宝玉编辫子，珠子一颗颗串下来；黛玉在一旁洗手，回头冷冷一笑；一盒胭脂“啪”地落在妆台上。',
  },
  {
    id: 'NEV-X-17',
    owner: 'cross', leads: ['xiren', 'xifeng'],
    cast: ['xiren', 'xifeng', 'daiyu', 'baochai', 'qingwen'],
    title: '王熙凤正言 · 一阵风撮了去',
    ref: '第20回 王熙凤正言弹妒意 林黛玉俏语谑娇音',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第73天冬日空档）。原著是正月里袭人病着出汗，李嬷嬷来了见她躺着不理，借题大骂，黛玉、宝钗过来劝，凤姐赶来把李嬷嬷拉去吃酒。本作放在芦雪庵联句（第74天）前一日，袭人只是吃了药歪着；李嬷嬷（不在名册，以配角在对白中出场）的骂话删去粗语与“配小子”等语；凤姐“大节下”一句改“老太太才喜欢了一日”。前头宝玉在黛玉房里说“耗子精”一段不写。',
    season: ['winter'],
    when: { dayMin: 73, dayMax: 73, hours: [3, 4, 5], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { xifeng: XF_OK }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_limama: true },
    summary: '宝玉的奶妈李嬷嬷来了，见袭人歪在炕上没理她，借题大骂，宝玉替袭人分辩，越发火上浇油；黛玉劝不住。凤姐听见，赶来一把拉住李嬷嬷，说老太太才喜欢了一日，“我家里烧的滚热的野鸡，快来跟我吃酒去”，连拐棍带人撮了去。宝钗、黛玉拍手笑，晴雯说了一句硬话，袭人却拉着宝玉哭，劝他别为她们得罪人。',
    lines: [
      ['旁白', '怡红院里嚷起来。宝玉赶回来，只见李嬷嬷拄着拐棍，在当地指着袭人骂。'],
      ['李嬷嬷', '我抬举起你来，这会子我来了，你大模大样的躺在炕上，见我来也不理一理。一心只想哄宝玉，哄的宝玉不理我，听你们的话！'],
      ['袭人', '（又愧又委屈，哭）才吃了药，蒙着头，原没看见你老人家。'],
      ['宝玉', '她是身上不好，妈妈不信，只问别的丫头们。'],
      ['李嬷嬷', '你只护着那起人，哪里认得我了，叫我问谁去？把你奶了这么大，到如今吃不着奶了，把我丢在一旁，逞着丫头们要我的强。'],
      ['黛玉', '妈妈你老人家担待他们一点子就完了。'],
      ['旁白', '凤姐听得后面声嚷，便知是李嬷嬷老病发了，连忙赶过来，一把拉住她。'],
      ['凤姐', '好妈妈，别生气。老太太才喜欢了一日，你是个老人家，别人高声，你还要管他们呢，难道你反不知道规矩，在这里嚷起来，叫老太太生气不成？'],
      ['凤姐', '你只说谁不好，我替你打他。我家里烧的滚热的野鸡，快来跟我吃酒去。——丰儿，替你李奶奶拿着拐棍子、擦眼泪的手帕子。'],
      ['宝钗', '（同黛玉拍手笑）亏这一阵风来，把个老婆子撮了去了。'],
      ['晴雯', '谁又不疯了，得罪她作什么。便得罪了她，就有本事承任，不犯带累别人！'],
      ['袭人', '（拉着宝玉哭）为我得罪了一个老奶奶，你这会子又为我得罪这些人，这还不够我受的，还只是拉别人。'],
      ['袭人', '时常我劝你，别为我们得罪人。你只顾一时为我们那样，他们都记在心里，遇着坎儿，说的好说不好听，大家什么意思。'],
    ],
    choice: null,
    video: '冬日怡红院，白发奶妈拄着拐杖骂个不休；凤姐一阵风似的进来，挽住她的胳膊笑着往外拉，丫头在后头捧着拐棍；袭人伏在枕上落泪。',
  },
  {
    id: 'NEV-X-18',
    owner: 'cross', leads: ['daiyu', 'baochai', 'liwan'],
    cast: ['daiyu', 'baochai', 'liwan', 'tanchun'],
    title: '怀古诗 · 这宝姐姐也忒胶柱鼓瑟',
    ref: '第51回 薛小妹新编怀古诗 胡庸医乱用虎狼药',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第80天冬末空档）。原著宝琴新编十首怀古诗，每首暗隐一物，众人在李纨处评看；宝琴不在名册，本作诗卷由众人传看，只引第十首《梅花观怀古》（《蒲东寺》一首不引）。宝钗、黛玉、探春、李纨的话是原文。末句宝玉为补写，李纨“冬日天短”取原文叙述。原著此回在袭人回家（NEV-xiren-08，第77天）之前，本作在其后，不涉先后。',
    season: ['winter'],
    when: { dayMin: 80, dayMax: 80, hours: [7, 8], weather: null },
    at: 'daoxiang', room: '稻香村·大厅',
    requires: { stage: {}, favor: {}, flags: {}, after: [] },
    sets: { nf_x_huaigu: true },
    summary: '众人在稻香村传看薛小妹新编的十首怀古诗。宝钗说后两首史鉴无考，不如另作；黛玉说她“胶柱鼓瑟”，两本戏谁没见过；探春附和；李纨说古迹本多以讹传讹，又不是看了《西厢》《牡丹》的词曲，只管留着。宝钗方罢了。',
    lines: [
      ['旁白', '稻香村里，众人传看一卷新编的十首怀古诗，说是薛小妹作的，每首暗隐一物。'],
      ['宝玉', '（念第十首）“不在梅边在柳边，个中谁拾画婵娟。团圆莫忆春香到，一别西风又一年。”'],
      ['宝钗', '前八首都是史鉴上有据的，后二首却无考，我们也不大懂得，不如另作两首为是。'],
      ['黛玉', '这宝姐姐也忒“胶柱鼓瑟”，矫揉造作了。这两首虽于史鉴上无考，咱们虽不曾看这些外传，不知底里，难道咱们连两本戏也没有见过不成？那三岁孩子也知道，何况咱们？'],
      ['探春', '这话正是了。'],
      ['李纨', '况且她原是到过这个地方的。这两件事虽无考，古往今来，以讹传讹，好事者竟故意的弄出这古迹来以愚人。'],
      ['李纨', '比如那年上京的时节，单是关夫子的坟，倒见了三四处。关夫子一生事业，皆是有据的，如何又有许多的坟？自然是后来人敬爱他生前为人，只怕从这敬爱上穿凿出来，也是有的。'],
      ['李纨', '如今这两首虽无考，凡说书唱戏，甚至于求的签上皆有注批，老小男女，俗语口头，人人皆知皆说的。况且又并不是看了“西厢”“牡丹”的词曲，怕看了邪书。这竟无妨，只管留着。'],
      ['旁白', '宝钗听说，方罢了。大家猜了一回，皆不是。'],
      ['宝玉', '横竖猜不着，倒是这么一辩，比诗还有趣。'],
      ['李纨', '冬日天短，不觉又是前头吃晚饭的时候了，大家去罢。'],
    ],
    choice: null,
    video: '冬日稻香村，诗卷在众人手里传递；黛玉笑着驳宝钗，宝钗低头一笑；李纨端坐上首，慢条斯理地说关夫子的坟。',
  },
  {
    id: 'NEV-X-19',
    owner: 'cross', leads: ['xiren', 'yuanyang'],
    cast: ['xiren', 'yuanyang', 'sheyue'],
    title: '偏生今年就死在这里',
    ref: '第54回 史太君破陈腐旧套 王熙凤效戏彩斑衣',
    bridge: true,
    bridgeNote: '2026-12-19 天数均衡二轮补写（第88天冬末空档）。原著是元宵夜宴（作息第86天园事）上宝玉离席回园，撞见热孝在身的袭人与鸳鸯（鸳鸯的娘也新死）对面歪在地炕上说话，悄悄退出。本作袭人第86天才回园，挪到元宵后的第88天黄昏；贾母叫二人作伴、赏果子的话改在旁白；秋纹不在名册，台词归麝月；宝玉“小解”与婆子倒水一段不写。鸳鸯失踪（阶段 90）时不演。',
    season: ['winter'],
    when: { dayMin: 88, dayMax: 88, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁·地炕',
    requires: { stage: { yuanyang: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, favor: {}, flags: {}, after: [] },
    sets: { nf_x_zuoban: true },
    summary: '黄昏宝玉回到怡红院，院里灯火通明却无人声。麝月要悄悄进去唬人，却见袭人和鸳鸯对面歪在地炕上：老太太听说鸳鸯的娘也没了，叫她来与袭人作伴。鸳鸯叹天下事难定，袭人说想不到能看父母回首。宝玉悄悄退出，让她两个清清静静说一回。',
    lines: [
      ['旁白', '黄昏，宝玉从前头回来。怡红院里虽是灯光灿烂，却无人声。'],
      ['麝月', '她们都睡了不成？咱们悄悄的进去唬她们一跳。'],
      ['旁白', '大家蹑足潜踪进了镜壁一看，只见袭人和鸳鸯二人对面都歪在地炕上，那一头有两三个老嬷嬷打盹。原来老太太听说鸳鸯的娘前儿也没了，叫她过来与袭人一处作伴。'],
      ['鸳鸯', '（叹了一声）可知天下事难定。论理你单身在这里，父母在外头，每年他们东去西来，没个定准，想来你是不能送终的了；偏生今年就死在这里，你倒出去送了终。'],
      ['袭人', '正是。我也想不到能够看父母回首。太太又赏了四十两银子，这倒也算养我一场，我也不敢妄想了。'],
      ['宝玉', '（忙转身悄向麝月）谁知她也来了。我这一进去，她又赌气走了，不如咱们回去罢，让她两个清清静静的说一回。'],
      ['宝玉', '袭人正一个闷着，她幸而来的好。'],
      ['麝月', '（低声笑）二爷倒会体贴人。'],
      ['旁白', '宝玉仍悄悄的出来，在院外站了一回，才叫小丫头把老太太赏的果子菜馔送进去。'],
    ],
    choice: null,
    video: '冬夜怡红院，镜壁后两个素服的姑娘对面歪在地炕上低声说话，烛影摇摇；宝玉在门外停住脚，回身摆手，带着麝月悄悄退了出去。',
  },
  // ================= 2026-12-20 结局分支：结局交叉戏 X-20–X-31（requires.ending 见 剧本/ending_rule.js；echo 回响见 规格.md） =================
  // 抄本：work/endings/yz/cNNN.txt（维基文库繁转简）。bridgeLines 列补写的句子下标（0 起），其余句子逐条在抄本里核对过（work/endings/verify_yz.mjs）。
  // 八条女主收束戏（X-20–X-27）按预测结局 girl 互斥，另以 nf_x_endgirl 保证一局只演一条；家运两条（X-28 四宝追回 / X-29 未追回）以 nf_x_jiayun 互斥。
  {
    id: 'NEV-X-20',
    owner: 'cross', leads: ['daiyu', 'zijuan'],
    cast: ['daiyu', 'zijuan'],
    title: '清微淡远 · 况且你要取功名',
    ref: '第82回 老学究讲义警顽心 病潇湘痴魂惊恶梦',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（黛玉收束戏，只在预测结局为黛玉时演：中举且四宝在、黛玉好感>85 等，见 ending_rule.js）。原著是宝玉头一天上家塾回来，赶到潇湘馆，嫌八股“诓功名混饭吃”，黛玉反劝“况且你要取功名，这个也清贵些”。本作挪到赴考前第89–90天：家塾即园中试院；秋纹来接一段删去，紫鹃两句（沏茶、催他回去）分给她；末句宝玉回头应一声为补写，收在黛玉送到门口。回响两段：演过 X-12（砸玉）、X-15（梁鸿案）时插入。',
    bridgeLines: [5, 11],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [5, 6], weather: null },
    at: 'xiaoxiang', room: '潇湘馆',
    requires: { stage: { daiyu: [3, 4, 5, 6, 10, 11, 12, 20, 30, 37, 40, 50] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'daiyu' } },
    sets: { nf_x_endgirl: true, nf_x_end_daiyu: true },
    summary: '赴考前，宝玉从试院温书回来，一走就走到潇湘馆，说熬了一天如死而复生。黛玉叫紫鹃沏龙井，宝玉又骂八股“诓功名混饭吃”；黛玉却说八股里也有近情近理、清微淡远的，“况且你要取功名，这个也清贵些”。宝玉觉得不甚入耳，只在鼻子里笑了一声，临走回头应了她。',
    lines: [
      ['旁白', '宝玉从试院温书回来，赶着出来，恨不得一走就走到潇湘馆才好。刚进门口，便拍着手笑道——'],
      ['宝玉', '我依旧回来了！'],
      ['黛玉', '（倒唬了一跳）我恍惚听见你念书去了。这么早就回来了？'],
      ['宝玉', '嗳呀，了不得！好容易熬了一天，这会子瞧见你们，竟如死而复生的一样，真真古人说“一日三秋”，这话再不错的。'],
      ['黛玉', '（微微的一笑）把我的龙井茶给二爷沏一碗。二爷如今念书了，比不的头里。'],
      ['紫鹃', '（笑着答应）二爷且坐着，茶这就来。'],
      ['宝玉', '还提什么念书，我最厌这些道学话。更可笑的是八股文章，拿它诓功名混饭吃也罢了，还要说代圣贤立言。'],
      ['黛玉', '我们女孩儿家虽然不要这个，但小时跟着你们雨村先生念书，也曾看过。内中也有近情近理的，也有清微淡远的。那时候虽不大懂，也觉得好，不可一概抹倒。'],
      ['黛玉', '况且你要取功名，这个也清贵些。'],
      ['旁白', '宝玉听到这里，觉得不甚入耳，因想黛玉从来不是这样人，又不敢在她跟前驳回，只在鼻子眼里笑了一声。'],
      ['紫鹃', '你快喝了茶去罢，人家都想了一天了。'],
      ['宝玉', '（走到门口，又回头）妹妹方才的话，我记下了。'],
      ['旁白', '黛玉送到屋门口儿，紫鹃在台阶下站着，宝玉出去，才回房里来。'],
    ],
    echo: [
      { ifNev: 'NEV-X-15', after: 4, lines: [['黛玉', '宝姐姐前儿也说，你这一程子倒肯用功了。']], note: '演过 X-15（梁鸿案，黛玉与宝钗和好）' },
      { ifNev: 'NEV-X-12', after: 9, lines: [['黛玉', '（低声）你如今肯念这个，总比那回赌气砸玉强。']], note: '演过 X-12（砸玉）' },
    ],
    choice: null,
    video: '冬日潇湘馆，竹影里宝玉拍着手跨进门；黛玉捧着龙井微微一笑，说到“清贵”二字时抬眼看他，宝玉鼻子里轻笑一声，临出门又回头。',
  },
  {
    id: 'NEV-X-21',
    owner: 'cross', leads: ['baochai', 'yinger'],
    cast: ['baochai', 'yinger'],
    title: '赤子之心 · 但能搏得一第',
    ref: '第118回 记微嫌舅兄欺弱女 惊谜语妻妾谏痴人（高鹗续）',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（宝钗收束戏，只在预测结局为宝钗时演：中举且四宝在）。原著是成亲后宝玉看《秋水》，宝钗以“赤子之心”谏他。本作二人未成亲，删去“你我既为夫妇”与袭人插话（袭人那段另作 X-25），地点改蘅芜苑，莺儿沏茶一句为补写；末句旁白取原文宝钗心里的疑惑。回响：演过 NEV-baochai-02（托丸药“早听人一句话”）时插入。',
    bridgeLines: [10],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [7, 8], weather: null },
    at: 'hengwu', room: '蘅芜苑',
    requires: { stage: { baochai: [1, 2, 3, 4, 5, 10, 11, 12, 15] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'baochai' } },
    sets: { nf_x_endgirl: true, nf_x_end_baochai: true },
    summary: '宝玉在蘅芜苑看《秋水》看得得意忘言。宝钗说自古圣贤以人品根柢为重；宝玉拿“不失其赤子之心”驳她，说人生来陷在贪嗔痴爱里跳不出尘网；宝钗说赤子之心原不过“不忍”二字，劝他收心用功，“但能搏得一第，便是从此而止，也不枉天恩祖德”。宝玉点头叹气，说一第倒不难。',
    lines: [
      ['旁白', '宝玉在蘅芜苑外间，正拿着《秋水》一篇在那里细玩。宝钗从里间走出，见他看的得意忘言，便走过来一看，见是这个，心里着实烦闷。'],
      ['宝玉', '你这又是为什么？'],
      ['宝钗', '论起荣华富贵，原不过是过眼烟云，但自古圣贤，以人品根柢为重。'],
      ['宝玉', '（微微的笑）据你说人品根柢，又是什么古圣贤，你可知古圣贤说过“不失其赤子之心”。那赤子有什么好处，不过是无知无识无贪无忌。'],
      ['宝玉', '我们生来已陷溺在贪嗔痴爱中，犹如污泥一般，怎么能跳出这般尘网。'],
      ['宝钗', '你既说“赤子之心”，古圣贤原以忠孝为赤子之心，并不是遁世离群无关无系为赤子之心。所谓赤子之心，原不过是“不忍”二字。'],
      ['宝玉', '（点头笑）尧舜不强巢许，武周不强夷齐。'],
      ['宝钗', '你这个话益发不是了。古来若都是巢许夷齐，为什么如今人又把尧舜周孔称为圣贤呢！'],
      ['宝钗', '我劝你从此把心收一收，好好的用用功。但能搏得一第，便是从此而止，也不枉天恩祖德了。'],
      ['宝玉', '（点了点头，叹了口气）一第呢，其实也不是什么难事，倒是你这个“从此而止，不枉天恩祖德”却还不离其宗。'],
      ['莺儿', '（沏过茶来）二爷、姑娘，吃茶罢。'],
      ['旁白', '宝钗见他不再驳回，心中细想宝玉此时光景，或者醒悟过来了，只是他把那“从此而止”四字单单的许可，这又不知是什么意思了。'],
    ],
    echo: [
      { ifNev: 'NEV-baochai-02', after: 9, lines: [['宝钗', '（低了头）早听人一句话，也不至今日——这话我那年说过，如今还是这一句。']], note: '演过 NEV-baochai-02（托丸药）' },
    ],
    choice: null,
    video: '冬日蘅芜苑，雪洞一般的屋里只一瓶菊；宝玉捧着书笑着辩，宝钗坐在旁边怔怔的，说到“搏得一第”时轻轻按住他手里的书。',
  },
  {
    id: 'NEV-X-22',
    owner: 'cross', leads: ['liwan', 'jialan'],
    cast: ['liwan', 'jialan'],
    title: '稻香老农 · 怡红公子是压尾',
    ref: '第37回 秋爽斋偶结海棠社 蘅芜苑夜拟菊花题',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（李纨收束戏，只在预测结局为李纨时演）。原著第37回李纨进门自荐掌坛、定号“稻香老农”、评宝玉海棠诗压尾，均是秋天诗社当场的话；本作改为赴考前冬夜，李纨在稻香村翻那年诗稿，与宝玉、贾兰追忆，原文的话都作回忆引出；贾兰两句、李纨“倒不是压尾的了”、宝玉应答与末句旁白为补写（游戏 HENDGIRL3 李纨亦回忆此诗与压尾）。与 NEV-liwan-05（第119回凤冠霞帔，同在第89–90天）错开时辰。回响：演过 X-13（海棠社）时插入。',
    bridgeLines: [0, 1, 8, 10, 11],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [8, 9], weather: null },
    at: 'daoxiang', room: '稻香村',
    requires: { stage: { liwan: [1, 2, 3, 4, 5, 10] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'liwan' } },
    sets: { nf_x_endgirl: true, nf_x_end_liwan: true },
    summary: '赴考前的冬夜，李纨在稻香村灯下翻那年海棠社的诗稿，贾兰研墨。说起当日她进门就“自荐掌坛”、定了“稻香老农”的号，又评宝玉的海棠诗压尾；宝玉还说“这评的最公”。李纨说看他这一程子的文章，倒不是压尾的了。',
    lines: [
      ['旁白', '冬夜，宝玉到稻香村。李纨在灯下翻看一叠旧诗稿，贾兰在旁边研墨。'],
      ['贾兰', '二叔来了。娘在看那年海棠社的诗稿呢。'],
      ['李纨', '（笑）那年三妹妹起诗社，我进门就说：“雅的紧！要起诗社，我自荐我掌坛。我想了一想，我又不会作诗，瞎乱些什么。”——话是这么说，到底也掌了这些年。'],
      ['宝玉', '那会子大家起别号，大嫂子说：“我是定了‘稻香老农’，再无人占的。”'],
      ['李纨', '你还是你的旧号“绛洞花主”就好——偏宝丫头说你兼有富贵闲散，送你个“富贵闲人”。'],
      ['宝玉', '（笑）当不起，当不起。我只记得那首海棠，“秋容浅淡映重门，七节攒成雪满盆”，大嫂子评了个压尾。'],
      ['李纨', '怡红公子是压尾，你服不服？'],
      ['宝玉', '我的那首原不好了，这评的最公。'],
      ['贾兰', '二叔那时候作的不好，如今要下场了，可还怕不怕？'],
      ['李纨', '（看了贾兰一眼，又向宝玉笑）“稻香老农虽不善作却善看，又最公道”——这话是你说的。我看你这一程子的文章，倒不是压尾的了。'],
      ['宝玉', '嫂子这样说，我倒不敢不用心了。'],
      ['旁白', '李纨低头把诗稿收起，灯影里也不说话；贾兰只望着他两个笑。'],
    ],
    echo: [
      { ifNev: 'NEV-X-13', after: 8, lines: [['李纨', '那日潇湘妃子那首“半卷湘帘半掩门”，我到今儿还记得。']], note: '演过 X-13（海棠社）' },
    ],
    choice: null,
    video: '冬夜稻香村，纸窗上灯影昏黄；李纨素服翻着旧诗稿，贾兰托腮研墨，宝玉念到“压尾”二字，三人都笑了。',
  },
  {
    id: 'NEV-X-23',
    owner: 'cross', leads: ['xiangyun', 'pinger'],
    cast: ['xiangyun', 'pinger', 'liwan'],
    title: '是真名士自风流 · 割腥啖膻',
    ref: '第49回 琉璃世界白雪红梅 脂粉香娃割腥啖膻；第5回 游幻境指迷十二钗（湘云判词）',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（湘云收束戏，只在预测结局为湘云时演）。原著是芦雪庵联诗那天湘云、宝玉要了鹿肉在园里烧着吃，平儿也褪了镯子来吃，湘云说“是真名士自风流”。本作挪到赴考前（冬天，园中积雪未消即可，不要求下雪）；镯子丢失一节不写（平儿虾须镯已在第52回 X-10 前后丢过）；宝钗、黛玉、宝琴等的话不引。末三句为补写：宝玉约她考完再烧鹿肉，湘云“横竖有酒吃”，又望雪自叹，借第5回她的判词“湘江水逝楚云飞”（游戏 HENDGIRL4 湘云也以此句说要云游）。回响：演过 X-16（湘云梳头）时插入。',
    bridgeLines: [8, 9, 10, 11],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [7, 8], weather: null },
    at: 'luxue', room: '芦雪庵',
    requires: { stage: { xiangyun: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'xiangyun' } },
    sets: { nf_x_endgirl: true, nf_x_end_xiangyun: true },
    summary: '湘云拉着宝玉要了一块新鲜鹿肉在芦雪庵烧着吃，李纨骂他们“替我作祸”，平儿也来凑趣。湘云说吃了酒才有诗，“是真名士自风流”，腥膻大吃大嚼，回来却是锦心绣口。宝玉约她考完回来再烧鹿肉，湘云拍手说中不中都拿酒来，又望着雪地忽然收了笑。',
    lines: [
      ['旁白', '芦雪庵前积雪未消。湘云悄悄和宝玉计较，要了一块新鲜鹿肉，叫婆子拿了铁炉、铁叉、铁丝蒙来。'],
      ['湘云', '有新鲜鹿肉，不如咱们要一块，自己拿了园里弄着，又顽又吃。'],
      ['李纨', '你们两个要吃生的，我送你们到老太太那里吃去。哪怕吃一只生鹿，撑病了不与我相干。这么怪冷的，替我作祸呢。'],
      ['宝玉', '（笑）没有的事，我们烧着吃呢。'],
      ['李纨', '这还罢了。仔细割了手，不许哭！'],
      ['旁白', '平儿也是个好顽的，见如此有趣，乐得顽笑，三个围着火炉儿，便要先烧三块吃。'],
      ['湘云', '（一面吃，一面说）我吃这个方爱吃酒，吃了酒才有诗。若不是这鹿肉，今儿断不能作诗。'],
      ['湘云', '你们知道什么！“是真名士自风流”，你们都是假清高，最可厌的。我们这会子腥膻大吃大嚼，回来却是锦心绣口。'],
      ['平儿', '（笑）史姑娘拉着我呢，我且不走了。'],
      ['宝玉', '好个“锦心绣口”！云妹妹，等我考完回来，还和你在这里烧鹿肉吃。'],
      ['湘云', '（拍手笑）一言为定！你若中了，我拿酒来贺；若不中，我也拿酒来——横竖有酒吃。'],
      ['湘云', '（望着雪地，忽然收了笑）……“湘江水逝楚云飞”。到那时候，谁知道我又在哪里呢。'],
    ],
    echo: [
      { ifNev: 'NEV-X-16', after: 10, lines: [['宝玉', '前儿你替我梳头，今儿又替我烧肉，叫我怎么谢你？']], note: '演过 X-16（湘云梳头）' },
    ],
    choice: null,
    video: '雪后芦雪庵，铁炉上鹿肉滋滋作响；湘云挽着袖子一面吃一面说，平儿笑着凑过来，宝玉举杯，湘云笑着望向白茫茫的芦苇，笑意慢慢淡了。',
  },
  {
    id: 'NEV-X-24',
    owner: 'cross', leads: ['yingchun', 'tanchun'],
    cast: ['yingchun', 'tanchun'],
    title: '太上感应篇 · 虎狼屯于阶陛',
    ref: '第73回 痴丫头误拾绣春囊 懦小姐不问累金凤',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（迎春收束戏，只在预测结局为迎春时演）。原著累金凤一节末尾，迎春只顾看《太上感应篇》，黛玉笑她“虎狼屯于阶陛尚谈因果”。X-04 已用此回探春请平儿、迎春“我也不能讨情”一段，本作只取其前后：迎春“罢，罢，罢，省些事罢”与绣桔“将来连姑娘还骗了去呢”（改由探春说）、黛玉的“虎狼”一句改由宝玉说、迎春“多少男人尚如此，何况我哉”。宝玉许她“再不叫人欺负了你去”及以下为补写（游戏 HENDGIRL5 宝玉也说“以后我不会再让别人欺负妳了”）。回响：累金凤 NEV-yingchun-01 的选择（赎回/不生事）、紫菱洲歌 NEV-yingchun-02。',
    bridgeLines: [3, 8, 9, 10],
    season: ['winter'],
    when: { dayMin: 90, dayMax: 90, hours: [5, 6], weather: null },   // 2026-12-20 收尾：只在第90天（见 requires 注）
    at: 'zilingzhou', room: '紫菱洲·卧房',
    requires: { stage: { yingchun: [1, 2, 3, 4, 5, 6, 10, 20] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'yingchun' } },   // 2026-12-20 收尾：原为第89–90天，全量模拟里 X-24 与最终结局不符 75%——全是阶段 20（薛蟠赶走孙绍祖）第89天演完、第90天再进紫菱洲触发原文 GEV0513（flag09→99）。改为只在第90天：阶段 20 且 flag10=0 时进紫菱洲原文 GEV0513 先演（NEV 不再检查），flag10>0 当天 GEV0513 不会再来；阶段 1–10 第90天 GEV0513 只是道别，不改结局。
    sets: { nf_x_endgirl: true, nf_x_end_yingchun: true },
    summary: '宝玉到紫菱洲，迎春倚在床上看《太上感应篇》，若有不闻之状。说起她受的委屈，她只说“罢，罢，罢，省些事罢”；探春说照这样连姐姐也要被骗了去。宝玉笑她“虎狼屯于阶陛尚谈因果”，迎春也笑“多少男人尚如此，何况我哉”。宝玉许她从今往后再不叫人欺负了去，迎春低头说记下了。',
    lines: [
      ['旁白', '宝玉到紫菱洲，只见迎春倚在床上，拿着一本《太上感应篇》在看，若有不闻之状。探春也在这里。'],
      ['探春', '（笑）二姐姐又看《感应篇》了。我和姐姐一样，姐姐的事和我的也是一般。'],
      ['迎春', '（放下书起身，笑）没有说什么，左不过是他们小题大作罢了。何必问他。'],
      ['宝玉', '二姐姐这一程子受的委屈，难道就这样算了？'],
      ['迎春', '罢，罢，罢，省些事罢。宁可没有了，又何必生事。'],
      ['探春', '姐姐怎么这样软弱。都要省起事来，将来连姐姐还骗了去呢。'],
      ['宝玉', '（笑）真是“虎狼屯于阶陛尚谈因果”。若使二姐姐是个男人，这一家上下若许人，又如何裁治他们。'],
      ['迎春', '（笑）正是。多少男人尚如此，何况我哉。'],
      ['宝玉', '二姐姐放心，从今往后，再不叫人欺负了你去。'],
      ['迎春', '（低头半晌）宝兄弟，你这话……我记下了。'],
      ['探春', '（笑）好了，有人肯替姐姐出头，姐姐也该把那书放一放了。'],
      ['旁白', '迎春笑着把《感应篇》合上，搁在枕边，一面叫绣桔倒茶来。'],
    ],
    echo: [
      { ifFlag: { nf_yingchun_jinfeng: 1 }, after: 5, lines: [['迎春', '那累金凤，亏你悄悄的赎了回来，我还没谢你。']], note: 'NEV-yingchun-01 选了“去找平儿，悄悄把金凤赎回来”' },
      { ifFlag: { nf_yingchun_jinfeng: 2 }, after: 5, lines: [['迎春', '那累金凤，到底也没要回来——罢了，我也不要那凤了。']], note: 'NEV-yingchun-01 选了“依二姐姐，不去生事”' },
      { ifNev: 'NEV-yingchun-02', after: 9, lines: [['宝玉', '前儿我在这里作的那几句“不闻永昼敲棋声”，如今可算不得数了。']], note: '演过 NEV-yingchun-02（紫菱洲歌）' },
    ],
    choice: null,
    video: '冬日紫菱洲，迎春倚床低头看书，窗外枯荷；宝玉说“再不叫人欺负了你去”，迎春抬头一怔，又低下头，探春在旁边抿嘴笑。',
  },
  {
    id: 'NEV-X-25',
    owner: 'cross', leads: ['xiren', 'sheyue'],
    cast: ['xiren', 'sheyue'],
    title: '也该体谅体谅 · 我在旁边睡着',
    ref: '第118回 记微嫌舅兄欺弱女 惊谜语妻妾谏痴人（高鹗续）',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（袭人收束戏，只在预测结局为袭人时演）。原著袭人这段话是接在宝钗谏“赤子之心”之后说的（“我们这些人从小儿辛辛苦苦跟着二爷……二爷也该体谅体谅”“谁见过有走到凡间来的神仙呢”）。本作单独成场，放在赴考前夜的怡红院，删去“二奶奶”“和尚”等成亲后的话；麝月两句、宝玉“我不会辜负你的”与袭人“我在旁边睡着，有事便叫一声”为补写——后两句是游戏原文 ENDGAME（flag92>70 时袭人赴考前夜更衣）的话，这里提前一夜呼应，原 ENDGAME 不动。回响：NEV-xiren-07 的选择（都改/慢慢改）、演过 NEV-xiren-09（玉簪）。',
    bridgeLines: [1, 2, 6, 7, 8, 9, 10],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [9, 10], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: {}, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'xiren' } },
    sets: { nf_x_endgirl: true, nf_x_end_xiren: true },
    summary: '赴考前夜，宝玉在灯下看《秋水》看得得意忘言，袭人心里烦闷，说她们从小辛辛苦苦跟着二爷，二爷也该体谅体谅；神仙那一层更是谎话。宝玉低头不语，许她不会辜负她。袭人拭泪催他睡，说在旁边睡着，有事便叫一声。',
    lines: [
      ['旁白', '夜里宝玉在灯下，正拿着《秋水》一篇在那里细玩，看的得意忘言。袭人做着针线，看他这种光景，心里着实烦闷。'],
      ['袭人', '二爷又看这些了。'],
      ['宝玉', '这是庄子的文章，你哪里懂得。'],
      ['袭人', '古圣先贤，我们也不懂。我只想着我们这些人从小儿辛辛苦苦跟着二爷，不知陪了多少小心，论起理来原该当的，但只二爷也该体谅体谅。'],
      ['袭人', '至于神仙那一层更是谎话，谁见过有走到凡间来的神仙呢！二爷是读书的人，难道那些混话比老爷太太还重么！'],
      ['旁白', '宝玉听了，低头不语。'],
      ['麝月', '（端茶进来，笑）姐姐又数落二爷了。'],
      ['宝玉', '（放下书）好姐姐，我不过看着顽。'],
      ['袭人', '我也不要二爷说什么，只要二爷好好的，明儿下场也罢，不下场也罢，别叫老爷太太悬心就是了。'],
      ['宝玉', '你放心，我不会辜负你的。'],
      ['袭人', '（拭泪笑）快睡罢。我在旁边睡着，有事便叫一声。'],
    ],
    echo: [
      { ifFlag: { nf_xiren_pledge: 1 }, after: 8, lines: [['袭人', '那年二爷说“都改，都改”，我只当是哄我的。'], ['宝玉', '如今可是哄你的？']], note: 'NEV-xiren-07 选了“都改，都改”' },
      { ifFlag: { nf_xiren_pledge: 2 }, after: 8, lines: [['袭人', '那年二爷说胭脂的事容你慢慢改，如今可改了没有？'], ['宝玉', '（笑）早改了。']], note: 'NEV-xiren-07 选了“胭脂的事慢慢改”' },
      { ifNev: 'NEV-xiren-09', after: 10, lines: [['旁白', '袭人从枕边摸出那根跌成两段的玉簪，看了一看，仍旧收起。']], note: '演过 NEV-xiren-09（玉簪）' },
    ],
    choice: null,
    video: '冬夜怡红院，灯下宝玉捧书，袭人停了针线看他，眼圈儿红了；末了她铺好被褥，在外床坐下，烛火一晃。',
  },
  {
    id: 'NEV-X-26',
    owner: 'cross', leads: ['yuanyang', 'jiamu'],
    cast: ['yuanyang', 'jiamu', 'hupo'],
    title: '就只这个丫头不能',
    ref: '第47回 呆霸王调情遭苦打 冷郎君惧祸走他乡',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（鸳鸯收束戏，只在预测结局为鸳鸯时演）。原著是鸳鸯抗婚后贾母当着邢夫人说“我这屋里有的没的，剩了他一个……就只这个丫头不能”。本作把这几句挪到赴考前宝玉来请安时贾母当他面夸鸳鸯（贾母处在园中省亲别墅）；“该要去的，他就要来了”一句略删；鸳鸯、宝玉、琥珀的话和贾母“将来谁得了她去”一句为补写。鸳鸯失踪（阶段 90）时不演；鸳鸯结局要游戏线到第10阶段（GEV0708），誓绝版 NEV-yuanyang-03 的局到不了这里。回响：演过 NEV-yuanyang-01（胭脂）时插入。',
    bridgeLines: [0, 3, 5, 7, 8, 9, 10],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [4, 5], weather: null },
    at: 'xingqin', room: '贾母处',
    requires: { stage: { yuanyang: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'yuanyang' } },
    sets: { nf_x_endgirl: true, nf_x_end_yuanyang: true },
    summary: '宝玉赴考前来给贾母请安。贾母当着他夸鸳鸯：屋里有的没的剩了她一个，脾气性格儿她都知道，一应事情她说什么家下没有不信的；弄个真珠的人来，不会说话也无用，“就只这个丫头不能”。又笑说将来谁得了她去是那人的造化。鸳鸯低头捶腿，脸也红了。',
    lines: [
      ['旁白', '宝玉到贾母处请安。贾母歪在榻上，鸳鸯在旁捶腿，琥珀捧着茶。'],
      ['贾母', '宝玉来了。你过来，我和你说：我这屋里有的没的，剩了她一个，年纪也大些，我凡百的脾气性格儿她还知道些。'],
      ['贾母', '所以这几年一应事情，她说什么，从你小婶和你媳妇起，以至家下大大小小，没有不信的。'],
      ['鸳鸯', '（红了脸）老太太又说这些做什么。'],
      ['贾母', '我有了这么个人，便是媳妇和孙子媳妇有想不到的，我也不得缺了，也没气可生了。'],
      ['宝玉', '（笑）鸳鸯姐姐自然是好的，老太太离不得她，我们也离不得她。'],
      ['贾母', '你们就弄她那么一个真珠的人来，不会说话也无用。——就只这个丫头不能。'],
      ['贾母', '（拍着鸳鸯的手，笑）只是将来谁得了她去，是那人的造化。'],
      ['鸳鸯', '（低头只管捶腿，半晌）奴家只伏侍老太太。'],
      ['琥珀', '（掩着嘴笑）姐姐脸红了。'],
      ['旁白', '宝玉看了鸳鸯一眼，鸳鸯也正抬眼，忙又低下头去。'],
    ],
    echo: [
      { ifNev: 'NEV-yuanyang-01', after: 5, lines: [['鸳鸯', '（瞅了宝玉一眼）二爷如今可还要吃人嘴上的胭脂么？']], note: '演过 NEV-yuanyang-01（胭脂）' },
    ],
    choice: null,
    video: '冬日清晨贾母处，熏笼暖暖；贾母拍着鸳鸯的手笑，鸳鸯低头捶腿红了脸，宝玉与她目光一碰，她忙低下头。',
  },
  {
    id: 'NEV-X-27',
    owner: 'cross', leads: ['miaoyu', 'xichun'],
    cast: ['miaoyu', 'xichun'],
    title: '入世冷挑红雪去 · 离尘香割紫云来',
    ref: '第50回 芦雪庵争联即景诗 暖香坞创制春灯谜（访妙玉乞红梅）；第49回 琉璃世界白雪红梅',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（妙玉收束戏，只在预测结局为妙玉时演：四宝在、妙玉好感>85 等；游戏里妙玉结局是宝玉出家、她相送）。原著第50回宝玉受罚往栊翠庵乞红梅，庵中情形不写，回来作《访妙玉乞红梅》诗。本作写赴考前宝玉又到栊翠庵：庵外红梅一段取第49回原文；惜春在庵里与妙玉下棋（第87回二人对弈的挪用）；宝玉诗句皆原文，妙玉、惜春、宝玉的对答与末句为补写，以“入世”“离尘”二句点出他将来的去向，不点明出家。回响：演过 NEV-miaoyu-01（槛内人拜帖）、栊翠庵品茶（X-01 或 NEV-miaoyu-02）时插入。',
    bridgeLines: [2, 3, 6, 7, 8, 9, 10],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [4, 5], weather: null },
    at: 'longcui', room: '栊翠庵·禅房',
    requires: { stage: { miaoyu: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, favor: {}, flags: { nf_x_endgirl: false }, after: [], ending: { girl: 'miaoyu' } },
    sets: { nf_x_endgirl: true, nf_x_end_miaoyu: true },
    summary: '赴考前宝玉又到栊翠庵，红梅映着雪色分外精神。惜春正和妙玉下棋，笑他又来乞红梅；妙玉说槛外人的梅花也值得一趟一趟的来讨。宝玉念起那年“为乞嫦娥槛外梅”，妙玉接着念“入世冷挑红雪去，离尘香割紫云来”，问他自己可知道往哪一头去；宝玉怔了半日答不上来。妙玉折了一枝给他，叫他掸掸衣上的佛院苔。',
    lines: [
      ['旁白', '宝玉顺着山脚刚转过去，已闻得一股寒香拂鼻。栊翠庵中有十数株红梅如胭脂一般，映着雪色，分外显得精神。'],
      ['旁白', '那一年李纨罚他来折梅，众人都道“这罚的又雅又有趣”；今日宝玉却是自己来的。'],
      ['惜春', '（正和妙玉对着一局棋，抬头笑）二哥哥又来乞红梅了。'],
      ['妙玉', '（不抬头）槛外人的梅花，也值得槛内人一趟一趟的来讨么。'],
      ['宝玉', '我那年作的“不求大士瓶中露，为乞嫦娥槛外梅”，到今日还是这两句。'],
      ['妙玉', '（放下棋子）你那首后头两句，我倒记得：“入世冷挑红雪去，离尘香割紫云来。”'],
      ['妙玉', '入世也罢，离尘也罢，只怕你自己还不知道往哪一头去。'],
      ['宝玉', '（怔了半日）……我自己也不知道。'],
      ['惜春', '（笑）你们两个打起机锋来，我可不懂。'],
      ['妙玉', '（起身折了一枝红梅递与他）拿去罢。“衣上犹沾佛院苔”——回去仔细掸掸。'],
      ['旁白', '宝玉掮着红梅出来，回头看时，庵门已掩上了。'],
    ],
    echo: [
      { ifNev: 'NEV-miaoyu-01', after: 4, lines: [['宝玉', '那年我在帖子上写“槛内人宝玉熏沐谨拜”，你可还记得？'], ['妙玉', '（半晌）……记得。']], note: '演过 NEV-miaoyu-01（槛内人拜帖）' },
      { ifNev: ['NEV-X-01', 'NEV-miaoyu-02'], after: 9, lines: [['妙玉', '（低声）那只绿玉斗，我仍旧收着。']], note: '演过栊翠庵品茶（X-01 或 NEV-miaoyu-02）' },
    ],
    choice: null,
    video: '雪中栊翠庵，十数株红梅如胭脂；禅房里一局残棋，妙玉折梅递过来，宝玉掮梅出门回头，庵门已轻轻掩上。',
  },
  {
    id: 'NEV-X-28',
    owner: 'cross', leads: ['tanchun', 'liwan'],
    cast: ['tanchun', 'liwan'],
    title: '家运 · 幸而家里的贼拿住了',
    ref: '第74回 惑奸谗抄检大观园 矢孤介杜绝宁国府（探春“自杀自灭”）',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（家运·四宝追回：只在 flag01=99 即游戏原文 GEV0126 当众拿住凤姐、四宝交还时演，且预测结局四宝在）。原著是抄检那夜探春的话“可知这样大族人家……必须先从家里自杀自灭起来，才能一败涂地”，说着流下泪来。本作挪到四宝追回之后、赴考前的秋爽斋，探春以此话庆幸“家里的贼拿住了”；李纨、宝玉的话与探春其余几句为补写。不写凤姐受审（游戏 GEV0126 已演），只说库房点清。',
    bridgeLines: [0, 1, 2, 4, 5, 6, 7, 8],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [10], weather: null },
    at: 'qiushuang', room: '秋爽斋',
    requires: { stage: {}, favor: {}, flags: { nf_x_jiayun: false }, after: [], gameFlags: { flag01: [99] }, ending: { sibao: true } },
    sets: { nf_x_jiayun: true, nf_x_jiayun_kept: true },
    summary: '四宝追回后，宝玉到秋爽斋，探春正和李纨对帐，说库房那四件已点清原封收着。探春叹自家骨肉倒要靠外人查、靠二哥哥拿，引出“这样大族人家……必须先从家里自杀自灭起来，才能一败涂地”，流泪说幸而这一回家里的贼拿住了。宝玉许考完回来替家里分担子。',
    lines: [
      ['旁白', '掌灯时分，宝玉到秋爽斋。探春正和李纨对着一本帐，见他来了，都住了手。'],
      ['李纨', '库房那四件，老爷已叫人重新点过，一件不少，原封收着了。'],
      ['探春', '（叹一声）自家骨肉，倒要靠外人来查，靠二哥哥来拿。'],
      ['探春', '可知这样大族人家，若从外头杀来，一时是杀不死的，这是古人曾说的“百足之虫，死而不僵”，必须先从家里自杀自灭起来，才能一败涂地！'],
      ['宝玉', '三妹妹这话，说得人心里发冷。'],
      ['探春', '（说着，不觉流下泪来）幸而这一回，家里的贼是拿住了。'],
      ['李纨', '阿弥陀佛，这也是老太太的福气。往后咱们俭省些，也就过去了。'],
      ['宝玉', '嫂子放心，等我考了回来，也替家里分些担子。'],
      ['探春', '（拭泪笑）二哥哥肯这样说，便是咱们家的造化了。'],
    ],
    echo: [
      { ifNev: 'NEV-X-04', after: 3, lines: [['探春', '那回二姐姐的累金凤，我就说“物伤其类，齿竭唇亡”，如今果然。']], note: '演过 X-04（探春请平儿）' },
    ],
    choice: null,
    video: '夜里秋爽斋，案上一本帐、一盏灯；探春说到“自杀自灭”眼里含泪，又破涕一笑，李纨合上帐本。',
  },
  {
    id: 'NEV-X-29',
    owner: 'cross', leads: ['tanchun', 'pinger'],
    cast: ['tanchun', 'pinger'],
    title: '家运 · 咱们也渐渐的来了',
    ref: '第72回 王熙凤恃强羞说病 来旺妇倚势霸成亲；第74回 惑奸谗抄检大观园 矢孤介杜绝宁国府',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（家运·四宝未追回：只在预测结局四宝不在时演，即 flag01<90——游戏结局里四宝被盗、HAPPYEND2 贾政被押或 BADEND1 抄家）。原文两处：第72回凤姐叫平儿“把我那两个金项圈拿出去，暂且押四百两银子”、贾琏求鸳鸯“把老太太查不着的金银家伙偷着运出一箱子来”；第74回探春“你们别忙，自然连你们抄的日子有呢……咱们也渐渐的来了”。本作合在赴考前的秋爽斋，平儿来押东西、说库房又短了东西（暗指四宝，不点破是谁），探春说出那几句预言；其余为补写。',
    bridgeLines: [0, 3, 5, 6, 7, 8],
    season: ['winter'],
    when: { dayMin: 89, dayMax: 90, hours: [9], weather: null },
    at: 'qiushuang', room: '秋爽斋',
    requires: { stage: {}, favor: {}, flags: { nf_x_jiayun: false }, after: [], ending: { sibao: false } },
    sets: { nf_x_jiayun: true, nf_x_jiayun_lost: true },
    summary: '赴考前，宝玉到秋爽斋，见平儿捧着锦盒子来，说奶奶叫把两个金项圈押四百两银子；探春冷笑，说前儿还听说琏二哥哥要把老太太的金银家伙偷运出一箱子押银子。平儿说库房这两日又短了东西查不出来；探春说“你们别忙，自然连你们抄的日子有呢……咱们也渐渐的来了”，又劝宝玉只管读书去。',
    lines: [
      ['旁白', '黄昏，宝玉到秋爽斋，见平儿正和探春低声说话，桌上搁着一个锦盒子。'],
      ['平儿', '奶奶叫把那两个金项圈拿出去，暂且押四百两银子。外头只说是我们自己的东西。'],
      ['探春', '（冷笑）如今竟到了这个地步。前儿听说，琏二哥哥还想把老太太查不着的金银家伙偷着运出一箱子来，暂押千数两银子支腾过去。'],
      ['平儿', '姑娘小声些。这两日库房里又短了东西，查也查不出来，上头正为这个心焦。'],
      ['探春', '你们别忙，自然连你们抄的日子有呢！你们今日早起不曾议论甄家，自己家里好好的抄家，果然今日真抄了。咱们也渐渐的来了。'],
      ['宝玉', '三妹妹，好好的，说这些不吉利的话做什么。'],
      ['探春', '（不觉流下泪来）二哥哥，你只管读你的书去。这家里的事，你们竟是一概不知道的。'],
      ['平儿', '（叹气）姑娘别伤心，横竖还有老太太、太太呢。'],
      ['旁白', '平儿捧了锦盒子去了。探春只望着窗外，半日不言语。'],
    ],
    echo: [
      { ifNev: 'NEV-X-04', after: 3, lines: [['平儿', '上回二姑娘那累金凤，也是这样押出去的。']], note: '演过 X-04（累金凤）' },
      { ifNev: 'NEV-tanchun-04', after: 6, lines: [['探春', '我替你奶奶管了这几天，才知道里头有多少窟窿。']], note: '演过 NEV-tanchun-04（探春理家）' },
    ],
    choice: null,
    video: '黄昏秋爽斋，锦盒子里两个金项圈一闪；探春冷笑着落泪，平儿捧盒出门，窗外暮色压下来。',
  },
  {
    id: 'NEV-X-30',
    owner: 'cross', leads: ['baochai', 'daiyu'],
    cast: ['baochai', 'daiyu', 'xiren'],
    title: '寄生草 · 无立足境，是方干净',
    ref: '第22回 听曲文宝玉悟禅机 制灯谜贾政悲谶语',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（出家预兆：只在预测结局为“宝玉出家”时演——游戏 HAPPYEND1 的妙玉结局 HENDGIRL8 与落榜而四宝在的 BADEND2，两者都是宝玉顿悟离去）。原著是正月宝钗生日看戏后，宝玉被湘云、黛玉两处数落，想起宝钗念的《寄生草》“赤条条来去无牵挂”，夜里写偈填曲；次日宝钗、黛玉、湘云拿着字帖来问倒他。本作挪到赴考前第86–88天的清早；湘云不出场；袭人一句转述“赤条条”取原文她与宝玉的对话；宝钗“都是我那年一支曲子惹出来的”把“昨儿”改“那年”；宝钗撕字帖一节改为袭人收起不撕（补写），末句为补写，作为结局的伏笔，不点明出家。NEV-xichun（第22回灯谜）用的是同回另一段，不重复。回响：演过 NEV-miaoyu-03（第87回“你从何处来”）时插入。',
    bridgeLines: [0, 12],
    season: ['winter'],
    when: { dayMin: 86, dayMax: 88, hours: [5, 6], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: { daiyu: [3, 4, 5, 6, 10, 11, 12, 20, 30, 37, 40, 50], baochai: [1, 2, 3, 4, 5, 10, 11, 12, 15] }, favor: {}, flags: { nf_x_chanji: false }, after: [], ending: { monk: true } },
    sets: { nf_x_chanji: true },
    summary: '清早，袭人把宝玉昨夜写的一偈和一支《寄生草》悄悄拿给宝钗、黛玉看。宝钗说“这个人悟了，都是我那年一支曲子惹出来的”；黛玉说等我问他，问得宝玉答不上来，又续“无立足境，是方干净”。宝玉笑说不过一时顽话；袭人收起字帖，却没有撕。',
    lines: [
      ['旁白', '清早，袭人悄悄拿了一张字帖儿给宝钗、黛玉看——是宝玉昨夜灯下写的一偈，后头又填了一支《寄生草》。'],
      ['袭人', '昨儿夜里二爷不知怎么，只说他们有“大家彼此”，他是“赤条条来去无牵挂”，说着竟哭了。'],
      ['黛玉', '（念）“你证我证，心证意证。是无有证，斯可云证。无可云证，是立足境。”'],
      ['宝钗', '（看那曲子）“无我原非你，从他不解伊。肆行无碍凭来去……从前碌碌却因何，到如今回头试想真无趣！”'],
      ['宝钗', '这个人悟了。都是我的不是，都是我那年一支曲子惹出来的。这些道书禅机最能移性。'],
      ['黛玉', '（笑）不该撕，等我问他。'],
      ['旁白', '三人一齐往宝玉屋里来。'],
      ['黛玉', '宝玉，我问你：至贵者是“宝”，至坚者是“玉”。尔有何贵？尔有何坚？'],
      ['旁白', '宝玉竟不能答。'],
      ['黛玉', '你那偈末云，“无可云证，是立足境”，固然好了，只是据我看，还未尽善。我再续两句在后：“无立足境，是方干净。”'],
      ['宝钗', '实在这方悟彻。只是方才这句机锋，尚未完全了结，这便丢开手不成？'],
      ['宝玉', '（半晌，笑）谁又参禅，不过一时顽话罢了。'],
      ['旁白', '宝钗、黛玉相视一笑。袭人收起那字帖儿，却没有撕。'],
    ],
    echo: [
      { ifNev: 'NEV-miaoyu-03', after: 11, lines: [['黛玉', '（向宝钗）前儿妙玉问他“从何处来”，他也答不上来。']], note: '演过 NEV-miaoyu-03（你从何处来）' },
    ],
    choice: null,
    video: '冬日清晨怡红院，一张字帖在三人手里传看；黛玉笑问“尔有何坚”，宝玉张口答不上来；末了袭人把字帖折好压在枕下。',
  },
  {
    id: 'NEV-X-31',
    owner: 'cross', leads: ['jialan', 'xiren'],
    cast: ['jialan', 'xiren'],
    title: '温书 · 好去诓这个功名',
    ref: '第118回 记微嫌舅兄欺弱女 惊谜语妻妾谏痴人（高鹗续）',
    bridge: true,
    bridgeNote: '2026-12-20 结局分支（温书：只在预测“中举”时演，即 skill3>500）。原著贾兰隔窗问“二叔在屋里呢么”，进来呈书子、说爷爷叫好生念书，叔侄二人拟题谈文、讲下场规矩，袭人在旁心里念佛。本作挪到赴考前第86–88天黄昏的怡红院，删去宝钗在场与“三姑姑回来了”的书子；贾兰末一句、宝玉应答与末句旁白为补写。回响：演过 NEV-jialan-01（第9回家塾）时插入。',
    bridgeLines: [9, 10, 11],
    season: ['winter'],
    when: { dayMin: 86, dayMax: 88, hours: [8], weather: null },
    at: 'yihong', room: '缀锦阁',
    requires: { stage: {}, favor: {}, flags: { nf_x_wenshu: false }, after: [], ending: { pass: true } },
    sets: { nf_x_wenshu: true },
    summary: '黄昏贾兰隔着窗户问二叔在不在，进来请安，问叔叔这一程子可作文章；宝玉笑说也要作几篇熟熟手“好去诓这个功名”。贾兰请他拟题，跟着作，免得交白卷叫人连叔叔都笑话。两人谈了一回文，喜动颜色；袭人端茶进来，心里念佛。',
    lines: [
      ['贾兰', '（隔着窗户）二叔在屋里呢么？'],
      ['宝玉', '（站起来笑）你进来罢。'],
      ['旁白', '贾兰进来笑容可掬的请了安，问了袭人的好，袭人也问了好。'],
      ['贾兰', '叔叔这一程子只怕总没作文章罢？'],
      ['宝玉', '（笑）我也要作几篇熟一熟手，好去诓这个功名。'],
      ['贾兰', '叔叔既这样，就拟几个题目，我跟着叔叔作作，也好进去混场，别到那时交了白卷子惹人笑话。不但笑话我，人家连叔叔都要笑话了。'],
      ['宝玉', '你也不至如此。'],
      ['旁白', '贾兰侧身坐了。两个谈了一回文，不觉喜动颜色。'],
      ['袭人', '（端茶进来，心里想道）阿弥陀佛！好容易讲四书似的才讲过来了！'],
      ['贾兰', '我娘说，叫我跟着二叔，下场的规矩也要先讲讲。'],
      ['宝玉', '好，明儿你只管来。'],
      ['旁白', '一时贾兰回去，宝玉把方才拟的几个题目又看了一遍。'],
    ],
    echo: [
      { ifNev: 'NEV-jialan-01', after: 7, lines: [['贾兰', '那年在家塾里闹学堂，我还劝人“不与咱们相干”，如今倒要正经下场了。']], note: '演过 NEV-jialan-01（家塾）' },
    ],
    choice: null,
    video: '黄昏怡红院，窗纸上映出一个小小的人影；叔侄二人对坐拟题，袭人端茶站在门边，偷偷笑着念了声佛。',
  },
];

return NEV_cross;
})();
// ---- nev.js ----
// NEV 事件层：汇总 剧本/ 下全部补写事件（只读引用，事件本身只在 剧本/nev_*.js 里维护）  2026-12-18
// 顺序：晴雯/袭人/茗烟 → 可卿/李纨/贾兰/元春/迎春/司棋/妙玉 → 宝钗/鸳鸯/紫鹃/莺儿/香菱/平儿/探春/惜春 → 交叉戏



















const NEV_FILES = {
  qingwen: NEV_qingwen, xiren: NEV_xiren, mingyan: NEV_mingyan,
  qinkeqing: NEV_qinkeqing, liwan: NEV_liwan, jialan: NEV_jialan, yuanchun: NEV_yuanchun, yingchun: NEV_yingchun, siqi: NEV_siqi, miaoyu: NEV_miaoyu,
  baochai: NEV_baochai, yuanyang: NEV_yuanyang, zijuan: NEV_zijuan, yinger: NEV_yinger, xiangling: NEV_xiangling, pinger: NEV_pinger, tanchun: NEV_tanchun, xichun: NEV_xichun,
  cross: NEV_cross,
};
const NEV_ALL = Object.values(NEV_FILES).flat();

// ---- index.js ----
// 大观园全员 90 天作息 · 总入口
// whereIs(name, { day, hour, weather, stage, favor }) → { place, room, action, layer, note, ... }
// 优先级：当天事件 > 剧情阶段 > 天气 > 季节 > 基础（丫鬟：自己的事件 > 例外 > 跟随主子）
// 季节（2026-12-18 定稿）：春 1–23、夏 24–45、秋 46–68、冬 69–90。
// 地点只有园中 22 处（没有“园外”）；不在任何场景的人 status='offstage'、visible=false，at 只是锚点。
// day 1–90；hour 0–11（子…亥）；weather 'clear' | 'rain'；
// stage = { daiyu: 10, 宝钗: 4, ... }（键可用 id、全名或简称；没给的人用其 defaultStage）
// favor = 数字（只对被查询的人）或 { daiyu: 50, ... }
// nev（2026-12-18 加，NEV 补写事件层，事件在 剧本/nev_*.js）：
//   省略或 'standard' → 标准路线：每条 NEV 视为在它最早可触发的时刻触发（nevStandardRoute() 可查），
//                        若调用者在 stage 里明确给了某人的阶段而不满足该 NEV 的 requires.stage，则这条不显示
//   false            → 只看作息，不叠加 NEV
//   ['NEV-x-01', …] / Set → 这些 NEV 已触发（时刻取标准路线的时刻）
//   { 'NEV-x-01': { day, hour }, … } → 这些 NEV 在给定时刻触发
//   NEV 触发的那个时辰，出场人物（cast，梦境事件除外）被放到事件地点（layer='nev'）；带 aftermath 的 NEV 触发次日起把指定人物设为不在场等。
// 代演（2026-12-19）：standinFor(scene, day) / isDeferred(scene, day)；whereIs 对袭人、麝月第78–85天加 standin / standinFor 字段；snapshot 另带 .standin。
// 元春（2026-12-19）：在园直到告别戏 GEV1008；没明确给元春阶段时按标准路线（GEV1008 第61天子时）算“已回去”，明确给了 GEV1008 前的阶段则仍在园。
// 卧病规则（2026-12-18 统一）：当事人卧病时，在她自己住处的事件照常触发，其他地点不触发。
// 结局向（2026-12-20）：NEV 可写 requires.ending（见 剧本/ending_rule.js，照原 CHECKHIGH 只读求值“此刻若结算会是哪个结局”）；
//   这类 NEV 按预测结局互斥，不进标准路线（nevStandardExcluded 记“结局向”），各自单独排一个时刻（nevEndingSlots），
//   whereIs 的 nev 参数显式点名时按那个时刻显示。运行时判断用 nevEndingOk(ev, get)（get 读游戏变量 flagNN/skillN）。
// 回响（2026-12-20）：NEV 可写 echo: [{ ifNev | ifFlag, after, lines }]——前面演过某 NEV / 写过某命名 flag 时在第 after 句后插入回响台词；
//   nevLines(ev, { nev, flags }) 返回拼好的对白（nev 为已演 NEV 的 id 集合/数组/对象，flags 为命名 flag 表）。

// 代演（2026-12-19，见 standin.js）：袭人第78–85天离园，原 GEV 里她的台词由麝月代说；GEV1301–1304 这几天顺延到第86天后

// 2026-12-19 fix4：条件代演（鸳鸯失踪 flag13=90 时 GEV1002 里她的台词由琥珀代说）——standinFor(scene, day, getFlag) 第三参传 flag 读取函数；
// standinsFor 返回全部命中的代演（一场里可能不止一人被代）。whereIs 按 stage 判断条件代演（stage 里鸳鸯=90 时鸳鸯带 standin、琥珀带 standinFor）。

// 2026-12-19 fix3：顺延场次第86天起补演（recordDeferral / makeupDue / markMadeUp）；运行时规则（RUNTIME_RULES / extraAreaClosed：flag19=98 天仙宝境关闭）

// 2026-12-20 结局判定（只读复刻 CHECKHIGH）

// 13 位有剧情线的女角（顺序即查看器默认顺序）
const HEROINES = [xifeng, daiyu, miaoyu, baochai, yingchun, liwan, yuanyang, xiangyun, youerjie, yuanchun, xiren, qingwen, qinkeqing];
const ALL = [...HEROINES, ...MAIDS, ...OTHERS];
const PEOPLE = Object.fromEntries(ALL.map(p => [p.id, p]));

const NAME_INDEX = {};
for (const p of ALL) for (const k of [p.id, p.name, p.short]) if (k) NAME_INDEX[k] = p.id;
NAME_INDEX['凤姐'] = 'xifeng'; NAME_INDEX['熙凤'] = 'xifeng'; NAME_INDEX['可卿'] = 'qinkeqing';
function idOf(name) { return NAME_INDEX[name] || null; }

const HOURS_CN = '子丑寅卯辰巳午未申酉戌亥'.split('');
const ACT_CN = {
  sleep: '睡', read: '读书', tea: '喝茶', poem: '吟诗', rest: '歇息', gaze: '临水', burial: '葬花', write: '题诗', indoor: '雨天在屋',
  travel: '在途', stay: '暂住', sick: '卧病', nap: '小睡', wait: '等候', visit: '串门', weep: '低泣', sulk: '赌气', mourn: '祭奠',
  read_xixiang: '共读西厢', poetry_club: '诗社', moon: '赏月', linked_verse: '联诗', farewell: '送行', dress: '梳妆', manage: '理家',
  receive: '待客', serve: '伺候', account: '算账', seek: '找人', meet: '相会', away: '外出', night_visit: '夜访', stand: '站着',
  scheme: '密谋', watch: '守候', confront: '对质', confined: '闭门', pray: '诵经', zen: '参禅', listen_verse: '听诗', needlework: '针线',
  chat: '闲话', music: '弹琴', butterfly: '扑蝶', reed_view: '赏芦', chess: '下棋', sigh: '叹气', rescued: '获救', captive: '被困',
  married: '出嫁', spin: '纺绩', teach: '教书', sew: '做针线', escort: '送学', harassed: '受欺', seek_help: '求助', missing: '失踪',
  bring_news: '报信', sword: '练剑', drink: '饮酒', night_walk: '夜游', drunk_nap: '醉眠', held: '被看守', plead: '诉苦', embroider: '刺绣',
  gone: '远走', deceased: '已故', social: '应酬', talk: '谈天', inspect: '查看', return_home: '回府', night_watch: '上夜',
  wake_master: '叫起', make_bed: '铺床', witness: '在场', tidy: '收拾', play: '顽笑', tear_fan: '撕扇', good_news: '报喜',
  apparition: '显形', block: '拦门', guard: '挡驾', keep_house: '看家', weave: '打络子', off_duty: '歇班', report: '报信', follow: '跟随',
  paint: '作画', read_poems: '读诗', learn_poetry: '学诗', chant: '念佛', patrol: '巡园', office: '公务', quiz: '考问', study: '读书',
  stroll: '闲步', drink_tea: '喝茶', harass: '纠缠', hold: '扣人', offstage: '不在场', alchemy: '炼丹', riddle: '出谜', fallback: '（无规则）',
  warm: '围炉', plum: '赏梅', snow_verse: '雪中联句', lantern_riddle: '猜灯谜', lantern_feast: '元宵夜宴', mend_fur: '补裘', fair: '逛庙会',
  snow_play: '踏雪', beg_plum: '乞红梅', birthday: '寿宴', farewell_flowers: '饯花', search: '抄检', comfort: '探伤', exam: '应试', pending: '待引见',
};

// 阻挡状态：不在场 offstage、卧病 sick、未入园待引见 pending —— 这时园内当天事件一律不触发
const BLOCKING = new Set(['offstage', 'sick', 'pending']);

const SEASONS = { spring: [1, 23], summer: [24, 45], autumn: [46, 68], winter: [69, 90] };
const SEASON_CN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
function seasonOf(day) { return day <= 23 ? 'spring' : day <= 45 ? 'summer' : day <= 68 ? 'autumn' : 'winter'; }

// 结局：游戏 ENDGAME 在第90天夜里，“隔日清晨”（第91天巳时，hour=5）宝玉赴考 —— 在 90 天范围之外，单独给出
const ENDING = { day: 91, hour: 5, place: 'kaochang', who: ['baoyu'], src: '★', ref: ['GEV0215', 'GEV0414'], note: '游戏 ENDGAME：第90天夜里“明天即将赴考”，隔日清晨（hour=5 巳时）出门应试；考场设在园中试院' };

// ---------- 小工具 ----------
function inList(v, list) {
  if (v === undefined || v === null) return false;
  for (const it of list) {
    if (typeof it === 'number' && it === v) return true;
    if (typeof it === 'string') {
      const m = it.match(/^(\d+)\.\.(\d+)$/);
      if (m && v >= +m[1] && v <= +m[2]) return true;
      if (/^\d+$/.test(it) && +it === v) return true;
    }
  }
  return false;
}

function parseWhen(w) {
  const s = String(w).replace(/\s+/g, '');
  let m;
  if ((m = s.match(/^s=(\d+)$/))) return v => v === +m[1];
  if ((m = s.match(/^sin(\d+)\.\.(\d+)$/))) return v => v >= +m[1] && v <= +m[2];
  if ((m = s.match(/^sin\[([\d,]+)\]$/))) { const set = m[1].split(',').map(Number); return v => set.includes(v); }
  if ((m = s.match(/^s>=(\d+)$/))) return v => v >= +m[1];
  if ((m = s.match(/^s<=(\d+)$/))) return v => v <= +m[1];
  throw new Error('无法解析的阶段条件 when=' + w);
}

function dayMatch(ev, day) {
  if (ev.day !== undefined) return ev.day === day;
  if (ev.days !== undefined) return Array.isArray(ev.days) ? inList(day, ev.days) : inList(day, [ev.days]);
  return false;
}

function stageOf(ctx, id) {
  const p = PEOPLE[id];
  const st = ctx.stage || {};
  let v = st[id];
  if (v === undefined && p) v = st[p.name] ?? st[p.short];
  if (v === undefined) v = p?.defaultStage ?? 0;
  return v;
}
function favorOf(ctx, id) {
  const f = ctx.favor;
  if (typeof f === 'number') return id === ctx._self ? f : 0;
  if (!f) return 0;
  const p = PEOPLE[id];
  return f[id] ?? (p && (f[p.name] ?? f[p.short])) ?? 0;
}

function pairs(x) { return Array.isArray(x[0]) ? x : [x]; }

function condOk(c, ctx, selfId, extra = {}) {
  if (!c) return true;
  const { day, hour } = ctx;
  if (c.dayMin != null && day < c.dayMin) return false;
  if (c.dayMax != null && day > c.dayMax) return false;
  if (c.days && !inList(day, c.days)) return false;
  // fromDayHour：从第 d 天第 h 时辰起成立（2026-12-19 加，元春“已回去”以 GEV1008 标准时刻为界）
  if (c.fromDayHour && (day < c.fromDayHour[0] || (day === c.fromDayHour[0] && hour < c.fromDayHour[1]))) return false;
  // unlessStageIn：调用者明确给了本人阶段且落在这些值里时不成立（例：明确给元春 GEV1008 前的阶段＝告别戏还没演，她仍在园）。
  // 阶段对象可带不可枚举标记 _defaults（true＝全是默认值；或 id 数组＝这些人取的是默认值），校验脚本用它表示“没明确给”。
  if (c.unlessStageIn && ctx.stage) {
    const d = ctx.stage._defaults; const isDef = d === true || (Array.isArray(d) && d.includes(selfId));
    const v = isDef ? undefined : explicitStage(ctx.stage, selfId);
    if (v !== undefined && inList(v, c.unlessStageIn)) return false;
  }
  if (c.dayMod) for (const [m, r] of pairs(c.dayMod)) if (day % m !== r) return false;
  if (c.notDayMod) for (const [m, r] of pairs(c.notDayMod)) if (day % m === r) return false;
  if (c.dayHourMod && day % c.dayHourMod !== hour % c.dayHourMod) return false;
  if (c.everyNDays && day % c.everyNDays !== 0) return false;
  if (c.weather && (ctx.weather || 'clear') !== c.weather) return false;
  if (c.season && seasonOf(day) !== c.season) return false;
  if (c.favorMin != null && favorOf(ctx, selfId) < c.favorMin) return false;
  if (c.favorOf && favorOf(ctx, idOf(c.favorOf.who)) < c.favorOf.min) return false;
  const my = stageOf(ctx, selfId);
  if (c.stageIn && !inList(my, c.stageIn)) return false;
  if (c.stageNotIn && inList(my, c.stageNotIn)) return false;
  if (c.stageOf) for (const so of [].concat(c.stageOf)) {
    const v = stageOf(ctx, idOf(so.who));
    if (so.in && !inList(v, so.in)) return false;
    if (so.not && inList(v, so.not)) return false;
  }
  if (c.masterAct && !(extra.masterAct && c.masterAct.includes(extra.masterAct))) return false;
  return true;
}

function hits(slot, hour) { return hour >= slot.from && hour <= slot.to; }

function slotPlace(slot, ctx, p) {
  if (slot.atCycle) {
    const per = slot.cyclePeriod || 1;
    const item = slot.atCycle[Math.floor(ctx.day / per) % slot.atCycle.length];
    return { at: item.at, host: item.host };
  }
  return { at: slot.at === 'home' ? p.home : slot.at, host: slot.host };
}

// 阶段层：返回匹配的阶段条目
function stageEntry(p, ctx) {
  const v = stageOf(ctx, p.id);
  for (const e of p.stage || []) {
    if (parseWhen(e.when)(v) && condOk(e.cond, ctx, p.id)) return e;
  }
  return null;
}

// 此刻的阻挡状态（未入园/卧病/失踪/外出）：来自阶段条目或命中的阶段槽
function blockStatus(p, ctx) {
  const e = stageEntry(p, ctx);
  if (!e) return null;
  for (const s of e.override || []) {
    if (hits(s, ctx.hour) && condOk(s.cond, ctx, p.id)) return s.status !== undefined ? s.status : (e.status || null);
  }
  return e.status || null;
}

function mk(p, slot, place, host, layer, notes, extra = {}) {
  return {
    id: p.id, name: p.name,
    place,
    room: slot.room || PLACE_CN[place] || '',
    action: slot.act || 'stand',
    layer,
    note: [slot.note, ...notes].filter(Boolean).join('；'),
    src: slot.src || '',
    ev: slot.ev || [], ref: slot.ref || [],
    host: host || null,
    with: slot.with || null,
    crowd: slot.crowd || null,
    nightOk: slot.nightOk || null,
    status: extra.status ?? null,
    ...extra,
  };
}

// 试一组槽（同层第一个命中的生效；带 host 的槽要主人确实在场，否则跳过）
function trySlots(p, slots, ctx, layer, depth, notes, extra = {}) {
  for (const slot of slots || []) {
    if (!hits(slot, ctx.hour) || !condOk(slot.cond, ctx, p.id, extra)) continue;
    const { at, host } = slotPlace(slot, ctx, p);
    if (host && depth < 3) {
      const h = resolve(PEOPLE[host], ctx, depth + 1);
      if (!h || h.place !== at || h.status === 'offstage') {
        notes.push(`${PLACE_CN[at]}主人${PEOPLE[host]?.short || host}不在（${h?.status === 'offstage' ? '不在场' : '在' + (PLACE_CN[h?.place] || '?')}），改去别处`);
        if (slot.alt) {
          const a = slot.alt;
          return mk(p, { ...slot, ...a, src: a.src || '☆', ev: [], ref: slot.ev || slot.ref || [] }, a.at === 'home' ? p.home : a.at, null, layer, notes, { status: slot.status ?? null, altUsed: true });
        }
        continue;
      }
    }
    return mk(p, slot, at, host, layer, notes, { status: slot.status ?? null, hostChecked: !!host });
  }
  return null;
}

function resolve(p, ctx0, depth = 0) {
  if (!p) return null;
  const ctx = { ...ctx0, weather: ctx0.weather || 'clear', _self: ctx0._self };
  const notes = [];
  const status = blockStatus(p, ctx);

  // ① 当天事件
  for (const ev of p.events || []) {
    if (!dayMatch(ev, ctx.day) || !hits(ev, ctx.hour)) continue;
    if (!condOk(ev.cond, ctx, p.id) || !condOk(ev.requires, ctx, p.id)) continue;
    if (BLOCKING.has(status) && !ev.allowBlocked && !(status === 'sick' && (ev.at === 'home' || ev.at === p.home))) { notes.push(`事件因${status}不触发`); continue; }
    const r = trySlots(p, [ev], ctx, 'event', depth, notes);
    // 2026-12-19 fix3：allowBlocked 的事件（原文就让她这时出来，如卧病的黛玉第20天来蓉珍丛祭可卿 GEV11011）照演，
    // 结果标 allowBlocked:true，卧病时 status 仍为 'sick'（查看器可显示“抱病”）；校验脚本据此放行
    if (r && BLOCKING.has(status) && ev.allowBlocked) { r.allowBlocked = true; if (status === 'sick' && r.status == null) r.status = 'sick'; }
    if (r) return r;
  }
  // ② 剧情阶段
  const e = stageEntry(p, ctx);
  if (e) {
    const r = trySlots(p, e.override, ctx, 'stage', depth, notes);
    if (r) { if (r.status == null && e.status) r.status = e.status; if (e.rule) r.note = [r.note, e.rule].filter(Boolean).join('；'); return r; }
    if (e.rule) notes.push(e.rule);
  }
  // ②' 跟随（丫鬟）
  if (p.follow) {
    const m = resolve(PEOPLE[p.follow], ctx, depth + 1);
    const r = trySlots(p, p.except, ctx, 'follow-except', depth, notes, { masterAct: m?.action });
    if (r) return r;
    if (m) return { id: p.id, name: p.name, place: m.place, room: m.room, action: 'follow', layer: 'follow',
      note: m.status === 'offstage' ? `跟随${PEOPLE[p.follow].short}（不在场）` : m.status === 'sick' ? `跟随${PEOPLE[p.follow].short}（主子卧病，在旁伺候）` : `跟随${PEOPLE[p.follow].short}（${ACT_CN[m.action] || m.action}）`, src: '☆', ev: [], ref: [], host: null, with: p.follow,
      status: m.status === 'sick' ? null : (m.status ?? null) };  // 2026-12-18：主子卧病时丫鬟在旁伺候，自己不算卧病
  }
  // ③ 天气
  const w = trySlots(p, p.weather?.[ctx.weather], ctx, 'weather', depth, notes);
  if (w) return w;
  // ④ 季节
  const s = trySlots(p, p.season?.[seasonOf(ctx.day)], ctx, 'season', depth, notes);
  if (s) return s;
  // ⑤ 基础
  const b = trySlots(p, p.base, ctx, 'base', depth, notes);
  if (b) return b;
  // 兜底（校验时算错误）
  return { id: p.id, name: p.name, place: p.home, room: '', action: 'fallback', layer: 'fallback', note: '无规则覆盖：' + notes.join('；'), src: '', ev: [], ref: [], host: null, with: null, status: null };
}

function whereIs(name, { day, hour, weather = 'clear', stage = {}, favor = {}, nev = 'standard' } = {}) {
  const id = idOf(name);
  if (!id) throw new Error('查无此人：' + name);
  if (!(day >= 1 && day <= 90)) throw new Error('day 须为 1–90');
  if (!(hour >= 0 && hour <= 11)) throw new Error('hour 须为 0–11');
  if (nev !== false) {
    const n = nevLayer(id, { day, hour, weather, stage, favor }, nev);
    if (n) { n.season = seasonOf(day); return withStandin(n, id, day, { day, hour, stage }); }
  }
  const r = resolve(PEOPLE[id], { day, hour, weather, stage, favor, _self: id });
  r.visible = r.status !== 'offstage';
  r.season = seasonOf(day);
  return withStandin(r, id, day, { day, hour, stage });
}
// 代演字段：被代演者（袭人第78–85天）加 r.standin = { by, byName, scenes, deferred, resumeDay, days, rule }；
// 代演者（麝月第78–85天）加 r.standinFor = { who, whoName, scenes, days, rule }。其余情况不加。
// fix4：条件代演（rule.when）按 ctx.stage 判断——鸳鸯阶段 90 时，鸳鸯加 standin（by 琥珀）、琥珀加 standinFor（who 鸳鸯），字段多一个 when。
function withStandin(r, id, day, ctx) { const x = standinInfoOf(id, day, who => stageOf(ctx || { stage: {} }, who)); return x ? Object.assign(r, x) : r; }

// ================= NEV 事件层（2026-12-18） =================

const NEV_BY_ID = Object.fromEntries(NEV_ALL.map(e => [e.id, e]));
const HZ = '子丑寅卯辰巳午未申酉戌亥';

// NEV 的日子（含 when.dayMod / when.cond，如“上学日”）
function nevDays(ev) {
  const w = ev.when || {}; const out = [];
  for (let d = w.dayMin; d <= w.dayMax; d++) {
    if (w.dayMod && d % w.dayMod[0] !== w.dayMod[1]) continue;
    if (w.cond && !condOk(w.cond, { day: d, hour: (w.hours || [0])[0], weather: w.weather || 'clear', stage: {} }, ev.owner)) continue;
    out.push(d);
  }
  return out;
}
// 阶段条件：requires.stage（每人取值列表）、requires.stageNot、requires.anyOf（任一组满足）
function stageGroupOk(q, getStage) {
  for (const [who, vals] of Object.entries(q.stage || {})) { const v = getStage(who); if (v !== undefined && !vals.includes(v)) return false; }
  for (const [who, vals] of Object.entries(q.stageNot || {})) { const v = getStage(who); if (v !== undefined && vals.includes(v)) return false; }
  return true;
}
function nevStageOk(ev, getStage) {
  const r = ev.requires || {};
  if (!stageGroupOk(r, getStage)) return false;
  if (r.anyOf && r.anyOf.length && !r.anyOf.some(q => stageGroupOk(q, getStage))) return false;
  return true;
}
// 标准路线假定的阶段：requires.stage 每人取第一个允许值；anyOf 取第一组
function nevAssumedStage(ev) {
  const r = ev.requires || {}; const st = {};
  const take = q => { for (const [who, vals] of Object.entries(q.stage || {})) if (st[who] === undefined && vals.length) st[who] = vals[0]; };
  take(r); if (r.anyOf && r.anyOf.length) take(r.anyOf[0]);
  return st;
}
// 某人此刻能否出场参加 NEV（只看作息，不叠加 NEV）：不在场/待引见不行；卧病只能在自己住处；正在别处的当天园事里也不行
function nevCastOk(id, ev, ctx) {
  const p = PEOPLE[id];
  const r = whereIs(id, { ...ctx, nev: false });
  if (ctx._after && ctx._after[id] != null && ctx.day > ctx._after[id].day) return { ok: false, why: 'aftermath', r };
  if (r.status === 'offstage' || r.status === 'pending') return { ok: false, why: r.status, r };
  if (r.status === 'sick' && ev.at !== p.home) return { ok: false, why: 'sick', r };
  if (r.layer === 'event' && r.place !== ev.at && !ev.withGardenEvent) return { ok: false, why: 'event', r };
  return { ok: true, r };
}
// requires.status：要求某人此刻处于某状态（如探春理家要求凤姐卧病）
function nevStatusOk(ev, ctx) {
  for (const [who, want] of Object.entries(ev.requires?.status || {})) {
    const r = whereIs(who, { ...ctx, nev: false });
    if ((r.status || 'normal') !== want) return false;
  }
  return true;
}
function topoOrder(list) {
  const by = Object.fromEntries(list.map(e => [e.id, e])); const out = []; const seen = new Set();
  const visit = e => { if (seen.has(e.id)) return; seen.add(e.id); for (const a of e.requires?.after || []) if (by[a]) visit(by[a]); out.push(e); };
  [...list].sort((a, b) => a.when.dayMin - b.when.dayMin || a.when.dayMax - b.when.dayMax || (b.owner === 'cross') - (a.owner === 'cross')).forEach(visit);   // 同窗口时交叉戏（人多的那版）在前
  return out;
}
let _std = null; const _stdExcluded = {};
// 命名 flag 条件：false = 还没写过；true = 写过；数值 = 相等
function nevFlagsOk(ev, flags) {
  for (const [k, v] of Object.entries(ev.requires?.flags || {})) {
    const cur = flags[k];
    if (v === false) { if (cur !== undefined && cur !== false) return false; }
    else if (v === true) { if (cur === undefined || cur === false) return false; }
    else if (cur !== v) return false;
  }
  return true;
}
// 被同场另一版挤掉的 NEV（标准路线上不演）：{ id: '挤掉它的 NEV' }
function nevStandardExcluded() { nevStandardRoute(); return _stdExcluded; }
// 标准路线：按前置顺序，每条 NEV 取最早可触发时刻（宝玉同一时辰只赶一场，梦境/过场除外；同一人同一时辰只在一处；出场者须在场；
// 命名 flag 按顺序累积（选项取第一个），requires.flags 不满足的——多是同一场戏的另一版——记入 nevStandardExcluded()）
function nevStandardRoute() {
  if (_std) return _std;
  const std = {}; const busyPlayer = new Set(); const busy = new Set(); const after = {}; const flags = {}; const setBy = {};
  for (const ev of topoOrder(NEV_ALL)) {
    std[ev.id] = null;
    if (ev.requires?.ending) { _stdExcluded[ev.id] = '结局向（requires.ending，按预测结局互斥）'; _endingPending.push(ev); continue; }
    const preds = (ev.requires?.after || []).map(a => std[a]);
    if (preds.some(x => x === null)) continue;
    if (!nevFlagsOk(ev, flags)) {
      const k = Object.keys(ev.requires?.flags || {}).find(k => !nevFlagsOk({ requires: { flags: { [k]: ev.requires.flags[k] } } }, flags));
      _stdExcluded[ev.id] = setBy[k] || '(flag ' + k + ')';
      continue;
    }
    const t0 = preds.reduce((m, x) => Math.max(m, x.day * 12 + x.hour), -1);
    const stage = nevAssumedStage(ev);
    const usesPlayer = ev.baoyuPresent !== false;
    daysL: for (const d of nevDays(ev)) hoursL: for (const h of [...ev.when.hours].sort((a, b) => a - b)) {
      if (d * 12 + h <= t0) continue;
      if (usesPlayer && busyPlayer.has(d * 12 + h)) continue;
      const ctx = { day: d, hour: h, weather: ev.when.weather || 'clear', stage, _after: after };
      if (!nevStatusOk(ev, ctx)) continue;
      for (const c of ev.cast) {
        if (busy.has(`${c}|${d}|${h}`)) continue hoursL;
        if (ev.dream && ev.offstageOk) continue;
        if (!nevCastOk(c, ev, ctx).ok) continue hoursL;
      }
      std[ev.id] = { day: d, hour: h };
      for (const [k, v] of Object.entries({ ...(ev.sets || {}), ...(ev.choice?.options?.[0]?.sets || {}) })) { flags[k] = v; setBy[k] ||= ev.id; }
      if (usesPlayer) busyPlayer.add(d * 12 + h);
      for (const c of ev.cast) busy.add(`${c}|${d}|${h}`);
      for (const a of ev.aftermath || []) after[a.who] = { day: d, ev: ev.id, ...a };
      break daysL;
    }
  }
  // 结局向 NEV：各自单独排（不占宝玉/出场者的时段，彼此不互相挤——它们按预测结局本就只演其中几条），其余规则同上
  for (const ev of _endingPending) {
    _stdEnding[ev.id] = null;
    const preds = (ev.requires?.after || []).map(a => std[a] || _stdEnding[a]);
    if (preds.some(x => !x)) continue;
    const t0 = preds.reduce((m, x) => Math.max(m, x.day * 12 + x.hour), -1);
    const stage = nevAssumedStage(ev);
    const usesPlayer = ev.baoyuPresent !== false;
    daysE: for (const d of nevDays(ev)) hoursE: for (const h of [...ev.when.hours].sort((a, b) => a - b)) {
      if (d * 12 + h <= t0) continue;
      if (usesPlayer && busyPlayer.has(d * 12 + h)) continue;
      const ctx = { day: d, hour: h, weather: ev.when.weather || 'clear', stage, _after: after };
      if (!nevStatusOk(ev, ctx)) continue;
      for (const c of ev.cast) {
        if (busy.has(`${c}|${d}|${h}`)) continue hoursE;
        if (ev.dream && ev.offstageOk) continue;
        if (!nevCastOk(c, ev, ctx).ok) continue hoursE;
      }
      _stdEnding[ev.id] = { day: d, hour: h };
      break daysE;
    }
  }
  _std = std;
  return std;
}
const _endingPending = []; const _stdEnding = {};
// 结局向 NEV 各自的时刻（不在标准路线上；whereIs 的 nev 参数显式点名时用这个时刻）
function nevEndingSlots() { nevStandardRoute(); return _stdEnding; }
// 运行时：结局向 NEV 此刻是否成立（get 读游戏变量；没有 requires.ending 的 NEV 恒为 true）
function nevEndingOk(ev, get) { const sp = ev.requires?.ending; return !sp || matchEnding(sp, evalEnding(get)); }
// 回响台词：按已演 NEV / 已写命名 flag 拼对白（echo 每条 { ifNev: id|[ids]（任一演过）, ifFlag: {nf: 值}（同 requires.flags 语义）, after: 第几句后插（默认末尾）, lines }）
function nevEchoActive(ev, { nev = [], flags = {} } = {}) {
  const fired = nev instanceof Set ? nev : nev instanceof Map ? new Set(nev.keys()) : Array.isArray(nev) ? new Set(nev) : new Set(Object.keys(nev || {}));
  return (ev.echo || []).map((e, i) => {
    let ok = true;
    if (e.ifNev) ok = ok && [].concat(e.ifNev).some(id => fired.has(id));
    if (e.ifFlag) ok = ok && nevFlagsOk({ requires: { flags: e.ifFlag } }, flags);
    return ok ? i : -1;
  }).filter(i => i >= 0);
}
function nevLines(ev, state = {}, season) {
  const base = (season && ev.linesBySeason?.[season]) || ev.lines || [];
  const act = nevEchoActive(ev, state).map(i => ev.echo[i]);
  if (!act.length) return base.slice();
  const out = []; const at = e => (e.after == null || e.after > base.length ? base.length : e.after);
  for (let k = 0; k <= base.length; k++) {
    if (k > 0) out.push(base[k - 1]);
    for (const e of act) if (at(e) === k) out.push(...e.lines);
  }
  return out;
}
// 把调用者给的 nev 选项化成 { id: {day,hour} }；standard 返回 null（表示按标准路线并检查阶段）
function firedMap(nev) {
  if (nev === 'standard' || nev === undefined || nev === true) return null;
  const std = nevStandardRoute(); const out = {};
  if (Array.isArray(nev) || nev instanceof Set) { for (const id of nev) { const t = std[id] || _stdEnding[id]; if (t) out[id] = t; } return out; }
  if (typeof nev === 'object') { for (const [id, t] of Object.entries(nev)) { const tt = (t && t.day) ? t : (std[id] || _stdEnding[id]); if (tt) out[id] = { day: tt.day, hour: tt.hour ?? tt.h }; } return out; }
  return {};
}
// 某时刻正在发生的 NEV
function nevAt({ day, hour, weather = 'clear', stage = {}, favor = {}, nev = 'standard' } = {}) {
  const fm = firedMap(nev); const std = nevStandardRoute(); const out = [];
  for (const ev of NEV_ALL) {
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || t.day !== day || t.hour !== hour) continue;
    if (!fm && !nevStageOk(ev, who => explicitStage(stage, who))) continue;
    out.push(ev);
  }
  return out;
}
function explicitStage(stage, who) {
  const p = PEOPLE[who]; if (!stage) return undefined;
  return stage[who] ?? (p ? (stage[p.name] ?? stage[p.short]) : undefined);
}
function nevLayer(id, ctx, nev) {
  const fm = firedMap(nev); const std = nevStandardRoute();
  const p = PEOPLE[id];
  // aftermath：触发次日起
  for (const ev of NEV_ALL) {
    if (!ev.aftermath) continue;
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || ctx.day <= t.day) continue;
    if (!fm && !nevStageOk(ev, who => explicitStage(ctx.stage, who))) continue;
    for (const a of ev.aftermath) if (a.who === id) {
      return { id, name: p.name, place: a.at || p.home, room: a.room || '（不在场）', action: a.status === 'offstage' ? 'offstage' : (a.act || 'stand'), layer: 'nev-after',
        note: `${a.note || ''}（${ev.id}「${ev.title}」第${t.day}天后）`, src: 'NEV', ev: [ev.id], ref: [], host: null, with: null, crowd: null, nightOk: null,
        status: a.status || null, visible: a.status !== 'offstage', nev: ev.id };
    }
  }
  for (const ev of NEV_ALL) {
    if (!ev.cast.includes(id)) continue;
    if (ev.dream && ev.offstageOk) continue;
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || t.day !== ctx.day || t.hour !== ctx.hour) continue;
    if (!fm) {
      if (!nevStageOk(ev, who => explicitStage(ctx.stage, who))) continue;
      const st = { ...nevAssumedStage(ev), ...(ctx.stage || {}) };
      if (!ev.cast.every(c => nevCastOk(c, ev, { ...ctx, stage: st }).ok)) continue;
      if (!nevStatusOk(ev, { ...ctx, stage: st })) continue;
    }
    return { id, name: p.name, place: ev.at, room: ev.room || PLACE_CN[ev.at], action: 'nev', layer: 'nev',
      note: `${ev.title}（${ev.ref}；${ev.id}）`, src: 'NEV', ev: [ev.id], ref: [], host: null, with: null, crowd: ev.crowd || null,
      nightOk: ev.baoyuPresent === false ? (ev.cutscene || null) : null, status: null, visible: true, nev: ev.id };
  }
  return null;
}

// 某人某天 12 个时辰
function dayPlan(name, ctx) {
  return HOURS_CN.map((_, hour) => whereIs(name, { ...ctx, hour }));
}

// 某时刻全员位置（ctx.nev 同 whereIs；返回数组另带 .nev = 此刻正在发生的 NEV 列表）
function snapshot(ctx) {
  const out = ALL.map(p => whereIs(p.id, { ...ctx }));
  out.nev = nevAt(ctx).map(e => ({ id: e.id, title: e.title, at: e.at, room: e.room, cast: e.cast, ref: e.ref }));
  // 2026-12-19：当天生效的代演规则（袭人第78–85天由麝月代说、GEV1301–1304 顺延）
  // fix4：条件代演（when）只在条件成立时列出（按 ctx.stage）
  out.standin = STANDIN_RULES.filter(r => ctx.day >= r.dayMin && ctx.day <= r.dayMax && (!r.when || r.when.in.includes(stageOf(ctx, r.when.stageOf))))
    .map(r => ({ rule: r.id, when: r.when ? { ...r.when } : null, who: r.who, whoName: r.whoName, by: r.by, byName: r.byName, scenes: [...r.scenes], deferred: [...r.defer], resumeDay: r.resumeDay, makeup: r.makeup ? { fromDay: r.makeup.fromDay, flag: r.makeup.flag, steps: JSON.parse(JSON.stringify(r.makeup.steps)) } : null }));
  return out;
}

// 给查看器：角色列表与阶段选项
function roster() {
  return ALL.map(p => ({
    id: p.id, name: p.name, short: p.short, home: p.home, color: p.color,
    group: HEROINES.includes(p) ? 'heroine' : p.follow ? 'maid' : (p.role || 'other'), role: p.role || null,
    follow: p.follow || null, in3D: p.in3D !== false,
    stageFlag: p.stageFlag || null, favorFlag: p.favorFlag || null, defaultStage: p.defaultStage ?? null,
    stages: (p.stages || []).map(s => ({ v: s.v, label: s.label })),
  }));
}

// ---- 剧本/对白/dialogue_data.js ----
// 对白层元数据（work/final/build_dialogue.mjs 生成，勿手改）：每条 NEV 每个版本一串——s=原著/补写（Y/B/U）、e=情绪（EMO_LIST 下标，36 进制）、w=说话人名册 id
const DLG_EMO_LIST = ["平","叙述","笑","冷笑","悲泣","恼","羞","愁","急","低语","吟诵","正色","恭","激动","发问","扬声","迟疑"];
const DLG_SPEAKER_ID = {"宝玉":"baoyu","旁白":"narrator","王熙凤":"xifeng","凤姐":"xifeng","林黛玉":"daiyu","黛玉":"daiyu","妙玉":"miaoyu","薛宝钗":"baochai","宝钗":"baochai","贾迎春":"yingchun","迎春":"yingchun","李纨":"liwan","鸳鸯":"yuanyang","史湘云":"xiangyun","湘云":"xiangyun","尤二姐":"youerjie","贾元春":"yuanchun","元春":"yuanchun","袭人":"xiren","晴雯":"qingwen","秦可卿":"qinkeqing","可卿":"qinkeqing","紫鹃":"zijuan","莺儿":"yinger","平儿":"pinger","茗烟":"mingyan","雪雁":"xueyan","侍书":"shishu","司棋":"siqi","素云":"suyun","翠缕":"cuilv","入画":"ruhua","琥珀":"hupo","麝月":"sheyue","贾宝玉":"baoyu","贾探春":"tanchun","探春":"tanchun","贾惜春":"xichun","惜春":"xichun","香菱":"xiangling","贾母":"jiamu","王夫人":"wangfuren","贾政":"jiazheng","贾兰":"jialan","柳湘莲":"liuxianglian","秦钟":"qinzhong","薛蟠":"xuepan","孙绍祖":"sunshaozu","贾琏":"jialian","贾赦":"jiashe","贾敬":"jiajing","包勇":"baoyong","贾代儒":"jiadairu","代儒":"jiadairu","贾雨村":"jiayucun","雨村":"jiayucun","贾瑞":"jiarui","渺渺真人":"miaomiao","秋纹":"qiuwen","警幻":"jinghuan","贾菌":"jiajun","绣桔":"xiuju","莲花儿":"lianhuaer","王善保家的":"wangshanbaojia","周瑞家的":"zhouruijia","贾环":"jiahuan","春燕":"chunyan","春燕娘":"chunyanniang","赵姨娘":"zhaoyiniang","刘姥姥":"liulaolao","尤氏":"youshi","智能儿":"zhinenger","善姐":"shanjie","李嬷嬷":"limama"};
const DLG_OFF_ROSTER = ["qiuwen","jinghuan","jiajun","xiuju","lianhuaer","wangshanbaojia","zhouruijia","jiahuan","chunyan","chunyanniang","zhaoyiniang","liulaolao","youshi","zhinenger","shanjie","limama"];
const DLG_META = {"NEV-qingwen-01":{"b":{"s":"BBBBBBBYB","e":"feef00e0e","w":["qingwen","baoyu","qingwen","baoyu","qingwen","baoyu","qingwen","baoyu","qingwen"]}},"NEV-qingwen-02":{"b":{"s":"YYYYYYYYYYY","e":"e0ffe0eeeef","w":["baoyu","qingwen","qingwen","baoyu","xiren","qingwen","baoyu","qingwen","qingwen","xiren","baoyu"]}},"NEV-qingwen-03":{"b":{"s":"YYYYYYYYBB","e":"0e0e0e00e0","w":["baoyu","qingwen","baoyu","qingwen","baoyu","qingwen","baoyu","qingwen","baoyu","qingwen"]}},"NEV-qingwen-04":{"b":{"s":"YYYYYYYBYY","e":"e00d0efee0","w":["xiren","qingwen","qiuwen","qingwen","qiuwen","qingwen","xiren","baoyu","qingwen","qingwen"]}},"NEV-qingwen-05":{"b":{"s":"BYYBYBYYB","e":"4ede0eef4","w":["baoyu","qingwen","qingwen","baoyu","qingwen","baoyu","qingwen","qingwen","baoyu"]}},"NEV-qingwen-06":{"b":{"s":"YYYYYYYY","e":"fe00e0e0","w":["qingwen","baoyu","qingwen","baoyu","baoyu","qingwen","baoyu","qingwen"]}},"NEV-qingwen-07":{"b":{"s":"YYYYYYYYY","e":"00f002e00","w":["baoyu","sheyue","qingwen","baoyu","qingwen","baoyu","qingwen","sheyue","qingwen"]}},"NEV-qingwen-08":{"b":{"s":"YYYYYYYYYYY","e":"00000fe0fe0","w":["sheyue","qingwen","baoyu","qingwen","qingwen","baoyu","qingwen","baoyu","baoyu","baoyu","qingwen"]}},"NEV-qingwen-09":{"b":{"s":"BYBYYYY","e":"00d0ffe","w":["baoyu","baoyu","qingwen","baoyu","qingwen","qingwen","baoyu"]}},"NEV-qingwen-10":{"b":{"s":"YBYYYYYY","e":"0e05e000","w":["baoyu","qingwen","baoyu","qingwen","baoyu","qingwen","baoyu","sheyue"]}},"NEV-xiren-01":{"b":{"s":"YBYYYYYYY","e":"0g5d00e0e","w":["xiren","baoyu","xiren","xiren","baoyu","xiren","baoyu","xiren","baoyu"]}},"NEV-xiren-02":{"b":{"s":"BYYYYYYYYYYYY","e":"d0fe5e0f0005e","w":["baoyu","sheyue","qingwen","xiren","baoyu","baoyu","xiren","baoyu","xiren","baoyu","xiren","baoyu","xiren"]}},"NEV-xiren-03":{"b":{"s":"YYYYBY","e":"0ffde9","w":["xiren","baoyu","baoyu","xiren","baoyu","xiren"]}},"NEV-xiren-04":{"b":{"s":"YBYBYYBY","e":"50ee00e0","w":["xiren","baoyu","xiren","baoyu","xiren","xiren","baoyu","xiren"]}},"NEV-xiren-05":{"b":{"s":"BYYYYYYYB","e":"e0f000840","w":["baoyu","xiren","baoyu","xiren","baoyu","xiren","baoyu","baoyu","xiren"]}},"NEV-xiren-06":{"b":{"s":"YYYYYYYYYY","e":"0000f00000","w":["baoyu","xiren","xiren","baoyu","qingwen","baoyu","xiren","qingwen","baoyu","xiren"]}},"NEV-xiren-07":{"b":{"s":"YYYYYYYYYYY","e":"0eee002g800","w":["xiren","baoyu","xiren","baoyu","xiren","baoyu","xiren","baoyu","xiren","xiren","xiren"]}},"NEV-xiren-08":{"b":{"s":"BBYBYYBBB","e":"0e0000e00","w":["xiren","baoyu","xiren","baoyu","xiren","xiren","qingwen","xiren","baoyu"]}},"NEV-xiren-09":{"b":{"s":"YYYYYYYYYYY","e":"eeefe0008fe","w":["baoyu","xiren","baoyu","xiren","baoyu","xiren","xiren","baoyu","xiren","baoyu","xiren"]}},"NEV-mingyan-01":{"b":{"s":"YYBBYYBB","e":"0e0f00e0","w":["mingyan","baoyu","mingyan","baoyu","mingyan","baoyu","baoyu","mingyan"]}},"NEV-mingyan-02":{"b":{"s":"YYYYYYYBY","e":"fe280e050","w":["mingyan","baoyu","xuepan","mingyan","xuepan","baoyu","xuepan","baoyu","xuepan"]}},"NEV-mingyan-03":{"b":{"s":"BYBBYYYYY","e":"e00ec0200","w":["baoyu","mingyan","baoyu","mingyan","mingyan","mingyan","baoyu","mingyan","baoyu"]}},"NEV-qinkeqing-01":{"b":{"s":"BYYYYYBYYYYB","e":"e11ee0001ef1","w":["jinghuan","narrator","narrator","baoyu","baoyu","jinghuan","baoyu","jinghuan","narrator","baoyu","jinghuan","narrator"]}},"NEV-qinkeqing-02":{"b":{"s":"YYYBYBYBBB","e":"001010f001","w":["jinghuan","jinghuan","narrator","baoyu","narrator","baoyu","jinghuan","baoyu","jinghuan","narrator"]}},"NEV-qinkeqing-03":{"b":{"s":"YYYYYYYBBBB","e":"1f00100eeg4","w":["narrator","baoyu","qinkeqing","qinkeqing","narrator","qinkeqing","qinkeqing","baoyu","qinkeqing","baoyu","qinkeqing"]}},"NEV-qinkeqing-04":{"b":{"s":"YBYYYYYBYB","e":"fefe000e01","w":["qinkeqing","baoyu","qinkeqing","baoyu","qinkeqing","qinkeqing","qinkeqing","baoyu","qinkeqing","narrator"]}},"NEV-qinkeqing-05":{"b":{"s":"YBYBBBBYBYBB","e":"ge0e0e00e0g1","w":["jinghuan","baoyu","jinghuan","baoyu","jinghuan","baoyu","jinghuan","jinghuan","baoyu","jinghuan","baoyu","narrator"]}},"NEV-liwan-01":{"b":{"s":"BYYBBYYBBYB","e":"ee00eg0e000","w":["liwan","baoyu","liwan","baoyu","liwan","baoyu","liwan","baoyu","liwan","baoyu","liwan"]}},"NEV-liwan-02":{"b":{"s":"BBBBYBBYBB","e":"100e000g00","w":["narrator","baoyu","liwan","baoyu","liwan","baoyu","liwan","baoyu","liwan","liwan"]}},"NEV-liwan-03":{"b":{"s":"YYYYBYYYYBB","e":"000fee01400","w":["liwan","baoyu","liwan","liwan","baoyu","liwan","liwan","narrator","suyun","baoyu","liwan"]}},"NEV-liwan-04":{"b":{"s":"BYYYYYYBYBB","e":"0e000e0e000","w":["suyun","liwan","baoyu","liwan","liwan","baoyu","liwan","baoyu","liwan","baoyu","liwan"]}},"NEV-liwan-05":{"b":{"s":"BBYBYYBYB","e":"e00fcg100","w":["liwan","baoyu","liwan","jialan","baoyu","liwan","narrator","baoyu","liwan"]}},"NEV-jialan-01":{"b":{"s":"BYYYBBBYBBBB","e":"1f01f001e000","w":["narrator","jiajun","jialan","narrator","qinzhong","baoyu","jialan","narrator","liwan","jialan","liwan","baoyu"]}},"NEV-jialan-02":{"b":{"s":"YYYYYYBBBB","e":"110ee00ff0","w":["narrator","narrator","jialan","baoyu","jialan","baoyu","jialan","liwan","jialan","baoyu"]}},"NEV-jialan-03":{"b":{"s":"YYYYYBYBBBBB","e":"01010e01e000","w":["jiazheng","narrator","jialan","narrator","jiazheng","jiazheng","baoyu","narrator","liwan","jialan","liwan","baoyu"]}},"NEV-yuanchun-01":{"b":{"s":"BYYYBYBBYBB","e":"01g14400f04","w":["yuanchun","narrator","yuanchun","narrator","baoyu","yuanchun","baoyu","yuanchun","yuanchun","baoyu","yuanchun"]}},"NEV-yuanchun-02":{"b":{"s":"YBYYBYBBYB","e":"1ee2g00010","w":["narrator","yuanchun","baoyu","yuanchun","baoyu","yuanchun","baoyu","yuanchun","narrator","yuanchun"]}},"NEV-yuanchun-03":{"b":{"s":"YYBBYBBBYBB","e":"00eeaege0f0","w":["yuanchun","yuanchun","baoyu","yuanchun","baoyu","yuanchun","baoyu","yuanchun","baoyu","yuanchun","yuanchun"]}},"NEV-yuanchun-04":{"b":{"s":"BBBBYYYBYBYB","e":"10e0101020g0","w":["narrator","yuanchun","baoyu","yuanchun","narrator","yuanchun","narrator","baoyu","yuanchun","yuanchun","baoyu","yuanchun"]}},"NEV-yuanchun-05":{"b":{"s":"BYYYBYBBYB","e":"0g0f000014","w":["yuanchun","baoyu","yuanchun","yuanchun","baoyu","yuanchun","baoyu","yuanchun","narrator","yuanchun"]}},"NEV-yingchun-01":{"b":{"s":"YYYYYBBYYY","e":"00f01e00g2","w":["xiuju","yingchun","xiuju","yingchun","narrator","siqi","baoyu","yingchun","baoyu","yingchun"]}},"NEV-yingchun-02":{"b":{"s":"YYYBYYBBBB","e":"1aefff00e0","w":["narrator","baoyu","yingchun","baoyu","baoyu","yingchun","yingchun","baoyu","yingchun","baoyu"]},"v":{"winter":{"s":"BBYBYYBBBB","e":"10efff00e0","w":["narrator","baoyu","yingchun","baoyu","baoyu","yingchun","yingchun","baoyu","yingchun","baoyu"]}}},"NEV-siqi-01":{"b":{"s":"BYYBYBBBBBBB","e":"100fe0fgf170","w":["narrator","lianhuaer","siqi","lianhuaer","siqi","baoyu","siqi","yingchun","siqi","narrator","yingchun","baoyu"]}},"NEV-siqi-02":{"b":{"s":"BBBBBYYBYBB","e":"01ege9e6004","w":["yingchun","narrator","baoyu","siqi","baoyu","siqi","baoyu","siqi","siqi","baoyu","siqi"]}},"NEV-siqi-03":{"b":{"s":"YYYYYYYYYYYB","e":"1010e12g0d19","w":["narrator","xifeng","narrator","wangshanbaojia","zhouruijia","narrator","xifeng","wangshanbaojia","xifeng","wangshanbaojia","narrator","siqi"]}},"NEV-siqi-04":{"b":{"s":"YYYYYBBYYYYY","e":"0440f01e0405","w":["zhouruijia","siqi","yingchun","yingchun","siqi","yingchun","narrator","baoyu","zhouruijia","siqi","baoyu","baoyu"]}},"NEV-siqi-05":{"b":{"s":"YBBBBBBBBBBBB","e":"1000002e20120","w":["narrator","siqi","tanchun","yingchun","siqi","yingchun","tanchun","siqi","yingchun","baoyu","narrator","tanchun","yingchun"]}},"NEV-miaoyu-01":{"b":{"s":"YYYYBBBBBB","e":"1ef1e0e001","w":["narrator","baoyu","baoyu","narrator","miaoyu","baoyu","miaoyu","baoyu","miaoyu","narrator"]}},"NEV-miaoyu-02":{"b":{"s":"YYYYYYBYYYBYBY","e":"0e0e01ee00e0b0","w":["miaoyu","baoyu","miaoyu","baoyu","miaoyu","narrator","baoyu","miaoyu","baoyu","miaoyu","baoyu","miaoyu","miaoyu","baoyu"]}},"NEV-miaoyu-03":{"b":{"s":"BYYYYYYYYYYYYY","e":"1e0210e1e100e0","w":["narrator","miaoyu","xichun","miaoyu","narrator","xichun","baoyu","narrator","miaoyu","narrator","xichun","miaoyu","baoyu","miaoyu"]}},"NEV-baochai-01":{"b":{"s":"YYYYYYYYY","e":"1e1g11g1g","w":["narrator","baoyu","narrator","baochai","narrator","narrator","baochai","narrator","baoyu"]}},"NEV-baochai-02":{"b":{"s":"YYYYYYYYYY","e":"00e0g10000","w":["baochai","xiren","baochai","baoyu","baochai","narrator","baoyu","baochai","xiren","baochai"]}},"NEV-baochai-03":{"b":{"s":"YYYYYYYYYY","e":"190e01e12g","w":["narrator","baochai","xiren","baochai","xiren","narrator","baoyu","narrator","xiren","baochai"]}},"NEV-yuanyang-01":{"b":{"s":"YYYYYBBY","e":"e120e001","w":["yuanyang","narrator","baoyu","yuanyang","xiren","baoyu","yuanyang","narrator"]}},"NEV-yuanyang-02":{"b":{"s":"YYYYYYYYYYYY","e":"2600f032e01e","w":["pinger","yuanyang","yuanyang","xiren","yuanyang","pinger","yuanyang","baoyu","xiren","baoyu","narrator","baoyu"]}},"NEV-yuanyang-03":{"b":{"s":"YYYYYYYYYY","e":"4ff15f8ee0","w":["yuanyang","yuanyang","yuanyang","narrator","jiamu","jiamu","wangfuren","jiamu","baoyu","jiamu"]}},"NEV-yuanyang-04":{"b":{"s":"YYBYYBYYY","e":"4f15f8ee0","w":["yuanyang","yuanyang","narrator","jiamu","jiamu","wangfuren","jiamu","baoyu","jiamu"]}},"NEV-zijuan-01":{"b":{"s":"YYYYYYYYYYY","e":"124000e0017","w":["narrator","zijuan","baoyu","zijuan","baoyu","zijuan","baoyu","zijuan","zijuan","narrator","zijuan"]}},"NEV-zijuan-02":{"b":{"s":"YYYYYYYYYYY","e":"2e00f4ge100","w":["xiren","baoyu","zijuan","baoyu","baoyu","zijuan","zijuan","baoyu","narrator","zijuan","baoyu"]}},"NEV-zijuan-03":{"b":{"s":"YYYYYYYYYYB","e":"0ee12ff2e01","w":["zijuan","daiyu","zijuan","narrator","zijuan","daiyu","zijuan","zijuan","baoyu","zijuan","narrator"]}},"NEV-yinger-01":{"b":{"s":"YYYYBYBYYBB","e":"0191e0e0102","w":["baochai","narrator","yinger","narrator","baoyu","yinger","baoyu","yinger","narrator","baoyu","yinger"]}},"NEV-yinger-02":{"b":{"s":"YYYYYYYBYYYYYB","e":"e0200e0e000f0f","w":["yinger","baoyu","yinger","baoyu","yinger","baoyu","yinger","baoyu","yinger","baoyu","yinger","baochai","baochai","baoyu"]}},"NEV-yinger-03":{"b":{"s":"YYBYYYYYYB","e":"1fdfe04541","w":["narrator","yinger","jiahuan","yinger","baochai","yinger","jiahuan","baochai","baoyu","narrator"]}},"NEV-xiangling-01":{"b":{"s":"YYYYYYYBYYYY","e":"e1e0e0061200","w":["xiangling","narrator","baoyu","xiangling","baoyu","xiangling","xiren","xiangling","narrator","xiangling","xiangling","baoyu"]}},"NEV-xiangling-02":{"b":{"s":"YYYYBYYY","e":"0020e020","w":["xiangling","baochai","xiangling","baoyu","xiangling","baochai","xiangling","baoyu"]}},"NEV-xiangling-03":{"b":{"s":"YYYYYYBYY","e":"1f0001g00","w":["narrator","baochai","baochai","baoyu","baochai","narrator","xiangling","baochai","xiangling"]}},"NEV-xiangling-04":{"b":{"s":"YYYBYYYYYB","e":"2e120af000","w":["xiangling","baochai","narrator","baochai","xiangling","baoyu","baoyu","baochai","baoyu","xiangling"]}},"NEV-xiangling-05":{"b":{"s":"BBYYYYYYYYBBB","e":"1e0e012e01920","w":["narrator","zhouruijia","baochai","zhouruijia","baochai","narrator","zhouruijia","zhouruijia","xiangling","narrator","baoyu","xiangling","baochai"]}},"NEV-xiangling-06":{"b":{"s":"BYBYYYYYBBB","e":"1g02f20102f","w":["narrator","xiangyun","xiangling","baochai","baochai","xiangyun","baochai","narrator","baoyu","xiangling","xiangyun"]}},"NEV-pinger-01":{"b":{"s":"BYYYYYYYYYY","e":"900e4000000","w":["pinger","xiren","baoyu","pinger","pinger","baoyu","xiren","pinger","pinger","xiren","pinger"]}},"NEV-pinger-02":{"b":{"s":"YYYYYYYYYYY","e":"044e0100011","w":["xiren","pinger","baoyu","pinger","baoyu","narrator","baoyu","baoyu","baoyu","narrator","narrator"]}},"NEV-pinger-03":{"b":{"s":"YYYYYYYYYBB","e":"0e8e0e00082","w":["pinger","xiren","pinger","xiren","pinger","xiren","pinger","xiren","pinger","baoyu","pinger"]}},"NEV-pinger-04":{"b":{"s":"BYYYYYYYYYYYY","e":"1fef0f1010200","w":["narrator","chunyan","xiren","chunyanniang","baoyu","sheyue","narrator","qingwen","narrator","xiren","pinger","xiren","pinger"]}},"NEV-pinger-05":{"b":{"s":"BYYYYYYYBYY","e":"1000102f020","w":["narrator","xifeng","xiren","xifeng","narrator","xiren","pinger","xifeng","baoyu","xifeng","xifeng"]}},"NEV-tanchun-01":{"b":{"s":"YBYYYYYYYYY","e":"1001001212g","w":["narrator","baoyu","tanchun","narrator","tanchun","baoyu","narrator","baoyu","narrator","baoyu","tanchun"]}},"NEV-tanchun-02":{"b":{"s":"YYYYYYYY","e":"00e5b0f2","w":["tanchun","baoyu","tanchun","baoyu","tanchun","baoyu","tanchun","baochai"]}},"NEV-tanchun-03":{"b":{"s":"YYYBYYYY","e":"12000ef0","w":["narrator","baoyu","tanchun","tanchun","tanchun","tanchun","baoyu","tanchun"]}},"NEV-tanchun-04":{"b":{"s":"YYYYYYYYYY","e":"4e4e500419","w":["zhaoyiniang","tanchun","tanchun","zhaoyiniang","tanchun","liwan","pinger","tanchun","narrator","baoyu"]}},"NEV-xichun-01":{"b":{"s":"YYYYYYBY","e":"e002860f","w":["jiamu","liulaolao","liulaolao","jiamu","liulaolao","xichun","baoyu","xichun"]}},"NEV-xichun-02":{"b":{"s":"YYYYBYYYB","e":"000000e0g","w":["xichun","xichun","baoyu","baoyu","xichun","baoyu","xichun","baoyu","xichun"]}},"NEV-xichun-03":{"b":{"s":"YYYYYYYYYBB","e":"040e00ff090","w":["xichun","ruhua","xichun","youshi","xichun","youshi","xichun","youshi","xichun","baoyu","xichun"]}},"NEV-xichun-04":{"b":{"s":"BYYYYYYYBY","e":"021e0e0000","w":["zhouruijia","xichun","narrator","zhouruijia","zhinenger","xichun","zhouruijia","xichun","baoyu","xichun"]}},"NEV-xichun-05":{"b":{"s":"BYYYYYYYYYYYBB","e":"10a2020210100e","w":["narrator","jiamu","jiazheng","yingchun","jiazheng","tanchun","jiazheng","xichun","narrator","jiamu","narrator","baochai","baoyu","xichun"]}},"NEV-X-01":{"b":{"s":"YYYYYYYYYYYB","e":"10210eb0e319","w":["narrator","baoyu","daiyu","narrator","baoyu","miaoyu","miaoyu","baoyu","daiyu","miaoyu","narrator","baochai"]}},"NEV-X-02":{"b":{"s":"YYYYYYYYYYY","e":"1ee25e19001","w":["narrator","baochai","baoyu","baochai","baoyu","baochai","narrator","daiyu","baoyu","daiyu","narrator"]}},"NEV-X-03":{"b":{"s":"YYYYYYYYYYYB","e":"0210e0e0e000","w":["pinger","liwan","narrator","liwan","pinger","pinger","liwan","pinger","liwan","pinger","baochai","baoyu"]}},"NEV-X-04":{"b":{"s":"YYYYYYYYYYYB","e":"ee1eebe23e09","w":["tanchun","tanchun","narrator","tanchun","pinger","pinger","tanchun","pinger","tanchun","pinger","yingchun","baoyu"]}},"NEV-X-05":{"b":{"s":"YYYYYYYYYYY","e":"121f819c010","w":["narrator","yuanyang","narrator","siqi","yuanyang","narrator","yuanyang","siqi","yuanyang","narrator","yuanyang"]}},"NEV-X-06":{"b":{"s":"YYYYYYYYYYYYY","e":"e000a0a00ae10","w":["miaoyu","baoyu","miaoyu","baoyu","daiyu","miaoyu","daiyu","baoyu","miaoyu","daiyu","miaoyu","narrator","miaoyu"]}},"NEV-X-07":{"b":{"s":"BYYYYYYYYY","e":"103f1083e0","w":["narrator","xiren","qingwen","qingwen","narrator","baoyu","xiren","qingwen","xiren","xiren"]}},"NEV-X-08":{"b":{"s":"YYBYYBBYBY","e":"001e50e1g0","w":["youerjie","shanjie","narrator","xifeng","xifeng","youerjie","xifeng","narrator","baoyu","youerjie"]}},"NEV-X-09":{"b":{"s":"YYYYYYYYYY","e":"10002000f8","w":["narrator","xiangyun","xiangyun","xiangyun","daiyu","xiangyun","daiyu","xiangyun","daiyu","xiangyun"]}},"NEV-X-10":{"b":{"s":"YYYYYYYYYYYYYY","e":"12ffe0f1e01080","w":["narrator","baochai","baoyu","baoyu","daiyu","baoyu","daiyu","narrator","daiyu","baoyu","narrator","daiyu","baoyu","daiyu"]}},"NEV-X-11":{"b":{"s":"BYYYYYYYYYYYY","e":"100002080e2e2","w":["narrator","liwan","liwan","xiangyun","baochai","daiyu","liwan","xiangyun","baochai","xiangyun","baoyu","xiangyun","xichun"]}},"NEV-X-12":{"b":{"s":"YYYYYYYYYYYYYY","e":"1eb3e81f48e100","w":["narrator","daiyu","baoyu","daiyu","baoyu","daiyu","narrator","baoyu","daiyu","xiren","zijuan","narrator","daiyu","baoyu"]}},"NEV-X-13":{"b":{"s":"BYYYYYYYYYYYYY","e":"10f100020f00e0","w":["narrator","yingchun","baoyu","narrator","baoyu","daiyu","baochai","liwan","daiyu","baoyu","liwan","tanchun","liwan","baoyu"]}},"NEV-X-14":{"b":{"s":"YYYYYYYYYYYY","e":"1021a0000020","w":["narrator","tanchun","baochai","narrator","daiyu","liwan","baoyu","daiyu","tanchun","xiangyun","liwan","baoyu"]}},"NEV-X-15":{"b":{"s":"BYYYYYYYYYYYB","e":"1022200010440","w":["narrator","baoyu","daiyu","baoyu","daiyu","baoyu","daiyu","baoyu","narrator","baoyu","daiyu","baoyu","zijuan"]}},"NEV-X-16":{"b":{"s":"BYYYYYYYYYYYBY","e":"1ef1000ee0031f","w":["narrator","daiyu","baoyu","narrator","cuilv","baoyu","xiangyun","baoyu","xiangyun","baoyu","xiangyun","daiyu","narrator","xiangyun"]}},"NEV-X-17":{"b":{"s":"YYYYYYYYYYYYY","e":"1f40e01e02f40","w":["narrator","limama","xiren","baoyu","limama","daiyu","narrator","xifeng","xifeng","baochai","qingwen","xiren","xiren"]}},"NEV-X-18":{"b":{"s":"BYYYYYYYYBY","e":"1a0e00e0120","w":["narrator","baoyu","baochai","daiyu","tanchun","liwan","liwan","liwan","narrator","baoyu","liwan"]}},"NEV-X-19":{"b":{"s":"YYYYYYYBB","e":"1e1708021","w":["narrator","sheyue","narrator","yuanyang","xiren","baoyu","baoyu","sheyue","narrator"]}},"NEV-X-20":{"b":{"s":"YYYYYBYYYYYBY","e":"1fe5220001001","w":["narrator","baoyu","daiyu","baoyu","daiyu","zijuan","baoyu","daiyu","daiyu","narrator","zijuan","baoyu","narrator"]},"x":[{"s":"B","e":"0","w":["daiyu"]},{"s":"B","e":"9","w":["daiyu"]}]},"NEV-X-21":{"b":{"s":"YYYYYYYYYYBY","e":"1e02002f0701","w":["narrator","baoyu","baochai","baoyu","baoyu","baochai","baoyu","baochai","baochai","baoyu","yinger","narrator"]},"x":[{"s":"B","e":"0","w":["baochai"]}]},"NEV-X-22":{"b":{"s":"BBYYYYYYBYBB","e":"102002e0e201","w":["narrator","jialan","liwan","baoyu","liwan","baoyu","liwan","baoyu","jialan","liwan","baoyu","narrator"]},"x":[{"s":"B","e":"0","w":["liwan"]}]},"NEV-X-23":{"b":{"s":"YYYYYYYYBBBB","e":"1002410f2f22","w":["narrator","xiangyun","liwan","baoyu","liwan","narrator","xiangyun","xiangyun","pinger","baoyu","xiangyun","xiangyun"]},"x":[{"s":"B","e":"e","w":["baoyu"]}]},"NEV-X-24":{"b":{"s":"YYYBYYYYBBBY","e":"122e00220g21","w":["narrator","tanchun","yingchun","baoyu","yingchun","tanchun","baoyu","yingchun","baoyu","yingchun","tanchun","narrator"]},"x":[{"s":"B","e":"0","w":["yingchun"]},{"s":"B","e":"0","w":["yingchun"]},{"s":"B","e":"0","w":["baoyu"]}]},"NEV-X-25":{"b":{"s":"YBBYYYBBBBB","e":"1000d120004","w":["narrator","xiren","baoyu","xiren","xiren","narrator","sheyue","baoyu","xiren","baoyu","xiren"]},"x":[{"s":"BB","e":"0e","w":["xiren","baoyu"]},{"s":"BB","e":"e2","w":["xiren","baoyu"]},{"s":"B","e":"1","w":["narrator"]}]},"NEV-X-26":{"b":{"s":"BYYBYBYBBBB","e":"10060202021","w":["narrator","jiamu","jiamu","yuanyang","jiamu","baoyu","jiamu","jiamu","yuanyang","hupo","narrator"]},"x":[{"s":"B","e":"e","w":["yuanyang"]}]},"NEV-X-27":{"b":{"s":"YYBBYYBBBBB","e":"11200007201","w":["narrator","narrator","xichun","miaoyu","baoyu","miaoyu","miaoyu","baoyu","xichun","miaoyu","narrator"]},"x":[{"s":"BB","e":"eg","w":["baoyu","miaoyu"]},{"s":"B","e":"9","w":["miaoyu"]}]},"NEV-X-28":{"b":{"s":"BBBYBBBBB","e":"107f04004","w":["narrator","liwan","tanchun","tanchun","baoyu","tanchun","liwan","baoyu","tanchun"]},"x":[{"s":"B","e":"0","w":["tanchun"]}]},"NEV-X-29":{"b":{"s":"BYYBYBBBB","e":"1030f0471","w":["narrator","pinger","tanchun","pinger","tanchun","baoyu","tanchun","pinger","narrator"]},"x":[{"s":"B","e":"0","w":["pinger"]},{"s":"B","e":"0","w":["tanchun"]}]},"NEV-X-30":{"b":{"s":"BYYYYYYYYYYYB","e":"14af021e10e21","w":["narrator","xiren","daiyu","baochai","baochai","daiyu","narrator","daiyu","narrator","daiyu","baochai","baoyu","narrator"]},"x":[{"s":"B","e":"0","w":["daiyu"]}]},"NEV-X-31":{"b":{"s":"YYYYYYYYYBBB","e":"e21e2001d001","w":["jialan","baoyu","narrator","jialan","baoyu","jialan","baoyu","narrator","xiren","jialan","baoyu","narrator"]},"x":[{"s":"B","e":"0","w":["jialan"]}]}};
const DLG_GEV_OVERRIDES = [{"id":"GEV1002-yuanchun-hupo","gev":"GEV1002","scriptLine":9160,"speaker":"元春","text":"好吧！鸳鸯我们走吧！","subtitle":"好吧！琥珀，我们走吧！","whenRule":"yuanyang-hupo-gone","note":"鸳鸯出走（flag13=90）后 GEV1002 里来请元春的两句由琥珀代说（作息/standin.js yuanyang-hupo-gone）；同场元春这句仍叫“鸳鸯”是原文台词，原文不改，字幕与配音改称“琥珀”。条件不成立时照原文显示。"}];
const DLG_TITLES = [{"of":"宝钗","by":"宝玉、黛玉、探春、湘云","title":"宝姐姐"},{"of":"宝钗","by":"贾母、王夫人、李纨","title":"宝丫头"},{"of":"黛玉","by":"宝玉","title":"林妹妹 / 妹妹"},{"of":"黛玉","by":"丫鬟、婆子","title":"林姑娘"},{"of":"黛玉","by":"宝钗","title":"颦儿"},{"of":"宝玉","by":"丫鬟、小厮","title":"二爷 / 宝二爷"},{"of":"宝玉","by":"宝钗、李纨、凤姐、迎春","title":"宝兄弟"},{"of":"凤姐","by":"宝玉","title":"凤姐姐 / 二嫂子"},{"of":"凤姐","by":"下人","title":"二奶奶"},{"of":"凤姐","by":"李纨、贾母","title":"凤丫头"},{"of":"李纨","by":"宝玉","title":"大嫂子"},{"of":"元春","by":"宝玉、黛玉","title":"大姐姐（宫中身份时“娘娘”）"},{"of":"迎春/探春/惜春","by":"宝玉","title":"二姐姐 / 三妹妹 / 四妹妹"},{"of":"迎春/探春/惜春","by":"丫鬟","title":"二姑娘 / 三姑娘 / 四姑娘"},{"of":"可卿","by":"宝玉（梦中）","title":"可卿姐姐"}];

// ---- 剧本/对白/dialogue.js ----
// 对白查询接口（2026-12-20 收官）：给游戏/过场/字幕用的成品对白
// 数据：剧本/nev_*.js 的台词（经 作息/index.js NEV_BY_ID、nevLines、nevEchoActive）+ 本目录 dialogue_data.js（原著/补写、情绪、说话人 id 的紧凑元数据，
//       由 work/final/build_dialogue.mjs 生成）。只读：不改任何事件数据、不写任何游戏 flag。打包进 /workspace/work/zuoxi_bundle.js（window.Zuoxi）。
//
//   dialogueOf(evOrId, state = { nev, flags }, season)  → 这一场按季节版本 + 生效的回响插句排好的成品对白
//        每句 { who, whoId, inRoster, text（去掉括号动作的字幕台词）, cue（括号里的动作/神情）, emotion, src:'原著'|'补写', ref（回目）, echo（回响插句时为下标）, raw }
//   dialogueEvents({ owner, speaker, src })               → 符合条件的 NEV id 列表（speaker 用中文名；src '补写' 只要含补写句的）
//   dialogueSpeakerLines(name)                            → 某人在全部 NEV（基础版）里的台词 [{ id, n, text, cue, emotion, src }]
//   gevSubtitle(gev, speaker, text, { day, getFlag })     → 原 GEV 台词的字幕/对白层呈现：{ who, text, changedWho, changedText, note }
//        代演（作息/standin.js：袭人第78–85天→麝月、鸳鸯出走后 GEV1002→琥珀）换说话人；DLG_GEV_OVERRIDES 里的句子按条件改称（原文一字不改）
//   DLG_TITLES / DLG_GEV_OVERRIDES / DLG_EMO_LIST          → 称谓表、改称表、情绪列表


const DLG_SRC = { Y: '原著', B: '补写', U: '补写?' };
function dlgSplitCue(t) {
  const cues = [];
  const text = String(t).replace(/（([^）]*)）/g, (_, x) => { cues.push(x); return ''; }).trim();
  return { text, cue: cues.length ? cues.join('；') : null };
}
function dlgSplitSpeaker(raw) { const m = /^(.+?)（(.+)）$/.exec(raw); return m ? [m[1], m[2]] : [raw, null]; }
function dlgLine(ev, pair, meta, k, extra) {
  const [who, note] = dlgSplitSpeaker(pair[0]);
  const c = dlgSplitCue(pair[1]);
  const whoId = (meta && meta.w[k]) || DLG_SPEAKER_ID[who] || null;
  return {
    who, whoId, inRoster: !!whoId && !DLG_OFF_ROSTER.includes(whoId), ...(note ? { whoNote: note } : {}),
    text: c.text, cue: note ? (c.cue ? note + '；' + c.cue : note) : c.cue,
    emotion: meta ? DLG_EMO_LIST[parseInt(meta.e[k], 36)] : '平',
    src: meta ? DLG_SRC[meta.s[k]] : '补写', ref: ev.ref, raw: pair[1], ...extra,
  };
}
function dialogueOf(evOrId, state = {}, season) {
  const ev = typeof evOrId === 'string' ? NEV_BY_ID[evOrId] : evOrId; if (!ev) return [];
  const M = DLG_META[ev.id] || {};
  const useSeason = season && ev.linesBySeason && ev.linesBySeason[season];
  const base = useSeason ? ev.linesBySeason[season] : ev.lines;
  const bm = useSeason ? (M.v || {})[season] : M.b;
  const act = nevEchoActive(ev, state);
  const at = e => (e.after == null || e.after > base.length ? base.length : e.after);
  const out = [];
  for (let k = 0; k <= base.length; k++) {
    if (k > 0) out.push(dlgLine(ev, base[k - 1], bm, k - 1, { n: k - 1 }));
    for (const j of act) if (at(ev.echo[j]) === k) ev.echo[j].lines.forEach((l, i) => out.push(dlgLine(ev, l, (M.x || [])[j], i, { echo: j, echoNote: ev.echo[j].note || null })));
  }
  // 与 nevLines 同序（自检：句数一致）
  if (out.length !== nevLines(ev, state, season).length) throw new Error('dialogueOf 与 nevLines 句数不一致：' + ev.id);
  return out;
}
function dialogueEvents(q = {}) {
  const out = [];
  for (const ev of Object.values(NEV_BY_ID)) {
    if (q.owner && ev.owner !== q.owner) continue;
    if (q.speaker && !ev.lines.some(l => dlgSplitSpeaker(l[0])[0] === q.speaker)) continue;
    if (q.src === '补写' && !(DLG_META[ev.id]?.b.s || '').includes('B')) continue;
    out.push(ev.id);
  }
  return out;
}
function dialogueSpeakerLines(name) {
  const out = [];
  for (const ev of Object.values(NEV_BY_ID)) {
    const M = DLG_META[ev.id];
    ev.lines.forEach((l, n) => { if (dlgSplitSpeaker(l[0])[0] === name) { const x = dlgLine(ev, l, M && M.b, n, {}); out.push({ id: ev.id, n, text: x.text, cue: x.cue, emotion: x.emotion, src: x.src }); } });
  }
  return out;
}
function gevSubtitle(gev, speaker, text, ctx = {}) {
  const G = String(gev || '').toUpperCase();
  const day = ctx.day ?? 1, getFlag = ctx.getFlag;
  const rules = standinsFor(G, day, getFlag, ctx.getStage ? { getStage: ctx.getStage } : {});
  let who = speaker, changedWho = false, out = text, changedText = false; const notes = [];
  const sw = rules.find(r => r.whoName === speaker);
  if (sw) { who = sw.byName; changedWho = true; notes.push(sw.note); }
  for (const o of DLG_GEV_OVERRIDES) {
    if (o.gev !== G || o.speaker !== speaker || o.text !== text) continue;
    if (rules.some(r => r.rule === o.whenRule)) { out = o.subtitle; changedText = true; notes.push(o.note); }
  }
  return { who, text: out, changedWho, changedText, note: notes.join(' ') || null };
}

window.Zuoxi={whereIs,dayPlan,snapshot,roster,PEOPLE,ALL,HEROINES,PLACE_CN,PLACE_IDS,HOURS_CN,ACT_CN,seasonOf,PLACE_XZ,SPOTS_3D,NEW_PLACES,SEASONS,SEASON_CN,ENDING,NEV_ALL,NEV_BY_ID,NEV_FILES,nevStandardRoute,nevStandardExcluded,nevAt,nevDays,STANDIN_RULES,standinFor,isDeferred,standinInfoOf,GEV1008_STD,recordDeferral,makeupDue,markMadeUp,RUNTIME_RULES,extraAreaClosed,standinsFor,evalEnding,matchEnding,endingKey,endingSpecErrors,endingSpecPossible,GIRL_RULES,GIRL_OF_F31,F31_OF_GIRL,GIRL_CN,ENDING_KINDS,KIND_CN,nevLines,nevEndingSlots,nevEndingOk,nevEchoActive,dialogueOf,dialogueEvents,dialogueSpeakerLines,gevSubtitle,DLG_TITLES,DLG_GEV_OVERRIDES,DLG_EMO_LIST};})();