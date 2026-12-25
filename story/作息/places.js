// 地点表：3D 底座 SPOTS 的 20 处 id + 本作新增 2 处（miaohui 龙头寺、kaochang 试院），共 22 处，全部在大观园墙内。
// 来源：/workspace/work/dgy/src/data/people.js 的 SPOTS、src/scene/layout.js 的 PLACES 与 sites.js 的地名（只读，未改动 3D 代码）。
// 游戏 54 处地点（GAME.SCR 开头 *1–*54）逐一映射到园中某处；荣府各处已于 2026-12-18 全部搬进园中（理由写在每条 note 里）。
// 2026-12-18 起不再有“园外”这个地点：一个人不在任何场景时（未到、已故、失踪、出嫁、仅事件出现等），
// 规则给出 status:'offstage'（不在场）并把 at 定在一处园中锚点（多为其住处），查看器应把他隐藏或置灰，不当作“在那里”。

export const SPOTS_IDS = [
  'zhengmen', 'qujing', 'qinfangting', 'xiaoxiang', 'daoxiang', 'liaoting', 'hengwu', 'xingqin',
  'yihong', 'qinfangzha', 'dicui', 'qiushuang', 'ouxiang', 'nuanxiang', 'zilingzhou', 'longcui',
  'luxue', 'tubi', 'aojing', 'hongxiang',
  'miaohui', 'kaochang',   // 本作新增（3D 里还没有建筑）
];

export const PLACE_IDS = [...SPOTS_IDS];

export const PLACE_CN = {
  zhengmen: '大观园正门', qujing: '曲径通幽', qinfangting: '沁芳亭', xiaoxiang: '潇湘馆', daoxiang: '稻香村',
  liaoting: '蓼汀花溆', hengwu: '蘅芜苑', xingqin: '省亲别墅', yihong: '怡红院', qinfangzha: '沁芳闸',
  dicui: '滴翠亭', qiushuang: '秋爽斋', ouxiang: '藕香榭', nuanxiang: '暖香坞', zilingzhou: '紫菱洲',
  longcui: '栊翠庵', luxue: '芦雪庵', tubi: '凸碧山庄', aojing: '凹晶馆', hongxiang: '红香圃',
  miaohui: '龙头寺', kaochang: '试院',
};

// 平面坐标（米；x 向东，z 向南，园墙 x∈[-140,140]、z∈[-170,170]）。前 20 处抄自 3D 的 src/scene/layout.js PLACES（建筑中心）；
// SPOTS_3D 是 people.js SPOTS（人物站位点），两套都给，查看器用哪套都行。新增两处两套取同一坐标。
export const PLACE_XZ = {
  zhengmen: [0, 166], qujing: [0, 136], qinfangting: [4, 76], xiaoxiang: [-86, 110], daoxiang: [-118, 38],
  liaoting: [-62, -20], hengwu: [-92, -80], xingqin: [0, -50], yihong: [82, 94], qinfangzha: [104, -140],
  dicui: [36, 30], qiushuang: [108, 38], ouxiang: [-38, 34], nuanxiang: [-76, 46], zilingzhou: [64, 8],
  longcui: [64, -100], luxue: [-56, 6], tubi: [-30, -134], aojing: [-56, -92], hongxiang: [38, -52],
  miaohui: [112, -66], kaochang: [-46, 152],
};
export const SPOTS_3D = {
  zhengmen: [0, 158], qujing: [0, 136], qinfangting: [4, 76], xiaoxiang: [-80, 114], daoxiang: [-112, 42],
  liaoting: [-54, -2], hengwu: [-90, -72], xingqin: [0, -38], yihong: [82, 102], qinfangzha: [102, -126],
  dicui: [66, 36], qiushuang: [100, 38], ouxiang: [-41.5, 29], nuanxiang: [-74, 40], zilingzhou: [74, 10],
  longcui: [62, -90], luxue: [-54, -2], tubi: [-26, -126], aojing: [-44, -84], hongxiang: [30, -48],
  miaohui: [112, -66], kaochang: [-46, 152],
};

// 新增两处的说明（README 与报告引用）
export const NEW_PLACES = {
  miaohui: { cn: '龙头寺', xz: [112, -66],
    why: '游戏 GEV1501 晴雯：“我们府上附近的龙头寺今天晚上有庙会”；本作把寺搬进园内东侧空地（沁芳溪东岸、栊翠庵与秋爽斋之间），与佛门的栊翠庵同在园东；平日是寺，第45天晚上办庙集。原在城外玄真观的贾敬丹房也并在寺后。' },
  kaochang: { cn: '试院', xz: [-46, 152],
    why: '游戏结局（ENDGAME）宝玉“明天即将赴考”，第91天清晨出门应试；考场设在正门内西侧空地，考完即出正门，合情理。平日兼作家塾（游戏“东阳塾”，原著第9回贾氏义学离府不远），贾代儒在此授课、李纨送贾兰来上学。' },
};

// 女眷住处（审校③：长辈、男子子–寅时不得在此）。省亲别墅、怡红院、凸碧山庄、正门等不算：省亲别墅是大观楼/缀锦阁/含芳阁分院的建筑群，
// 怡红院是宝玉住处，凸碧山庄是王夫人贾政的住处，其余是公共处所。
export const GIRL_HOMES = ['xiaoxiang', 'hengwu', 'zilingzhou', 'daoxiang', 'longcui', 'hongxiang', 'qiushuang', 'ouxiang', 'nuanxiang'];

// 游戏地点 → 园中 22 处。src：★=名称直接对应；☆=3D 没有或原在荣府/府外，按功能、原著情节映射（理由在 note）
export const GAME_PLACE_MAP = {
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
export function mapGamePlace(name) {
  if (!name) return null;
  const n = String(name).replace(/（[^）]*）/g, '').trim();
  if (!n) return null;
  if (GAME_PLACE_MAP[n]) return GAME_PLACE_MAP[n].at;
  return null;
}

// 各处的常住者（用于“串门必须有主人在家”的检查；怡红院=宝玉住处、省亲别墅=贾母与客居分院、凸碧山庄=王夫人贾政、其余公共处所不强制）
export const HOME_OF = {
  xiaoxiang: 'daiyu', hengwu: 'baochai', zilingzhou: 'yingchun', daoxiang: 'liwan', longcui: 'miaoyu',
  hongxiang: 'xiangyun', qiushuang: 'tanchun', ouxiang: 'xichun', nuanxiang: 'xifeng',
};
