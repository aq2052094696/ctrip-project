/**
 * 携程旅行 三级项目 —— 公共脚本 fhy-common.js
 * 姓名：樊宏宇   学号：24001010618   时间：2026-11
 * 封装：请求、登录态、提示、底部导航渲染、轮播、tab、滚动监听、本地存储
 */
(function (w) {
  'use strict';

  // ===== 0. 本地降级：后端没启动时也能跑，保证双击 HTML 永不空白 =====
  // 优先真实后端；fetch 失败自动切本地数据，并在页面角落提示一次
  function fhyLocalMode() {
    // 不在页面上显示提示条（会遮挡导航/标题），仅在控制台提示一次
    if (w.FHY_LOCAL_WARNED) return;
    w.FHY_LOCAL_WARNED = true;
    try { console.info('[携程旅行] 后端未启动，已自动使用本地数据副本运行。'); } catch (e) {}
  }

  // 用本地数据模拟各接口响应（与后端接口一一对应）
  function fhyLocalFallback(url, options) {
    var D = w.FHY_LOCAL_DATA;
    if (!D) throw new Error('本地数据未加载');
    fhyLocalMode();
    var p = url.split('?')[0];
    var q = new URLSearchParams(url.split('?')[1] || '');
    var b = options.body || {};
    var method = options.method || 'GET';
    var token = fhyGetToken();

    // 需鉴权的接口：本地模式下也校验 token
    var authApis = ['/api/user/profile', '/api/favorites/', '/api/orders/', '/api/admin/'];
    if (authApis.some(function (x) { return p.indexOf(x) === 0; }) && !token) {
      return { code: 401, message: '未登录或登录已过期', data: null };
    }

    switch (true) {
      case p === '/api/home':
        return { code: 0, data: { banner: D.banner, hot: D.hot, recommend: D.recommend } };
      case p === '/api/categories':
        return { code: 0, data: { list: D.categories } };
      case p === '/api/destinations/list': {
        var page = parseInt(q.get('page')) || 1, size = parseInt(q.get('size')) || 8;
        var cat = q.get('category') || '', sort = q.get('sort') || 'default';
        var list = D.dests.slice();
        if (cat && cat !== '全部') list = list.filter(function (x) { return x.category === cat; });
        if (sort === 'sales') list.sort(function (a, b) { return b.sales - a.sales; });
        if (sort === 'priceAsc') list.sort(function (a, b) { return a.price - b.price; });
        if (sort === 'priceDesc') list.sort(function (a, b) { return b.price - a.price; });
        return { code: 0, data: { list: list.slice((page - 1) * size, page * size), total: list.length, page: page, size: size } };
      }
      case p === '/api/destinations/detail': {
        var id = parseInt(q.get('id'));
        var item = D.dests.find(function (x) { return x.id === id; });
        if (!item) return { code: 404, message: '未找到该目的地', data: null };
        var related = D.dests.filter(function (x) { return x.category === item.category && x.id !== id; }).slice(0, 4);
        return { code: 0, data: { item: item, related: related } };
      }
      case p === '/api/destinations/search': {
        var kw = (q.get('kw') || '').trim();
        var r = kw ? D.dests.filter(function (x) {
          return (x.name + x.city + x.tags + x.description).indexOf(kw) >= 0;
        }) : [];
        return { code: 0, data: { list: r, total: r.length, kw: kw } };
      }
      case p === '/api/user/login': {
        if (b.username === '618' && b.password === '123456') {
          return { code: 0, data: { token: 'local-token-' + Date.now(), user: { id: 1, username: '618', nickname: '宏宇' } } };
        }
        return { code: 400, message: '用户名或密码错误', data: null };
      }
      case p === '/api/user/register':
        return { code: 0, data: { id: 2, username: b.username } };
      case p === '/api/user/profile':
        return { code: 0, data: { user: { id: 1, username: '618', nickname: '宏宇' }, orderCount: D.orders.length, favCount: 2 } };
      case p === '/api/public/orders':
      case p === '/api/orders/list': {
        // 合并降级期间新下的订单（存 localStorage），让订单页能看到
        var extra = [];
        try { extra = JSON.parse(localStorage.getItem('fhy_local_orders') || '[]'); } catch (e) {}
        var merged = extra.concat(D.orders || []);
        return { code: 0, data: { list: merged, total: merged.length } };
      }
      case p === '/api/favorites/list': {
        // 收藏以 localStorage 为准，真正反映用户的收藏操作
        var favIds = [];
        try { favIds = JSON.parse(localStorage.getItem('fhy_favs') || '[]'); } catch (e) {}
        var favList = favIds.map(function (id) {
          return D.dests.find(function (x) { return x.id === Number(id); });
        }).filter(Boolean);
        return { code: 0, data: { list: favList, total: favList.length } };
      }
      case p === '/api/favorites/add':
      case p === '/api/favorites/del': {
        var fid = Number(b.destId);
        var cur = [];
        try { cur = JSON.parse(localStorage.getItem('fhy_favs') || '[]'); } catch (e) {}
        if (p === '/api/favorites/add') {
          if (cur.indexOf(fid) < 0) cur.push(fid);
        } else {
          cur = cur.filter(function (x) { return Number(x) !== fid; });
        }
        localStorage.setItem('fhy_favs', JSON.stringify(cur));
        return { code: 0, data: { destId: fid } };
      }
      case p === '/api/orders/add': {
        // 后端没启动时也能下单：存到 localStorage，订单页可见
        var id = Date.now();
        var extra = [];
        try { extra = JSON.parse(localStorage.getItem('fhy_local_orders') || '[]'); } catch (e) {}
        extra.unshift({ id: id, dest_id: b.destId || 1, amount: b.amount || 0,
          people: b.people || 1, status: '待出行', create_time: new Date().toLocaleString('zh-CN'),
          extra: b.extra || '', _local: true });
        localStorage.setItem('fhy_local_orders', JSON.stringify(extra));
        return { code: 0, data: { id: id } };
      }
      case p === '/api/ai/plan': {
        var c = b.city || '三亚';
        var arr = D.dests.filter(function (x) { return x.city === c; }).slice(0, parseInt(b.days) || 3);
        var lines = arr.map(function (s, i) { return '第' + (i + 1) + '天：' + s.name + '。' + (s.description || ''); });
        return { code: 0, data: { text: '为你规划' + c + '行程：\n' + lines.join('\n'), source: 'local-engine' } };
      }
      case p === '/api/admin/stat/overview': {
        var byCat = D.categories.filter(function (x) { return x.name !== '全部'; }).map(function (x) { return { name: x.name, value: x.count }; });
        var top = D.dests.slice().sort(function (a, b) { return b.sales - a.sales; }).slice(0, 6).map(function (x) { return { name: x.name, value: x.sales }; });
        return { code: 0, data: { totalDest: D.dests.length, totalOrders: D.orders.length, totalUsers: 1,
          revenue: D.orders.reduce(function (s, x) { return s + x.amount; }, 0), byCategory: byCat, topSales: top } };
      }
      case p.indexOf('/api/admin/destinations') === 0:
        if (method === 'GET') return { code: 0, data: { list: D.dests.slice(0, 6), total: D.dests.length, page: 1, size: 6 } };
        return { code: 0, data: {} };
      case p.indexOf('/api/admin/users') === 0:
        return { code: 0, data: { list: [{ id: 1, username: '618', nickname: '宏宇', phone: '13800000000', create_time: '2026-11-01' }], total: 1, page: 1, size: 6 } };
      case p.indexOf('/api/admin/orders') === 0:
        return { code: 0, data: { list: D.orders, total: D.orders.length, page: 1, size: 6 } };
      default:
        return { code: 0, data: {} };
    }
  }

  // ===== 1. 统一请求封装（fetch + 统一响应 + token 自动携带 + 401 拦截 + 本地降级） =====
  async function fhyRequest(url, options = {}) {
    const token = fhyGetToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    let json;
    // 双击打开（file://）时把相对接口地址指向本机后端：后端开着 → 真实大模型；
    // 没开 → fetch 失败自动降级到本地副本，功能始终可运行。
    // 注意：fetch 目标必须是 http 绝对地址，否则 file:// 下会被解析成 file:///D:/api/... 触发 CORS。
    const reqUrl = location.protocol === 'file:' ? 'http://localhost:3000' + url : url;
    try {
      const res = await fetch(reqUrl, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
      json = await res.json();
    } catch (e) {
      // 后端没启动 / 跨域被拦 → 降级到本地数据，页面照常显示
      json = fhyLocalFallback(url, options);
    }
    if (json.code === 401) {           // 统一鉴权拦截
      fhyRemoveToken();
      if (!location.pathname.endsWith('login.html')) {
        fhyToast('请先登录');
        setTimeout(() => location.href = 'login.html', 800);
      }
      throw new Error(json.message || '未登录');
    }
    if (json.code !== 0) throw new Error(json.message || '请求失败');
    return json.data;
  }

  // ===== 2. 登录态管理（localStorage 保持登录状态） =====
  function fhyGetToken() { return localStorage.getItem('fhy_token'); }
  function fhySetToken(t, user) {
    localStorage.setItem('fhy_token', t);
    if (user) localStorage.setItem('fhy_user', JSON.stringify(user));
  }
  function fhyRemoveToken() { localStorage.removeItem('fhy_token'); localStorage.removeItem('fhy_user'); }
  function fhyGetUser() { try { return JSON.parse(localStorage.getItem('fhy_user') || 'null'); } catch { return null; } }
  function fhyIsLogin() { return !!fhyGetToken(); }

  // ===== 3. Toast 轻提示 =====
  let toastTimer;
  function fhyToast(msg, ms = 1400) {
    let el = document.querySelector('.fhy-toast');
    if (!el) { el = document.createElement('div'); el.className = 'fhy-toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), ms);
  }

  // ===== 4. 底部导航渲染（4 项，当前页高亮） =====
  function fhyRenderTabbar(active) {
    const items = [
      { key: 'home', text: '首页', href: 'index.html', icon: 'fhy-icon-home' },
      { key: 'explore', text: '旅图', href: 'list.html', icon: 'fhy-icon-explore' },
      { key: 'order', text: '订单', href: 'orders.html', icon: 'fhy-icon-order' },
      { key: 'mine', text: '我的', href: 'profile.html', icon: 'fhy-icon-mine' },
    ];
    const nav = document.createElement('nav');
    nav.className = 'fhy-tabbar';
    nav.innerHTML = items.map(i =>
      `<a class="fhy-tabbar__item ${i.key === active ? 'is-active' : ''}" href="${i.href}">
         <i class="fhy-icon ${i.icon}"></i><span class="fhy-tabbar__text">${i.text}</span>
       </a>`).join('');
    document.body.appendChild(nav);
  }

  // ===== 5. 轮播图（自动播放 + 指示点点击，定时器触发） =====
  function fhyInitBanner(root) {
    if (!root) return;
    const items = root.querySelectorAll('.fhy-banner__item');
    const dots = root.querySelectorAll('.fhy-banner__dot');
    if (!items.length) return;
    let cur = 0, timer;
    function show(i) {
      cur = (i + items.length) % items.length;
      items.forEach((el, n) => el.classList.toggle('is-active', n === cur));
      dots.forEach((el, n) => el.classList.toggle('is-active', n === cur));
    }
    function play() { timer = setInterval(() => show(cur + 1), 3000); }
    function stop() { clearInterval(timer); }
    dots.forEach((d, n) => d.addEventListener('click', () => { show(n); stop(); play(); }));
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    show(0); play();
  }

  // ===== 6. tab 选项卡（点击切换 + URL 参数同步） =====
  function fhyInitTabs(root, onChange) {
    if (!root) return;
    const tabs = root.querySelectorAll('.fhy-tabs__item');
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.remove('is-active'));
      t.classList.add('is-active');
      onChange && onChange(t.dataset.value);
    }));
  }

  // ===== 7. 滚动监听（吸顶 + 返回顶部按钮） =====
  function fhyInitScrollTop() {
    let btn = document.createElement('button');
    btn.innerHTML = '↑';
    btn.style.cssText = 'position:fixed;right:calc(50% - 210px);bottom:72px;width:38px;height:38px;' +
      'border:0;border-radius:50%;background:#0086f6;color:#fff;font-size:18px;box-shadow:0 2px 10px rgba(0,0,0,.2);' +
      'opacity:0;transition:opacity .3s;z-index:18;display:none;';
    document.body.appendChild(btn);
    w.addEventListener('scroll', () => {
      const show = w.scrollY > 240;
      btn.style.opacity = show ? '1' : '0';
      btn.style.display = show ? 'block' : 'none';
    });
    btn.addEventListener('click', () => w.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ===== 8. 本地存储：搜索历史 =====
  function fhySaveHistory(kw) {
    if (!kw) return;
    let arr = JSON.parse(localStorage.getItem('fhy_history') || '[]');
    arr = [kw, ...arr.filter(x => x !== kw)].slice(0, 8);
    localStorage.setItem('fhy_history', JSON.stringify(arr));
  }
  function fhyGetHistory() { return JSON.parse(localStorage.getItem('fhy_history') || '[]'); }

  // ===== 9. 表单校验（正则） =====
  const fhyRules = {
    username: /^[a-zA-Z0-9_]{3,16}$/,
    password: /^.{6,20}$/,
    phone: /^1[3-9]\d{9}$/,
  };
  function fhyValidate(input, rule) {
    const ok = fhyRules[rule] ? fhyRules[rule].test(input.value.trim()) : !!input.value.trim();
    input.classList.toggle('is-error', !ok);
    const err = input.parentElement.querySelector('.fhy-form__err');
    if (err) err.textContent = ok ? '' : {
      username: '用户名需为 3-16 位字母、数字或下划线',
      password: '密码长度需为 6-20 位',
      phone: '请输入正确的手机号',
    }[rule] || '该项不能为空';
    return ok;
  }

  // ===== 10. 图片地址拼装 =====
  function fhyImg(name) { return 'images/' + (name || 'sanya.png'); }

  // 导出到全局
  Object.assign(w, {
    fhyRequest, fhyGetToken, fhySetToken, fhyRemoveToken, fhyGetUser, fhyIsLogin,
    fhyToast, fhyRenderTabbar, fhyInitBanner, fhyInitTabs, fhyInitScrollTop,
    fhySaveHistory, fhyGetHistory, fhyValidate, fhyImg,
  });
})(window);
