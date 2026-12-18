/**
 * 携程旅行 三级项目 —— 后端服务入口
 * 姓名：樊宏宇   学号：24001010618   时间：2026-11
 * 技术：Node.js 内置 http + node:sqlite + crypto，零第三方依赖
 * 启动：node server.js   默认 http://localhost:3000
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { db, hashPassword, verifyPassword } = require('./db');

// 加载 .env（Node 22 内置，零第三方依赖）：大模型密钥只在服务端，不暴露前端
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(path.join(__dirname, '.env'));
  } else {
    const envText = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    envText.split(/\r?\n/).forEach(function (line) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    });
  }
} catch (e) { /* 没有 .env 时走本地规则引擎兜底 */ }

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'fhy_ctrip_2026_secret';
const ROOT = path.join(__dirname, '..');

// ============ 通用工具 ============
function send(res, code, data, message = 'ok', status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify({ code, message, data }));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let buf = '';
    req.on('data', (c) => (buf += c));
    req.on('end', () => {
      try { resolve(buf ? JSON.parse(buf) : {}); } catch { resolve({}); }
    });
  });
}

// 极简 JWT：base64url(header).base64url(payload).hmac-sha256
function b64url(str) {
  return Buffer.from(str).toString('base64url');
}
function signToken(user) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({
    id: user.id, username: user.username, nickname: user.nickname,
    exp: Date.now() + 7 * 24 * 3600 * 1000,
  }));
  const sig = crypto.createHmac('sha256', SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}
function verifyToken(token) {
  if (!token) return null;
  try {
    const [h, p, s] = token.split('.');
    const expect = crypto.createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url');
    if (s !== expect) return null;
    const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}
function getToken(req) {
  const auth = req.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7) : null;
}
function needAuth(req, res) {
  const user = verifyToken(getToken(req));
  if (!user) { send(res, 401, null, '未登录或登录已过期', 401); return null; }
  return user;
}

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

// ============ 静态文件 ============
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8',
  '.mp4': 'video/mp4', '.pdf': 'application/pdf',
};
function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  // 防目录穿越
  const filePath = path.normalize(path.join(ROOT, rel));
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404 Not Found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}

