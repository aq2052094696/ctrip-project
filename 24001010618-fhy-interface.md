# 接口文档 · 携程旅行三级项目

姓名：樊宏宇　学号：24001010618　时间：2026-11

## 通用约定

- Base URL：`http://localhost:3000`
- 所有接口统一响应结构：
  ```json
  { "code": 0, "message": "ok", "data": { } }
  ```
- 未登录访问需鉴权接口返回：
  ```json
  { "code": 401, "message": "未登录或登录已过期", "data": null }
  ```
- 需鉴权的接口在请求头携带：`Authorization: Bearer <token>`。

---

## 一、前台接口

### 1. 首页聚合数据 `GET /api/home`
- 请求参数：无
- 响应示例：
```json
{ "code":0, "message":"ok", "data":{
  "banner":[{"id":3,"name":"成都熊猫美食3日游","city":"成都","price":1699,"image":"chengdu.png"}],
  "hot":[...8条...], "recommend":[...6条...] } }
```

### 2. 目的地列表（分页/分类/排序） `GET /api/destinations/list`
- 请求参数：
  | 参数 | 类型 | 说明 |
  |---|---|---|
  | page | int | 页码，默认 1 |
  | size | int | 每页条数，默认 8 |
  | category | string | 分类：全部/海岛/古城/都市/山水/美食 |
  | sort | string | default/sales/priceAsc/priceDesc |
- 响应示例：
```json
{ "code":0, "data":{ "list":[{"id":1,"name":"三亚海湾亲子5日游","city":"三亚",
  "category":"海岛","price":3299,"rating":4.9,"sales":3280,"image":"sanya.png"}],
  "total":20,"page":1,"size":8 } }
```

### 3. 目的地详情 `GET /api/destinations/detail?id=1`
- 请求参数：id（目的地编号）
- 响应示例：
```json
{ "code":0, "data":{ "item":{"id":1,"name":"三亚海湾亲子5日游","price":3299,
  "origin_price":4680,"description":"亚龙湾的沙细得像面粉…","tags":"亲子·海边",
  "rating":4.9,"days":"5天4晚"}, "related":[...4条同分类推荐...] } }
```

### 4. 搜索 `GET /api/destinations/search?kw=三亚`
- 请求参数：kw（关键词，匹配名称/城市/标签/描述）
- 响应示例：`{ "code":0, "data":{ "list":[...], "total":5, "kw":"三亚" } }`

### 5. 分类导航 `GET /api/categories`
- 响应示例：`{ "code":0, "data":{ "list":[{"name":"全部","count":20},{"name":"海岛","count":5}] } }`

### 6. 注册 `POST /api/user/register`
- 请求体：`{ "username":"fhy01", "password":"123456", "phone":"13800000000", "nickname":"小张" }`
- 响应：`{ "code":0, "message":"ok", "data":{"id":2,"username":"fhy01"} }`
- 校验：用户名 3-16 位字母数字下划线、唯一；密码 ≥6 位；手机号正则校验；密码 scrypt 加盐存储。

### 7. 登录 `POST /api/user/login`
- 请求体：`{ "username":"618", "password":"123456" }`
- 响应：`{ "code":0, "data":{ "token":"eyJhbGciOi...", "user":{"id":1,"username":"618","nickname":"宏宇"} } }`

### 8. 个人资料 `GET /api/user/profile` 🔒
- 响应：`{ "code":0, "data":{ "user":{...}, "orderCount":3, "favCount":2 } }`

### 9. 收藏列表 `GET /api/favorites/list` 🔒
### 10. 添加收藏 `POST /api/favorites/add` 🔒　请求体：`{ "destId":1 }`
### 11. 取消收藏 `DELETE /api/favorites/del` 🔒　请求体：`{ "destId":1 }`

### 12. 下单 `POST /api/orders/add` 🔒
- 请求体：`{ "destId":1, "amount":3299, "people":2 }`
### 13. 我的订单 `GET /api/orders/list` 🔒

### 14. AI 行程顾问 `POST /api/ai/plan`
- 请求体：`{ "city":"成都", "days":"3", "budget":"2000", "style":"美食" }`
- 响应：`{ "code":0, "data":{ "text":"为您推荐【成都熊猫美食3日游】…", "source":"llm",
  "model":"deepseek-ai/DeepSeek-V4-Flash", "usage":{...} } }`
- 说明：已真实接入大模型。服务端从 `backend/.env` 读 `SILICONFLOW_API_KEY`，
  调用 SiliconFlow 的 DeepSeek-V4-Flash（与四级项目同一接入方式），密钥不暴露前端；
  服务端控制台打印收发数据；调用失败时回退本地规则引擎（`source: local-engine`）。

---

## 二、后台接口（均需鉴权 🔒）

### 15. 仪表盘统计 `GET /api/admin/stat/overview` 🔒
- 响应：`{ "code":0, "data":{ "totalDest":20,"totalOrders":3,"totalUsers":1,
  "revenue":8487,"byCategory":[{"name":"山水","value":7}],"topSales":[{"name":"成都…","value":4020}] } }`
- 说明：Canvas 柱状图/条形图数据全部来自该接口，无写死数据。

### 16. 线路管理
- 列表 `GET /api/admin/destinations?page=1&size=6&kw=`
- 新增 `POST /api/admin/destinations`　请求体：线路字段对象
- 修改 `PUT /api/admin/destinations/:id`　请求体：线路字段对象
- 删除 `DELETE /api/admin/destinations/:id`

### 17. 用户管理
- 列表 `GET /api/admin/users?page=1&kw=`
- 修改 `PUT /api/admin/users/:id`　请求体：`{ "nickname":"...", "phone":"..." }`
- 删除 `DELETE /api/admin/users/:id`

### 18. 订单管理
- 列表 `GET /api/admin/orders?page=1&size=6&kw=`
- 改状态 `PUT /api/admin/orders/:id`　请求体：`{ "status":"已完成" }`
- 删除 `DELETE /api/admin/orders/:id`

> 注：🔒 表示需携带 token；未登录时后端统一返回 401，前端统一拦截跳转登录页。
