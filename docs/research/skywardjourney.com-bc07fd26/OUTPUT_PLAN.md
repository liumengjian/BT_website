# Skyward Journey 全站克隆 — 输出计划

**目标来源:** https://www.skywardjourney.com（Shopify 商店，中国定制旅行）
**站点 key:** `skywardjourney.com-bc07fd26`
**页面 key（首页）:** `root-8a5edab2`
**技术栈（用户指定）:** React(Vite) + Koa + CSS Modules + Axios + MySQL
**应用根目录:** `.`（项目根 = e:/project/website，已移除旧 Next.js 脚手架）

## 目录结构

```
e:\project\website\
├── client/                          # React 前端 (Vite)
│   ├── src/
│   │   ├── main.jsx                 # 入口
│   │   ├── App.jsx                  # 路由
│   │   ├── router.jsx               # React Router 配置
│   │   ├── api/                     # axios 封装
│   │   ├── components/
│   │   │   ├── layout/              # Header, Footer, Layout
│   │   │   ├── home/                # 首页各区块
│   │   │   ├── product/             # 产品页/产品卡
│   │   │   ├── collection/          # 集合页
│   │   │   ├── blog/                # 博客页
│   │   │   ├── page/                # 静态页
│   │   │   ├── policy/              # 政策页
│   │   │   └── ui/                  # 通用组件 (Button, Rating 等)
│   │   ├── hooks/                   # useReviews 等
│   │   └── styles/                  # 全局 tokens + 各组件 CSS Modules
│   ├── public/
│   │   └── images/                  # 下载的站点资源（按区块/页面分目录）
│   ├── package.json
│   └── vite.config.js               # dev proxy -> Koa 服务
├── server/                          # Koa 后端
│   ├── src/
│   │   ├── app.js                   # Koa 入口
│   │   ├── config/                  # 数据库配置 (.env)
│   │   ├── route/                   # 路由
│   │   ├── controller/              # 控制器
│   │   ├── service/                 # 业务逻辑
│   │   ├── model/                   # 数据访问 (MySQL + JSON 内容库)
│   │   └── middleware/              # CORS, 错误处理等
│   ├── data/
│   │   ├── reviews.seed.json        # 评价种子数据（英/意/德/中/马来文）
│   │   └── content/                 # 各页面内容数据（从站点提取）
│   ├── .env                         # DB_HOST/PORT/USER/PASSWORD/DATABASE
│   └── package.json
├── docs/
│   ├── research/<site-key>/         # 规范文件、行为记录、拓扑
│   └── design-references/<site-key>/# 截图
├── scripts/                         # 资产下载脚本
└── README.md                        # 启动说明
```

## 数据流

```
React 前端 ──(axios)──> Koa API
                            ├── GET /api/reviews?language=&minRating=&sort=&page=&limit=
                            │      └─ MySQL `reviews` 表（远程 111.229.133.119）
                            ├── GET /api/pages/:path     ┐
                            ├── GET /api/products/:handle┤
                            ├── GET /api/collections/:handle ├─ server/data/content/*.json
                            ├── GET /api/blog/:blog/:post├  （从站点提取的内容库）
                            ├── GET /api/policies/:name  ┘
                            └── GET /api/search?q=
```

## 页面清单（全部克隆，保留原路径为路由）

### 首页 `/`（重点区块）
Header、Hero 轮播、热门城市、核心价值区、客户评价区（DB+筛选排序）、精选行程、博客、会员订阅、页脚

### 产品页（11）
`/products/spice-skyline-5-days-ultimate-chongqing`, `chengdu-tour-1`, `zhangjiajie-1`, `yunnan1`, `tibet-city-of-faith-and-sunshine`, `customization-private-group`, `chongqing-luminescent-nights-...`, `chongqing-dazu-chengdu-...`, `chongqing-wulong-zhangjiajie-...`, `chongqing-dazu-leshan-...`

### 静态页（19）
`/pages/about-skyward-journey`, `why-travel-with-us`, `faq`, `payment-method`, `contact-us`, `business-cooperation`, `customization`, `unlock-your-10-day-visa-free-...`, `gallery-wow-time-...`, `skyward-travel-guide-experts`, 各 itinerary 页(6), `chongqing-itinerary`, `data-sharing-opt-out`

### 集合页（16 + 索引）
`/collections` 索引 + 16 个集合页（frontpage, city-walk, chongqing, chengdu, zhangjiajie, natural-hiking, wuhan, xian-symphony-of-time, historical-cultural-exploration, shopaholic-s-paradise, delicacy-adventure, rural-leisure-journey, tibet-city-of-faith-and-sunshine, xinjiang-eurasias-kaleidoscope, yunnan-chinas-tropical-whisperer, all-products）

### 博客（2 列表 + 11 文章）
`/blogs/travel-tips`, `/blogs/company-news` + 11 篇文章

### 政策页（4）
`/policies/privacy-policy`, `shipping-policy`, `terms-of-service`, `refund-policy`

### 动态页（待确认）
`/search`（做成可用前端搜索）、`/cart`（客户端购物车）、登录/账户页（默认跳过，属技能默认 out-of-scope）

## 数据库

远程 MySQL `111.229.133.119:3306` / `bt_website`（凭据已验证可用，当前无表）。
创建 `reviews` 表：`id, author, content, rating, language, date`。
幂等建表 + 种子数据（英文/意大利文/德文/中文/马来文），并保留 `reviews.seed.json` 作为回退数据源。

## 资源命名空间

- 下载资源 → `client/public/images/<page-or-section>/`
- 截图 → `docs/design-references/skywardjourney.com-bc07fd26/<page-key>/`
- 组件规范 → `docs/research/skywardjourney.com-bc07fd26/<page-key>/components/*.spec.md`
- 下载脚本 → `scripts/download-assets-<page-key>.mjs`（每页唯一）

## 里程碑

1. **M1 地基**: client + server 脚手架、设计令牌、共享布局模板、reviews API + MySQL 建表播种
2. **M2 首页**: 全部首页区块（含 DB 评价区）
3. **M3 子页**: 产品/集合/静态/博客/政策页 模板 + 数据
4. **M4 组装**: 全站路由 + 视觉 QA
