# 部署指南：Skyward Journey 到 www.prina.site/BT（宝塔面板）

前端已改造为**子路径部署模式**（Vite `base: /BT/` + React Router `basename` + 图片路径前缀），
可直接部署到 `www.prina.site/BT`。后端 Koa 保持 `/api` 前缀不变，由 nginx 把 `/bt/*` 反代过去，
**后端代码零改动**。

## 架构

| 部分 | 位置 | 说明 |
|------|------|------|
| 前端静态文件 | nginx 托管 `client/dist` → `https://www.prina.site/BT/...` | 构建产物 |
| 后端 API | Koa 监听 `127.0.0.1:3101`（宝塔 Node 项目管理器） | `https://www.prina.site/bt/api/...` 经 nginx 转发 |

前后端同域，生产环境无 CORS 问题。

---

## 一、本地先构建（在你 Windows 机器上）

```bash
cd E:\project\website\client
npm run build
```

产物在 `client/dist/`：`index.html`、`assets/`、`images/`、`favicon.svg`、`icons.svg`。

> 构建后本地快速验证（可选）：`cd client && npx vite preview` → 打开 `http://localhost:4173/BT/`
> 开发模式注意：`npm run dev` 后访问地址变为 `http://localhost:5173/BT/`。

---

## 二、服务器上传（宝塔 → 文件）

假设站点根目录为 `/www/wwwroot/prina.site/`：

```
/www/wwwroot/prina.site/skyward/
├── client-dist/          ← 上传 client/dist 的【内容】（index.html 直接在根下）
│   ├── index.html
│   ├── assets/
│   ├── images/
│   ├── favicon.svg
│   └── icons.svg
└── server/               ← 上传整个 server 目录（不含 node_modules）
    ├── src/  data/  scripts/  package.json
    ├── .env              ← 用宝塔文件编辑器新建（见下）
    └── (node_modules 在服务器上 npm install 生成)
```

⚠️ **别漏 `server/data/`**（含 `content/*.json` 和 `reviews.seed.json`），漏了 API 返回空内容。

---

## 三、后端部署

### 1. 创建 `.env`（宝塔文件编辑器）

```env
PORT=3101
DB_HOST=127.0.0.1        # 数据库就在这台服务器 → 用 127.0.0.1，避开公网 IP 授权问题
DB_USER=BT_website
DB_PASSWORD=BT_website
DB_DATABASE=bt_website
CORS_ORIGIN=*
```

### 2. 安装依赖 + 初始化数据库（宝塔 → 终端）

```bash
cd /www/wwwroot/prina.site/skyward/server
npm install --omit=dev
npm run init-db          # 幂等：建 reviews 表 + 播种，可重复执行
```

### 3. 添加 Node 项目（宝塔 → 网站 → Node 项目 → 添加）

- 项目名称：`skyward-server`
- 项目目录：`/www/wwwroot/prina.site/skyward/server`
- 启动文件：`src/app.js`（等价 `npm start`）
- 端口：`3101`
- Node 版本：选 **20 LTS**（Koa 3 需要 ≥18）
- ⚠️ **域名留空**：不要绑定 `www.prina.site`，否则宝塔会自动注入 `location /` 代理，破坏主站。留空 = 纯进程管理（自动守护 + 开机自启）。

### 4. 验证后端

```bash
curl -s http://127.0.0.1:3101/api/health
# → {"code":0,"message":"ok","data":{...}}
```

---

## 四、nginx 配置

宝塔 → 网站 → `www.prina.site` → 设置 → 配置文件，
在 `server { }` 块内、已有 `location /` **之前**插入以下三块：

```nginx
# 1) 前端 SPA：/BT/* → client/dist（^~ 必须，防止宝塔默认图片/JS 正则 location 劫持）
location ^~ /BT/ {
    alias /www/wwwroot/prina.site/skyward/client-dist/;
    index index.html;
    try_files $uri $uri/ /BT/index.html;

    # index.html 不缓存，保证新版本发布立即可见
    location = /BT/index.html {
        expires -1;
        add_header Cache-Control "no-cache";
    }
    # 哈希 js/css：长缓存 immutable
    location ~* \.(?:js|css)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    # 图片等静态资源：7 天
    location ~* \.(?:webp|jpg|jpeg|png|svg|ico|avif)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
}

# 2) 裸 /BT → 301 到 /BT/
location = /BT { return 301 /BT/; }

# 3) 后端 API：/bt/* → Koa:3101（proxy_pass 带 / 会剥掉 /bt、保留 /api）
location /bt/ {
    proxy_pass http://127.0.0.1:3101/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

保存后宝塔会自动检测语法并重载。若你的 80/443 是分成两个 server 块，把上面加到 **443** 块。
SSL 无需额外处理（站点已有证书）。

> 注意大小写：前端 `/BT`（大写）、API `/bt`（小写），nginx 区分大小写、互不冲突，按原样保留。

---

## 五、验证清单

### 服务器上
```bash
# API 经反代可访问
curl -s https://www.prina.site/bt/api/health

# 前端可访问
curl -sI https://www.prina.site/BT/          # 200
curl -sI https://www.prina.site/BT           # 301 → /BT/

# 静态资源 + 缓存头
curl -sI https://www.prina.site/BT/images/hero/banner_visa_free.webp
```

### 浏览器里
1. 打开 `https://www.prina.site/BT/`，首页所有图片正常加载（Network 里都是 `/BT/images/...`，全部 200）
2. 直接粘贴深链接 `https://www.prina.site/BT/products/spice-skyline-5-days-ultimate-chongqing` 到地址栏 → 正常渲染（SPA 回退生效）
3. Network 里 API 请求都是 `/bt/api/...`，返回 200
4. 加购一个商品 → 刷新 → 图片仍显示

---

## 六、以后更新发布

```bash
cd E:\project\website\client && npm run build
```
把新的 `client/dist/` 内容上传覆盖 `skyward/client-dist/` 即可（`index.html` 不缓存，立即生效；哈希 js/css 长缓存，浏览器自动拉新）。

---

## 附：本次代码改动清单

| 文件 | 改动 |
|------|------|
| `client/vite.config.js` | `base: '/BT/'`；dev/preview 代理 `/bt` → Koa 并 rewrite 掉 `/bt` |
| `client/src/main.jsx` | `<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/+$/,'')}>` |
| `client/src/api/client.js` | `baseURL: '/bt/api'`；响应拦截器递归重写 `/images/` 开头字段加前缀 |
| `client/src/utils/asset.js` | **新增**：幂等路径前缀助手 `asset()` |
| 11 个 JSX 文件 | 硬编码 `/images/...` 用 `asset()` 包裹（HeroSlider/PopularCities/CoreValues/ItinerariesSection/TravelByStyle/BlogSection/ReviewsSection/Header/CartPage/CollectionPage/CollectionsIndexPage） |
| `server/*` | **无改动** |
