# 携程旅行 · 高级网页设计I 三级项目

> 姓名：樊宏宇　学号：24001010618　班级：计算机24006　时间：2026-11

一个高仿携程旅行 PC 端首页的旅游预订网站，前后端分离，真实 SQLite 数据库驱动，
包含前台浏览、搜索、登录注册、收藏下单、AI 行程顾问和后台管理，并做了响应式适配。

## 一、项目概况

- **选题**：携程旅行（课程给定题目），与本人前期四级项目选题保持一致。
- **所选端**：PC 端（1160px 宽屏布局）+ 响应式适配窄屏。
- **后端路径**：路径 A —— 真实后端 + 真实数据库（Node.js + SQLite）。
- **页面数量**：首页 + 列表、详情、订单、登录、注册、个人中心、搜索、AI 顾问 8 页
  + 「服务页」`service.html`（按 type 参数渲染机票/火车票/门票/汽车船票/用车/旅游/
  攻略景点/旅游地图/全球购/礼品卡/携程金融/企业商旅/老友会/关于携程 共 14 个仿携程页面）
  + 机票/火车票搜索结果页与下单确认页（`flight-list.html`、`train-list.html`、`booking.html`，
  搜索→选航班/车次→下单→写库全流程可点）+ 后台管理 1 页。
  服务页配图见 `images/svc-*.jpg`，均为本地 AI 生成、与页面文字对应。

## 二、技术架构

| 层次 | 技术 |
|---|---|
| 结构 | HTML5（语义化标签、viewport） |
| 样式 | CSS3（Flex/Grid、@font-face、transition/animation、媒体查询） |
| 脚本 | 原生 JavaScript ES6+（fetch、Promise、classList、URLSearchParams） |
| 图标 | 本地 iconfont 字体（4 处）+ 本地 PNG 图标（10 处）+ Canvas |
| 后端 | Node.js 内置 http 模块（零第三方依赖） |
| 数据库 | Node.js 内置 node:sqlite（真实落盘 SQLite） |
| 安全 | JWT 鉴权 + scrypt 加盐密码存储 |
| 图表 | 原生 Canvas 绘制（数据来自统计接口） |

## 三、目录结构

见 `agents.md` 第 2 节。

## 四、本地运行步骤

1. 确认 Node.js 版本 ≥ 22.5（内置 `node:sqlite`）。
2. 进入后端目录并启动服务：
   ```bash
   cd backend
   node server.js
   ```
3. 浏览器访问 `http://localhost:3000/`。
4. 测试账号：`618` / `123456`（也可自行注册新账号）。

> 本项目零第三方依赖，无需 `npm install`，不会产生 `node_modules`。

## 五、接口概览

共 20+ 个 RESTful 接口，统一前缀 `/api/`。完整清单与请求/响应示例见
`24001010618-fhy-interface.md`。

## 五（补充）、发布链接

- **在线访问地址（Netlify，公开免密码）**：`https://celadon-bublanina-8f02d1.netlify.app`
  （纯静态部署，含完整本地降级；AI 顾问在此环境走本地规则引擎，真大模型请本地运行）
- **Gitee 仓库地址（Public 公开，可 clone）**：`https://gitee.com/fan-hong-yu/ctrip-project-gh.git`
- **GitHub 仓库地址（Public 公开，可 clone）**：`https://github.com/aq2052094696/ctrip-project.git`
- **仓库分支**：master（31 次规范提交，feat/fix/docs 前缀，可查完整开发过程）
- **本地运行访问地址**：`http://localhost:3000`（真实后端 + 真实 SQLite + 真大模型，双击「启动项目.bat」即可）

克隆命令：
```bash
git clone https://github.com/aq2052094696/ctrip-project.git
cd ctrip-project/backend
node server.js
# 浏览器访问 http://localhost:3000
```
仓库已设为 **Public（公开）**，提交历史 30 次（≥ 3 次要求）。发布地址已同步写入项目报告「发布地址」栏。

## 六、AI 使用说明

本项目的 AI 使用分为两部分：
1. **AI 辅助开发**：使用大模型辅助编写页面结构、样式与接口，提示词记录见
   `24001010618-fhy-prompt.md`。
2. **项目内 LLM 功能（已真实接入大模型）**：`ai.html` 的「AI 行程顾问」调用 `/api/ai/plan`，
   服务端采用与本人四级项目一致的接入方式：**SiliconFlow（硅基流动）+ DeepSeek-V4-Flash**，
   密钥配置在 `backend/.env` 的 `SILICONFLOW_API_KEY`（已被 .gitignore 忽略，不进仓库、
   不暴露前端）。服务端从 SQLite 取该城市的真实线路作为上下文拼进 system prompt，
   fetch 调用 `https://api.siliconflow.cn/v1/chat/completions`，并在控制台打印
   「发送给大模型的数据」和「从大模型接收到的数据」；调用失败时回退到本地规则引擎，
   保证功能始终可运行。
   - 已实测：输入「成都 3天 2000元 美食」返回真实大模型生成的行程，HTTP 200，
     `source: llm`，模型 `deepseek-ai/DeepSeek-V4-Flash`。
   - 换模型/换 key：改 `backend/.env` 的 `SILICONFLOW_MODEL` / `SILICONFLOW_API_KEY` 即可。

## 七、作者

樊宏宇 · 24001010618 · 计算机24006 · 大连东软信息学院
