# Smart Energy Frontend（智慧校园能耗监测平台前端）

## 1. 项目简介

本项目为“智慧校园能耗监测与管理平台”的前端部分，基于 **Vue3 + Vite** 构建，实现登录、建筑管理、设备管理、告警展示、统计分析等功能页面。系统通过 Axios 调用后端 REST API，结合 Token 实现鉴权访问，并使用图表组件（如 ECharts）完成数据可视化展示。

---

## 2. 技术栈

* Vue 3
* Vite
* Vue Router
* Axios
* Element Plus
* ECharts（用于统计图表展示）

---

## 3. 项目结构

```
src
├── api          # 后端接口封装（alarm/auth/building/device/energy/stats）
├── assets       # 静态资源（css、img）
├── layout       # 布局组件（MainLayout）
├── router       # 路由配置
├── utils        # 工具类（request.js Axios 封装）
├── views        # 页面（Login/Building/Device/Alarm/Stats）
├── App.vue
└── main.js
```

---

## 4. 环境要求

* Node.js 16+
* npm 或 pnpm（推荐 npm）
* 推荐 IDE：VS Code

---

## 5. 安装依赖与启动

### 5.1 安装依赖

```bash
npm install
```

### 5.2 启动开发环境

```bash
npm run dev
```

默认访问：

* [http://localhost:9091](http://localhost:9091) （以控制台输出为准）

---

## 6. 后端接口配置说明

前端请求通过 `src/utils/request.js` 统一封装，后端地址通常配置为 `baseURL`。请根据实际情况修改：

示例：

```js
const service = axios.create({
  baseURL: "http://localhost:9090/energy",
  timeout: 5000
})
```

---

## 7. 登录与鉴权说明

* 登录成功后后端返回 JWT Token
* 前端将 token 保存到 localStorage（或 sessionStorage）
* Axios 请求拦截器会自动携带 token 到请求头：

  * Authorization: Bearer Token

若 token 失效或无权限，前端统一提示并跳转登录页。

---

## 8. 功能页面

* 登录页：`src/views/Login.vue`
* 建筑管理：`src/views/Building.vue`
* 设备管理：`src/views/Device.vue`
* 告警展示：`src/views/Alarm.vue`
* 统计分析：`src/views/Stats.vue`

---

## 9. 常见问题

1. **页面无法获取数据**
   检查后端是否启动、baseURL 是否正确、是否跨域被拦截。

2. **接口返回 401/403**
   检查 token 是否存在、是否过期、用户角色权限是否足够。

3. **图表不显示**
   检查 stats 接口是否返回数据，确认 ECharts 初始化代码是否执行。

---

## 10. License

仅用于课程学习与作业提交。