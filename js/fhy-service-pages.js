/**
 * 携程旅行 三级项目 —— 14 个服务页模板（仿 ctrip.com 原图）
 * 姓名：樊宏宇   学号：24001010618   时间：2026-12
 * 每个 type 返回一段完整 HTML，由 service.html 渲染
 */
(function (w) {
  'use strict';

  // 通用页脚（各服务页共用）
  function footer() {
    return `<div class="svc-footer">
      <div class="svc-footer__cols">
        <div><h4>旅游资讯</h4><a>酒店索引</a><a>攻略索引</a><a>机票索引</a><a>网站导航</a><a>旅游索引</a><a>邮件索引</a></div>
        <div><h4>加盟合作</h4><a>分销联盟</a><a>友情链接</a><a>企业礼品卡采购</a><a>保险代理</a><a>代理合作</a><a>酒店加盟</a></div>
        <div><h4>关于携程</h4><a>关于携程</a><a>携程热点</a><a>联系我们</a><a>诚聘英才</a><a>用户协议</a><a>隐私政策</a><a>营业执照</a><a>知识产权</a></div>
        <div class="svc-footer__contact"><h4>服务热线</h4><p>境内：95010</p><p>400-830-6666</p><p>中国香港：+852-3008-3255</p><p>中国台湾：+886-21-3466-4888</p><p>中国澳门：+853-21-3466-4888</p></div>
      </div>
      <p class="svc-footer__copy">Copyright©1999-2026, ctrip.com. All rights reserved.　姓名：樊宏宇　学号：24001010618　《高级网页设计I》三级项目</p>
    </div>`;
  }

  // 通用二维码块（CSS 绘制伪二维码，纯装饰）
  function qrcode(label) {
    return `<div class="svc-qr"><div class="svc-qr__box"><canvas width="88" height="88" data-qr></canvas></div><span>${label}</span></div>`;
  }

  var P = {};

  // ============ 机票 ============
  P.flight = function () {
    return `
    <div class="svc-flight">
      <div class="svc-flight__tabs"><a class="is-active">国内、国际/中国港澳台</a><a>特价机票</a><a>航班动态</a><a>在线选座</a><a>退票改签</a><a>更多服务</a></div>
      <div class="svc-flight__body">
        <div class="svc-radio"><label><input type="radio" name="ftrip"> 单程</label><label><input type="radio" name="ftrip" checked> 往返</label><label><input type="radio" name="ftrip"> 多程(含缺口程)</label><span class="svc-radio__hint">？</span><span style="margin-left:auto;color:#999">不限航司 ▾</span></div>
        <div class="svc-flight__fields">
          <div class="svc-field"><label>出发地</label><input value="大连(DLC)"></div>
          <button class="svc-swap">⇄</button>
          <div class="svc-field"><label>到达地</label><input value="北京(BJS)"></div>
          <div class="svc-field"><label>出发日期</label><input value="2026-12-15 明天"></div>
          <div class="svc-field"><label>返回日期</label><input value="2026-12-18 周五"></div>
          <div class="svc-field svc-field--check"><label> passengers</label><label><input type="checkbox"> 带儿童</label><label><input type="checkbox"> 带婴儿</label></div>
        </div>
        <button class="svc-search-orange">⌕ 搜索</button>
      </div>
      <a class="svc-banner" href="#"><img src="images/svc-flight-ad.jpg" alt="航班更便利 出行更轻松"><div class="svc-banner__txt"><b>EVA AIR 长荣航空</b><h2>航班更便利 出行更轻松</h2></div></a>
      <div class="svc-flight__deals">
        <div class="svc-deals__head"><h3>低价速报</h3><span>出发地：<input value="请输入出发地" style="width:120px;height:26px;border:1px solid #ddd;padding:0 8px"></span><a style="float:right;color:#0086f6">更多目的地 ›</a></div>
        <div class="svc-deal-cols">
          <div class="svc-deal-col"><div class="svc-deal-col__head svc-deal-col__head--green">周末省心游</div>${dealList([['大连-常州','¥400','2.1折'],['大连-宁波','¥400','1.5折'],['大连-上海','¥400','2.1折']])}</div>
          <div class="svc-deal-col"><div class="svc-deal-col__head svc-deal-col__head--orange">爱上大草原</div>${dealList([['大连-呼和浩特','¥220','1.7折'],['大连-锡林浩特','¥340','1.7折'],['大连-鄂尔多斯','¥340','1.5折']])}</div>
          <div class="svc-deal-col"><div class="svc-deal-col__head svc-deal-col__head--blue">海边浪一浪</div>${dealList([['大连-宁波','¥200','1.5折'],['大连-厦门','¥200','1.5折'],['大连-青岛','¥200','2折']])}</div>
        </div>
      </div>
    </div>` + footer();
  };
  function dealList(rows) {
    return rows.map((r, i) => `<a class="svc-deal-row"><span class="svc-deal-row__tag">${i + 1}</span><img src="images/dest-${(i % 8) + 1}.jpg" alt=""><div><b>${r[0]}</b><small>12-19 ~ 12-21 周二</small></div><span class="svc-deal-row__price">${r[1]}<small>${r[2]}</small></span></a>`).join('');
  }

  // ============ 火车票 ============
  P.train = function () {
    return `
    <div class="svc-train">
      <div class="svc-train__hero"><img src="images/svc-train-hero.jpg" alt="高铁雪山"></div>
      <div class="svc-train__form">
        <div class="svc-radio"><label><input type="radio" name="ttrip" checked> 单程</label><label><input type="radio" name="ttrip"> 往返</label><label><input type="radio" name="ttrip"> 中转</label><span style="margin-left:auto;color:#0086f6">🎫 火车票订单 ›</span></div>
        <div class="svc-train__fields">
          <div class="svc-field"><label>出发城市</label><input value="上海"></div>
          <div class="svc-field"><label>到达城市</label><input value="北京"></div>
          <div class="svc-field"><label>出发日期</label><input value="2026-12-14 星期一"></div>
          <button class="svc-search-blue">⌕ 搜索</button>
        </div>
        <div class="svc-train__opts"><label><input type="checkbox"> 只搜高铁动车</label><a>+ 添加返程</a></div>
      </div>
      <div class="svc-train__notice"><b>微信扫码预订，新人免费领</b><span class="svc-tag">120元 新手礼包</span><div class="svc-train__perks"><span>✓ 多端选择</span><span>✓ 24h 专业服务</span><span>✓ 出行推荐</span></div>${qrcode('微信扫码')}</div>
      <div class="svc-hotroutes"><h2>热门路线</h2><div class="svc-city-tabs"><a class="is-active">上海</a><a>北京</a><a>杭州</a><a>广州</a><a>南京</a><a>天津</a><a>武汉</a><a>西安</a></div>
        <div class="svc-hotroutes__list">${[
          ['上海到北京火车票','¥553.0 起'],['上海到苏州火车票','¥29.5 起'],['上海到常州火车票','¥69.5 起'],
          ['上海到杭州火车票','¥73.0 起'],['上海到济南火车票','¥398.5 起'],['上海到合肥火车票','¥195.0 起'],
          ['上海到南京火车票','¥134.5 起'],['上海到无锡火车票','¥49.5 起'],['上海到天津火车票','¥508.5 起'],
        ].map(x => `<a><span>${x[0]}</span><b>${x[1]}</b></a>`).join('')}</div>
      </div>
    </div>` + footer();
  };

  // ============ APP 下载类（门票/汽车票船票/用车/全球购/老友会共用结构，文案不同） ============
  function appPage(opt) {
    return `
    <div class="svc-app" style="background:linear-gradient(135deg,${opt.c1},${opt.c2})">
      <div class="svc-app__inner">
        <div class="svc-app__txt">
          <h1>${opt.brand}</h1>
          <h2>${opt.slogan}</h2>
          <p>${opt.desc}</p>
          <div class="svc-app__qrs">${opt.qrs.map(qrcode).join('')}</div>
        </div>
        <div class="svc-app__phone"><img src="images/svc-app-phone.jpg" alt="携程APP"></div>
      </div>
    </div>` + footer();
  }
  P.ticket = function () { return appPage({ brand: '携程旅行 | 客户端', slogan: '让旅行更幸福', desc: '扫描二维码前往APP或小程序，探索当地新玩法', c1: '#0a7ff0', c2: '#4aa8ff', qrs: ['客户端下载', '携程App扫码预订', '微信小程序预订'] }); };
  P.bus = function () { return appPage({ brand: '携程旅行 | 客户端', slogan: '让旅行更幸福', desc: '扫描二维码前往APP或小程序，预订低价汽车票', c1: '#0d6efd', c2: '#3b9dff', qrs: ['客户端下载', '携程App扫码预订', '微信小程序预订'] }); };
  P.car = function () { return appPage({ brand: '携程旅行 | 用车', slogan: '让出行更省心', desc: '扫描二维码前往APP或小程序，预订接送机与用车', c1: '#0a7ff0', c2: '#45b0ff', qrs: ['客户端下载', '携程App扫码预订', '微信小程序预订'] }); };
  P.shop = function () { return appPage({ brand: '携程全球购', slogan: '购物省钱省力', desc: '扫码获取全球商户优惠，享超值礼遇', c1: '#0a7ff0', c2: '#4ab0ff', qrs: ['携程APP扫码领券', '微信小程序扫码领券'] }); };
  P.old = function () {
    return `<div class="svc-old"><img class="svc-old__bg" src="images/svc-old-hero.jpg" alt="老友会">
      <div class="svc-old__inner"><div class="svc-old__txt">
        <h1>携程老友会</h1><p class="svc-old__sub">超值精品 · 一切为老友</p>
        <div class="svc-old__badge">专注服务50岁以上老友的旅行</div>
        <div class="svc-old__btns"><a>上携程</a><a>⌕ 老友会</a></div>
        <div class="svc-app__qrs">${qrcode('携程客户端扫码查看')}${qrcode('微信扫码查看')}</div>
      </div></div></div>
      <div class="svc-partners"><h4>合作伙伴</h4><span>中国康辉旅行社</span><span>中国国际旅行社</span><span>中国妇女旅行社</span></div>` + footer();
  };

  w.FHY_SERVICE_PAGES_1 = P;
})(window);
