/**
 * 携程旅行 三级项目 —— 全站左侧带文字导航
 * 姓名：樊宏宇   学号：24001010618   时间：2026-12
 * 说明：动态生成携程风格的完整侧栏菜单，所有页面共用，避免重复 HTML
 */
(function () {
  'use strict';

  // 携程真实侧栏菜单：图标 + 文字，与参考截图一致
  var menu = [
    { icon: 'hotel.png',  text: '酒店',      href: 'index.html' },
    { icon: 'flight.png', text: '机票',      href: 'list.html' },
    { icon: 'train.png',  text: '火车票',    href: 'list.html' },
    { icon: 'trip.png',   text: '旅游',      href: 'list.html' },
    { icon: 'ticket.png', text: '门票·活动', href: 'list.html' },
    { icon: 'bus.png',    text: '汽车·船票', href: 'list.html' },
    { icon: 'car.png',    text: '用车',      href: 'list.html' },
    { icon: 'insure.png', text: 'AI行程助手', href: 'ai.html', badge: 'NEW', iconFont: 'fhy-icon-explore' },
    { icon: 'trip.png',   text: '攻略·景点', href: 'list.html' },
    { icon: 'visa.png',   text: '旅游地图',  href: 'list.html' },
    { icon: 'cruise.png', text: '全球购',    href: 'list.html' },
    { icon: 'ticket.png', text: '礼品卡',    href: 'list.html' },
    { icon: 'insure.png', text: '携程金融',  href: 'list.html' },
    { icon: 'logo.png',   text: '企业商旅',  href: 'admin.html' },
    { icon: 'hotel.png',  text: '老友会',    href: 'profile.html' },
    { icon: 'logo.png',   text: '关于携程',  href: 'about.html' },
  ];

  function render() {
    var nav = document.querySelector('.fhy-sidenav');
    if (!nav) return;
    // 当前页高亮：首页/其他页按文件名粗略判断
    var path = location.pathname.split('/').pop() || 'index.html';
    nav.innerHTML = menu.map(function (m, i) {
      var active = (i === 0 && path === 'index.html') ||
                   (m.href === 'ai.html' && path === 'ai.html') ||
                   (m.href === 'admin.html' && path === 'admin.html');
      var badge = m.badge ? '<span class="fhy-sidenav__badge">' + m.badge + '</span>' : '';
      // 前 8 项（酒店~AI助手）为一组，后 8 项为一组，中间加分隔线
      var sep = i === 8 ? 'fhy-sidenav__sep' : '';
      return '<a href="' + m.href + '" class="' + (active ? 'is-active ' : '') + sep + '" title="' + m.text + '">' +
               '<img src="images/' + m.icon + '" alt="">' +
               '<span>' + m.text + '</span>' + badge +
             '</a>';
    }).join('');
    // 顶部汉堡按钮 + 底部展开箭头（携程风格装饰）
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
