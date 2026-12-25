// NEV 事件层：汇总 剧本/ 下全部补写事件（只读引用，事件本身只在 剧本/nev_*.js 里维护）  2026-12-18
// 顺序：晴雯/袭人/茗烟 → 可卿/李纨/贾兰/元春/迎春/司棋/妙玉 → 宝钗/鸳鸯/紫鹃/莺儿/香菱/平儿/探春/惜春 → 交叉戏
import { NEV_qingwen } from '../剧本/nev_qingwen.js';
import { NEV_xiren } from '../剧本/nev_xiren.js';
import { NEV_mingyan } from '../剧本/nev_mingyan.js';
import { NEV_qinkeqing } from '../剧本/nev_qinkeqing.js';
import { NEV_liwan } from '../剧本/nev_liwan.js';
import { NEV_jialan } from '../剧本/nev_jialan.js';
import { NEV_yuanchun } from '../剧本/nev_yuanchun.js';
import { NEV_yingchun } from '../剧本/nev_yingchun.js';
import { NEV_siqi } from '../剧本/nev_siqi.js';
import { NEV_miaoyu } from '../剧本/nev_miaoyu.js';
import { NEV_baochai } from '../剧本/nev_baochai.js';
import { NEV_yuanyang } from '../剧本/nev_yuanyang.js';
import { NEV_zijuan } from '../剧本/nev_zijuan.js';
import { NEV_yinger } from '../剧本/nev_yinger.js';
import { NEV_xiangling } from '../剧本/nev_xiangling.js';
import { NEV_pinger } from '../剧本/nev_pinger.js';
import { NEV_tanchun } from '../剧本/nev_tanchun.js';
import { NEV_xichun } from '../剧本/nev_xichun.js';
import { NEV_cross } from '../剧本/nev_cross.js';

export const NEV_FILES = {
  qingwen: NEV_qingwen, xiren: NEV_xiren, mingyan: NEV_mingyan,
  qinkeqing: NEV_qinkeqing, liwan: NEV_liwan, jialan: NEV_jialan, yuanchun: NEV_yuanchun, yingchun: NEV_yingchun, siqi: NEV_siqi, miaoyu: NEV_miaoyu,
  baochai: NEV_baochai, yuanyang: NEV_yuanyang, zijuan: NEV_zijuan, yinger: NEV_yinger, xiangling: NEV_xiangling, pinger: NEV_pinger, tanchun: NEV_tanchun, xichun: NEV_xichun,
  cross: NEV_cross,
};
export const NEV_ALL = Object.values(NEV_FILES).flat();