// ============ 路由 ============
async function handleApi(req, res, url) {
  const p = url.pathname;
  const q = url.searchParams;
  const method = req.method;

  // ---------- 前台：目的地列表（分页 + 分类筛选 + 排序） ----------
  if (p === '/api/destinations/list' && method === 'GET') {
    const page = Math.max(1, parseInt(q.get('page')) || 1);
    const size = Math.min(20, parseInt(q.get('size')) || 8);
    const category = q.get('category') || '';
    const sort = q.get('sort') || 'default';
    let where = 'WHERE 1=1';
    const args = [];
    if (category && category !== '全部') { where += ' AND category=?'; args.push(category); }
    let order = 'ORDER BY id ASC';
    if (sort === 'priceAsc') order = 'ORDER BY price ASC';
    if (sort === 'priceDesc') order = 'ORDER BY price DESC';
    if (sort === 'sales') order = 'ORDER BY sales DESC';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM fhy_destinations ${where}`).get(...args).n;
    const list = db.prepare(`SELECT * FROM fhy_destinations ${where} ${order} LIMIT ? OFFSET ?`)
      .all(...args, size, (page - 1) * size);
    return send(res, 0, { list, total, page, size });
  }

  // ---------- 前台：详情（按 id） ----------
  if (p === '/api/destinations/detail' && method === 'GET') {
    const id = parseInt(q.get('id'));
    const item = db.prepare('SELECT * FROM fhy_destinations WHERE id=?').get(id);
    if (!item) return send(res, 404, null, '未找到该目的地', 404);
    const related = db.prepare('SELECT id,name,city,price,image,rating FROM fhy_destinations WHERE category=? AND id<>? LIMIT 4')
      .all(item.category, id);
    return send(res, 0, { item, related });
  }

  // ---------- 前台：搜索 ----------
  if (p === '/api/destinations/search' && method === 'GET') {
    const kw = (q.get('kw') || '').trim();
    if (!kw) return send(res, 0, { list: [], total: 0 });
    const list = db.prepare(`SELECT * FROM fhy_destinations
      WHERE name LIKE ? OR city LIKE ? OR tags LIKE ? OR description LIKE ? ORDER BY sales DESC`)
      .all(`%${kw}%`, `%${kw}%`, `%${kw}%`, `%${kw}%`);
    return send(res, 0, { list, total: list.length, kw });
  }

  // ---------- 前台：公开订单列表（订单页无需登录即可查看） ----------
  if (p === '/api/public/orders' && method === 'GET') {
    const list = db.prepare(`SELECT o.*, d.name AS dest_name, d.image AS dest_image, d.city
      FROM fhy_orders o LEFT JOIN fhy_destinations d ON d.id=o.dest_id ORDER BY o.id DESC`).all();
    return send(res, 0, { list, total: list.length });
  }

  // ---------- 前台：分类导航 ----------
  if (p === '/api/categories' && method === 'GET') {
    const rows = db.prepare('SELECT category AS name, COUNT(*) AS count FROM fhy_destinations GROUP BY category').all();
    return send(res, 0, { list: [{ name: '全部', count: rows.reduce((s, r) => s + r.count, 0) }, ...rows] });
  }

  // ---------- 前台：首页聚合数据 ----------
  if (p === '/api/home' && method === 'GET') {
    const banner = db.prepare('SELECT * FROM fhy_destinations ORDER BY sales DESC LIMIT 4').all();
    const hot = db.prepare('SELECT * FROM fhy_destinations ORDER BY sales DESC LIMIT 8').all();
    const recommend = db.prepare('SELECT * FROM fhy_destinations WHERE rating>=4.8 ORDER BY rating DESC, sales DESC LIMIT 6').all();
    return send(res, 0, { banner, hot, recommend });
  }

  // ---------- 用户：注册 ----------
  if (p === '/api/user/register' && method === 'POST') {
    const { username, password, phone, nickname } = await parseBody(req);
    if (!username || !password) return send(res, 400, null, '用户名和密码不能为空', 400);
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) return send(res, 400, null, '用户名需为3-16位字母数字下划线', 400);
    if (password.length < 6) return send(res, 400, null, '密码至少6位', 400);
    const exists = db.prepare('SELECT id FROM fhy_users WHERE username=?').get(username);
    if (exists) return send(res, 400, null, '该用户名已被注册', 400);
    const { salt, hash } = hashPassword(password);
    const info = db.prepare('INSERT INTO fhy_users (username,password_hash,salt,phone,nickname,create_time) VALUES (?,?,?,?,?,?)')
      .run(username, hash, salt, phone || '', nickname || username, now());
    return send(res, 0, { id: Number(info.lastInsertRowid), username });
  }

  // ---------- 用户：登录（返回 token） ----------
  if (p === '/api/user/login' && method === 'POST') {
    const { username, password } = await parseBody(req);
    const user = db.prepare('SELECT * FROM fhy_users WHERE username=?').get(username);
    if (!user || !verifyPassword(password || '', user.salt, user.password_hash)) {
      return send(res, 400, null, '用户名或密码错误', 400);
    }
    const token = signToken(user);
    return send(res, 0, { token, user: { id: user.id, username: user.username, nickname: user.nickname } });
  }

  // ---------- 用户：个人资料（鉴权） ----------
  if (p === '/api/user/profile' && method === 'GET') {
    const auth = needAuth(req, res); if (!auth) return;
    const user = db.prepare('SELECT id,username,nickname,phone,create_time FROM fhy_users WHERE id=?').get(auth.id);
    const orderCount = db.prepare('SELECT COUNT(*) AS n FROM fhy_orders WHERE user_id=?').get(auth.id).n;
    const favCount = db.prepare('SELECT COUNT(*) AS n FROM fhy_favorites WHERE user_id=?').get(auth.id).n;
    return send(res, 0, { user, orderCount, favCount });
  }

  // ---------- 收藏：列表 / 增加 / 删除（鉴权） ----------
  if (p === '/api/favorites/list' && method === 'GET') {
    const auth = needAuth(req, res); if (!auth) return;
    const list = db.prepare(`SELECT d.* FROM fhy_favorites f JOIN fhy_destinations d ON d.id=f.dest_id
      WHERE f.user_id=? ORDER BY f.create_time DESC`).all(auth.id);
    return send(res, 0, { list, total: list.length });
  }
  if (p === '/api/favorites/add' && method === 'POST') {
    const auth = needAuth(req, res); if (!auth) return;
    const { destId } = await parseBody(req);
    db.prepare('INSERT OR IGNORE INTO fhy_favorites (user_id,dest_id,create_time) VALUES (?,?,?)')
      .run(auth.id, destId, now());
    return send(res, 0, { destId });
  }
  if (p === '/api/favorites/del' && method === 'DELETE') {
    const auth = needAuth(req, res); if (!auth) return;
    const { destId } = await parseBody(req);
    db.prepare('DELETE FROM fhy_favorites WHERE user_id=? AND dest_id=?').run(auth.id, destId);
    return send(res, 0, { destId });
  }

  // ---------- 订单：下单 / 我的订单（鉴权） ----------
  if (p === '/api/orders/add' && method === 'POST') {
    const auth = needAuth(req, res); if (!auth) return;
    var { destId, amount, people, extra } = await parseBody(req);
    // extra 允许传对象或字符串，统一转字符串再入库
    if (extra && typeof extra === 'object') extra = JSON.stringify(extra);
    const info = db.prepare('INSERT INTO fhy_orders (user_id,dest_id,amount,people,status,create_time,extra) VALUES (?,?,?,?,?,?,?)')
      .run(auth.id, destId, amount, people || 1, '待出行', now(), extra || '');
    return send(res, 0, { id: Number(info.lastInsertRowid) });
  }
  if (p === '/api/orders/list' && method === 'GET') {
    const auth = needAuth(req, res); if (!auth) return;
    const list = db.prepare(`SELECT o.*, d.name AS dest_name, d.image AS dest_image, d.city
      FROM fhy_orders o JOIN fhy_destinations d ON d.id=o.dest_id
      WHERE o.user_id=? ORDER BY o.create_time DESC`).all(auth.id);
    return send(res, 0, { list, total: list.length });
  }

  // ---------- LLM：AI 行程顾问（复用四级项目方式：SiliconFlow + DeepSeek，密钥仅在服务端） ----------
  if (p === '/api/ai/plan' && method === 'POST') {
    const { city, days, budget, style } = await parseBody(req);
    const apiKey = process.env.SILICONFLOW_API_KEY || '';
    const model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
    if (apiKey) {
      try {
        // 从真实数据库取该城市的线路作为上下文，让大模型推荐有据可依
        const fhyCtxSpots = db.prepare('SELECT name,price,rating,tags,category FROM fhy_destinations WHERE city=? ORDER BY sales DESC LIMIT 6')
          .all(city || '三亚');
        const fhyContext = fhyCtxSpots.length
          ? '可推荐的真实线路：' + fhyCtxSpots.map(s => `${s.name}（¥${s.price}，评分${s.rating}，${s.tags}）`).join('；')
          : '该城市暂无线路数据，请给通用建议。';
        const systemText = '你是携程旅行的 AI 行程助手「小程」，语气亲切专业。'
          + '请根据用户的城市、天数、预算和偏好，给出逐日行程安排、美食建议和注意事项，控制在 300 字以内。'
          + '参考下面的真实线路数据（不要编造不存在的线路名）：' + fhyContext;
        const userText = `请规划${city || '三亚'}${days || 3}天行程，预算约${budget || 3000}元，偏好${style || '休闲'}。`;
        const payload = { model, messages: [
          { role: 'system', content: systemText }, { role: 'user', content: userText },
        ] };

        // ★ 控制台打印发送给大模型的数据（与四级项目一致，便于验收截图）
        console.log('\n========== [FHY AI] 发送给大模型的数据 ==========');
        console.log(JSON.stringify(payload, null, 2));
        console.log('=================================================');

        const r = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
          body: JSON.stringify(payload),
        });
        const raw = await r.text();
        let j; try { j = JSON.parse(raw); } catch (e) { j = { raw }; }

        // ★ 控制台打印从大模型接收到的数据
        console.log('\n========== [FHY AI] 从大模型接收到的数据 ==========');
        console.log('HTTP 状态码：' + r.status);
        console.log(JSON.stringify(j, null, 2));
        console.log('===================================================\n');

        const text = j.choices?.[0]?.message?.content || '';
        if (r.ok && text) return send(res, 0, { text, source: 'llm', model: j.model || model, usage: j.usage || {} });
      } catch (e) { console.error('[FHY AI] 调用失败，回退本地引擎：', e.message); }
    }
    // 无密钥或调用失败：本地规则引擎基于真实目的地数据生成方案（功能仍真实可运行）
    const c = city || '三亚';
    const spots = db.prepare('SELECT name,price,tags,description,image,rating FROM fhy_destinations WHERE city=? ORDER BY sales DESC LIMIT ?')
      .all(c, Math.max(2, Math.min(4, parseInt(days) || 3)));
    const pool = spots.length ? spots : db.prepare('SELECT name,price,tags,description,image,rating FROM fhy_destinations ORDER BY sales DESC LIMIT 3').all();
    const dayNames = ['第一天', '第二天', '第三天', '第四天', '第五天'];
    const styleTip = { 休闲: '睡到自然醒，慢慢逛', 美食: '重点安排当地特色餐馆', 亲子: '选择轻松、适合孩子的项目', 摄影: '早晚光线好时出片', 冒险: '安排徒步或户外活动' }[style] || '轻松安排';
    const lines = pool.map((s, i) => `${dayNames[i] || `第${i + 1}天`}：${s.name}。${s.description || s.tags || ''}（参考价 ¥${s.price}，评分 ${s.rating}）`);
    const text = `为你规划${c}${days || 3}天行程（预算约¥${budget || 3000}，偏好${style || '休闲'}）：\n` +
      lines.join('\n') + `\n\n小贴士：${styleTip || '轻松安排'}；出行前记得查看天气并提前订票。`;
    return send(res, 0, { text, source: 'local-engine', spots: pool });
  }

  // ---------- 后台：仪表盘统计（鉴权，真实数据驱动） ----------
  if (p === '/api/admin/stat/overview' && method === 'GET') {
    if (!needAuth(req, res)) return;
    const totalDest = db.prepare('SELECT COUNT(*) AS n FROM fhy_destinations').get().n;
    const totalOrders = db.prepare('SELECT COUNT(*) AS n FROM fhy_orders').get().n;
    const totalUsers = db.prepare('SELECT COUNT(*) AS n FROM fhy_users').get().n;
    const revenue = db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM fhy_orders').get().n;
    const byCategory = db.prepare('SELECT category AS name, COUNT(*) AS value FROM fhy_destinations GROUP BY category').all();
    const topSales = db.prepare('SELECT name, sales AS value FROM fhy_destinations ORDER BY sales DESC LIMIT 6').all();
    return send(res, 0, { totalDest, totalOrders, totalUsers, revenue, byCategory, topSales });
  }

  // ---------- 后台：目的地 CRUD（鉴权） ----------
  if (p === '/api/admin/destinations' && method === 'GET') {
    if (!needAuth(req, res)) return;
    const page = Math.max(1, parseInt(q.get('page')) || 1);
    const size = Math.min(20, parseInt(q.get('size')) || 8);
    const kw = (q.get('kw') || '').trim();
    let where = 'WHERE 1=1'; const args = [];
    if (kw) { where += ' AND (name LIKE ? OR city LIKE ?)'; args.push(`%${kw}%`, `%${kw}%`); }
    const total = db.prepare(`SELECT COUNT(*) AS n FROM fhy_destinations ${where}`).get(...args).n;
    const list = db.prepare(`SELECT * FROM fhy_destinations ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...args, size, (page - 1) * size);
    return send(res, 0, { list, total, page, size });
  }
  if (p === '/api/admin/destinations' && method === 'POST') {
    if (!needAuth(req, res)) return;
    const b = await parseBody(req);
    db.prepare(`INSERT INTO fhy_destinations
      (name,city,category,price,origin_price,tags,description,image,rating,sales,days,create_time)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(b.name, b.city, b.category, Number(b.price) || 0, Number(b.origin_price) || 0,
        b.tags || '', b.description || '', b.image || 'sanya.png', Number(b.rating) || 4.5,
        Number(b.sales) || 0, b.days || '3天2晚', now());
    return send(res, 0, {}, '新增成功');
  }
  if (p.startsWith('/api/admin/destinations/') && method === 'PUT') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    const b = await parseBody(req);
    db.prepare(`UPDATE fhy_destinations SET name=?,city=?,category=?,price=?,origin_price=?,tags=?,description=?,image=?,rating=?,sales=?,days=? WHERE id=?`)
      .run(b.name, b.city, b.category, Number(b.price) || 0, Number(b.origin_price) || 0,
        b.tags || '', b.description || '', b.image || 'sanya.png', Number(b.rating) || 4.5,
        Number(b.sales) || 0, b.days || '3天2晚', id);
    return send(res, 0, {}, '修改成功');
  }
  if (p.startsWith('/api/admin/destinations/') && method === 'DELETE') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    db.prepare('DELETE FROM fhy_destinations WHERE id=?').run(id);
    return send(res, 0, {}, '删除成功');
  }

  // ---------- 后台：用户管理（鉴权） ----------
  if (p === '/api/admin/users' && method === 'GET') {
    if (!needAuth(req, res)) return;
    const page = Math.max(1, parseInt(q.get('page')) || 1);
    const size = 10;
    const kw = (q.get('kw') || '').trim();
    let where = 'WHERE 1=1'; const args = [];
    if (kw) { where += ' AND username LIKE ?'; args.push(`%${kw}%`); }
    const total = db.prepare(`SELECT COUNT(*) AS n FROM fhy_users ${where}`).get(...args).n;
    const list = db.prepare(`SELECT id,username,nickname,phone,create_time FROM fhy_users ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...args, size, (page - 1) * size);
    return send(res, 0, { list, total, page, size });
  }
  if (p.startsWith('/api/admin/users/') && method === 'PUT') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    const b = await parseBody(req);
    db.prepare('UPDATE fhy_users SET nickname=?,phone=? WHERE id=?').run(b.nickname, b.phone, id);
    return send(res, 0, {}, '修改成功');
  }
  if (p.startsWith('/api/admin/users/') && method === 'DELETE') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    if (id === 1) return send(res, 400, null, '不能删除测试主账号', 400);
    db.prepare('DELETE FROM fhy_users WHERE id=?').run(id);
    return send(res, 0, {}, '删除成功');
  }

  // ---------- 后台：订单管理（鉴权） ----------
  if (p === '/api/admin/orders' && method === 'GET') {
    if (!needAuth(req, res)) return;
    const page = Math.max(1, parseInt(q.get('page')) || 1);
    const size = Math.min(20, parseInt(q.get('size')) || 8);
    const kw = (q.get('kw') || '').trim();
    let where = 'WHERE 1=1'; const args = [];
    if (kw) { where += ' AND d.name LIKE ?'; args.push(`%${kw}%`); }
    const total = db.prepare(`SELECT COUNT(*) AS n FROM fhy_orders o JOIN fhy_destinations d ON d.id=o.dest_id ${where}`).get(...args).n;
    const list = db.prepare(`SELECT o.*, d.name AS dest_name, u.username FROM fhy_orders o
      JOIN fhy_destinations d ON d.id=o.dest_id JOIN fhy_users u ON u.id=o.user_id
      ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
    return send(res, 0, { list, total, page, size });
  }
  if (p.startsWith('/api/admin/orders/') && method === 'PUT') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    const b = await parseBody(req);
    db.prepare('UPDATE fhy_orders SET status=? WHERE id=?').run(b.status, id);
    return send(res, 0, {}, '状态更新成功');
  }
  if (p.startsWith('/api/admin/orders/') && method === 'DELETE') {
    if (!needAuth(req, res)) return;
    const id = parseInt(p.split('/').pop());
    db.prepare('DELETE FROM fhy_orders WHERE id=?').run(id);
    return send(res, 0, {}, '删除成功');
  }

  return send(res, 404, null, '接口不存在', 404);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      });
      return res.end();
    }
    try { await handleApi(req, res, url); }
    catch (e) { console.error(e); send(res, 500, null, '服务器内部错误：' + e.message, 500); }
  } else {
    serveStatic(req, res, url.pathname);
  }
});

server.listen(PORT, () => {
  console.log(`携程旅行项目后端已启动：http://localhost:${PORT}`);
  console.log(`接口前缀：/api/   静态资源根目录：${ROOT}`);
});
