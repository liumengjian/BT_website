# HeroSlider 规范

## 概述
- **目标文件:** `client/src/components/home/HeroSlider.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** 时间驱动（自动轮播）+ 可点击的指示点
- **尺寸:** 全宽，高 900px（桌面）

## DOM 结构
```
<section class="hero">            // 高 900px，overflow hidden，position relative
  <div class="slides">            // flex 横向
    <div class="slide">           // 每张 100% 宽
      <img background>
      <div class="overlay">       // 绝对定位居中文本
        <h2>...</h2>
        <p>...</p>（可选）
        <a>链接</a>（可选）
      </div>
    </div>
  </div>
  <div class="dots">...</div>     // 指示点
</section>
```

## 计算样式（getComputedStyle 提取）

### 幻灯片标题 h2
- fontSize: 45.9px, fontWeight: 400, color: #fdfdfd（白）, lineHeight: 55px, textAlign: center

### 幻灯片副标题 p
- 约 20px 白字，居中（站点风格，用于 fish lantern 与 cyberpunk 幻灯片）

### 幻灯片
- 高 900px，背景图 cover，中央叠加文本，可带 30-40% 黑色渐变遮罩保证白字可读

## 三张幻灯片内容（真实数据）

| # | 背景图 | 标题 | 副标题 | 链接 |
|---|--------|------|--------|------|
| 1 | `/images/hero/banner_visa_free.webp` | UNLOCK 10 DAYS VISA-FREE CHINA | （无） | `/pages/unlock-your-10-day-visa-free-china-journey-in-2025` |
| 2 | `/images/hero/fish_latern.webp` | SEE THE BEAUTY OF FISH LANTERN | It's inheritance of ancient intangible cultural heritage craftsmanship | （无） |
| 3 | `/images/hero/cyberpunk_skyline.webp` | CYBERPUNK SKYLINE | Find magic night view in Chongqing | `/products/spice-skyline-5-days-ultimate-chongqing` |

## 状态与行为
- **自动轮播:** 每 5 秒切换下一张（渐隐或淡入过渡 0.6s ease）。自动轮播为 true。
- **指示点:** 底部居中一排点，激活点为橙色 #f18c34，其余 rgba(255,255,255,0.6)。点击切换对应幻灯片并重置计时。
- **过渡:** opacity/transform 淡入淡出，duration 0.6s ease。

## 响应式
- 桌面(1440): 高 900px，标题 45.9px
- 平板(768): 高 600px，标题 34px
- 移动(390): 高 420px，标题 26px，副标题 15px

## 资产
- 三张背景图见上表（已下载到 client/public/images/hero/）
