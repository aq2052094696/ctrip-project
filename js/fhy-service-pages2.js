/**
 * 携程旅行 三级项目 —— 服务页模板（第二部分：旅游/攻略/地图/礼品卡/金融/商旅/关于）
 */
(function (w) {
  'use strict';
  var P = w.FHY_SERVICE_PAGES_1 || {};

  function footer() {
    return `<div class="svc-footer">
      <div class="svc-footer__cols">
        <div><h4>旅游资讯</h4><a>酒店索引</a><a>攻略索引</a><a>机票索引</a><a>网站导航</a><a>旅游索引</a><a>邮件索引</a></div>
        <div><h4>加盟合作</h4><a>分销联盟</a><a>友情链接</a><a>企业礼品卡采购</a><a>保险代理</a><a>代理合作</a><a>酒店加盟</a></div>
        <div><h4>关于携程</h4><a>关于携程</a><a>携程热点</a><a>联系我们</a><a>诚聘英才</a><a>用户协议</a><a>隐私政策</a></div>
        <div class="svc-footer__contact"><h4>服务热线</h4><p>境内：95010　400-830-6666</p><p>中国香港：+852-3008-3255</p><p>中国台湾：+886-21-3466-4888</p></div>
      </div>
      <p class="svc-footer__copy">Copyright©1999-2026, ctrip.com. All rights reserved.　姓名：樊宏宇　学号：24001010618　《高级网页设计I》三级项目</p>
    </div>`;
  }
  function qrcode(label) {
    return `<div class="svc-qr"><div class="svc-qr__box"><canvas width="88" height="88" data-qr></canvas></div><span>${label}</span></div>`;
  }

  // ============ 旅游 ============
  P.tour = function () {
    return `<div class="svc-tour">
      <div class="svc-tour__search"><input placeholder="请输入目的地、主题或关键字"><button class="svc-search-blue">⌕ 搜索</button></div>
      <div class="svc-tour__layout">
        <div class="svc-tour__side"><h4>热门推荐</h4><p>哈尔滨 三亚 张家界 巴厘岛 马来西亚 马尔代夫 冰岛</p><h4>云南/贵州</h4><p>昆明 大理 丽江 腾冲 大理 香格里拉</p><h4>海南/福建</h4><p>三亚 厦门 泉州 福州 海南 武夷山</p><h4>东北</h4><p>哈尔滨 长白山 延吉 长春 沈阳</p><h4>中国港澳台</h4><p>香港 澳门 台北 台湾 日月潭</p><h4>国内其他</h4><p>北京 重庆 成都 上海 杭州 广州</p><h4>亚洲</h4><p>泰国 日本 韩国 新加坡 越南 印尼</p><h4>欧洲/美洲</h4><p>英国 法国 意大利 美国 加拿大</p><h4>非洲/大洋洲</h4><p>摩洛哥 南非 澳大利亚 新西兰</p></div>
        <div class="svc-tour__main">
          <a class="svc-banner"><img src="images/svc-tour-banner.jpg" alt="周边游"><div class="svc-banner__txt"><h2>周边游</h2><p>发现周边宝藏去处</p></div></a>
          <div class="svc-tour__cards">${[
            ['跟团游','省心省钱·一站打包','svc-tour-group.jpg','#0d8a5f'],
            ['私家团','独立出行·行程可调','svc-tour-private.jpg','#b8763a'],
            ['自由行','交通·酒店·景点随心组合','svc-tour-free.jpg','#0d7a8a'],
            ['定制旅行','出行省心·玩得尽兴','svc-tour-custom.jpg','#1a4a8a'],
          ].map(c => `<a class="svc-tour-card"><img src="images/${c[2]}" alt="${c[0]}"><div><b>${c[0]}</b><small>${c[1]}</small><span>去看看 →</span></div></a>`).join('')}</div>
          <div class="svc-tour__notice">✓ 出游提醒　中国外交部 · 中国文化和旅游部 ›</div>
          <div class="svc-tour__weekend"><div class="svc-tour__weekend-hd"><b>周末游</b><span>周末去哪儿玩 GO</span></div>
            <div class="svc-tour__weekend-list">${[
              ['苏州+乌镇2日跟团游','svc-tour-banner.jpg','¥399'],
              ['浙江雁荡山2日跟团游','svc-guide-hero.jpg','¥599'],
              ['丽水2日2晚自由行','svc-tour-group.jpg','¥799'],
              ['丽水3日2晚跟团游','svc-tour-free.jpg','¥999'],
            ].map(x => `<a class="svc-weekend-card"><img src="images/${x[1]}" alt=""><div><b>${x[0]}</b><span>${x[2]} 起</span></div></a>`).join('')}</div>
          </div>
        </div>
      </div>
    </div>` + footer();
  };

  // ============ 攻略·景点 ============
  P.guide = function () {
    return `<div class="svc-guide">
      <div class="svc-guide__search"><input placeholder="搜索城市/景点/游记/问答/住宿"><button class="svc-search-blue">搜索</button><a class="svc-guide__mine">我的主页 ›</a></div>
      <div class="svc-guide__stats"><span>20,101,817 个点评</span><span>792,927 篇游记 ›</span><span>16,812,325 个回答 ›</span></div>
      <div class="svc-guide__layout">
        <div class="svc-guide__side">${[
          ['国内（含港澳台）','北京 上海 成都 杭州 香港 澳门 台北 广州 三亚 桂林 丽江 西安'],
          ['亚洲','迪拜 新加坡 东京 吉隆坡 曼谷 首尔 巴厘岛 普吉岛'],
          ['欧洲','伦敦 巴黎 罗马 巴塞罗那 维也纳 布拉格 威尼斯'],
          ['非洲','开普敦 开罗 马德拉 阿特拉斯山脉'],
          ['北美洲','洛杉矶 纽约 拉斯维加斯 夏威夷 旧金山 多伦多'],
          ['南美洲','圣保罗 里约热内卢 布宜诺斯艾利斯 复活节岛'],
          ['大洋洲','墨尔本 悉尼 奥克兰'],
        ].map(x => `<div class="svc-guide__cat" data-cities="${x[1]}"><b>${x[0]} ›</b><small>${x[1]}</small></div>`).join('')}</div>
        <div class="svc-guide__main" id="svc-guide-main">
          <div id="svc-guide-default">
            <img class="svc-guide__hero" src="images/svc-guide-hero.jpg" alt="雪山草地">
            <div class="svc-guide__cards">${[
              ['头条游记','巴厘岛：总有一个假日，要...','svc-guide-bali.jpg','@炫耀'],
              ['手绘旅行','手绘Pattaya｜来自远方，...','svc-guide-map.jpg','@Rinko旅行'],
              ['城市生活','成都在做，幸福在右，人间...','svc-guide-chengdu.jpg','@林Live'],
            ].map(x => `<a class="svc-guide-card"><img src="images/${x[2]}" alt=""><span class="svc-guide-card__tag">${x[0]}</span><div><b>${x[1]}</b></div><small>${x[3]}</small></a>`).join('')}</div>
          </div>
          <div class="svc-guide__cities" id="svc-guide-cities"></div>
        </div>
      </div>
    </div>` + footer();
  };

  // ============ 旅游地图 ============
  P.map = function () {
    return `<div class="svc-map">
      <div class="svc-map__bar"><div class="svc-map__search"><input placeholder="搜索世界任何地方"> ⌕</div>
        <div class="svc-map__filters"><a>△ 景点</a><a>9分以上 ▾</a><a>▣ 酒店</a><a>♨ 美食</a><a>◈ 购物</a><a>✈ 机场</a><a>🚄 火车站</a><a>♡ 收藏</a><a>▤ 订单</a></div>
        <a class="svc-map__route">⌖ 找线路</a></div>
      <div class="svc-map__canvas"><img src="images/svc-china-map.jpg" alt="中国地图">
        <span class="svc-map__pin" style="left:44%;top:52%" data-name="龙门石窟" data-img="spot-longmen.jpg" data-rating="4.7" data-price="90" data-addr="洛阳 · 距市中心直线8.1公里">📍 龙门石窟</span>
        <span class="svc-map__pin" style="left:40%;top:56%" data-name="成都熊猫基地" data-img="city-chengdu.jpg" data-rating="4.9" data-price="55" data-addr="成都 · 距市中心直线6.2公里">📍 成都</span>
        <span class="svc-map__pin" style="left:56%;top:45%" data-name="西安兵马俑" data-img="dest-4.jpg" data-rating="4.8" data-price="120" data-addr="西安 · 距市中心直线38公里">📍 西安</span>
        <span class="svc-map__pin" style="left:78%;top:34%" data-name="北京故宫" data-img="dest-25.jpg" data-rating="4.9" data-price="60" data-addr="北京 · 故宫博物院">📍 北京</span>
        <span class="svc-map__pin" style="left:82%;top:58%" data-name="上海外滩" data-img="dest-21.jpg" data-rating="4.8" data-price="0" data-addr="上海 · 黄浦区中山东一路">📍 上海</span>
        <span class="svc-map__pin" style="left:68%;top:70%" data-name="桂林漓江" data-img="city-guilin.jpg" data-rating="4.9" data-price="210" data-addr="桂林 · 漓江景区">📍 桂林</span>
        <span class="svc-map__pin" style="left:88%;top:66%" data-name="厦门鼓浪屿" data-img="dest-24.jpg" data-rating="4.8" data-price="35" data-addr="厦门 · 思明区">📍 厦门</span>
        <div class="svc-map__zoom"><button>＋</button><button>－</button><button>◎</button></div>
        <div class="svc-map__popup" id="svc-map-popup"></div>
      </div>
    </div>`;
  };

  // ============ 礼品卡 ============
  P.gift = function () {
    return `<div class="svc-gift">
      <div class="svc-gift__top">
        <a class="svc-gift__banner"><img src="images/svc-gift-banner.jpg" alt="预购礼品卡 乐享增值大礼包"><div class="svc-banner__txt"><p>预购礼品卡</p><h2>乐享增值大礼包</h2></div></a>
        <div class="svc-gift__balance"><span>账户余额 ⓘ</span><b>¥ 0.00 ›</b><button>立即充值</button><a>⊕ 领用礼品卡　⌕ 查询卡面额</a></div>
      </div>
      <div class="svc-gift__notice">携程礼品卡说明：实体卡订单发货调整通知　<span style="float:right">✕</span></div>
      <div class="svc-gift__tabs"><a class="is-active">🔥 热销榜</a><a>实体经典</a><a>联名主题</a><a>商务答谢</a><a>生日庆贺</a><a>感恩答谢</a><a>邮件赠礼</a></div>
      <div class="svc-gift__hot"><div class="svc-gift__hotleft"><b>HOT热销榜</b><small>巨划算 · Brother推荐</small><div class="svc-gift__trophy">🏆</div></div>
        ${[
          ['01','gift-card-1.jpg','金羊报喜（实体卡）'],
          ['02','gift-card-2.jpg','2027新年（实体卡）'],
          ['03','gift-card-3.jpg','携手信使（电子卡）'],
          ['04','gift-card-4.jpg','生日蛋糕（电子卡）'],
        ].map((x,i) => `<a class="svc-gift-card" href="gift-detail.html?id=${i+1}"><div class="svc-gift-card__img"><span>${x[0]}</span><img src="images/${x[1]}" alt="${x[2]}"></div><small>${x[2]}</small></a>`).join('')}
      </div>
      <h3 class="svc-gift__secttl">福礼礼品卡 <a style="float:right;font-size:12px;color:#0086f6">查看更多 ›</a></h3>
      <div class="svc-gift__list">${[['买5000','送120','任性游'],['买5000','送80','任性游'],['买5000','送50','任性游'],['买5000','送30','安心游']].map(x => `<div class="svc-gift__item"><b>${x[0]} <em>${x[1]}</em></b><small>${x[2]}</small><span>🎁</span></div>`).join('')}</div>
    </div>` + footer();
  };

  // ============ 携程金融 ============
  P.finance = function () {
    return `<div class="svc-finance">
      <div class="svc-finance__hero"><img src="images/svc-finance-phone.jpg" alt="个人金融"><div class="svc-finance__hero-txt"><h1>个人金融</h1><p>PERSONAL FINANCE</p></div></div>
      <div class="svc-finance__tabs"><a class="is-active">信用贷</a><a>拿去花/信用购</a><a>联名卡</a></div>
      <div class="svc-finance__main"><div class="svc-finance__txt"><h2>资金周转<br>安全便捷有保障</h2><p>携程金融联合各大金融机构推出的一站式信贷服务产品，为有短期资金需求的用户提供安全便捷的信贷服务。</p>
        <div class="svc-finance__perks"><span>✓ 最高20万额度</span><span>✓ 在线申请</span><span>✓ 灵活还款</span></div></div>
        <img src="images/svc-finance-phone.jpg" alt="手机银行"></div>
    </div>` + footer();
  };

  // ============ 企业商旅 ============
  P.biz = function () {
    return `<div class="svc-biz">
      <div class="svc-biz__notice">📢 瀚海同行·辽阔生长 2025-2026 商旅管理市场白皮书重磅发布　<a>立即获取 ›</a></div>
      <div class="svc-biz__nav"><b>Trip.Biz 携程商旅</b><a>产品与功能 NEW</a><a>资源与服务</a><a>商旅百科</a><a>客户案例</a><a>关于我们</a><span style="margin-left:auto">简体中文 ▾　登录　<button>立即注册</button></span></div>
      <div class="svc-biz__hero"><img src="images/svc-biz-cube.jpg" alt="商旅管理"><div><h1>超<b>100万</b>企业<br>共同的差旅选择</h1><p>携程商旅为企业差旅客户提供可搭配、可延展、可迭代、可融合的全新数智商旅解决方案，助力企业降本增效，节省高达30%的差旅费用</p><a class="svc-biz__btn">立即咨询 ›</a></div></div>
      <div class="svc-biz__logos"><span>iQIYI 爱奇艺</span><span>Midea</span><span>vanke</span><span>贝赛</span><span>AstraZeneca</span><span>BlueFocus</span><span>❤</span><span>⊕</span></div>
      <p class="svc-biz__foot">整合资源赋能员工便捷出行，定制企业差旅解决方案，提供全流程差旅管理服务</p>
    </div>`;
  };

  // ============ 关于携程 ============
  P.about = function () {
    return `<div class="svc-about">
      <div class="svc-about__hero"><img src="images/svc-about-hero.jpg" alt="雪山"><h1>关于携程</h1></div>
      <div class="svc-about__layout">
        <div class="svc-about__nav"><b>携程旅行简介</b><a>ESG可持续发展</a><small>社区友好</small><small>环境友好</small><small>家庭友好</small><small>业态友好</small><b>合作 / 招聘</b><a>加盟合作</a><a>公司招聘</a><a>投资者</a><b>近期新闻</b></div>
        <div class="svc-about__content"><h2>携程旅行简介</h2>
          <p>携程旅行是中国知名的旅游品牌，致力于为旅客提供一站式全球旅行服务，包含住宿预订、交通票务预订、旅游度假预订、及商旅管理服务等，服务范围覆盖旅行前、行中、行后、及目的地服务等旅游全流程。通过APP、网站和24/7客户服务中心组成的交易网络，实现用户与产品的完美连接，每年为数亿旅客提供旅行服务。</p>
          <p>携程积极承担社会责任，将社会价值与ESG可持续发展结合，推动企业承担更大的社会责任，也助力合作伙伴坚持可持续旅行。</p>
          <p>使命：追求完美旅程，共建美好世界<br>愿景：成为世界领先、最可信赖的在线旅行品牌系列，致力于为旅行者提供性价比高的完美旅程。</p>
        </div>
      </div>
    </div>` + footer();
  };

  w.FHY_SERVICE_PAGES = P;
})(window);
