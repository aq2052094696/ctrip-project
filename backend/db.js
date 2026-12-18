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
  create_time TEXT NOT NULL,
  extra TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS fhy_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  dest_id INTEGER NOT NULL,
  create_time TEXT NOT NULL,
  UNIQUE(user_id, dest_id)
);
`);

// 兼容已有数据库：没有 extra 列就补上（存机票/火车票/酒店/礼品卡的行程 JSON）
try {
  var orderCols = db.prepare('PRAGMA table_info(fhy_orders)').all().map(function (c) { return c.name; });
  if (orderCols.indexOf('extra') < 0) db.exec('ALTER TABLE fhy_orders ADD COLUMN extra TEXT DEFAULT ""');
} catch (e) {}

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
  // ---- 上海 / 北京 / 广州 / 桂林（让城市筛选与搜索都有结果） ----
  ['上海外滩夜景3日游', '上海', '都市', 1899, 2680, '外滩·夜景·自由行', '晚上站在外滩看浦东三件套亮灯，白天逛武康路和豫园。住南京路附近的酒店，走路就能到江边，夜景看个够。', 'hotel-3.jpg', 4.8, 3200, '3天2晚'],
  ['上海迪士尼亲子4日游', '上海', '亲子', 3299, 4600, '迪士尼·亲子·酒店', '带孩子在迪士尼玩两天，烟花秀一定别错过。住园区附近酒店，早上能早入园少排队，大人小孩都不累。', 'hotel-5.jpg', 4.9, 2680, '4天3晚'],
  ['上海古镇朱家角2日游', '上海', '古城', 899, 1280, '古镇·休闲·周边', '朱家角是上海近郊的江南古镇，坐摇橹船穿过大石桥，吃个扎肉和粽子，周末两天刚好换个节奏。', 'hotel-2.jpg', 4.6, 980, '2天1晚'],
  ['上海苏州河城市漫步3日游', '上海', '都市', 1299, 1880, '漫步·咖啡·文艺', '沿着苏州河从四行仓库走到外白渡桥，两岸老建筑和新美术馆穿插，走累了找家河边咖啡馆坐坐。', 'hotel-6.jpg', 4.7, 1450, '3天2晚'],
  ['北京故宫长城5日游', '北京', '古城', 2699, 3800, '故宫·长城·跟团', '故宫的红墙黄瓦要亲眼看见才震撼，八达岭长城爬一段就够累。住二环内，地铁去哪儿都方便。', 'hotel-2.jpg', 4.9, 3560, '5天4晚'],
  ['北京胡同文化4日游', '北京', '古城', 1999, 2800, '胡同·美食·深度', '钻进南锣鼓巷旁边的帽儿胡同，找家四合院客栈住下。早上听鸽哨，晚上吃炸酱面，这才是老北京。', 'hotel-4.jpg', 4.7, 1720, '4天3晚'],
  ['北京环球影城亲子4日游', '北京', '亲子', 3599, 5000, '环球影城·亲子·酒店', '哈利波特园区是小朋友的最爱，环球大道晚上也热闹。住环球度假区旁边，玩累了随时回酒店休息。', 'hotel-5.jpg', 4.8, 2100, '4天3晚'],
  ['北京颐和园清华3日游', '北京', '都市', 1599, 2200, '名校·园林·研学', '颐和园的昆明湖视野开阔，旁边的清华北大适合带孩子逛逛。行程轻松，适合想兼顾游玩和研学的家庭。', 'hotel-3.jpg', 4.7, 1340, '3天2晚'],
  ['广州珠江夜游3日游', '广州', '都市', 1499, 2100, '珠江·夜游·美食', '晚上坐船游珠江看小蛮腰灯光秀，白天去陶陶居喝早茶。广州的吃是一绝，三天根本吃不完。', 'hotel-6.jpg', 4.8, 2450, '3天2晚'],
  ['广州长隆亲子4日游', '广州', '亲子', 3099, 4300, '长隆·亲子·动物园', '长隆野生动物世界可以坐小火车看动物，晚上看大马戏。孩子玩得开心，大人也不会太累。', 'hotel-5.jpg', 4.9, 1980, '4天3晚'],
  ['广州岭南文化2日游', '广州', '古城', 999, 1480, '陈家祠·骑楼·美食', '陈家祠的灰塑和三雕两刻很值得看，上下九的骑楼街适合闲逛。两天的短线，周末就能出发。', 'hotel-2.jpg', 4.6, 1120, '2天1晚'],
  ['广州白云山徒步2日游', '广州', '山水', 799, 1180, '登山·温泉·放松', '白云山不高，爬到山顶能俯瞰整个广州城。下山泡个温泉，周末两天刚好放松一下。', 'hotel-4.jpg', 4.6, 860, '2天1晚'],
  ['桂林山水甲天下5日游', '桂林', '山水', 2299, 3200, '漓江·山水·经典', '坐竹筏漂在漓江上，两岸的喀斯特山峰像水墨画。阳朔西街晚上热闹，啤酒鱼一定要尝尝。', 'hotel-4.jpg', 4.9, 2980, '5天4晚'],
  ['桂林阳朔骑行3日游', '桂林', '山水', 1399, 1980, '骑行·田园·小众', '在阳朔租辆自行车沿遇龙河骑，稻田、山峰、村落一路铺开，比坐大巴有意思多了。', 'hotel-4.jpg', 4.8, 1260, '3天2晚'],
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
  // 目的地表：按名称去重增量插入（新增城市数据也能补进已有数据库）
  const exists = db.prepare('SELECT id FROM fhy_destinations WHERE name=?');
  const ins = db.prepare(`INSERT INTO fhy_destinations
    (name,city,category,price,origin_price,tags,description,image,rating,sales,days,create_time)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  for (const row of seedDestinations) {
    if (!exists.get(row[0])) ins.run(...row, now);
  }
  // 每条线路配唯一专属图 dest-{id}.jpg：图片与线路文字严格一一对应，34 张全不同
  const updImg = db.prepare('UPDATE fhy_destinations SET image=? WHERE id=?');
  for (const row of db.prepare('SELECT id FROM fhy_destinations').all()) {
    updImg.run('dest-' + row.id + '.jpg', row.id);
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
