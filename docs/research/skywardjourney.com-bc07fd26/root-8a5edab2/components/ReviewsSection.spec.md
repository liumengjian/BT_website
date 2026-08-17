# ReviewsSection 规范（核心功能）

## 概述
- **目标文件:** `client/src/components/home/ReviewsSection.jsx`（CSS Module 同名）
- **API:** `GET /api/reviews?language=&minRating=&sort=&page=&limit=`（Koa 后端 → MySQL）
- **交互模型:** 点击驱动（语言筛选、评分筛选、排序）+ 分页
- **这是本项目的核心交付功能**：评价数据存于后端数据库，前端通过 API 请求获取，支持按语言/评分筛选与排序。

## 区块结构（对照原站 Judge.me 轮播改造为可筛选列表）
```
<section class="reviews-section">
  <div class="section-header">
    <h2>Let customers speak for us</h2>
    <div class="summary">            // 汇总
      <StarRating rating={4.75} />
      <span>from 12 reviews</span>
    </div>
  </div>

  {/* 筛选 / 排序工具栏 */}
  <div class="toolbar">
    <select class="filter-language">   // 全部语言 / English / Italiano / Deutsch / 中文 / Bahasa
    <select class="filter-rating">     // 全部评分 / 5星 / 4星及以上 ...
    <select class="sort-order">        // 最新 / 最高分 / 最低分
  </div>

  {/* 评价列表 */}
  <div class="review-grid">            // 3 列（桌面）
    <article class="review-card">      // 每条
      <StarRating rating />
      <h4 class="title">...</h4>
      <p class="content">...</p>
      <div class="meta">
        <span class="author">...</span>
        <span class="language-badge">EN</span>
        <span class="date">...</span>
      </div>
    </article>
  </div>

  <div class="pagination">前页/后页 + 页码</div>
</section>
```

## 数据流
- 组件挂载后调用 `reviewApi.list({ limit: 9 })`，得到 `{ items, pagination, summary }`
- 筛选变化时重新请求 `language`, `minRating`, `sort`, `page`
- 顶部汇总用 `summary`（total=12, avgRating=4.75）
- 空态：无匹配评价时显示「暂无评价」

## 卡片样式（Judge.me 风格）
- 白卡 `#fff`，圆角 8px，边框 1px solid #e4e4e4，内边距 24px，boxShadow: rgba(0,0,0,0.08) 0 2px 12px
- 星级：金色/黑色实心星，17px
- 标题：15px 粗体 #1a1b18
- 正文：15px 行高 1.6 rgba(26,27,24,0.85)，最多 4 行截断（-webkit-line-clamp: 4）
- 作者：13px 粗体；语言徽标：小圆角标签 bg #f9fafb 边框 #e4e4e4，10px 大写；日期 13px rgba(26,27,24,0.5)

## 语言筛选选项（种子数据实际语言）
- en: English, it: Italiano, de: Deutsch, zh: 中文, ms: Bahasa Melayu
- 语言徽标显示语言名（从选项映射）

## 响应式
- 桌面(1440): 3 列栅格
- 平板(768): 2 列
- 移动(390): 1 列，工具栏改纵向堆叠

## 依赖
- `useEffect`, `useState`, `reviewApi`（来自 `client/src/api/client.js`）
- `StarRating`（来自 `client/src/components/ui/icons.jsx`）
