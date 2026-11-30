/**
 * 携程旅行 三级项目 —— 公共脚本 fhy-common.js
 * 姓名：樊宏宇   学号：24001010618   时间：2026-11
 * 封装：请求、登录态、提示、底部导航渲染、轮播、tab、滚动监听、本地存储
 */
(function (w) {
  'use strict';

  // ===== 1. 统一请求封装（fetch + 统一响应 + token 自动携带 + 401 拦截） =====
  async function fhyRequest(url, options = {}) {
    const token = fhyGetToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const json = await res.json();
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
      { key: 'order', text: '订单', href: 'profile.html', icon: 'fhy-icon-order' },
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
