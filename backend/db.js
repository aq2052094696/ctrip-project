/**
 * 携程旅行 三级项目 —— 数据库层
 * 姓名：樊宏宇   学号：24001010618   时间：2026-11
 * 使用 Node.js 内置 node:sqlite，零第三方依赖，真实落盘数据库
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const crypto = require('node:crypto');

const DB_PATH = path.join(__dirname, 'data.db');
const db = new DatabaseSync(DB_PATH);

// ---------- 建表（全部以 fhy_ 前缀命名） ----------
db.exec(`
CREATE TABLE IF NOT EXISTS fhy_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  phone TEXT,
  nickname TEXT,
  create_time TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fhy_destinations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  origin_price INTEGER,
  tags TEXT,
  description TEXT,
  image TEXT,
  rating REAL,
  sales INTEGER,
  days TEXT,
  create_time TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fhy_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  dest_id INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  people INTEGER DEFAULT 1,
  status TEXT DEFAULT '已下单',
  create_time TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fhy_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  dest_id INTEGER NOT NULL,
  create_time TEXT NOT NULL,
  UNIQUE(user_id, dest_id)
);
`);

// ---------- 密码加密：scrypt + 随机盐 ----------
function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return { salt: s, hash };
}
function verifyPassword(password, salt, hash) {
  const h = crypto.scryptSync(password, salt, 64).toString('hex');
  return h === hash;
}

// ---------- 种子数据 ----------
const IMG = ['sanya.png', 'lijiang.png', 'chengdu.png', 'xian.png'];
const seedDestinations = [
  ['三亚海湾亲子5日游', '三亚', '海岛', 3299, 4680, '亲子·海边·含机票', '亚龙湾的沙细得像面粉，带孩子踩水、堆沙堡，傍晚去第一市场吃一顿清补凉和海鲜，五天过得慢悠悠。全程住海边酒店，出门就是沙滩。', IMG[0], 4.9, 3280, '5天4晚'],
  ['丽江古城慢时光4日游', '丽江', '古城', 2199, 3180, '古城·雪山·自由行', '清晨的丽江古城还没有游客，石板路泛着光。四方街、五一街逛到腿软，再去玉龙雪山看蓝月谷。住在古城边的客栈，晚上能听见流水声。', IMG[1], 4.8, 2150, '4天3晚'],
  ['成都熊猫美食3日游', '成都', '都市', 1699, 2390, '美食·熊猫·高铁直达', '早上看大熊猫基地里滚滚吃竹子，中午在建设路吃串串，下午逛宽窄巷子和人民公园喝茶。成都的慢节奏，去了就不想走。', IMG[2], 4.9, 4020, '3天2晚'],
  ['西安历史人文4日游', '西安', '古城', 1999, 2790, '历史·兵马俑·跟团', '兵马俑的震撼要亲眼见到才有感觉，晚上大唐不夜城灯火通明，汉服随便拍都好看。回民街的肉夹馍和羊肉泡馍一定别错过。', IMG[3], 4.7, 2870, '4天3晚'],
  ['三亚蜈支洲岛潜水6日游', '三亚', '海岛', 4599, 6200, '潜水·海岛·高端', '蜈支洲岛的水能见度极高，潜下去能看见成片的珊瑚和热带鱼。行程还安排了环岛观光和海景下午茶，适合想认真度假的人。', IMG[0], 4.9, 980, '6天5晚'],
  ['丽江香格里拉6日游', '丽江', '山水', 3599, 4980, '雪山·徒步·小众', '从丽江一路向北到香格里拉，虎跳峡的江水轰鸣，普达措国家公园像童话。海拔高一点，风景也壮阔得多。', IMG[1], 4.8, 760, '6天5晚'],
  ['成都都江堰青城山2日游', '成都', '山水', 899, 1280, '周边·高铁·轻松', '周末两天就能走的短线。都江堰看两千年前的水利工程，青城山爬一爬道观，下山吃只正宗的青城山老腊肉。', IMG[2], 4.6, 1680, '2天1晚'],
  ['西安华山论剑2日游', '西安', '山水', 1199, 1680, '登山·刺激·周边', '华山的长空栈道是出了名的险，胆子大的一定要试试。夜爬看日出也是很多年轻人的选择，记得带件厚外套。', IMG[3], 4.7, 1340, '2天1晚'],
  ['三亚亚特兰蒂斯亲子4日游', '三亚', '海岛', 5299, 7200, '亲子·水世界·酒店', '亚特兰蒂斯的水世界和失落的空间水族馆是孩子的天堂，酒店房间直面大海，不出酒店就能玩上三天。', IMG[0], 4.9, 640, '4天3晚'],
  ['丽江束河古镇深度5日游', '丽江', '古城', 2599, 3600, '古镇·摄影·慢生活', '相比大研古城，束河安静太多。找家院子住下，白天骑车去白沙古镇，晚上围着篝火跳舞，这才是丽江该有的样子。', IMG[1], 4.8, 520, '5天4晚'],
  ['成都川菜烹饪体验3日游', '成都', '美食', 1899, 2600, '美食·体验·亲子', '跟着川菜师傅学做宫保鸡丁和麻婆豆腐，去菜市场认香料，晚上把成品端上桌。适合吃货，也适合想带点手艺回家的家庭。', IMG[2], 4.7, 430, '3天2晚'],
  ['西安大唐芙蓉园夜游3日游', '西安', '都市', 1499, 2100, '夜景·汉服·拍照', '大唐芙蓉园的夜景配上汉服，随手一拍就是大片。大唐不夜城的街头表演一直演到深夜，热闹得不像话。', IMG[3], 4.8, 1120, '3天2晚'],
  ['三亚天涯海角经典3日游', '三亚', '海岛', 2399, 3300, '经典·海边·含机票', '天涯海角、南山寺、大小洞天，三亚的经典景点一次走完。适合第一次来三亚、想把标志性景点打卡齐全的人。', IMG[0], 4.6, 1560, '3天2晚'],
  ['丽江泸沽湖环湖4日游', '丽江', '山水', 2899, 3900, '湖泊·摩梭·小众', '泸沽湖的水蓝得不真实，坐猪槽船在湖上飘着，听摩梭人讲走婚的故事。夜里银河清晰得吓人。', IMG[1], 4.9, 680, '4天3晚'],
  ['成都九寨沟双飞5日游', '成都', '山水', 3999, 5600, '九寨·瀑布·摄影', '九寨归来不看水，五花海、诺日朗瀑布的颜色像是调出来的。从成都飞过去省时，五天走完刚好。', IMG[2], 4.9, 890, '5天4晚'],
  ['西安兵马俑华清宫1日游', '西安', '古城', 599, 860, '一日游·精选·讲解', '时间紧的话，一天走完兵马俑和华清宫最划算。配有专业讲解，能听懂很多课本之外的细节。', IMG[3], 4.6, 2340, '1天'],
  ['三亚后海冲浪4日游', '三亚', '海岛', 2799, 3800, '冲浪·年轻·海边', '后海村是三亚的冲浪圣地，浪不大很适合新手。住冲浪客栈，每天下海泡两小时，几天就能站起来。', IMG[0], 4.7, 410, '4天3晚'],
  ['丽江玉龙雪山冰川4日游', '丽江', '山水', 3199, 4500, '雪山·索道·高原', '坐着索道上到冰川公园，氧气瓶一定要备。蓝月谷的水是蒂芙尼蓝，拍照根本不用修图。', IMG[1], 4.8, 720, '4天3晚'],
  ['成都峨眉山金顶3日游', '成都', '山水', 1699, 2300, '佛教名山·云海·日出', '金顶的云海和日出要看运气，看到了就值回票价。山上的猴子会抢东西吃，别手提塑料袋。', IMG[2], 4.7, 560, '3天2晚'],
  ['西安城墙骑行1日游', '西安', '都市', 299, 420, '骑行·夜景·轻松', '傍晚租辆自行车在城墙上骑一圈，十三朝古都的轮廓在脚下铺开。骑行道平整，骑完刚好去看钟鼓楼夜景。', IMG[3], 4.8, 1890, '1天'],
];

function seed() {
  const now = '2026-11-01 09:00:00';
  // 用户表：预置一个测试账号 618 / 123456
  const { salt, hash } = hashPassword('123456');
  const u = db.prepare('SELECT COUNT(*) AS n FROM fhy_users').get();
  if (u.n === 0) {
    db.prepare('INSERT INTO fhy_users (username,password_hash,salt,phone,nickname,create_time) VALUES (?,?,?,?,?,?)')
      .run('618', hash, salt, '13800000000', '宏宇', now);
  }
  // 目的地表
  const d = db.prepare('SELECT COUNT(*) AS n FROM fhy_destinations').get();
  if (d.n === 0) {
    const ins = db.prepare(`INSERT INTO fhy_destinations
      (name,city,category,price,origin_price,tags,description,image,rating,sales,days,create_time)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const row of seedDestinations) {
      ins.run(...row, now);
    }
  }
  // 订单表测试数据
  const o = db.prepare('SELECT COUNT(*) AS n FROM fhy_orders').get();
  if (o.n === 0) {
    const insO = db.prepare('INSERT INTO fhy_orders (user_id,dest_id,amount,people,status,create_time) VALUES (?,?,?,?,?,?)');
    insO.run(1, 1, 3299, 2, '已完成', now);
    insO.run(1, 3, 1699, 1, '已完成', '2026-11-05 14:20:00');
    insO.run(1, 6, 3599, 3, '待出行', '2026-11-12 10:15:00');
  }
  // 收藏表测试数据
  const f = db.prepare('SELECT COUNT(*) AS n FROM fhy_favorites').get();
  if (f.n === 0) {
    const insF = db.prepare('INSERT INTO fhy_favorites (user_id,dest_id,create_time) VALUES (?,?,?)');
    insF.run(1, 2, now);
    insF.run(1, 4, now);
  }
}

seed();

module.exports = { db, hashPassword, verifyPassword };
