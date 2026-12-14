/**
 * 携程旅行 三级项目 —— 全站左侧带文字导航（携程蓝色图标）
 * 姓名：樊宏宇   学号：24001010618   时间：2026-12
 * 说明：动态生成携程风格侧栏菜单，图标用内联 SVG（蓝色实心/线性），与 ctrip.com 一致
 */
(function () {
  'use strict';

  // 携程风格的蓝色 SVG 图标（viewBox 0 0 24 24，fill=currentColor）
  var ICONS = {
    hotel: '<path d="M3 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3h3a1 1 0 0 1 1 1v12h-3v-3h-2v3H3zm4-12h2V7H7v2zm4 0h2V7h-2v2zm4 0h2V7h-2v2zM7 13h2v-2H7v2zm4 0h2v-2h-2v2zm4 0h2v-2h-2v2z"/>',
    flight: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
    train: '<path d="M12 2c-4 0-8 .5-8 4v9.5A3.5 3.5 0 0 0 7.5 19L6 20.5V22h12v-1.5L16.5 19a3.5 3.5 0 0 0 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17A1.5 1.5 0 1 1 7.5 14a1.5 1.5 0 0 1 0 3zm4.5-7H6V7h6v3zm3 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm1.5-7h-3V7h3v3z"/>',
    // 旅游：行李箱图标（带拉杆），与企业商旅的 Z 字标区分
    tour: '<path d="M9 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2H9V4zm-3 4h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zm2 3v6h8v-6H8z"/>',
    ticket: '<path d="M20 8H4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2zm0 2a2 2 0 0 0-2 2 2 2 0 0 0 2 2v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4a2 2 0 0 0 0-4v-2h16zm-9 2v2h2v-2h-2zm0 4v2h2v-2h-2z"/>',
    bus: '<path d="M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1A1.5 1.5 0 1 1 8 15.5 1.5 1.5 0 0 1 7.5 17zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12v5z"/>',
    car: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v1a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h1zm1.8-4L5.6 11h12.8l-1.2-4H6.8z"/>',
    ai: '<path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-2 9h-4v4h-2v-4H7v-2h4V7h2v3h4v2z"/>',
    guide: '<path d="M12 2L2 7l10 5 10-5-10-5zm0 7.5L5.5 6.5 12 3.5l6.5 3-6.5 3zM4 10v7c0 1.66 3.58 3 8 3s8-1.34 8-3v-7l-8 4-8-4z"/>',
    map: '<path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/>',
    shop: '<path d="M20 6h-4V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v2h20V8a2 2 0 0 0-2-2zm-6 0h-4V4h4v2zM4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8h-6v2h-4v-2H4z"/>',
    gift: '<path d="M20 6h-2.2A3 3 0 0 0 12 2.2 3 3 0 0 0 6.2 6H4a2 2 0 0 0-2 2v3h20V8a2 2 0 0 0-2-2zM12 4.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM2 13v7a2 2 0 0 0 2 2h7v-9H2zm11 9h7a2 2 0 0 0 2-2v-7h-9v9z"/>',
    finance: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-1.5a3.5 3.5 0 0 1-3-3.45V11h2v1.05a1.5 1.5 0 0 0 3 0V10a1.5 1.5 0 0 0-1.5-1.5h-1a3 3 0 0 1-3-3V4h2v1.5a1 1 0 0 0 1 1h1A3.5 3.5 0 0 1 14.5 10v3.55a3.5 3.5 0 0 1-1.5 2.85V17z"/>',
    // 企业商旅：Trip.Biz 风格 Z 字蓝方块标（与旅游行李箱区分）
    biz: '<path d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2.5 5.5h11v2h-7.2l7.2 6.9v2h-11v-2h7.1l-7.1-6.9v-2z"/>',
    old: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-1-13h2v6h-2V7zm0 8h2v2h-2v-2z"/>',
    about: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>',
  };

  var menu = [
    { key: 'hotel',   text: '酒店',       href: 'index.html' },
    { key: 'flight',  text: '机票',       href: 'service.html?type=flight' },
    { key: 'train',   text: '火车票',     href: 'service.html?type=train' },
    { key: 'tour',    text: '旅游',       href: 'list.html' },
    { key: 'ticket',  text: '门票·活动',  href: 'service.html?type=ticket' },
    { key: 'bus',     text: '汽车·船票',  href: 'service.html?type=bus' },
    { key: 'car',     text: '用车',       href: 'service.html?type=car' },
    { key: 'ai',      text: 'AI行程助手', href: 'ai.html', badge: 'NEW' },
    { key: 'guide',   text: '攻略·景点',  href: 'service.html?type=guide' },
    { key: 'map',     text: '旅游地图',   href: 'service.html?type=map' },
    { key: 'shop',    text: '全球购',     href: 'service.html?type=shop' },
    { key: 'gift',    text: '礼品卡',     href: 'service.html?type=gift' },
    { key: 'finance', text: '携程金融',   href: 'service.html?type=finance' },
    { key: 'biz',     text: '企业商旅',   href: 'service.html?type=biz' },
    { key: 'old',     text: '老友会',     href: 'service.html?type=old' },
    { key: 'about',   text: '关于携程',   href: 'service.html?type=about' },
  ];

  function render() {
    var nav = document.querySelector('.fhy-sidenav');
    if (!nav) return;
    var path = location.pathname.split('/').pop() || 'index.html';
    nav.innerHTML = menu.map(function (m, i) {
      var active = (i === 0 && path === 'index.html') ||
                   (m.href === 'ai.html' && path === 'ai.html') ||
                   (m.href === 'admin.html' && path === 'admin.html');
      var badge = m.badge ? '<span class="fhy-sidenav__badge">' + m.badge + '</span>' : '';
      var sep = i === 8 || i === 11 || i === 13 ? 'fhy-sidenav__sep' : '';
      var svg = '<svg class="fhy-sidenav__svg" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[m.key] + '</svg>';
      return '<a href="' + m.href + '" class="' + (active ? 'is-active ' : '') + sep + '" title="' + m.text + '">' +
               svg + '<span>' + m.text + '</span>' + badge +
             '</a>';
    }).join('');
    var burger = document.createElement('div');
    burger.className = 'fhy-sidenav__burger';
    burger.innerHTML = '☰';
    nav.insertBefore(burger, nav.firstChild);
    var arrow = document.createElement('div');
    arrow.className = 'fhy-sidenav__arrow';
    arrow.innerHTML = '›';
    nav.appendChild(arrow);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
