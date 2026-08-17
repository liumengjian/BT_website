# Skyward Journey 全站克隆

使用 **React (Vite) + Koa + CSS Modules + MySQL** 对 [https://www.skywardjourney.com](https://www.skywardjourney.com)（Shopify 中国定制旅行站，Dawn 主题）的全站克隆。前后端分离，包含首页与全部子页面，评价数据存于远程 MySQL。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19（函数组件 + Hooks）、Vite 8、React Router 7、CSS Modules、Axios |
| 后端 | Koa 3、koa-router、@koa/cors、mysql2、dotenv（ESM） |
| 数据 | 远程 MySQL（评价，核心功能）+ JSON 内容库（产品/集合/页面/博客/政策，DB 不可用时评价自动回退） |

## 目录结构

```
├── client/                     # React 前端 (Vite, 端口 5173)
│   ├── src/
│   │   ├── main.jsx            # 入口（BrowserRouter + CartProvider）
│   │   ├── App.jsx             # 全站路由（保留原站路径结构）
│   │   ├── api/client.js       # Axios 封装（reviewApi / contentApi）
│   │   ├── context/CartContext.jsx   # 购物车状态（localStorage 持久化）
│   │   ├── components/
│   │   │   ├── layout/         # Header / Footer / Layout
│   │   │   ├── home/           # 首页 7 大区块
│   │   │   └── ui/             # 图标库（含 StarRating）
│   │   ├── pages/              # 11 个页面模板
│   │   └── styles/global.css   # 设计令牌（提取自原站）
│   └── public/images/          # 下载的站点资源（按区块分目录）
├── server/                     # Koa 后端 (端口 3101)
│   ├── src/
│   │   ├── app.js              # 入口
│   │   ├── config/             # 配置（.env + 连接池）
│   │   ├── route/ controller/ service/ model/  # 分层架构
│   │   └── middleware/         # CORS、错误处理
│   ├── data/
│   │   ├── reviews.seed.json   # 评价种子（英/意/德/中/马来）
│   │   └── content/            # 51 个内容文件（提取自原站）
│   ├── scripts/init-db.js      # 幂等建表 + 播种
│   └── .env                    # 数据库配置
└── scripts/                    # 资产下载 / 内容提取脚本
```

## 快速开始

### 0. 环境要求
- **Node.js 20+**
- 远程 MySQL 可达（`111.229.133.119:3306`），或改用本地数据库（见下方配置）

### 1. 一键启动（推荐）

项目根目录提供了 `package.json`，安装一次依赖后用单条命令同时启动前后端：

```bash
# 在项目根目录 E:\project\website 下
npm install        # 安装根级依赖（concurrently）
npm run dev        # 同时启动 Koa(:3101) + Vite(:5173)
```

浏览器打开 **http://localhost:5173**

### 2. 分目录启动

#### 后端

```bash
cd server
npm install
# 配置 .env（默认已就绪，指向远程 MySQL）
cp .env.example .env   # 如已有 .env 可跳过
# 初始化数据库（幂等：建 reviews 表 + 播种 12 条多语言评价）
npm run init-db
# 启动开发服务（端口 3101）
npm run dev
```

`.env` 字段：

```
PORT=3101
DB_HOST=111.229.133.119
DB_USER=BT_website
DB_PASSWORD=BT_website
DB_DATABASE=bt_website
CORS_ORIGIN=http://localhost:5173
```

> 若远程数据库不可达，评价 API 会自动回退到 `data/reviews.seed.json`（前端无感，仍可筛选/排序/分页）。

#### 前端

```bash
cd client
npm install
npm run dev    # 端口 5173，/api 代理到 Koa(3101)
```

### 3. 生产构建

```bash
cd client && npm run build   # 产物在 client/dist/
cd server && npm start       # 提供 API（生产环境可将 dist 交由任意静态服务器托管）
```

## 已实现功能

### 首页（7 大区块）
1. **Hero 轮播** — 3 张幻灯片，5 秒自动播放 + 指示点切换
2. **Popular Cities** — 5 个热门城市卡片
3. **核心价值区** — 30 年专业经验 / 100 万全球游客（`WHY TRAVEL WITH SKYWARD?`）
4. **客户评价区** ⭐（**核心功能**）— 数据存于远程 MySQL `reviews` 表，前端通过 API 拉取，支持：
   - 语言筛选（English / Italiano / Deutsch / 中文 / Bahasa Melayu）
   - 评分筛选（5 星 / 4 星及以上 / 3 星及以上）
   - 排序（最新 / 最高分 / 最低分）
   - 分页 + 汇总（平均分 4.75 / 总数 12）
5. **精选行程** — 5 张行程卡，主图→次图 hover 交叉渐变
6. **博客** — 3 篇最新文章
7. **会员订阅** — 邮箱前端校验

### 子页面（全部路由按原站路径保留）
- 产品页（10）：图片画廊、价格区间、数量 + 加入购物车、完整行程正文
- 集合页 + 集合索引（16 + 1）
- 静态页（19，含 FAQ / 行程地图 / Visa-free 指南等）
- 博客（2 个栏目 + 10 篇文章，文章正文真实提取）
- 政策页（4：隐私 / 配送 / 条款 / 退款）
- **搜索**（全站搜索，结果带类型标签）
- **购物车**（localStorage 持久化、数量增减、合计）
- 404 页

## API 一览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET | `/api/reviews` | 评价列表 `?language=&minRating=&sort=&page=&limit=` |
| GET | `/api/reviews/summary` | 评价统计（平均分/总数/分布） |
| GET | `/api/content/:type/:key` | 单条内容（type: products/collections/pages/blogs/policies） |
| GET | `/api/content/:type` | 某类型全部 |
| GET | `/api/search?q=` | 全站搜索 |

统一响应结构：`{ code: 0, message: 'ok', data: ... }`

## 评价表结构（MySQL）

```sql
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  author VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  rating TINYINT NOT NULL DEFAULT 5,      -- 1-5 星
  language CHAR(5) NOT NULL DEFAULT 'en', -- en/it/de/zh/ms
  date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 内容数据来源

`server/data/content/*.json`（51 个文件）由离线脚本从原站提取生成：
- `scripts/extract-content.mjs` — 全量提取（产品 JSON-LD、集合页、静态页、博客、政策）
- `scripts/extract-missing.mjs` — 补全真实 itinerary 页面与索引外文章
- `scripts/download-assets-*.mjs` — 站点图片资源本地化

图片优先映射到 `client/public/images/` 下已下载的本地资源；未下载的保留 CDN https 直链。

## 路线图状态

- ✅ M1 地基（脚手架 / 设计令牌 / 共享布局 / 评价 API + MySQL 建表播种）
- ✅ M2 首页（全部区块，含 DB 评价区）
- ✅ M3 子页（产品/集合/静态/博客/政策模板 + 51 个内容文件）
- ✅ M4 组装（全站路由 + 视觉 QA）
