# BlogSection 规范（BLOG）

## 概述
- **目标文件:** `client/src/components/home/BlogSection.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** hover（图片缩放 + 标题变色）

## DOM 结构
```
<section class="section">
  <div class="section-header">
    <h3>BLOG</h3>
    <p>Your Next Trip Starts with a Scroll</p>
  </div>
  <div class="blog-grid">           // 3 列
    <a class="article-card" href="/blogs/travel-tips/:handle">
      <img>
      <div class="info">
        <span class="date">日期</span>
        <h4>标题</h4>
        <p>摘要</p>
        <span class="read-more">READ MORE</span>
      </div>
    </a>
  </div>
  <div class="section-button">
    <a class="btn">READ MORE</a>  → /blogs/travel-tips
  </div>
</section>
```

## 计算样式
- **标题 h3:** 大写粗体字距 2px 约 24px 居中；副标题 17px 居中
- **卡片:** 图片 16:9 cover 圆角 8px；标题 18px 粗体 hover 变 #f18c34；摘要 15px rgba(26,27,24,0.7)；日期 13px rgba(26,27,24,0.5)；READ MORE 大写字距 13px 粗体 hover 橙色
- **READ MORE 按钮:** 实心黑胶囊 hover 橙色

## 文章数据（真实，3 篇展示）
| 日期 | 标题 | 图片 | 链接 |
|------|------|------|------|
| Aug 2026 | Dancing in the Sunset: The Origins & Present of China's Square Dance Culture | /images/blog/blog_square_dance.webp | /blogs/travel-tips/dancing-in-the-sunset-the-origins-present-of-chinas-square-dance-culture |
| Jun 2026 | What's the most important thing when traveling in China? eSIM | /images/blog/blog_esim.webp | /blogs/travel-tips/whats-the-most-important-thing-when-traveling-in-china-esim |
| May 2026 | Step-by-step guidance! Let's use WeChat like a local (Ep.01) | /images/blog/blog_wechat_ep01.webp | /blogs/travel-tips/step-by-step-guidance-lets-use-wechat-like-a-local-ep-01 |

## 响应式
- 桌面: 3 列；平板: 2 列；移动: 1 列
