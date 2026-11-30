# 携程旅行三级项目 · 项目规则（agents.md）

姓名：樊宏宇　学号：24001010618　班级：计算机24006　时间：2026-11

## 1. 命名约定
- 所有 CSS 类名、JS 变量与函数、数据库表名一律以本人姓名拼音缩写 `fhy` 开头。
  - 例：`fhy-nav`、`fhyRenderCards()`、数据库表 `fhy_destinations`。
- 类名采用 BEM 风格：`块__元素--修饰`，如 `fhy-dest-card__pic`、`fhy-tabbar__item.is-active`。
- 文件与目录全部使用英文小写，不使用中文文件名或目录名。
- 页面文件名：首页固定为 `index.html`，其余见 README。

## 2. 目录约定
```
ctrip-project/
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / search.html / ai.html / admin.html
├── css/fhy.css          # 公共样式
├── js/fhy-common.js     # 公共脚本
├── images/              # 图片素材（全部本地）
├── fonts/               # iconfont 字体（全部本地）
├── backend/             # 后端服务与 SQLite 数据库
│   ├── server.js        # 路由与接口
│   ├── db.js            # 建表与种子数据
│   └── data.db          # 数据库文件
├── screenshots/         # 运行截图
└── 24001010618-fhy-*.md # 接口/数据库/提示词文档
```

## 3. 代码风格
- HTML 文件头注释必须包含姓名、学号、时间。
- 使用原生 HTML5 + CSS3 + ES6+，不使用 Vue/React/jQuery/Bootstrap 等框架。
- 所有资源本地化，禁止任何 CDN 链接。
- 接口统一响应结构：`{ code: 0, message: 'ok', data: {...} }`；未登录返回 `code: 401`。
- 需要鉴权的接口统一走请求头 `Authorization: Bearer <token>`。

## 4. Git 提交约定
- 提交信息使用 Conventional Commits：`feat:` / `fix:` / `docs:` / `style:`。
- 每完成一个功能提交一次，禁止一次性 push。

## 5. AI 工具使用约定
- 每次向 AI 提问后把提示词追加到 `24001010618-fhy-prompt.md`，只追加不覆盖。
- AI 生成的代码必须本人阅读、运行验证并做修改，禁止直接照搬。
