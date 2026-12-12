# 携程旅行 · 高级网页设计I 三级项目

> 姓名：樊宏宇　学号：24001010618　班级：计算机24006　时间：2026-11

一个高仿携程旅行 PC 端首页的旅游预订网站，前后端分离，真实 SQLite 数据库驱动，
包含前台浏览、搜索、登录注册、收藏下单、AI 行程顾问和后台管理，并做了响应式适配。

## 一、项目概况

- **选题**：携程旅行（课程给定题目），与本人前期四级项目选题保持一致。
- **所选端**：PC 端（1160px 宽屏布局）+ 响应式适配窄屏。
- **后端路径**：路径 A —— 真实后端 + 真实数据库（Node.js + SQLite）。
- **页面数量**：前台 9 页（首页、列表、详情、订单、登录、注册、个人中心、搜索、AI 顾问）+ 后台管理 1 页。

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

> ⚠️ 待本人推送到 GitHub / Gitee 公开仓库后，把地址填到下面两处（提交清单第 9 项要求）：

- **Git 仓库地址**：`【待填写，例如 https://gitee.com/fhy/ctrip-project】`
- **在线访问地址**：`【待填写，若部署到网络平台】`

推送命令：
```bash
cd ctrip-project
git remote add origin https://gitee.com/你的用户名/ctrip-project.git
git push -u origin main
```
仓库须设为 **Public（公开）**，提交历史 ≥ 3 次（当前已有 10+ 次规范提交）。
填好后同步写入项目报告的「发布地址」栏。

## 六、AI 使用说明

本项目的 AI 使用分为两部分：
1. **AI 辅助开发**：使用大模型辅助编写页面结构、样式与接口，提示词记录见
   `24001010618-fhy-prompt.md`。
2. **项目内 LLM 功能**：`ai.html` 的「AI 行程顾问」调用 `/api/ai/plan`，服务端在配置
   `LLM_API_KEY` 环境变量时调用大模型；未配置时回退到本地规则引擎（基于真实数据库
   数据生成行程），保证功能始终可运行。密钥只存在于服务端环境变量，不暴露给前端。

## 七、作者

樊宏宇 · 24001010618 · 计算机24006 · 大连东软信息学院
